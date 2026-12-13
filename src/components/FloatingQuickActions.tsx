import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  ArrowUpRight,
  Command,
  CreditCard,
  GraduationCap,
  Plus,
  Search,
  X,
  Zap,
} from 'lucide-react';
import { useApp } from '../contexts/AppContext';
import { createNotificationForUser, saveInstDoc, writeAuditLog } from '../lib/db';
import { formatUserFriendlyError } from '../lib/firestore-error';
import { formatCurrency, generateId, nowIso, todayDateStr } from '../utils/format';
import { FormField, Modal } from './ui/Primitives';
import type { Student, StudentFee } from '../types';

export function FloatingQuickActions({ onOpenSearch }: { onOpenSearch: () => void }) {
  const {
    institution,
    member,
    userAccount,
    activeYearId,
    can,
    pushToast,
    setActiveModule,
    setSelectedStudentIdForProfile,
    academicYears,
    classes,
    sections,
    students,
    feeCategories,
    feeStructures,
  } = useApp();

  const canCreateStudent = can('students', 'create');
  const canCreateFee = can('fees', 'create');

  const [menuOpen, setMenuOpen] = useState(false);
  const [studentModalOpen, setStudentModalOpen] = useState(false);
  const [feeModalOpen, setFeeModalOpen] = useState(false);
  const [saving, setSaving] = useState(false);
  const containerRef = useRef<HTMLDivElement>(null);

  // Quick Student state
  const [stuCode, setStuCode] = useState('');
  const [stuFirstName, setStuFirstName] = useState('');
  const [stuLastName, setStuLastName] = useState('');
  const [stuRollNo, setStuRollNo] = useState('');
  const [stuYearId, setStuYearId] = useState('');
  const [stuClassId, setStuClassId] = useState('');
  const [stuSectionId, setStuSectionId] = useState('');
  const [stuEmail, setStuEmail] = useState('');
  const [stuPhone, setStuPhone] = useState('');
  const [stuGuardianName, setStuGuardianName] = useState('');
  const [stuGuardianPhone, setStuGuardianPhone] = useState('');
  const [stuStatus, setStuStatus] = useState<Student['status']>('active');

  // Quick Fee Invoice state
  const [feeTargetMode, setFeeTargetMode] = useState<'individual' | 'bulk_class'>('individual');
  const [feeStudentId, setFeeStudentId] = useState('');
  const [feeClassId, setFeeClassId] = useState('');
  const [feeSource, setFeeSource] = useState<'structure' | 'custom'>('structure');
  const [feeStructureId, setFeeStructureId] = useState('');
  const [feeCategoryId, setFeeCategoryId] = useState('');
  const [feeTitle, setFeeTitle] = useState('');
  const [feeAmount, setFeeAmount] = useState('');
  const [feeDiscount, setFeeDiscount] = useState('0');
  const [feeDueDate, setFeeDueDate] = useState(todayDateStr());

  const classMap = useMemo(() => new Map(classes.map((c) => [c.id, c.name])), [classes]);
  const activeStudents = useMemo(
    () => students.filter((s) => !s.isDeleted && s.status === 'active'),
    [students],
  );
  const currency = institution?.currency || 'USD';

  useEffect(() => {
    if (!menuOpen) return;
    const handlePointerDown = (e: MouseEvent) => {
      if (containerRef.current && !containerRef.current.contains(e.target as Node)) {
        setMenuOpen(false);
      }
    };
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setMenuOpen(false);
      }
    };
    document.addEventListener('mousedown', handlePointerDown);
    document.addEventListener('keydown', handleKeyDown);
    return () => {
      document.removeEventListener('mousedown', handlePointerDown);
      document.removeEventListener('keydown', handleKeyDown);
    };
  }, [menuOpen]);

  if (!institution || (!canCreateStudent && !canCreateFee)) {
    return null;
  }

  const openQuickStudent = () => {
    setMenuOpen(false);
    setStuCode(`STU-${Date.now().toString().slice(-6)}`);
    setStuFirstName('');
    setStuLastName('');
    setStuRollNo('');
    setStuYearId(activeYearId || academicYears.find((y) => y.isCurrent)?.id || '');
    setStuClassId('');
    setStuSectionId('');
    setStuEmail('');
    setStuPhone('');
    setStuGuardianName('');
    setStuGuardianPhone('');
    setStuStatus('active');
    setStudentModalOpen(true);
  };

  const openQuickFee = () => {
    setMenuOpen(false);
    const hasStructures = feeStructures.length > 0;
    const firstStruct = feeStructures[0];
    setFeeTargetMode('individual');
    setFeeStudentId('');
    setFeeClassId('');
    setFeeSource(hasStructures ? 'structure' : 'custom');
    setFeeStructureId(firstStruct?.id || '');
    setFeeCategoryId(firstStruct?.categoryId || feeCategories[0]?.id || '');
    setFeeTitle(firstStruct?.name || '');
    setFeeAmount(firstStruct ? String(firstStruct.amount) : '');
    setFeeDiscount('0');
    setFeeDueDate(firstStruct?.dueDate || todayDateStr());
    setFeeModalOpen(true);
  };

  const handleSelectStructure = (structId: string) => {
    setFeeStructureId(structId);
    const s = feeStructures.find((item) => item.id === structId);
    if (s) {
      setFeeCategoryId(s.categoryId);
      setFeeTitle(s.name);
      setFeeAmount(String(s.amount));
      if (s.dueDate) setFeeDueDate(s.dueDate);
    }
  };

  const handleCreateStudent = async (openDirectoryAfter = false) => {
    if (!institution || !userAccount) return;
    if (!stuCode.trim() || !stuFirstName.trim() || !stuLastName.trim()) {
      pushToast('error', 'Student code, first name, and last name are required.');
      return;
    }

    const duplicate = students.find(
      (s) => s.studentCode.toLowerCase() === stuCode.trim().toLowerCase(),
    );
    if (duplicate) {
      pushToast('error', `Student ID "${stuCode.trim()}" already exists.`);
      return;
    }

    setSaving(true);
    try {
      const ts = nowIso();
      const id = generateId('stu');
      const payload: Omit<Student, 'id'> = {
        institutionId: institution.id,
        studentCode: stuCode.trim(),
        rollNumber: stuRollNo.trim() || undefined,
        firstName: stuFirstName.trim(),
        lastName: stuLastName.trim(),
        email: stuEmail.trim() || undefined,
        phone: stuPhone.trim() || undefined,
        admissionDate: todayDateStr(),
        academicYearId: stuYearId || undefined,
        classId: stuClassId || undefined,
        sectionId: stuSectionId || undefined,
        status: stuStatus,
        guardianName: stuGuardianName.trim() || undefined,
        guardianPhone: stuGuardianPhone.trim() || undefined,
        disciplineRecords: [],
        isDeleted: false,
        createdAt: ts,
        updatedAt: ts,
      };
      await saveInstDoc(institution.id, 'students', id, payload, true);
      await writeAuditLog(institution.id, {
        userUid: userAccount.uid,
        userRole: member?.role,
        action: 'create',
        module: 'students',
        recordId: id,
        summary: `Quick-enrolled student ${payload.firstName} ${payload.lastName} (${payload.studentCode})`,
      });
      pushToast('success', `${payload.firstName} ${payload.lastName} enrolled successfully.`);
      setStudentModalOpen(false);
      if (openDirectoryAfter) {
        setSelectedStudentIdForProfile(id);
        setActiveModule('students');
      }
    } catch (err) {
      pushToast('error', formatUserFriendlyError(err, 'Failed to enroll student.'));
    } finally {
      setSaving(false);
    }
  };

  const handleCreateFee = async (openFeesAfter = false) => {
    if (!institution || !userAccount) return;

    const structure = feeSource === 'structure' ? feeStructures.find((s) => s.id === feeStructureId) : undefined;
    const category = feeCategories.find((c) => c.id === (structure?.categoryId || feeCategoryId));
    const resolvedTitle = (structure?.name || feeTitle).trim();
    const rawAmount = structure ? structure.amount : Number(feeAmount);

    if (!resolvedTitle) {
      pushToast('error', 'Please select a fee structure or enter a fee title.');
      return;
    }
    if (!Number.isFinite(rawAmount) || rawAmount <= 0) {
      pushToast('error', 'Fee amount must be greater than zero.');
      return;
    }

    const targetList =
      feeTargetMode === 'individual'
        ? activeStudents.filter((s) => s.id === feeStudentId)
        : activeStudents.filter((s) => s.classId === feeClassId);

    if (targetList.length === 0) {
      pushToast('error', 'Select a valid active student or class with active students.');
      return;
    }

    const discount = Math.max(0, Number(feeDiscount || 0));
    const balance = Math.max(0, Number((rawAmount - discount).toFixed(2)));
    setSaving(true);
    try {
      const ts = nowIso();
      for (const stu of targetList) {
        const id = generateId('fee');
        const invNum = `INV-${Date.now().toString().slice(-6)}-${Math.floor(Math.random() * 90 + 10)}`;
        const payload: Omit<StudentFee, 'id'> = {
          institutionId: institution.id,
          invoiceNumber: invNum,
          academicYearId: activeYearId || undefined,
          studentId: stu.id,
          studentName: `${stu.firstName} ${stu.lastName}`,
          studentUserUid: stu.userUid || undefined,
          parentUserUid: stu.parentUid || undefined,
          classId: stu.classId,
          categoryId: structure?.categoryId || category?.id || 'general',
          categoryName: structure?.categoryName || category?.name || 'Tuition & Fees',
          title: resolvedTitle,
          amount: rawAmount,
          discountAmount: discount,
          lateFeeAmount: 0,
          paidAmount: 0,
          balanceAmount: balance,
          dueDate: feeDueDate || structure?.dueDate || undefined,
          status: balance === 0 ? 'waived' : 'unpaid',
          createdAt: ts,
          updatedAt: ts,
        };
        await saveInstDoc(institution.id, 'student_fees', id, payload, true);
        if (stu.userUid) {
          await createNotificationForUser(institution.id, {
            recipientUid: stu.userUid,
            type: 'fee_due',
            title: `New Fee Invoice: ${resolvedTitle}`,
            message: `Invoice ${invNum} for ${formatCurrency(balance, currency)} is due ${feeDueDate || 'soon'}.`,
            linkModule: 'fees',
          });
        }
      }
      await writeAuditLog(institution.id, {
        userUid: userAccount.uid,
        userRole: member?.role,
        action: 'create',
        module: 'fees',
        summary: `Quick-generated "${resolvedTitle}" invoice(s) for ${targetList.length} student(s)`,
      });
      pushToast('success', `Created ${targetList.length} fee invoice${targetList.length === 1 ? '' : 's'}.`);
      setFeeModalOpen(false);
      if (openFeesAfter) {
        setActiveModule('fees');
      }
    } catch (err) {
      pushToast('error', formatUserFriendlyError(err, 'Failed to create fee invoice.'));
    } finally {
      setSaving(false);
    }
  };

  const previewAmount =
    feeSource === 'structure'
      ? feeStructures.find((s) => s.id === feeStructureId)?.amount ?? 0
      : Number(feeAmount || 0);
  const previewDiscount = Math.max(0, Number(feeDiscount || 0));
  const previewNet = Math.max(0, previewAmount - previewDiscount);

  return (
    <>
      {/* Floating Bottom-Right Quick Actions Command Menu */}
      <div ref={containerRef} className="fixed bottom-5 right-5 z-40 no-print flex flex-col items-end gap-3">
        {menuOpen && (
          <div
            role="menu"
            aria-label="Quick creation commands"
            className="ec-dropdown-enter w-[308px] sm:w-[336px] bg-[var(--ec-surface)] border border-[var(--ec-border-strong)] rounded-[15px] shadow-[0_20px_44px_-10px_rgba(15,23,42,0.28)] dark:shadow-[0_22px_52px_-10px_rgba(2,5,14,0.85)] overflow-hidden"
          >
            <div className="px-4 py-3 border-b border-[var(--ec-border)] bg-[var(--ec-surface-elevated)] flex items-center justify-between gap-2">
              <div className="flex items-center gap-2">
                <span className="w-6 h-6 rounded-[7px] bg-gradient-to-br from-[#3867F4] to-[#6554E8] text-white flex items-center justify-center">
                  <Zap className="w-3.5 h-3.5" />
                </span>
                <div>
                  <div className="text-[13.5px] font-semibold text-[var(--ec-text-primary)] leading-tight">
                    Quick Command Menu
                  </div>
                  <div className="text-[11.5px] text-[var(--ec-text-muted)] leading-tight mt-0.5">
                    Create records from anywhere
                  </div>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setMenuOpen(false)}
                className="p-1 text-[var(--ec-text-muted)] hover:text-[var(--ec-text-primary)] rounded-[6px] hover:bg-[var(--ec-surface-muted)] transition-colors"
                aria-label="Close command menu"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="p-2 space-y-1.5">
              {canCreateStudent && (
                <button
                  type="button"
                  role="menuitem"
                  onClick={openQuickStudent}
                  className="w-full flex items-center justify-between gap-3 p-2.5 rounded-[11px] hover:bg-[var(--ec-surface-elevated)] border border-transparent hover:border-[var(--ec-border)] transition-all text-left group"
                >
                  <div className="flex items-center gap-3 min-w-0">
                    <div className="w-9 h-9 rounded-[10px] bg-gradient-to-br from-[#3867F4] to-[#38BDF8] text-white flex items-center justify-center shrink-0 shadow-sm shadow-[#3867F4]/25">
                      <GraduationCap className="w-4.5 h-4.5" />
                    </div>
                    <div className="min-w-0">
                      <div className="text-[13.5px] font-semibold text-[var(--ec-text-primary)] truncate">
                        New Student Enrollment
                      </div>
                      <div className="text-[12px] text-[var(--ec-text-secondary)] truncate">
                        Instant profile &amp; class assignment
                      </div>
                    </div>
                  </div>
                  <ArrowUpRight className="w-4 h-4 text-[var(--ec-text-muted)] group-hover:text-[#3867F4] shrink-0 transition-colors" />
                </button>
              )}

              {canCreateFee && (
                <button
                  type="button"
                  role="menuitem"
                  onClick={openQuickFee}
                  className="w-full flex items-center justify-between gap-3 p-2.5 rounded-[11px] hover:bg-[var(--ec-surface-elevated)] border border-transparent hover:border-[var(--ec-border)] transition-all text-left group"
                >
                  <div className="flex items-center gap-3 min-w-0">
                    <div className="w-9 h-9 rounded-[10px] bg-gradient-to-br from-[#F59E0B] to-[#F97370] text-white flex items-center justify-center shrink-0 shadow-sm shadow-[#F59E0B]/25">
                      <CreditCard className="w-4.5 h-4.5" />
                    </div>
                    <div className="min-w-0">
                      <div className="text-[13.5px] font-semibold text-[var(--ec-text-primary)] truncate">
                        Create Fee Invoice
                      </div>
                      <div className="text-[12px] text-[var(--ec-text-secondary)] truncate">
                        Generate student or class billing
                      </div>
                    </div>
                  </div>
                  <ArrowUpRight className="w-4 h-4 text-[var(--ec-text-muted)] group-hover:text-[#F59E0B] shrink-0 transition-colors" />
                </button>
              )}
            </div>

            <div className="px-3 py-2 border-t border-[var(--ec-border)] bg-[var(--ec-surface-elevated)] flex items-center justify-between gap-2">
              <button
                type="button"
                onClick={() => {
                  setMenuOpen(false);
                  onOpenSearch();
                }}
                className="inline-flex items-center gap-1.5 text-[12px] font-medium text-[var(--ec-text-secondary)] hover:text-[var(--ec-text-primary)] transition-colors"
              >
                <Search className="w-3.5 h-3.5" />
                <span>Global Search</span>
              </button>
              <span className="inline-flex items-center gap-1 text-[11px] font-mono text-[var(--ec-text-muted)]">
                <Command className="w-3 h-3" />
                Ctrl+K
              </span>
            </div>
          </div>
        )}

        <button
          type="button"
          onClick={() => setMenuOpen((prev) => !prev)}
          aria-expanded={menuOpen}
          aria-label="Open quick actions command menu"
          className="inline-flex items-center gap-2 h-11 sm:h-12 px-3.5 sm:px-4 rounded-[14px] text-white font-semibold text-[13.5px] shadow-[0_12px_28px_-6px_rgba(56,103,244,0.52)] hover:shadow-[0_16px_32px_-6px_rgba(56,103,244,0.65)] transition-all duration-150 hover:-translate-y-0.5 focus:outline-none focus-visible:ring-2 focus-visible:ring-offset-2 focus-visible:ring-[#3867F4] whitespace-nowrap shrink-0"
          style={{
            background: menuOpen
              ? 'linear-gradient(135deg, #1E293B 0%, #334155 100%)'
              : 'linear-gradient(135deg, #3867F4 0%, #6554E8 55%, #8B5CF6 100%)',
          }}
        >
          {menuOpen ? (
            <>
              <X className="w-4.5 h-4.5 shrink-0" />
              <span className="hidden sm:inline">Close Menu</span>
            </>
          ) : (
            <>
              <Plus className="w-4.5 h-4.5 shrink-0" />
              <span className="hidden sm:inline">Quick Actions</span>
            </>
          )}
        </button>
      </div>

      {/* Instant Student Enrollment Modal */}
      <Modal
        open={studentModalOpen}
        onClose={() => setStudentModalOpen(false)}
        title="Quick Student Enrollment"
        subtitle="Create an active student record without leaving your current workspace."
        size="lg"
        footer={
          <div className="flex flex-wrap items-center justify-end gap-2.5">
            <button
              type="button"
              onClick={() => setStudentModalOpen(false)}
              className="ec-btn-secondary"
            >
              Cancel
            </button>
            <button
              type="button"
              disabled={saving}
              onClick={() => handleCreateStudent(true)}
              className="ec-btn-secondary"
            >
              Save &amp; View Profile
            </button>
            <button
              type="button"
              disabled={saving}
              onClick={() => handleCreateStudent(false)}
              className="ec-btn-primary"
            >
              <GraduationCap className="w-4 h-4" />
              {saving ? 'Enrolling...' : 'Enroll Student'}
            </button>
          </div>
        }
      >
        <form
          onSubmit={(e) => {
            e.preventDefault();
            handleCreateStudent(false);
          }}
          className="space-y-4"
        >
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <FormField label="Student ID" required>
              <input
                required
                value={stuCode}
                onChange={(e) => setStuCode(e.target.value)}
                className="ec-input font-mono"
              />
            </FormField>
            <FormField label="First Name" required>
              <input
                required
                autoFocus
                value={stuFirstName}
                onChange={(e) => setStuFirstName(e.target.value)}
                placeholder="e.g. Aarav"
                className="ec-input"
              />
            </FormField>
            <FormField label="Last Name" required>
              <input
                required
                value={stuLastName}
                onChange={(e) => setStuLastName(e.target.value)}
                placeholder="e.g. Sharma"
                className="ec-input"
              />
            </FormField>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <FormField label="Academic Year">
              <select
                value={stuYearId}
                onChange={(e) => setStuYearId(e.target.value)}
                className="ec-select"
              >
                <option value="">Select Year</option>
                {academicYears.map((y) => (
                  <option key={y.id} value={y.id}>
                    {y.name}
                  </option>
                ))}
              </select>
            </FormField>
            <FormField label="Class / Semester">
              <select
                value={stuClassId}
                onChange={(e) => {
                  setStuClassId(e.target.value);
                  setStuSectionId('');
                }}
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
                value={stuSectionId}
                onChange={(e) => setStuSectionId(e.target.value)}
                className="ec-select"
              >
                <option value="">Select Section</option>
                {sections
                  .filter((sec) => !stuClassId || sec.classId === stuClassId)
                  .map((sec) => (
                    <option key={sec.id} value={sec.id}>
                      {sec.name}
                    </option>
                  ))}
              </select>
            </FormField>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <FormField label="Roll Number">
              <input
                value={stuRollNo}
                onChange={(e) => setStuRollNo(e.target.value)}
                placeholder="Optional"
                className="ec-input font-mono"
              />
            </FormField>
            <FormField label="Email">
              <input
                type="email"
                value={stuEmail}
                onChange={(e) => setStuEmail(e.target.value)}
                placeholder="student@domain.edu"
                className="ec-input"
              />
            </FormField>
            <FormField label="Phone">
              <input
                value={stuPhone}
                onChange={(e) => setStuPhone(e.target.value)}
                placeholder="Optional"
                className="ec-input"
              />
            </FormField>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <FormField label="Guardian Name">
              <input
                value={stuGuardianName}
                onChange={(e) => setStuGuardianName(e.target.value)}
                placeholder="Parent or guardian"
                className="ec-input"
              />
            </FormField>
            <FormField label="Guardian Phone">
              <input
                value={stuGuardianPhone}
                onChange={(e) => setStuGuardianPhone(e.target.value)}
                placeholder="Contact number"
                className="ec-input"
              />
            </FormField>
            <FormField label="Status">
              <select
                value={stuStatus}
                onChange={(e) => setStuStatus(e.target.value as Student['status'])}
                className="ec-select"
              >
                <option value="active">Active</option>
                <option value="inactive">Inactive</option>
              </select>
            </FormField>
          </div>
          <button type="submit" className="hidden" aria-hidden="true" />
        </form>
      </Modal>

      {/* Instant Fee Invoice Modal */}
      <Modal
        open={feeModalOpen}
        onClose={() => setFeeModalOpen(false)}
        title="Quick Fee Invoice"
        subtitle="Issue a tuition or custom fee invoice immediately from anywhere."
        size="lg"
        footer={
          <div className="flex flex-wrap items-center justify-end gap-2.5">
            <button
              type="button"
              onClick={() => setFeeModalOpen(false)}
              className="ec-btn-secondary"
            >
              Cancel
            </button>
            <button
              type="button"
              disabled={saving}
              onClick={() => handleCreateFee(true)}
              className="ec-btn-secondary"
            >
              Create &amp; Open Fees
            </button>
            <button
              type="button"
              disabled={saving}
              onClick={() => handleCreateFee(false)}
              className="ec-btn-primary"
            >
              <CreditCard className="w-4 h-4" />
              {saving ? 'Generating...' : 'Generate Invoice'}
            </button>
          </div>
        }
      >
        <form
          onSubmit={(e) => {
            e.preventDefault();
            handleCreateFee(false);
          }}
          className="space-y-4"
        >
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <FormField label="Target Scope">
              <div className="grid grid-cols-2 gap-1.5 p-1 bg-[var(--ec-surface-muted)] rounded-[10px] border border-[var(--ec-border)]">
                <button
                  type="button"
                  onClick={() => setFeeTargetMode('individual')}
                  className={`py-2 px-3 text-[13px] font-medium rounded-[8px] transition-colors ${
                    feeTargetMode === 'individual'
                      ? 'bg-[var(--ec-surface)] text-[var(--ec-text-primary)] shadow-xs border border-[var(--ec-border)]'
                      : 'text-[var(--ec-text-secondary)] hover:text-[var(--ec-text-primary)] border border-transparent'
                  }`}
                >
                  Single Student
                </button>
                <button
                  type="button"
                  onClick={() => setFeeTargetMode('bulk_class')}
                  className={`py-2 px-3 text-[13px] font-medium rounded-[8px] transition-colors ${
                    feeTargetMode === 'bulk_class'
                      ? 'bg-[var(--ec-surface)] text-[var(--ec-text-primary)] shadow-xs border border-[var(--ec-border)]'
                      : 'text-[var(--ec-text-secondary)] hover:text-[var(--ec-text-primary)] border border-transparent'
                  }`}
                >
                  Entire Class
                </button>
              </div>
            </FormField>

            {feeTargetMode === 'individual' ? (
              <FormField label="Select Active Student" required>
                <select
                  required
                  value={feeStudentId}
                  onChange={(e) => setFeeStudentId(e.target.value)}
                  className="ec-select"
                >
                  <option value="">Choose student...</option>
                  {activeStudents.map((s) => (
                    <option key={s.id} value={s.id}>
                      {s.firstName} {s.lastName} ({s.studentCode})
                      {s.classId ? ` · ${classMap.get(s.classId) || ''}` : ''}
                    </option>
                  ))}
                </select>
              </FormField>
            ) : (
              <FormField label="Select Target Class" required>
                <select
                  required
                  value={feeClassId}
                  onChange={(e) => setFeeClassId(e.target.value)}
                  className="ec-select"
                >
                  <option value="">Choose class...</option>
                  {classes.map((c) => {
                    const count = activeStudents.filter((s) => s.classId === c.id).length;
                    return (
                      <option key={c.id} value={c.id}>
                        {c.name} ({count} active student{count === 1 ? '' : 's'})
                      </option>
                    );
                  })}
                </select>
              </FormField>
            )}
          </div>

          {feeStructures.length > 0 && (
            <FormField label="Fee Source">
              <div className="grid grid-cols-2 gap-1.5 p-1 bg-[var(--ec-surface-muted)] rounded-[10px] border border-[var(--ec-border)]">
                <button
                  type="button"
                  onClick={() => {
                    setFeeSource('structure');
                    if (!feeStructureId && feeStructures[0]) {
                      handleSelectStructure(feeStructures[0].id);
                    }
                  }}
                  className={`py-2 px-3 text-[13px] font-medium rounded-[8px] transition-colors ${
                    feeSource === 'structure'
                      ? 'bg-[var(--ec-surface)] text-[var(--ec-text-primary)] shadow-xs border border-[var(--ec-border)]'
                      : 'text-[var(--ec-text-secondary)] hover:text-[var(--ec-text-primary)] border border-transparent'
                  }`}
                >
                  Configured Fee Structure
                </button>
                <button
                  type="button"
                  onClick={() => setFeeSource('custom')}
                  className={`py-2 px-3 text-[13px] font-medium rounded-[8px] transition-colors ${
                    feeSource === 'custom'
                      ? 'bg-[var(--ec-surface)] text-[var(--ec-text-primary)] shadow-xs border border-[var(--ec-border)]'
                      : 'text-[var(--ec-text-secondary)] hover:text-[var(--ec-text-primary)] border border-transparent'
                  }`}
                >
                  Custom Fee Item
                </button>
              </div>
            </FormField>
          )}

          {feeSource === 'structure' && feeStructures.length > 0 ? (
            <FormField label="Fee Structure" required>
              <select
                required
                value={feeStructureId}
                onChange={(e) => handleSelectStructure(e.target.value)}
                className="ec-select"
              >
                <option value="">Select fee structure...</option>
                {feeStructures.map((fs) => (
                  <option key={fs.id} value={fs.id}>
                    {fs.name} · {formatCurrency(fs.amount, currency)} ({fs.categoryName || 'Fee'})
                  </option>
                ))}
              </select>
            </FormField>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
              <FormField label="Invoice Title" required className="sm:col-span-2">
                <input
                  required
                  value={feeTitle}
                  onChange={(e) => setFeeTitle(e.target.value)}
                  placeholder="e.g. Term 2 Tuition Fee"
                  className="ec-input"
                />
              </FormField>
              <FormField label="Amount" required>
                <input
                  type="number"
                  required
                  min={1}
                  step="0.01"
                  value={feeAmount}
                  onChange={(e) => setFeeAmount(e.target.value)}
                  placeholder="0.00"
                  className="ec-input font-mono"
                />
              </FormField>
              {feeCategories.length > 0 && (
                <FormField label="Fee Category" className="sm:col-span-3">
                  <select
                    value={feeCategoryId}
                    onChange={(e) => setFeeCategoryId(e.target.value)}
                    className="ec-select"
                  >
                    {feeCategories.map((fc) => (
                      <option key={fc.id} value={fc.id}>
                        {fc.name}
                      </option>
                    ))}
                  </select>
                </FormField>
              )}
            </div>
          )}

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <FormField label="Discount / Scholarship">
              <input
                type="number"
                min={0}
                step="0.01"
                value={feeDiscount}
                onChange={(e) => setFeeDiscount(e.target.value)}
                className="ec-input font-mono"
              />
            </FormField>
            <FormField label="Due Date">
              <input
                type="date"
                value={feeDueDate}
                onChange={(e) => setFeeDueDate(e.target.value)}
                className="ec-input"
              />
            </FormField>
          </div>

          <div className="p-3.5 rounded-[12px] ec-tint-orange border flex flex-wrap items-center justify-between gap-2">
            <span className="text-[13.5px] font-medium text-[var(--ec-text-secondary)]">
              Net Invoice Total per Student
            </span>
            <span className="text-[18px] font-bold font-display text-[var(--ec-text-primary)] tabular-nums">
              {formatCurrency(previewNet, currency)}
            </span>
          </div>
          <button type="submit" className="hidden" aria-hidden="true" />
        </form>
      </Modal>
    </>
  );
}
