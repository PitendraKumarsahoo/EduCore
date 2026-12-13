import React, { useMemo, useState } from 'react';
import { CalendarCheck, Check, CheckCircle2, Clock, Download, Plus, Printer, Trash2 } from 'lucide-react';
import { useApp } from '../contexts/AppContext';
import { deleteInstDoc, saveInstDoc, writeAuditLog } from '../lib/db';
import { formatUserFriendlyError } from '../lib/firestore-error';
import { formatDate, generateId, nowIso, todayDateStr } from '../utils/format';
import { exportToCsv } from '../utils/csv';
import {
  ConfirmDialog,
  CsvExportButton,
  EmptyState,
  FormField,
  MetricRing,
  Modal,
  PageHeader,
  SectionCard,
  StatCard,
  StatusBadge,
  Tabs,
} from '../components/ui/Primitives';
import type { AttendanceRecord, TimetableSlot } from '../types';

const DAYS: TimetableSlot['dayOfWeek'][] = [
  'Monday',
  'Tuesday',
  'Wednesday',
  'Thursday',
  'Friday',
  'Saturday',
];

function timesOverlap(aStart: string, aEnd: string, bStart: string, bEnd: string): boolean {
  return aStart < bEnd && bStart < aEnd;
}

export function AttendanceTimetableModule() {
  const {
    institution,
    member,
    userAccount,
    activeYearId,
    activeModule,
    can,
    pushToast,
    classes,
    sections,
    subjects,
    students,
    employees,
    attendance,
    timetables,
  } = useApp();

  const isTimetable = activeModule === 'timetable';
  const canCreate = can(activeModule, 'create');
  const canDelete = can(activeModule, 'delete');
  const canExport = can(activeModule, 'export');
  const isStaff = ['super_admin', 'institution_admin', 'principal', 'vice_principal', 'hod', 'teacher', 'accountant', 'librarian', 'receptionist'].includes(
    member?.role || '',
  );
  const isAdminMgr = ['super_admin', 'institution_admin', 'principal', 'vice_principal', 'hod'].includes(member?.role || '');

  // Attendance state
  const [attMode, setAttMode] = useState<'student' | 'employee'>('student');
  const [attDate, setAttDate] = useState(todayDateStr());
  const [attClassId, setAttClassId] = useState('');
  const [attSectionId, setAttSectionId] = useState('');
  const [attSubjectId, setAttSubjectId] = useState('');
  const [draftStatuses, setDraftStatuses] = useState<Record<string, AttendanceRecord['status']>>({});
  const [draftRemarks, setDraftRemarks] = useState<Record<string, string>>({});
  const [savingAtt, setSavingAtt] = useState(false);

  // Timetable state
  const [ttViewMode, setTtViewMode] = useState<'class' | 'faculty' | 'room'>('class');
  const [ttFilterId, setTtFilterId] = useState('');
  const [slotModalOpen, setSlotModalOpen] = useState(false);
  const [slotForm, setSlotForm] = useState<Partial<TimetableSlot>>({
    dayOfWeek: 'Monday',
    startTime: '09:00',
    endTime: '10:00',
    status: 'active',
  });
  const [savingSlot, setSavingSlot] = useState(false);
  const [deleteSlot, setDeleteSlot] = useState<TimetableSlot | null>(null);

  const classMap = useMemo(() => new Map(classes.map((c) => [c.id, c.name])), [classes]);
  const sectionMap = useMemo(() => new Map(sections.map((s) => [s.id, s.name])), [sections]);
  const subjectMap = useMemo(() => new Map(subjects.map((s) => [s.id, s.name])), [subjects]);
  const facultyList = useMemo(() => employees.filter((e) => e.staffType === 'faculty'), [employees]);

  // Attendance target list
  const targetStudents = useMemo(() => {
    return students.filter((s) => {
      if (s.status !== 'active') return false;
      if (attClassId && s.classId !== attClassId) return false;
      if (attSectionId && s.sectionId !== attSectionId) return false;
      return true;
    });
  }, [students, attClassId, attSectionId]);

  const existingDayMap = useMemo(() => {
    const map = new Map<string, AttendanceRecord>();
    attendance.forEach((a) => {
      if (a.date === attDate && a.targetType === attMode && (attSubjectId ? a.subjectId === attSubjectId : !a.subjectId)) {
        map.set(a.targetId, a);
      }
    });
    return map;
  }, [attendance, attDate, attMode, attSubjectId]);

  const setBulkStatus = (status: AttendanceRecord['status']) => {
    const next: Record<string, AttendanceRecord['status']> = {};
    if (attMode === 'student') {
      targetStudents.forEach((s) => {
        next[s.id] = status;
      });
    } else {
      employees.forEach((e) => {
        next[e.id] = status;
      });
    }
    setDraftStatuses(next);
  };

  const handleSaveAttendance = async () => {
    if (!institution || !userAccount || !member) return;
    if (attMode === 'student' && targetStudents.length === 0) {
      pushToast('error', 'No students match the selected class/section.');
      return;
    }

    // Teacher authorization check if assigned classes/subjects configured
    if (member.role === 'teacher' && member.assignedClassIds && member.assignedClassIds.length > 0 && attClassId) {
      if (!member.assignedClassIds.includes(attClassId)) {
        pushToast('error', 'You are not assigned to mark attendance for this class.');
        return;
      }
    }

    setSavingAtt(true);
    try {
      const ts = nowIso();
      if (attMode === 'student') {
        await Promise.all(
          targetStudents.map((stu) => {
            const existing = existingDayMap.get(stu.id);
            const status = draftStatuses[stu.id] || existing?.status || 'present';
            const docId = existing?.id || `att_${attDate}_stu_${stu.id}_${attSubjectId || 'daily'}`;
            const payload: Omit<AttendanceRecord, 'id'> = {
              institutionId: institution.id,
              academicYearId: activeYearId || undefined,
              targetType: 'student',
              targetId: stu.id,
              targetName: `${stu.firstName} ${stu.lastName}`,
              studentUserUid: stu.userUid || undefined,
              parentUserUid: stu.parentUid || undefined,
              classId: stu.classId || attClassId || undefined,
              sectionId: stu.sectionId || attSectionId || undefined,
              subjectId: attSubjectId || undefined,
              date: attDate,
              status,
              remarks: draftRemarks[stu.id] ?? existing?.remarks ?? undefined,
              markedByUid: userAccount.uid,
              markedByName: userAccount.displayName,
              createdAt: existing?.createdAt || ts,
              updatedAt: ts,
            };
            return saveInstDoc(institution.id, 'attendance', docId, payload, !existing);
          }),
        );
      } else {
        await Promise.all(
          employees.map((emp) => {
            const existing = existingDayMap.get(emp.id);
            const status = draftStatuses[emp.id] || existing?.status || 'present';
            const docId = existing?.id || `att_${attDate}_emp_${emp.id}`;
            const payload: Omit<AttendanceRecord, 'id'> = {
              institutionId: institution.id,
              academicYearId: activeYearId || undefined,
              targetType: 'employee',
              targetId: emp.id,
              targetName: `${emp.firstName} ${emp.lastName}`,
              date: attDate,
              status,
              remarks: draftRemarks[emp.id] ?? existing?.remarks ?? undefined,
              markedByUid: userAccount.uid,
              markedByName: userAccount.displayName,
              createdAt: existing?.createdAt || ts,
              updatedAt: ts,
            };
            return saveInstDoc(institution.id, 'attendance', docId, payload, !existing);
          }),
        );
      }

      await writeAuditLog(institution.id, {
        userUid: userAccount.uid,
        userRole: member.role,
        action: 'mark_attendance',
        module: 'attendance',
        summary: `Marked ${attMode} attendance for ${attDate}`,
      });
      pushToast('success', `Attendance saved for ${formatDate(attDate)}.`);
      setDraftStatuses({});
    } catch (err) {
      pushToast('error', formatUserFriendlyError(err, 'Failed to save attendance.'));
    } finally {
      setSavingAtt(false);
    }
  };

  // Timetable Save with Strict Conflict Validation
  const handleSaveSlot = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!institution || !userAccount) return;
    if (!slotForm.classId || !slotForm.subjectId || !slotForm.startTime || !slotForm.endTime) {
      pushToast('error', 'Class, subject, start time, and end time are required.');
      return;
    }
    if (slotForm.endTime <= slotForm.startTime) {
      pushToast('error', 'End time must be after start time.');
      return;
    }

    // Conflict validation against existing active timetable slots on the same day
    const sameDaySlots = timetables.filter(
      (s) => s.status === 'active' && s.dayOfWeek === slotForm.dayOfWeek && s.id !== slotForm.id,
    );
    for (const existing of sameDaySlots) {
      if (!timesOverlap(slotForm.startTime, slotForm.endTime, existing.startTime, existing.endTime)) {
        continue;
      }
      if (slotForm.facultyId && existing.facultyId === slotForm.facultyId) {
        pushToast(
          'error',
          `Faculty conflict: ${existing.facultyName || 'This teacher'} is already scheduled ${existing.startTime}-${existing.endTime}.`,
        );
        return;
      }
      if (slotForm.room?.trim() && existing.room?.toLowerCase() === slotForm.room.trim().toLowerCase()) {
        pushToast(
          'error',
          `Room conflict: Room "${existing.room}" is already occupied ${existing.startTime}-${existing.endTime}.`,
        );
        return;
      }
      if (
        existing.classId === slotForm.classId &&
        (existing.sectionId || '') === (slotForm.sectionId || '')
      ) {
        pushToast(
          'error',
          `Class/Section conflict: Another class is already scheduled ${existing.startTime}-${existing.endTime}.`,
        );
        return;
      }
    }

    setSavingSlot(true);
    try {
      const ts = nowIso();
      const id = slotForm.id || generateId('tt');
      const subj = subjects.find((s) => s.id === slotForm.subjectId);
      const fac = facultyList.find((f) => f.id === slotForm.facultyId);
      const payload: Omit<TimetableSlot, 'id'> = {
        institutionId: institution.id,
        academicYearId: activeYearId || undefined,
        classId: slotForm.classId,
        sectionId: slotForm.sectionId || undefined,
        subjectId: slotForm.subjectId,
        subjectName: subj?.name || slotForm.subjectName,
        facultyId: slotForm.facultyId || undefined,
        facultyName: fac ? `${fac.firstName} ${fac.lastName}` : slotForm.facultyName,
        room: slotForm.room?.trim() || undefined,
        dayOfWeek: slotForm.dayOfWeek || 'Monday',
        startTime: slotForm.startTime,
        endTime: slotForm.endTime,
        status: 'active',
        createdAt: slotForm.createdAt || ts,
        updatedAt: ts,
      };
      await saveInstDoc(institution.id, 'timetables', id, payload, !slotForm.id);
      await writeAuditLog(institution.id, {
        userUid: userAccount.uid,
        userRole: member?.role,
        action: slotForm.id ? 'update' : 'create',
        module: 'timetable',
        recordId: id,
        summary: `Scheduled ${payload.subjectName || payload.subjectId} on ${payload.dayOfWeek} ${payload.startTime}-${payload.endTime}`,
      });
      pushToast('success', 'Timetable slot saved.');
      setSlotModalOpen(false);
    } catch (err) {
      pushToast('error', formatUserFriendlyError(err, 'Failed to save timetable slot.'));
    } finally {
      setSavingSlot(false);
    }
  };

  const handleDeleteSlot = async () => {
    if (!institution || !deleteSlot) return;
    try {
      await deleteInstDoc(institution.id, 'timetables', deleteSlot.id);
      pushToast('success', 'Timetable slot deleted.');
      setDeleteSlot(null);
    } catch (err) {
      pushToast('error', formatUserFriendlyError(err, 'Failed to delete slot.'));
    }
  };

  const filteredSlots = useMemo(() => {
    let list = timetables;
    if (member?.role === 'student' || member?.role === 'parent') {
      const myClassIds = new Set(students.map((s) => s.classId).filter(Boolean));
      list = list.filter((t) => myClassIds.has(t.classId));
    } else if (ttFilterId) {
      if (ttViewMode === 'class') list = list.filter((t) => t.classId === ttFilterId);
      else if (ttViewMode === 'faculty') list = list.filter((t) => t.facultyId === ttFilterId);
      else if (ttViewMode === 'room') list = list.filter((t) => (t.room || '') === ttFilterId);
    }
    return [...list].sort((a, b) => a.startTime.localeCompare(b.startTime));
  }, [timetables, member?.role, students, ttFilterId, ttViewMode]);

  const distinctRooms = useMemo(
    () => Array.from(new Set(timetables.map((t) => t.room).filter(Boolean) as string[])),
    [timetables],
  );

  if (isTimetable) {
    const activeSlotCount = filteredSlots.length;
    const coveredClassesCount = new Set(filteredSlots.map((s) => s.classId).filter(Boolean)).size;
    const assignedFacultyCount = new Set(filteredSlots.map((s) => s.facultyId).filter(Boolean)).size;
    const activeRoomsCount = new Set(filteredSlots.map((s) => s.room?.trim()).filter(Boolean)).size;
    const maxDaySlots = Math.max(1, ...DAYS.map((d) => filteredSlots.filter((s) => s.dayOfWeek === d).length));

    return (
      <div className="space-y-6">
        <PageHeader
          eyebrow="Daily Operations"
          icon={Clock}
          title="Timetable & Scheduling"
          subtitle="Weekly schedule across classes, faculty, and rooms with automated conflict detection."
          actions={
            <>
              {canExport && (
                <button
                  type="button"
                  onClick={() =>
                    exportToCsv(
                      'timetable',
                      ['Day', 'Start', 'End', 'Class', 'Section', 'Subject', 'Faculty', 'Room'],
                      filteredSlots.map((s) => [
                        s.dayOfWeek,
                        s.startTime,
                        s.endTime,
                        classMap.get(s.classId) || s.classId,
                        sectionMap.get(s.sectionId || '') || '',
                        s.subjectName || subjectMap.get(s.subjectId) || '',
                        s.facultyName || '',
                        s.room || '',
                      ]),
                    )
                  }
                  className="ec-btn-secondary"
                >
                  <Download className="w-4 h-4" />
                  Export CSV
                </button>
              )}
              <button
                type="button"
                onClick={() => window.print()}
                className="ec-btn-secondary"
              >
                <Printer className="w-4 h-4" />
                Print
              </button>
              {canCreate && (
                <button
                  type="button"
                  onClick={() => {
                    setSlotForm({
                      dayOfWeek: 'Monday',
                      startTime: '09:00',
                      endTime: '10:00',
                      classId: classes[0]?.id || '',
                      status: 'active',
                    });
                    setSlotModalOpen(true);
                  }}
                  className="ec-btn-primary"
                >
                  <Plus className="w-4 h-4" />
                  Add Slot
                </button>
              )}
            </>
          }
        />

        <div className="ec-card ec-tint-cyan p-5 no-print">
          <div className="grid grid-cols-2 lg:grid-cols-5 gap-5 items-center">
            <div>
              <div className="text-[11.5px] font-semibold uppercase tracking-[0.06em] text-[#0E7490] dark:text-[#22D3EE]">Scheduled Periods</div>
              <div className="text-[24px] font-bold font-display tracking-tight text-[#2954D9] dark:text-[#60A5FA] tabular-nums mt-0.5">{activeSlotCount}</div>
            </div>
            <div>
              <div className="text-[11.5px] font-semibold uppercase tracking-[0.06em] text-[var(--ec-text-muted)]">Classes Covered</div>
              <div className="text-[24px] font-bold font-display tracking-tight text-[#6D28D9] dark:text-[#A78BFA] tabular-nums mt-0.5">{coveredClassesCount}</div>
            </div>
            <div>
              <div className="text-[11.5px] font-semibold uppercase tracking-[0.06em] text-[var(--ec-text-muted)]">Faculty Scheduled</div>
              <div className="text-[24px] font-bold font-display tracking-tight text-[#059669] dark:text-[#34D399] tabular-nums mt-0.5">{assignedFacultyCount}</div>
            </div>
            <div>
              <div className="text-[11.5px] font-semibold uppercase tracking-[0.06em] text-[var(--ec-text-muted)]">Rooms Active</div>
              <div className="text-[24px] font-bold font-display tracking-tight text-[#D97706] dark:text-[#FBBF24] tabular-nums mt-0.5">{activeRoomsCount}</div>
            </div>
            <div className="col-span-2 lg:col-span-1">
              <div className="text-[11.5px] font-semibold uppercase tracking-[0.06em] text-[var(--ec-text-muted)] mb-2">Weekly Load</div>
              <div className="flex items-end gap-1.5 h-8">
                {DAYS.map((day, idx) => {
                  const count = filteredSlots.filter((s) => s.dayOfWeek === day).length;
                  const hPct = count === 0 ? 12 : Math.max(20, Math.round((count / maxDaySlots) * 100));
                  const barGrad = ['from-[#3867F4] to-[#38BDF8]', 'from-[#6554E8] to-[#8B5CF6]', 'from-[#06B6D4] to-[#0D9488]', 'from-[#10B981] to-[#38BDF8]', 'from-[#8B5CF6] to-[#EC4899]', 'from-[#F59E0B] to-[#F97370]', 'from-[#EC4899] to-[#F97370]'][idx % 7];
                  return (
                    <div key={day} className="flex-1 flex flex-col items-center gap-1" title={`${day}: ${count} periods`}>
                      <div className="w-full bg-[var(--ec-surface-subtle)] rounded-sm h-5 flex items-end overflow-hidden">
                        <div
                          className={`w-full rounded-sm bg-gradient-to-t ${barGrad} transition-all`}
                          style={{ height: `${hPct}%` }}
                        />
                      </div>
                      <span className="text-[10px] font-mono text-[var(--ec-text-muted)]">{day.slice(0, 2)}</span>
                    </div>
                  );
                })}
              </div>
            </div>
          </div>
        </div>

        {isStaff && (
          <SectionCard className="no-print">
            <div className="flex flex-wrap items-center justify-between gap-4">
              <Tabs
                value={ttViewMode}
                onChange={(m) => {
                  setTtViewMode(m);
                  setTtFilterId('');
                }}
                items={[
                  { key: 'class', label: 'By Class' },
                  { key: 'faculty', label: 'By Faculty' },
                  { key: 'room', label: 'By Room' },
                ]}
              />
              <div className="w-full sm:w-72">
                <select
                  value={ttFilterId}
                  onChange={(e) => setTtFilterId(e.target.value)}
                  className="ec-select"
                >
                  <option value="">
                    All {ttViewMode === 'class' ? 'Classes' : ttViewMode === 'faculty' ? 'Faculty' : 'Rooms'}
                  </option>
                  {ttViewMode === 'class' &&
                    classes.map((c) => (
                      <option key={c.id} value={c.id}>
                        {c.name}
                      </option>
                    ))}
                  {ttViewMode === 'faculty' &&
                    facultyList.map((f) => (
                      <option key={f.id} value={f.id}>
                        {f.firstName} {f.lastName}
                      </option>
                    ))}
                  {ttViewMode === 'room' &&
                    distinctRooms.map((r) => (
                      <option key={r} value={r}>
                        Room {r}
                      </option>
                    ))}
                </select>
              </div>
            </div>
          </SectionCard>
        )}

        {filteredSlots.length === 0 ? (
          <EmptyState
            icon={Clock}
            title="No timetable slots scheduled"
            description="Add class periods with subject, faculty, and room details. Overlapping conflicts are prevented automatically."
            actionLabel={canCreate ? 'Add Timetable Slot' : undefined}
            onAction={canCreate ? () => setSlotModalOpen(true) : undefined}
          />
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5 print-surface">
            {DAYS.map((day) => {
              const daySlots = filteredSlots.filter((s) => s.dayOfWeek === day);
              return (
                <div key={day} className="ec-card overflow-hidden">
                  <div className="px-5 py-3.5 bg-[var(--ec-surface-elevated)] border-b border-[var(--ec-border)] flex items-center justify-between">
                    <span className="text-[16px] font-semibold text-[var(--ec-text-primary)]">{day}</span>
                    <span className="text-[13px] font-medium text-emerald-700 dark:text-emerald-300 tabular-nums">
                      {daySlots.length} {daySlots.length === 1 ? 'period' : 'periods'}
                    </span>
                  </div>
                  <div className="p-4 space-y-3">
                    {daySlots.length === 0 ? (
                      <div className="text-[14px] text-[var(--ec-text-muted)] py-5 text-center">No scheduled periods</div>
                    ) : (
                      daySlots.map((slot) => (
                        <div
                          key={slot.id}
                          className="p-3.5 border border-[var(--ec-border)] rounded-[10px] hover:border-emerald-500/40 hover:bg-[var(--ec-surface-elevated)] bg-[var(--ec-surface-muted)] transition-colors"
                        >
                          <div className="flex items-center justify-between gap-2">
                            <span className="font-mono text-[13px] font-semibold text-emerald-700 dark:text-emerald-400">
                              {slot.startTime} – {slot.endTime}
                            </span>
                            {canDelete && (
                              <button
                                type="button"
                                onClick={() => setDeleteSlot(slot)}
                                className="p-1 text-[var(--ec-text-muted)] hover:text-rose-600 dark:hover:text-rose-400 rounded hover:bg-rose-500/10 transition-colors no-print"
                                title="Delete slot"
                              >
                                <Trash2 className="w-4 h-4" />
                              </button>
                            )}
                          </div>
                          <div className="font-semibold text-[var(--ec-text-primary)] text-[15px] mt-1.5">
                            {slot.subjectName || subjectMap.get(slot.subjectId) || slot.subjectId}
                          </div>
                          <div className="text-[13.5px] text-[var(--ec-text-secondary)] mt-0.5">
                            {classMap.get(slot.classId) || slot.classId}
                            {slot.sectionId ? ` · ${sectionMap.get(slot.sectionId) || ''}` : ''}
                          </div>
                          <div className="text-[13px] text-[var(--ec-text-secondary)] flex items-center justify-between gap-2 mt-2 pt-2 border-t border-[var(--ec-border)]">
                            <span>{slot.facultyName || 'Faculty TBA'}</span>
                            {slot.room && <span className="font-mono">Room {slot.room}</span>}
                          </div>
                        </div>
                      ))
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        )}

        <Modal open={slotModalOpen} onClose={() => setSlotModalOpen(false)} title="Add Timetable Slot" size="md">
          <form onSubmit={handleSaveSlot} className="space-y-4">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <FormField label="Day" required>
                <select
                  value={slotForm.dayOfWeek || 'Monday'}
                  onChange={(e) => setSlotForm((p) => ({ ...p, dayOfWeek: e.target.value as TimetableSlot['dayOfWeek'] }))}
                  className="ec-select"
                >
                  {DAYS.map((d) => (
                    <option key={d} value={d}>
                      {d}
                    </option>
                  ))}
                </select>
              </FormField>
              <FormField label="Room">
                <input
                  value={slotForm.room || ''}
                  onChange={(e) => setSlotForm((p) => ({ ...p, room: e.target.value }))}
                  placeholder="e.g. R-204"
                  className="ec-input"
                />
              </FormField>
              <FormField label="Start Time" required>
                <input
                  type="time"
                  required
                  value={slotForm.startTime || '09:00'}
                  onChange={(e) => setSlotForm((p) => ({ ...p, startTime: e.target.value }))}
                  className="ec-input"
                />
              </FormField>
              <FormField label="End Time" required>
                <input
                  type="time"
                  required
                  value={slotForm.endTime || '10:00'}
                  onChange={(e) => setSlotForm((p) => ({ ...p, endTime: e.target.value }))}
                  className="ec-input"
                />
              </FormField>
            </div>
            <FormField label="Class / Semester" required>
              <select
                required
                value={slotForm.classId || ''}
                onChange={(e) => setSlotForm((p) => ({ ...p, classId: e.target.value, sectionId: '' }))}
                className="ec-select"
              >
                <option value="">Select Class</option>
                {classes.map((c) => (
                  <option key={c.id} value={c.id}>
                    {c.name}
                  </option>
                ))}
              </select>
            </FormField>
            <FormField label="Section / Batch">
              <select
                value={slotForm.sectionId || ''}
                onChange={(e) => setSlotForm((p) => ({ ...p, sectionId: e.target.value }))}
                className="ec-select"
              >
                <option value="">All / Default</option>
                {sections
                  .filter((sec) => !slotForm.classId || sec.classId === slotForm.classId)
                  .map((sec) => (
                    <option key={sec.id} value={sec.id}>
                      {sec.name}
                    </option>
                  ))}
              </select>
            </FormField>
            <FormField label="Subject" required>
              <select
                required
                value={slotForm.subjectId || ''}
                onChange={(e) => setSlotForm((p) => ({ ...p, subjectId: e.target.value }))}
                className="ec-select"
              >
                <option value="">Select Subject</option>
                {subjects.map((sub) => (
                  <option key={sub.id} value={sub.id}>
                    {sub.code} · {sub.name}
                  </option>
                ))}
              </select>
            </FormField>
            <FormField label="Faculty">
              <select
                value={slotForm.facultyId || ''}
                onChange={(e) => setSlotForm((p) => ({ ...p, facultyId: e.target.value }))}
                className="ec-select"
              >
                <option value="">Select Faculty</option>
                {facultyList.map((f) => (
                  <option key={f.id} value={f.id}>
                    {f.firstName} {f.lastName}
                  </option>
                ))}
              </select>
            </FormField>
            <div className="flex justify-end gap-2.5 pt-4 border-t border-[var(--ec-border)]">
              <button
                type="button"
                onClick={() => setSlotModalOpen(false)}
                className="ec-btn-secondary"
              >
                Cancel
              </button>
              <button
                type="submit"
                disabled={savingSlot}
                className="ec-btn-primary"
              >
                {savingSlot ? 'Checking & Saving...' : 'Save Slot'}
              </button>
            </div>
          </form>
        </Modal>

        <ConfirmDialog
          open={Boolean(deleteSlot)}
          onClose={() => setDeleteSlot(null)}
          onConfirm={handleDeleteSlot}
          title="Delete Timetable Slot"
          description="Remove this scheduled period from the timetable?"
          confirmLabel="Delete"
          destructive
        />
      </div>
    );
  }

  // Attendance View (Staff marking OR Student/Parent viewing)
  if (!isStaff) {
    const presentCount = attendance.filter((a) => a.status === 'present').length;
    const pct = attendance.length > 0 ? Math.round((presentCount / attendance.length) * 100) : 0;
    return (
      <div className="space-y-6">
        <PageHeader
          eyebrow="Daily Operations"
          icon={CalendarCheck}
          title="Attendance Record"
          subtitle="View daily and subject-wise attendance logs."
          actions={
            canExport &&
            attendance.length > 0 && (
              <button
                type="button"
                onClick={() =>
                  exportToCsv(
                    'attendance_records',
                    ['Date', 'Student', 'Subject', 'Status', 'Remarks'],
                    attendance.map((a) => [
                      a.date,
                      a.targetName || a.targetId,
                      subjectMap.get(a.subjectId || '') || 'Daily',
                      a.status,
                      a.remarks || '',
                    ]),
                  )
                }
                className="ec-btn-secondary"
              >
                <Download className="w-4 h-4" />
                Export CSV
              </button>
            )
          }
        />
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
          <div className="lg:col-span-5 ec-card ec-tint-emerald p-5 flex items-center gap-5">
            <MetricRing percent={pct} size={68} strokeWidth={6} color="#10B981" />
            <div>
              <div className="text-[12px] font-semibold uppercase tracking-[0.06em] text-[#059669] dark:text-[#34D399]">Attendance Rate</div>
              <div className="text-[26px] font-bold font-display tracking-tight text-[var(--ec-text-primary)] tabular-nums mt-0.5">{pct}%</div>
              <div className="text-[13px] text-[var(--ec-text-secondary)] mt-0.5">
                {presentCount} present out of {attendance.length} logged sessions
              </div>
            </div>
          </div>
          <div className="lg:col-span-7 grid grid-cols-1 sm:grid-cols-2 gap-5">
            <StatCard accent="blue" label="Days Present" value={presentCount} icon={CalendarCheck} />
            <StatCard accent="purple" label="Total Sessions Logged" value={attendance.length} icon={Clock} />
          </div>
        </div>
        {attendance.length === 0 ? (
          <EmptyState
            icon={CalendarCheck}
            title="No attendance records yet"
            description="Attendance entries marked by teachers will appear here."
          />
        ) : (
          <div className="ec-card overflow-hidden">
            <div className="px-4 sm:px-5 py-3 border-b border-[var(--ec-border)] bg-[var(--ec-surface-elevated)] flex items-center justify-between gap-3 no-print">
              <span className="text-[13px] font-medium text-[var(--ec-text-secondary)] tabular-nums">
                {attendance.length} attendance {attendance.length === 1 ? 'record' : 'records'}
              </span>
              <CsvExportButton
                onClick={() =>
                  exportToCsv(
                    'my_attendance_records',
                    ['Date', 'Student', 'Subject', 'Status', 'Remarks'],
                    attendance.map((a) => [
                      a.date,
                      a.targetName || '—',
                      subjectMap.get(a.subjectId || '') || 'Daily',
                      a.status,
                      a.remarks || '',
                    ]),
                  )
                }
              />
            </div>
            <div className="overflow-x-auto">
              <table className="ec-table">
                <thead className="ec-thead">
                  <tr>
                    <th className="ec-th">Date</th>
                    <th className="ec-th">Student</th>
                    <th className="ec-th">Subject</th>
                    <th className="ec-th">Status</th>
                    <th className="ec-th">Remarks</th>
                  </tr>
                </thead>
                <tbody className="ec-tbody">
                  {attendance.map((a) => (
                    <tr key={a.id} className="ec-tr">
                      <td className="ec-td">{formatDate(a.date)}</td>
                      <td className="ec-td font-medium text-[var(--ec-text-primary)]">{a.targetName || '—'}</td>
                      <td className="ec-td">{subjectMap.get(a.subjectId || '') || 'Daily'}</td>
                      <td className="ec-td"><StatusBadge status={a.status} /></td>
                      <td className="ec-td text-[var(--ec-text-secondary)]">{a.remarks || '—'}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}
      </div>
    );
  }

  const rowsToMark = attMode === 'student' ? targetStudents : employees;
  let livePresent = 0;
  let liveAbsent = 0;
  let liveLate = 0;
  let liveOther = 0;
  rowsToMark.forEach((item) => {
    const existing = existingDayMap.get(item.id);
    const st = draftStatuses[item.id] || existing?.status || 'present';
    if (st === 'present') livePresent += 1;
    else if (st === 'absent') liveAbsent += 1;
    else if (st === 'late') liveLate += 1;
    else liveOther += 1;
  });
  const livePresentPct = rowsToMark.length > 0 ? Math.round((livePresent / rowsToMark.length) * 100) : 0;

  return (
    <div className="space-y-6">
      <PageHeader
        eyebrow="Daily Operations"
        icon={CalendarCheck}
        title="Attendance Management"
        subtitle="Mark daily, class, subject, or employee attendance with bulk controls and exportable reports."
        actions={
          <>
            {canExport && (
              <button
                type="button"
                onClick={() =>
                  exportToCsv(
                    `attendance_${attDate}`,
                    ['Date', 'Type', 'Name', 'Class', 'Subject', 'Status', 'Remarks'],
                    attendance
                      .filter((a) => a.date === attDate)
                      .map((a) => [
                        a.date,
                        a.targetType,
                        a.targetName || a.targetId,
                        classMap.get(a.classId || '') || '',
                        subjectMap.get(a.subjectId || '') || 'Daily',
                        a.status,
                        a.remarks || '',
                      ]),
                  )
                }
                className="ec-btn-secondary"
              >
                <Download className="w-4 h-4" />
                Export CSV
              </button>
            )}
            <button
              type="button"
              onClick={() => window.print()}
              className="ec-btn-secondary"
            >
              <Printer className="w-4 h-4" />
              Print Report
            </button>
          </>
        }
      />

      {rowsToMark.length > 0 && (
        <div className="ec-card ec-tint-emerald p-5 no-print">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-5">
            <div className="flex items-center gap-4">
              <MetricRing percent={livePresentPct} size={60} strokeWidth={6} color="#10B981" />
              <div>
                <div className="text-[11.5px] font-semibold uppercase tracking-[0.06em] text-[#059669] dark:text-[#34D399]">
                  Session Attendance Pulse · {formatDate(attDate)}
                </div>
                <div className="text-[20px] font-bold font-display tracking-tight text-[var(--ec-text-primary)] tabular-nums mt-0.5">
                  {livePresent} of {rowsToMark.length} Present
                </div>
                <div className="text-[13px] text-[var(--ec-text-secondary)]">
                  {Object.keys(draftStatuses).length > 0
                    ? `${Object.keys(draftStatuses).length} unsaved changes ready`
                    : `${existingDayMap.size} saved records for selection`}
                </div>
              </div>
            </div>
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 border-t sm:border-t-0 sm:border-l border-[var(--ec-border)] pt-4 sm:pt-0 sm:pl-6">
              <div className="px-3 py-2 rounded-[10px] ec-tint-emerald border">
                <div className="text-[11.5px] font-semibold text-[#059669] dark:text-[#34D399]">Present</div>
                <div className="text-[18px] font-bold font-display text-emerald-600 dark:text-emerald-400 tabular-nums mt-0.5">{livePresent}</div>
              </div>
              <div className="px-3 py-2 rounded-[10px] ec-tint-coral border">
                <div className="text-[11.5px] font-semibold text-[#DC2626] dark:text-[#FCA5A5]">Absent</div>
                <div className="text-[18px] font-bold font-display text-rose-600 dark:text-rose-400 tabular-nums mt-0.5">{liveAbsent}</div>
              </div>
              <div className="px-3 py-2 rounded-[10px] ec-tint-orange border">
                <div className="text-[11.5px] font-semibold text-[#D97706] dark:text-[#FBBF24]">Late</div>
                <div className="text-[18px] font-bold font-display text-amber-600 dark:text-amber-400 tabular-nums mt-0.5">{liveLate}</div>
              </div>
              <div className="px-3 py-2 rounded-[10px] ec-tint-blue border">
                <div className="text-[11.5px] font-semibold text-[#2954D9] dark:text-[#7EB2FF]">Leave / Off</div>
                <div className="text-[18px] font-bold font-display text-[var(--ec-text-primary)] tabular-nums mt-0.5">{liveOther}</div>
              </div>
            </div>
          </div>
        </div>
      )}

      <SectionCard className="no-print">
        <div className="space-y-4">
          <div className="flex flex-wrap items-center gap-3">
            {isAdminMgr && (
              <Tabs
                value={attMode}
                onChange={(mode) => {
                  setAttMode(mode);
                  setDraftStatuses({});
                }}
                items={[
                  { key: 'student', label: 'Student Attendance' },
                  { key: 'employee', label: 'Faculty & Staff' },
                ]}
              />
            )}

            <div className="w-full sm:w-48">
              <input
                type="date"
                value={attDate}
                onChange={(e) => {
                  setAttDate(e.target.value);
                  setDraftStatuses({});
                }}
                className="ec-input"
              />
            </div>

            {attMode === 'student' && (
              <>
                <div className="w-full sm:w-48">
                  <select
                    value={attClassId}
                    onChange={(e) => {
                      setAttClassId(e.target.value);
                      setAttSectionId('');
                    }}
                    className="ec-select"
                  >
                    <option value="">All Classes</option>
                    {classes.map((c) => (
                      <option key={c.id} value={c.id}>
                        {c.name}
                      </option>
                    ))}
                  </select>
                </div>
                <div className="w-full sm:w-44">
                  <select
                    value={attSectionId}
                    onChange={(e) => setAttSectionId(e.target.value)}
                    className="ec-select"
                  >
                    <option value="">All Sections</option>
                    {sections
                      .filter((sec) => !attClassId || sec.classId === attClassId)
                      .map((sec) => (
                        <option key={sec.id} value={sec.id}>
                          {sec.name}
                        </option>
                      ))}
                  </select>
                </div>
                <div className="w-full sm:w-64">
                  <select
                    value={attSubjectId}
                    onChange={(e) => setAttSubjectId(e.target.value)}
                    className="ec-select"
                  >
                    <option value="">Daily / Homeroom Attendance</option>
                    {subjects
                      .filter((sub) => !attClassId || sub.classId === attClassId)
                      .map((sub) => (
                        <option key={sub.id} value={sub.id}>
                          {sub.code} · {sub.name}
                        </option>
                      ))}
                  </select>
                </div>
              </>
            )}
          </div>

          {canCreate && rowsToMark.length > 0 && (
            <div className="flex flex-wrap items-center justify-between gap-3 pt-4 border-t border-[var(--ec-border)]">
              <div className="flex flex-wrap items-center gap-2">
                <span className="text-[13.5px] font-medium text-[var(--ec-text-secondary)] mr-1">Bulk Mark:</span>
                {(['present', 'absent', 'late', 'leave', 'holiday'] as const).map((st) => {
                  const bulkTone =
                    st === 'present'
                      ? 'bg-emerald-50 hover:bg-emerald-100 text-emerald-800 border-emerald-200 dark:bg-emerald-500/15 dark:hover:bg-emerald-500/25 dark:text-emerald-300 dark:border-emerald-500/30'
                      : st === 'absent'
                        ? 'bg-rose-50 hover:bg-rose-100 text-rose-800 border-rose-200 dark:bg-rose-500/15 dark:hover:bg-rose-500/25 dark:text-rose-300 dark:border-rose-500/30'
                        : st === 'late'
                          ? 'bg-amber-50 hover:bg-amber-100 text-amber-800 border-amber-200 dark:bg-amber-500/15 dark:hover:bg-amber-500/25 dark:text-amber-300 dark:border-amber-500/30'
                          : st === 'leave'
                            ? 'bg-indigo-50 hover:bg-indigo-100 text-indigo-800 border-indigo-200 dark:bg-indigo-500/15 dark:hover:bg-indigo-500/25 dark:text-indigo-300 dark:border-indigo-500/30'
                            : 'bg-[var(--ec-surface-elevated)] hover:bg-[var(--ec-surface-subtle)] text-[var(--ec-text-secondary)] border-[var(--ec-border-strong)]';
                  return (
                    <button
                      key={st}
                      type="button"
                      onClick={() => setBulkStatus(st)}
                      className={`px-3 py-1.5 text-[13.5px] font-medium capitalize border rounded-[8px] transition-colors ${bulkTone}`}
                    >
                      All {st}
                    </button>
                  );
                })}
              </div>
              <button
                type="button"
                disabled={savingAtt}
                onClick={handleSaveAttendance}
                className="ec-btn-primary"
              >
                <Check className="w-4 h-4" />
                {savingAtt ? 'Saving...' : 'Save Attendance'}
              </button>
            </div>
          )}
        </div>
      </SectionCard>

      {rowsToMark.length === 0 ? (
        <EmptyState
          icon={CalendarCheck}
          title={attMode === 'student' ? 'No active students found' : 'No employees found'}
          description="Add active records or adjust the selected class/section filter."
        />
      ) : (
        <div className="ec-card overflow-hidden print-surface">
          <div className="px-4 sm:px-5 py-3 border-b border-[var(--ec-border)] bg-[var(--ec-surface-elevated)] flex flex-wrap items-center justify-between gap-3 no-print">
            <span className="text-[13px] font-medium text-[var(--ec-text-secondary)] tabular-nums">
              {attMode === 'student' ? 'Student Roster' : 'Faculty & Staff Roster'} · {rowsToMark.length}{' '}
              {rowsToMark.length === 1 ? 'entry' : 'entries'} ({formatDate(attDate)})
            </span>
            {canExport && (
              <CsvExportButton
                onClick={() =>
                  exportToCsv(
                    `attendance_${attMode}_${attDate}`,
                    ['ID / Code', 'Name', 'Date', 'Subject', 'Status', 'Remarks'],
                    rowsToMark.map((item) => {
                      const existing = existingDayMap.get(item.id);
                      const currentStatus = draftStatuses[item.id] || existing?.status || 'present';
                      const currentRemarks = draftRemarks[item.id] ?? existing?.remarks ?? '';
                      const code = 'studentCode' in item ? item.studentCode : item.employeeCode;
                      return [
                        code,
                        `${item.firstName} ${item.lastName}`,
                        attDate,
                        attMode === 'student' ? subjectMap.get(attSubjectId) || 'Daily / Homeroom' : 'Staff Shift',
                        currentStatus,
                        currentRemarks,
                      ];
                    }),
                  )
                }
              />
            )}
          </div>
          <div className="overflow-x-auto">
            <table className="ec-table">
              <thead className="ec-thead">
                <tr>
                  <th className="ec-th">ID / Code</th>
                  <th className="ec-th">Name</th>
                  <th className="ec-th">Status</th>
                  <th className="ec-th">Remarks</th>
                </tr>
              </thead>
              <tbody className="ec-tbody">
                {rowsToMark.map((item) => {
                  const existing = existingDayMap.get(item.id);
                  const currentStatus = draftStatuses[item.id] || existing?.status || 'present';
                  const currentRemarks = draftRemarks[item.id] ?? existing?.remarks ?? '';
                  const code = 'studentCode' in item ? item.studentCode : item.employeeCode;
                  return (
                    <tr key={item.id} className="ec-tr">
                      <td className="ec-td font-mono text-[13px] text-[var(--ec-text-secondary)]">{code}</td>
                      <td className="ec-td font-medium text-[var(--ec-text-primary)]">
                        {item.firstName} {item.lastName}
                      </td>
                      <td className="ec-td">
                        <div className="flex flex-wrap gap-1.5">
                          {(['present', 'absent', 'late', 'leave', 'holiday'] as const).map((st) => (
                            <button
                              key={st}
                              type="button"
                              disabled={!canCreate}
                              onClick={() => setDraftStatuses((p) => ({ ...p, [item.id]: st }))}
                              className={`px-3 py-1.5 text-[13px] font-medium capitalize rounded-[8px] border transition-colors ${
                                currentStatus === st
                                  ? st === 'present'
                                    ? 'bg-emerald-600 border-emerald-600 text-white shadow-sm'
                                    : st === 'absent'
                                      ? 'bg-rose-600 border-rose-600 text-white shadow-sm'
                                      : st === 'late'
                                        ? 'bg-amber-600 border-amber-600 text-white shadow-sm'
                                        : st === 'leave'
                                          ? 'bg-indigo-600 border-indigo-600 text-white shadow-sm'
                                          : 'bg-slate-600 border-slate-600 text-white shadow-sm'
                                  : 'bg-[var(--ec-surface-muted)] border-[var(--ec-border)] text-[var(--ec-text-secondary)] hover:bg-[var(--ec-surface-elevated)] hover:text-[var(--ec-text-primary)]'
                              }`}
                            >
                              {st}
                            </button>
                          ))}
                        </div>
                      </td>
                      <td className="ec-td">
                        <input
                          type="text"
                          disabled={!canCreate}
                          value={currentRemarks}
                          onChange={(e) => setDraftRemarks((p) => ({ ...p, [item.id]: e.target.value }))}
                          placeholder="Optional note..."
                          className="ec-input max-w-xs py-1.5 text-[14px]"
                        />
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  );
}
