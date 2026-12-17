import React, { useEffect, useMemo, useState } from 'react';
import {
  Area,
  AreaChart,
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  Line,
  LineChart,
  Pie,
  PieChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import { where } from 'firebase/firestore';
import {
  Activity,
  ArrowRight,
  Award,
  BookOpen,
  Briefcase,
  Building2,
  Calendar,
  CheckCircle2,
  CheckSquare,
  ClipboardCheck,
  CreditCard,
  FileText,
  GraduationCap,
  Layers,
  ListChecks,
  Megaphone,
  Plus,
  TrendingUp,
  UserCheck,
  Users,
} from 'lucide-react';
import { useApp } from '../contexts/AppContext';
import { subscribeInstCollection } from '../lib/db';
import {
  Avatar,
  EmptyState,
  MetricRing,
  SectionCard,
  Skeleton,
  StatCard,
  StatusBadge,
} from '../components/ui/Primitives';
import { formatCurrency, formatDate, todayDateStr } from '../utils/format';
import { ROLE_LABELS } from '../config/permissions';
import type { ExamMark } from '../types';

const CHART_PALETTE = [
  '#4361EE',
  '#8054E9',
  '#0DAD9B',
  '#06B6D4',
  '#10B981',
  '#F59E0B',
  '#F05D78',
  '#5B55E7',
];

type AnalyticsRange = '30d' | '90d' | '6m' | '1y' | 'all';

const RANGE_OPTIONS: { key: AnalyticsRange; label: string; days: number | null }[] = [
  { key: '30d', label: '30D', days: 30 },
  { key: '90d', label: '90D', days: 90 },
  { key: '6m', label: '6M', days: 180 },
  { key: '1y', label: '1Y', days: 365 },
  { key: 'all', label: 'All Time', days: null },
];

function getCutoffDateStr(range: AnalyticsRange): string | null {
  const opt = RANGE_OPTIONS.find((r) => r.key === range);
  if (!opt || opt.days === null) return null;
  const d = new Date();
  d.setDate(d.getDate() - opt.days);
  return d.toISOString().slice(0, 10);
}

function getGreeting(): string {
  const hr = new Date().getHours();
  if (hr < 12) return 'Good morning';
  if (hr < 17) return 'Good afternoon';
  return 'Good evening';
}

function ChartTooltip({
  active,
  payload,
  label,
  valueFormatter,
}: {
  active?: boolean;
  payload?: Array<{ name?: string; value?: number; color?: string }>;
  label?: string;
  valueFormatter?: (v: number) => string;
}) {
  if (!active || !payload || payload.length === 0) return null;
  return (
    <div className="rounded-[12px] border border-[var(--ec-border-strong)] bg-[var(--ec-surface)] px-4 py-3 shadow-xl text-[13.5px]">
      {label && (
        <div className="font-semibold text-[var(--ec-text-primary)] mb-1.5">{label}</div>
      )}
      {payload.map((entry, idx) => (
        <div key={idx} className="flex items-center gap-2.5 text-[var(--ec-text-secondary)]">
          <span
            className="w-2.5 h-2.5 rounded-full shrink-0"
            style={{ backgroundColor: entry.color || '#4361EE' }}
          />
          <span>{entry.name || 'Value'}:</span>
          <span className="font-mono font-semibold text-[var(--ec-text-primary)] tabular-nums">
            {valueFormatter ? valueFormatter(Number(entry.value || 0)) : entry.value}
          </span>
        </div>
      ))}
    </div>
  );
}

function WelcomeStrip({
  greetingName,
  title,
  metaParts,
  status,
  actions,
}: {
  greetingName: string;
  title: string;
  metaParts: string[];
  status?: { status: string; label: string };
  actions?: React.ReactNode;
}) {
  const formattedToday = new Date().toLocaleDateString('en-US', {
    weekday: 'short',
    month: 'short',
    day: 'numeric',
    year: 'numeric',
  });
  const allMeta = [...metaParts.filter(Boolean), formattedToday];

  return (
    <div className="ec-welcome-banner px-6 py-6 sm:px-7 sm:py-7 flex flex-col gap-5 lg:flex-row lg:items-center lg:justify-between">
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -right-12 -top-16 w-72 h-72 rounded-full bg-[#06B6D4]/20 blur-2xl"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute right-24 -bottom-20 w-64 h-64 rounded-full bg-[#8054E9]/25 blur-2xl"
      />
      <div className="relative z-10 min-w-0">
        <div className="flex flex-wrap items-center gap-3">
          <span className="text-[14px] font-bold text-[#67E8F9] tracking-[0.01em]">
            {getGreeting()}, {greetingName}
          </span>
          {status && (
            <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-[7px] bg-white/14 border border-white/25 text-[13px] font-semibold text-white backdrop-blur-xs">
              <span
                className={`w-2 h-2 rounded-full ${
                  status.status === 'active' ? 'bg-[#10B981]' : 'bg-[#F59E0B]'
                }`}
              />
              {status.label}
            </span>
          )}
        </div>
        <h1 className="text-[26px] sm:text-[31px] leading-[1.16] font-extrabold tracking-[-0.025em] text-white mt-1.5 font-display">
          {title}
        </h1>
        <p className="text-[14.5px] text-slate-200/90 mt-1.5 truncate font-medium">
          {allMeta.join(' · ')}
        </p>
      </div>
      {actions && (
        <div className="relative z-10 flex flex-wrap items-center gap-2.5 shrink-0">{actions}</div>
      )}
    </div>
  );
}

export function DashboardModule() {
  const {
    institution,
    member,
    userAccount,
    firebaseUser,
    academicYears,
    departments,
    programs,
    classes,
    subjects,
    students,
    employees,
    admissions,
    attendance,
    timetables,
    examinations,
    feeCategories,
    studentFees,
    payments,
    libraryBooks,
    libraryTransactions,
    assignments,
    notices,
    calendarEvents,
    setActiveModule,
    selectedChildId,
    setSelectedChildId,
    activeYearId,
    dataLoading,
    theme,
    can,
  } = useApp();

  const [analyticsRange, setAnalyticsRange] = useState<AnalyticsRange>('all');
  const [attendanceView, setAttendanceView] = useState<'trend' | 'breakdown'>('trend');

  const role = member?.role || 'student';
  const currency = institution?.currency || 'USD';
  const today = todayDateStr();
  const todayWeekday = new Date().toLocaleDateString('en-US', { weekday: 'long' }) as any;
  const isDark = theme === 'dark';
  const gridStroke = isDark ? '#1F2E50' : '#DCE3F5';
  const axisTickColor = isDark ? '#94A3B8' : '#475569';
  const firstName = (userAccount?.displayName || 'User').split(' ')[0];
  const activeSessionName =
    academicYears.find((y) => y.id === activeYearId)?.name || 'All Sessions';

  // Role-gated real ExamMark subscription respecting firestore.rules
  const [marks, setMarks] = useState<ExamMark[]>([]);
  const canReadMarksCollection = useMemo(
    () =>
      [
        'super_admin',
        'institution_admin',
        'principal',
        'vice_principal',
        'hod',
        'teacher',
        'student',
        'parent',
      ].includes(role),
    [role],
  );

  useEffect(() => {
    if (!institution?.id || !firebaseUser?.uid || !canReadMarksCollection) {
      setMarks([]);
      return;
    }
    const instId = institution.id;
    const isTeacherOrAbove = [
      'super_admin',
      'institution_admin',
      'principal',
      'vice_principal',
      'hod',
      'teacher',
    ].includes(role);

    if (isTeacherOrAbove) {
      return subscribeInstCollection<ExamMark>(instId, 'marks', [], setMarks);
    }
    if (role === 'student') {
      return subscribeInstCollection<ExamMark>(
        instId,
        'marks',
        [where('isPublished', '==', true), where('studentUserUid', '==', firebaseUser.uid)],
        setMarks,
      );
    }
    if (role === 'parent') {
      return subscribeInstCollection<ExamMark>(
        instId,
        'marks',
        [where('isPublished', '==', true), where('parentUserUid', '==', firebaseUser.uid)],
        setMarks,
      );
    }
    setMarks([]);
  }, [institution?.id, firebaseUser?.uid, role, canReadMarksCollection]);

  const yearStudents = useMemo(
    () =>
      activeYearId
        ? students.filter((s) => !s.academicYearId || s.academicYearId === activeYearId)
        : students,
    [students, activeYearId],
  );

  const facultyList = useMemo(() => employees.filter((e) => e.staffType === 'faculty'), [employees]);
  const staffList = useMemo(() => employees.filter((e) => e.staffType === 'staff'), [employees]);

  const todayAttendance = useMemo(
    () => attendance.filter((a) => a.date === today && a.targetType === 'student'),
    [attendance, today],
  );

  const todayPresentPct = useMemo(() => {
    if (todayAttendance.length === 0) return null;
    const present = todayAttendance.filter((a) => a.status === 'present' || a.status === 'late').length;
    return Math.round((present / todayAttendance.length) * 100);
  }, [todayAttendance]);

  const pendingFeesTotal = useMemo(
    () => studentFees.reduce((sum, f) => sum + (f.balanceAmount || 0), 0),
    [studentFees],
  );

  const totalBilledFees = useMemo(
    () => studentFees.reduce((sum, f) => sum + (f.amount || 0), 0),
    [studentFees],
  );

  const collectedFeesTotal = useMemo(
    () => payments.filter((p) => p.gatewayStatus === 'recorded').reduce((sum, p) => sum + p.amount, 0),
    [payments],
  );

  const feeCollectionRate = useMemo(() => {
    if (totalBilledFees <= 0) return null;
    return Math.min(100, Math.round((collectedFeesTotal / totalBilledFees) * 100));
  }, [collectedFeesTotal, totalBilledFees]);

  const setupProgress = useMemo(() => {
    return [
      { label: 'Institution', done: Boolean(institution?.name), module: 'setup_wizard' as const },
      { label: 'Academic Year', done: academicYears.length > 0, module: 'academics' as const },
      { label: 'Departments', done: departments.length > 0, module: 'departments' as const },
      { label: 'Programs', done: programs.length > 0, module: 'programs' as const },
      { label: 'Classes', done: classes.length > 0, module: 'classes' as const },
      { label: 'Subjects', done: subjects.length > 0, module: 'subjects' as const },
      { label: 'Users', done: employees.length > 0 || students.length > 0, module: 'users_roles' as const },
    ];
  }, [
    institution?.name,
    academicYears.length,
    departments.length,
    programs.length,
    classes.length,
    subjects.length,
    employees.length,
    students.length,
  ]);

  const completedSetupCount = setupProgress.filter((s) => s.done).length;

  // Date-range cutoff for Analytics Workspace
  const rangeCutoff = useMemo(() => getCutoffDateStr(analyticsRange), [analyticsRange]);

  const rangedPayments = useMemo(() => {
    const recorded = payments.filter((p) => p.gatewayStatus === 'recorded');
    if (!rangeCutoff) return recorded;
    return recorded.filter((p) => (p.paidAt || p.createdAt).slice(0, 10) >= rangeCutoff);
  }, [payments, rangeCutoff]);

  const rangedPaymentsTotal = useMemo(
    () => rangedPayments.reduce((sum, p) => sum + p.amount, 0),
    [rangedPayments],
  );

  // Monthly fee collection breakdown from recorded payments
  const monthlyCollections = useMemo(() => {
    if (rangedPayments.length === 0) return [];
    const map = new Map<string, number>();
    for (const p of rangedPayments) {
      const ym = (p.paidAt || p.createdAt).slice(0, 7);
      if (!ym) continue;
      map.set(ym, (map.get(ym) || 0) + p.amount);
    }
    return Array.from(map.entries())
      .sort(([a], [b]) => a.localeCompare(b))
      .slice(-12)
      .map(([month, total]) => ({ month, total }));
  }, [rangedPayments]);

  const rangedStudents = useMemo(() => {
    if (!rangeCutoff) return yearStudents;
    return yearStudents.filter((s) => (s.admissionDate || s.createdAt).slice(0, 10) >= rangeCutoff);
  }, [yearStudents, rangeCutoff]);

  // Real enrollment trend from students admissionDate / createdAt
  const enrollmentTrend = useMemo(() => {
    if (rangedStudents.length === 0) return [];
    const map = new Map<string, number>();
    for (const s of rangedStudents) {
      const ym = (s.admissionDate || s.createdAt).slice(0, 7);
      if (!ym) continue;
      map.set(ym, (map.get(ym) || 0) + 1);
    }
    return Array.from(map.entries())
      .sort(([a], [b]) => a.localeCompare(b))
      .slice(-10)
      .map(([month, count]) => ({ month, count }));
  }, [rangedStudents]);

  const enrollmentSparkline = useMemo(() => {
    if (yearStudents.length === 0) return undefined;
    const map = new Map<string, number>();
    for (const s of yearStudents) {
      const ym = (s.admissionDate || s.createdAt).slice(0, 7);
      if (ym) map.set(ym, (map.get(ym) || 0) + 1);
    }
    const vals = Array.from(map.entries())
      .sort(([a], [b]) => a.localeCompare(b))
      .slice(-8)
      .map(([, c]) => c);
    return vals.length >= 2 ? vals : undefined;
  }, [yearStudents]);

  // Real department-wise student distribution
  const departmentDistribution = useMemo(() => {
    if (yearStudents.length === 0) return [];
    const deptNameMap = new Map(departments.map((d) => [d.id, d.name]));
    const counts = new Map<string, number>();
    for (const s of yearStudents) {
      const label = (s.departmentId && deptNameMap.get(s.departmentId)) || 'General / Unassigned';
      counts.set(label, (counts.get(label) || 0) + 1);
    }
    return Array.from(counts.entries())
      .map(([name, count]) => ({ name, count }))
      .sort((a, b) => b.count - a.count)
      .slice(0, 6);
  }, [yearStudents, departments]);

  const rangedStudentAttendance = useMemo(() => {
    const stu = attendance.filter((a) => a.targetType === 'student');
    if (!rangeCutoff) return stu;
    return stu.filter((a) => a.date >= rangeCutoff);
  }, [attendance, rangeCutoff]);

  // Real attendance trend by date
  const attendanceDailyTrend = useMemo(() => {
    if (rangedStudentAttendance.length === 0) return [];
    const byDate = new Map<string, { present: number; total: number }>();
    for (const rec of rangedStudentAttendance) {
      const cur = byDate.get(rec.date) || { present: 0, total: 0 };
      cur.total += 1;
      if (rec.status === 'present' || rec.status === 'late') cur.present += 1;
      byDate.set(rec.date, cur);
    }
    return Array.from(byDate.entries())
      .sort(([a], [b]) => a.localeCompare(b))
      .slice(-14)
      .map(([date, stats]) => ({
        date: date.slice(5),
        rate: stats.total > 0 ? Math.round((stats.present / stats.total) * 100) : 0,
        records: stats.total,
      }));
  }, [rangedStudentAttendance]);

  // Real attendance status distribution
  const attendanceBreakdown = useMemo(() => {
    if (rangedStudentAttendance.length === 0) return [];
    const counts = { present: 0, late: 0, absent: 0, leave: 0 };
    for (const a of rangedStudentAttendance) {
      if (a.status === 'present') counts.present += 1;
      else if (a.status === 'late') counts.late += 1;
      else if (a.status === 'absent') counts.absent += 1;
      else if (a.status === 'leave') counts.leave += 1;
    }
    return [
      { name: 'Present', value: counts.present, color: '#10B981' },
      { name: 'Late', value: counts.late, color: '#F59E0B' },
      { name: 'Absent', value: counts.absent, color: '#F05D78' },
      { name: 'Leave', value: counts.leave, color: '#4361EE' },
    ].filter((item) => item.value > 0);
  }, [rangedStudentAttendance]);

  const overallAttendanceRate = useMemo(() => {
    if (rangedStudentAttendance.length === 0) return null;
    const ok = rangedStudentAttendance.filter((a) => a.status === 'present' || a.status === 'late').length;
    return Math.round((ok / rangedStudentAttendance.length) * 100);
  }, [rangedStudentAttendance]);

  // Real admission funnel counts
  const rangedAdmissions = useMemo(() => {
    if (!rangeCutoff) return admissions;
    return admissions.filter((a) => a.createdAt.slice(0, 10) >= rangeCutoff);
  }, [admissions, rangeCutoff]);

  const admissionPipeline = useMemo(() => {
    if (rangedAdmissions.length === 0) return [];
    const stages = [
      { label: 'Submitted', keys: ['submitted', 'draft'], color: '#06B6D4' },
      { label: 'Under Review', keys: ['under_review', 'documents_pending'], color: '#5B55E7' },
      { label: 'Approved / Enrolled', keys: ['approved', 'enrolled'], color: '#10B981' },
      { label: 'Rejected / Withdrawn', keys: ['rejected', 'withdrawn'], color: '#F05D78' },
    ];
    return stages.map((st) => ({
      stage: st.label,
      count: rangedAdmissions.filter((a) => st.keys.includes(a.status)).length,
      color: st.color,
    }));
  }, [rangedAdmissions]);

  // Real academic performance analytics from ExamMark
  const academicPerformance = useMemo(() => {
    const valid = marks.filter((m) => !m.isAbsent && m.maxMarks > 0);
    if (valid.length === 0) return null;

    let totalObtained = 0;
    let totalMax = 0;
    let passed = 0;
    const bands = [
      { band: '90–100%', count: 0, color: '#10B981' },
      { band: '75–89%', count: 0, color: '#4361EE' },
      { band: '60–74%', count: 0, color: '#06B6D4' },
      { band: '40–59%', count: 0, color: '#F59E0B' },
      { band: '<40%', count: 0, color: '#F05D78' },
    ];

    for (const m of valid) {
      totalObtained += m.marksObtained;
      totalMax += m.maxMarks;
      const pct = (m.marksObtained / m.maxMarks) * 100;
      const passMark = m.passingMarks ?? m.maxMarks * 0.35;
      if (m.marksObtained >= passMark) passed += 1;

      if (pct >= 90) bands[0].count += 1;
      else if (pct >= 75) bands[1].count += 1;
      else if (pct >= 60) bands[2].count += 1;
      else if (pct >= 40) bands[3].count += 1;
      else bands[4].count += 1;
    }

    const avgPercent = totalMax > 0 ? Math.round((totalObtained / totalMax) * 100) : 0;
    const passRate = Math.round((passed / valid.length) * 100);
    return {
      totalEvaluations: valid.length,
      avgPercent,
      passRate,
      bands,
    };
  }, [marks]);

  const examCycleBreakdown = useMemo(() => {
    if (examinations.length === 0) return [];
    const statuses = [
      { label: 'Scheduled', key: 'scheduled', color: '#8054E9' },
      { label: 'Ongoing', key: 'ongoing', color: '#06B6D4' },
      { label: 'Completed', key: 'completed', color: '#F59E0B' },
      { label: 'Published', key: 'published', color: '#10B981' },
      { label: 'Draft', key: 'draft', color: '#F05D78' },
    ];
    return statuses
      .map((s) => ({
        name: s.label,
        count: examinations.filter((e) => e.status === s.key).length,
        color: s.color,
      }))
      .filter((s) => s.count > 0);
  }, [examinations]);

  // Student / Parent scoped records
  const activeStudent = useMemo(() => {
    if (role === 'student') return students[0] || null;
    if (role === 'parent') return students.find((s) => s.id === selectedChildId) || students[0] || null;
    return null;
  }, [role, students, selectedChildId]);

  const activeStudentAttendance = useMemo(() => {
    if (!activeStudent) return [];
    return attendance.filter((a) => a.targetId === activeStudent.id);
  }, [attendance, activeStudent]);

  const activeStudentPct = useMemo(() => {
    if (activeStudentAttendance.length === 0) return null;
    const ok = activeStudentAttendance.filter((a) => a.status === 'present' || a.status === 'late').length;
    return Math.round((ok / activeStudentAttendance.length) * 100);
  }, [activeStudentAttendance]);

  const activeStudentPendingFees = useMemo(() => {
    if (!activeStudent) return 0;
    return studentFees
      .filter((f) => f.studentId === activeStudent.id)
      .reduce((sum, f) => sum + (f.balanceAmount || 0), 0);
  }, [studentFees, activeStudent]);

  // Teacher scoped records
  const teacherEmployee = useMemo(
    () =>
      employees.find(
        (e) =>
          e.userUid === userAccount?.uid ||
          e.email?.toLowerCase() === userAccount?.email?.toLowerCase(),
      ),
    [employees, userAccount],
  );

  const teacherTodaySlots = useMemo(() => {
    if (!teacherEmployee) return [];
    return timetables.filter(
      (t) =>
        t.facultyId === teacherEmployee.id &&
        t.dayOfWeek === todayWeekday &&
        t.status === 'active',
    );
  }, [timetables, teacherEmployee, todayWeekday]);

  // ==================== ROLE-SPECIFIC DASHBOARDS ====================

  if (role === 'student' || role === 'parent') {
    const myAssignmentsCount = activeStudent
      ? assignments.filter((a) => a.classId === activeStudent.classId && a.status === 'active').length
      : 0;
    const myExamsCount = activeStudent
      ? examinations.filter((e) => !e.classId || e.classId === activeStudent.classId).length
      : 0;

    return (
      <div className="space-y-6">
        <WelcomeStrip
          greetingName={firstName}
          title={role === 'parent' ? 'Parent & Guardian Portal' : 'Student Portal'}
          metaParts={[institution?.name || '', ROLE_LABELS[role], activeSessionName]}
          actions={
            role === 'parent' && students.length > 1 ? (
              <div className="flex items-center gap-2.5">
                <span className="text-[14px] font-medium text-slate-200">
                  Selected Child:
                </span>
                <select
                  value={activeStudent?.id || ''}
                  onChange={(e) => setSelectedChildId(e.target.value)}
                  className="ec-select !w-auto min-w-[230px] !bg-[#11182D]/75 !text-white !border-white/25"
                >
                  {students.map((c) => (
                    <option key={c.id} value={c.id}>
                      {c.firstName} {c.lastName} ({c.studentCode})
                    </option>
                  ))}
                </select>
              </div>
            ) : undefined
          }
        />

        {dataLoading && !activeStudent ? (
          <div className="space-y-6">
            <Skeleton variant="card" className="h-28" />
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
              {Array.from({ length: 4 }).map((_, i) => (
                <Skeleton key={i} variant="card" />
              ))}
            </div>
          </div>
        ) : !activeStudent ? (
          <EmptyState
            icon={GraduationCap}
            title="No student profile linked yet"
            description="Ask your institution administrator to link your account email to your student enrollment record."
          />
        ) : (
          <div className="space-y-6">
            {/* Editorial Student Identity & Operational Split */}
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
              <div className="lg:col-span-5 ec-editorial-hero p-6 flex flex-col justify-between gap-5">
                <div className="flex items-start justify-between gap-3">
                  <div className="flex items-center gap-4 min-w-0">
                    <Avatar
                      src={activeStudent.photoUrl}
                      name={`${activeStudent.firstName} ${activeStudent.lastName}`}
                      size="xl"
                    />
                    <div className="min-w-0">
                      <div className="text-[13px] font-mono font-semibold text-[#4361EE] dark:text-[#9CB4FF]">
                        {activeStudent.studentCode}
                      </div>
                      <h2 className="text-[22px] font-bold text-[var(--ec-text-primary)] truncate mt-0.5 font-display">
                        {activeStudent.firstName} {activeStudent.lastName}
                      </h2>
                      <div className="text-[14px] text-[var(--ec-text-secondary)] mt-0.5">
                        {classes.find((c) => c.id === activeStudent.classId)?.name || 'Class unassigned'}
                      </div>
                    </div>
                  </div>
                  <StatusBadge status={activeStudent.status} />
                </div>

                <div className="grid grid-cols-2 gap-3 pt-4 border-t border-[var(--ec-border)] text-[14px]">
                  <div>
                    <div className="text-[13px] text-[var(--ec-text-secondary)]">Roll Number</div>
                    <div className="font-mono font-semibold text-[var(--ec-text-primary)] mt-0.5">
                      {activeStudent.rollNumber || '—'}
                    </div>
                  </div>
                  <div>
                    <div className="text-[13px] text-[var(--ec-text-secondary)]">Admission No</div>
                    <div className="font-mono font-semibold text-[var(--ec-text-primary)] mt-0.5">
                      {activeStudent.admissionNumber || '—'}
                    </div>
                  </div>
                </div>
              </div>

              <div className="lg:col-span-7 grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="ec-card-interactive ec-tint-emerald p-5 flex items-center justify-between gap-4">
                  <div className="min-w-0">
                    <div className="text-[16px] font-semibold text-[var(--ec-text-primary)]">
                      Attendance Rate
                    </div>
                    <div className="text-[32px] font-bold font-display text-[var(--ec-text-primary)] tabular-nums mt-1 leading-tight">
                      {activeStudentPct !== null ? `${activeStudentPct}%` : '—'}
                    </div>
                    <div className="text-[13.5px] text-[var(--ec-text-secondary)] mt-1">
                      {activeStudentAttendance.length > 0
                        ? `${activeStudentAttendance.length} recorded days`
                        : 'No attendance marked'}
                    </div>
                    <button
                      type="button"
                      onClick={() => setActiveModule('attendance')}
                      className="mt-3 text-[13.5px] font-semibold text-[#047857] dark:text-[#6EE7B7] hover:underline inline-flex items-center gap-1"
                    >
                      View Attendance <ArrowRight className="w-4 h-4" />
                    </button>
                  </div>
                  <MetricRing
                    percent={activeStudentPct ?? 0}
                    size={72}
                    strokeWidth={6.5}
                    color="#10B981"
                    centerLabel={activeStudentPct !== null ? `${activeStudentPct}%` : '—'}
                  />
                </div>

                <StatCard
                  variant="compact"
                  accent="orange"
                  icon={CreditCard}
                  label="Outstanding Fees"
                  value={formatCurrency(activeStudentPendingFees, currency)}
                  subtext={activeStudentPendingFees > 0 ? 'Balance due' : 'No pending dues'}
                  actionLabel="View Fee Ledger"
                  onAction={() => setActiveModule('fees')}
                />

                <StatCard
                  variant="compact"
                  accent="violet"
                  icon={ClipboardCheck}
                  label="Active Assignments"
                  value={myAssignmentsCount}
                  subtext="Coursework for your class"
                  actionLabel="Open Assignments"
                  onAction={() => setActiveModule('assignments')}
                />

                <StatCard
                  variant="compact"
                  accent="pink"
                  icon={FileText}
                  label="Examinations"
                  value={myExamsCount}
                  subtext={
                    academicPerformance
                      ? `Published avg ${academicPerformance.avgPercent}%`
                      : 'Scheduled exams'
                  }
                  actionLabel="View Results"
                  onAction={() => setActiveModule('results')}
                />
              </div>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              <SectionCard
                variant="tinted-header"
                accent="emerald"
                icon={Calendar}
                title={`Today's Timetable (${todayWeekday})`}
                action={
                  <button
                    type="button"
                    onClick={() => setActiveModule('timetable')}
                    className="text-[14px] font-semibold text-[#047857] dark:text-[#6EE7B7] hover:underline"
                  >
                    Full Schedule
                  </button>
                }
              >
                {dataLoading && timetables.length === 0 ? (
                  <div className="space-y-3 py-1">
                    {Array.from({ length: 3 }).map((_, idx) => (
                      <div key={idx} className="flex items-center justify-between gap-3 py-2">
                        <div className="space-y-1.5 flex-1">
                          <Skeleton className="h-4 w-40" />
                          <Skeleton className="h-3.5 w-32" />
                        </div>
                        <Skeleton className="h-4 w-20 shrink-0" />
                      </div>
                    ))}
                  </div>
                ) : timetables.filter((t) => t.classId === activeStudent.classId && t.dayOfWeek === todayWeekday)
                    .length === 0 ? (
                  <p className="text-[15px] text-[var(--ec-text-secondary)] py-6 text-center">
                    No classes scheduled for today.
                  </p>
                ) : (
                  <div className="divide-y divide-[var(--ec-border)]">
                    {timetables
                      .filter((t) => t.classId === activeStudent.classId && t.dayOfWeek === todayWeekday)
                      .sort((a, b) => a.startTime.localeCompare(b.startTime))
                      .map((slot) => (
                        <div key={slot.id} className="py-3.5 flex items-center justify-between gap-3">
                          <div>
                            <div className="text-[15px] font-semibold text-[var(--ec-text-primary)]">
                              {slot.subjectName || 'Subject'}
                            </div>
                            <div className="text-[13.5px] text-[var(--ec-text-secondary)] mt-0.5">
                              {slot.facultyName || 'Faculty'} · Room {slot.room || 'TBD'}
                            </div>
                          </div>
                          <span className="font-mono text-[13.5px] font-semibold text-[#4361EE] dark:text-[#67E8F9] tabular-nums">
                            {slot.startTime}–{slot.endTime}
                          </span>
                        </div>
                      ))}
                  </div>
                )}
              </SectionCard>

              <SectionCard
                variant="tinted-header"
                accent="cyan"
                icon={Megaphone}
                title="Published Notices"
                action={
                  <button
                    type="button"
                    onClick={() => setActiveModule('notices')}
                    className="text-[14px] font-semibold text-[#0E7490] dark:text-[#67E8F9] hover:underline"
                  >
                    View All
                  </button>
                }
              >
                {dataLoading && notices.length === 0 ? (
                  <div className="space-y-3 py-1">
                    {Array.from({ length: 3 }).map((_, idx) => (
                      <div key={idx} className="space-y-1.5 py-2">
                        <Skeleton className="h-4 w-48" />
                        <Skeleton className="h-3.5 w-full" />
                      </div>
                    ))}
                  </div>
                ) : notices.length === 0 ? (
                  <p className="text-[15px] text-[var(--ec-text-secondary)] py-6 text-center">
                    No notices published yet.
                  </p>
                ) : (
                  <div className="divide-y divide-[var(--ec-border)]">
                    {notices.slice(0, 5).map((n) => (
                      <div key={n.id} className="py-3.5">
                        <div className="text-[15px] font-semibold text-[var(--ec-text-primary)]">
                          {n.title}
                        </div>
                        <div className="text-[13.5px] text-[var(--ec-text-secondary)] mt-1 line-clamp-2">
                          {n.content}
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </SectionCard>
            </div>
          </div>
        )}
      </div>
    );
  }

  if (role === 'teacher') {
    const mySubjects = subjects.filter((s) => s.facultyId === teacherEmployee?.id);
    const myAssignmentsCount = assignments.filter(
      (a) => a.facultyUid === userAccount?.uid && a.status === 'active',
    ).length;

    return (
      <div className="space-y-6">
        <WelcomeStrip
          greetingName={firstName}
          title="Faculty Teaching Workspace"
          metaParts={[institution?.name || '', ROLE_LABELS[role], activeSessionName]}
          actions={
            <button
              type="button"
              onClick={() => setActiveModule('attendance')}
              className="inline-flex items-center gap-2 px-4 py-2.5 rounded-[11px] bg-white/15 hover:bg-white/25 border border-white/25 text-white text-[14.5px] font-semibold backdrop-blur-sm transition-all"
            >
              <CheckSquare className="w-4 h-4 text-[#10B981]" />
              Mark Attendance
            </button>
          }
        />

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
          {dataLoading && employees.length === 0 ? (
            <div className="lg:col-span-12 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
              {Array.from({ length: 4 }).map((_, i) => <Skeleton key={i} variant="card" />)}
            </div>
          ) : (
            <>
              <div className="lg:col-span-5 ec-editorial-hero p-6 flex flex-col justify-between gap-4">
                <div className="flex items-start justify-between gap-3">
                  <div>
                    <div className="text-[15px] font-semibold text-[var(--ec-text-primary)]">
                      Today's Teaching Load · {todayWeekday}
                    </div>
                    <div className="text-[38px] leading-none font-bold font-display text-[var(--ec-text-primary)] tabular-nums mt-2.5">
                      {teacherTodaySlots.length}
                    </div>
                    <div className="text-[14px] text-[var(--ec-text-secondary)] mt-2">
                      Scheduled sessions on your timetable today
                    </div>
                  </div>
                  <div className="w-12 h-12 rounded-[13px] bg-gradient-to-br from-[#10B981] to-[#0DAD9B] text-white shadow-md shadow-[#10B981]/30 flex items-center justify-center shrink-0">
                    <Calendar className="w-5.5 h-5.5" />
                  </div>
                </div>
                <div className="pt-3.5 border-t border-[var(--ec-border)] flex items-center justify-between">
                  <button
                    type="button"
                    onClick={() => setActiveModule('timetable')}
                    className="text-[14px] font-semibold text-[#047857] dark:text-[#6EE7B7] hover:underline inline-flex items-center gap-1.5"
                  >
                    Full Timetable <ArrowRight className="w-4 h-4" />
                  </button>
                  <span className="text-[13.5px] font-mono text-[var(--ec-text-secondary)]">
                    {mySubjects.length} subjects
                  </span>
                </div>
              </div>

              <div className="lg:col-span-7 grid grid-cols-1 sm:grid-cols-3 gap-4">
                <StatCard
                  variant="compact"
                  accent="cyan"
                  icon={BookOpen}
                  label="Assigned Subjects"
                  value={mySubjects.length}
                  subtext={mySubjects.length === 0 ? 'None assigned' : 'Active curriculum'}
                  actionLabel="Open Subjects"
                  onAction={() => setActiveModule('subjects')}
                />
                <StatCard
                  variant="compact"
                  accent="blue"
                  icon={GraduationCap}
                  label="Students"
                  value={yearStudents.length}
                  subtext="Enrolled in session"
                  actionLabel="Directory"
                  onAction={() => setActiveModule('students')}
                />
                <StatCard
                  variant="compact"
                  accent="violet"
                  icon={ClipboardCheck}
                  label="Assignments"
                  value={myAssignmentsCount}
                  subtext="Active coursework"
                  actionLabel="Manage"
                  onAction={() => setActiveModule('assignments')}
                />
              </div>
            </>
          )}
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <SectionCard variant="tinted-header" accent="emerald" icon={Calendar} title="Today's Teaching Schedule">
            {teacherTodaySlots.length === 0 ? (
              <p className="text-[15px] text-[var(--ec-text-secondary)] py-6 text-center">
                No timetable slots scheduled for you today ({todayWeekday}).
              </p>
            ) : (
              <div className="divide-y divide-[var(--ec-border)]">
                {teacherTodaySlots.map((slot) => (
                  <div key={slot.id} className="py-3.5 flex items-center justify-between gap-3">
                    <div>
                      <div className="text-[15px] font-semibold text-[var(--ec-text-primary)]">
                        {slot.subjectName}
                      </div>
                      <div className="text-[13.5px] text-[var(--ec-text-secondary)] mt-0.5">
                        {classes.find((c) => c.id === slot.classId)?.name || 'Class'} · Room{' '}
                        {slot.room || 'TBD'}
                      </div>
                    </div>
                    <span className="font-mono text-[13.5px] font-semibold text-[#4361EE] dark:text-[#67E8F9] tabular-nums">
                      {slot.startTime}–{slot.endTime}
                    </span>
                  </div>
                ))}
              </div>
            )}
          </SectionCard>

          <SectionCard variant="tinted-header" accent="cyan" icon={Megaphone} title="Recent Institutional Notices">
            {notices.length === 0 ? (
              <p className="text-[15px] text-[var(--ec-text-secondary)] py-6 text-center">
                No notices posted yet.
              </p>
            ) : (
              <div className="divide-y divide-[var(--ec-border)]">
                {notices.slice(0, 5).map((n) => (
                  <div key={n.id} className="py-3.5 flex items-center justify-between gap-3">
                    <div className="min-w-0">
                      <div className="text-[15px] font-semibold text-[var(--ec-text-primary)] truncate">
                        {n.title}
                      </div>
                      <div className="text-[13.5px] text-[var(--ec-text-secondary)] mt-0.5">
                        {formatDate(n.publishDate || n.createdAt)}
                      </div>
                    </div>
                    <StatusBadge status={n.status} size="sm" />
                  </div>
                ))}
              </div>
            )}
          </SectionCard>
        </div>
      </div>
    );
  }

  if (role === 'accountant') {
    const totalInvoiced = studentFees.reduce((s, f) => s + f.amount, 0);
    return (
      <div className="space-y-6">
        <WelcomeStrip
          greetingName={firstName}
          title="Financial Overview"
          metaParts={[institution?.name || '', ROLE_LABELS[role], activeSessionName]}
          actions={
            <button
              type="button"
              onClick={() => setActiveModule('fees')}
              className="inline-flex items-center gap-2 px-4 py-2.5 rounded-[11px] bg-white/15 hover:bg-white/25 border border-white/25 text-white text-[14.5px] font-semibold backdrop-blur-sm transition-all"
            >
              <CreditCard className="w-4 h-4 text-[#F59E0B]" />
              Open Fee Desk
            </button>
          }
        />

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
          {dataLoading && studentFees.length === 0 ? (
            <div className="lg:col-span-12 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
              {Array.from({ length: 4 }).map((_, i) => <Skeleton key={i} variant="card" />)}
            </div>
          ) : (
            <>
              <div className="lg:col-span-5 ec-editorial-hero ec-tint-emerald p-6 flex items-center justify-between gap-4">
                <div className="min-w-0">
                  <div className="text-[13.5px] font-bold uppercase tracking-[0.06em] text-[#047857] dark:text-[#6EE7B7]">
                    Collected Revenue
                  </div>
                  <div className="text-[32px] sm:text-[36px] leading-tight font-bold font-display text-[var(--ec-text-primary)] tabular-nums mt-1">
                    {formatCurrency(collectedFeesTotal, currency)}
                  </div>
                  <div className="text-[14px] text-[var(--ec-text-secondary)] mt-1.5">
                    Out of {formatCurrency(totalInvoiced, currency)} total billed ({studentFees.length} invoices)
                  </div>
                  <button
                    type="button"
                    onClick={() => setActiveModule('accounting')}
                    className="mt-4 inline-flex items-center gap-1.5 text-[14px] font-semibold text-[#047857] dark:text-[#6EE7B7] hover:underline"
                  >
                    Open Accounting Ledger <ArrowRight className="w-4 h-4" />
                  </button>
                </div>
                <MetricRing
                  percent={feeCollectionRate ?? 0}
                  size={86}
                  strokeWidth={7}
                  color="#10B981"
                  centerLabel={feeCollectionRate !== null ? `${feeCollectionRate}%` : '—'}
                />
              </div>

              <div className="lg:col-span-7 grid grid-cols-1 sm:grid-cols-3 gap-4">
                <StatCard
                  variant="compact"
                  accent="orange"
                  icon={Layers}
                  label="Pending Receivables"
                  value={formatCurrency(pendingFeesTotal, currency)}
                  subtext={`${studentFees.filter((f) => f.balanceAmount > 0).length} open invoices`}
                  actionLabel="Collect Fee"
                  onAction={() => setActiveModule('fees')}
                />
                <StatCard
                  variant="compact"
                  accent="blue"
                  icon={FileText}
                  label="Receipts Recorded"
                  value={payments.filter((p) => p.gatewayStatus === 'recorded').length}
                  subtext="Verified payment entries"
                  actionLabel="View Payments"
                  onAction={() => setActiveModule('fees')}
                />
                <StatCard
                  variant="compact"
                  accent="purple"
                  icon={BookOpen}
                  label="Fee Categories"
                  value={feeCategories.length}
                  subtext="Configured fee heads"
                  actionLabel="Configure"
                  onAction={() => setActiveModule('fees')}
                />
              </div>
            </>
          )}
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          <SectionCard
            className="lg:col-span-7"
            variant="tinted-header"
            accent="emerald"
            icon={TrendingUp}
            title="Monthly Fee Collections"
            subtitle="Recorded receipts aggregated by month"
          >
            {monthlyCollections.length === 0 ? (
              <p className="text-[15px] text-[var(--ec-text-secondary)] py-12 text-center">
                Monthly collection trends will appear once payments are recorded.
              </p>
            ) : (
              <div className="h-64 w-full">
                <ResponsiveContainer width="100%" height="100%">
                  <AreaChart data={monthlyCollections} margin={{ top: 10, right: 12, left: 0, bottom: 0 }}>
                    <defs>
                      <linearGradient id="ecAccFeesGrad" x1="0" y1="0" x2="0" y2="1">
                        <stop offset="5%" stopColor="#10B981" stopOpacity={0.34} />
                        <stop offset="95%" stopColor="#0DAD9B" stopOpacity={0.0} />
                      </linearGradient>
                    </defs>
                    <CartesianGrid strokeDasharray="3 3" stroke={gridStroke} vertical={false} />
                    <XAxis dataKey="month" stroke={axisTickColor} tick={{ fontSize: 13 }} />
                    <YAxis stroke={axisTickColor} tick={{ fontSize: 13 }} width={68} />
                    <Tooltip content={<ChartTooltip valueFormatter={(v) => formatCurrency(v, currency)} />} />
                    <Area
                      type="monotone"
                      dataKey="total"
                      name="Collected"
                      stroke="#10B981"
                      strokeWidth={2.5}
                      fill="url(#ecAccFeesGrad)"
                    />
                  </AreaChart>
                </ResponsiveContainer>
              </div>
            )}
          </SectionCard>

          <SectionCard
            className="lg:col-span-5"
            variant="tinted-header"
            accent="emerald"
            icon={CreditCard}
            title="Recent Recorded Payments"
          >
            {dataLoading && payments.length === 0 ? (
              <div className="space-y-4 py-1">
                {Array.from({ length: 4 }).map((_, i) => (
                  <div key={i} className="flex items-center justify-between gap-4">
                    <Skeleton variant="text" lines={2} className="flex-1 max-w-sm" />
                    <Skeleton className="h-6 w-24 rounded-[6px]" />
                  </div>
                ))}
              </div>
            ) : payments.length === 0 ? (
              <EmptyState
                icon={CreditCard}
                title="No fee payments recorded yet"
                description="Assign fee structures to students and record payments to see real financial activity."
                actionLabel="Go to Fees"
                onAction={() => setActiveModule('fees')}
              />
            ) : (
              <div className="divide-y divide-[var(--ec-border)]">
                {payments.slice(0, 6).map((p) => (
                  <div key={p.id} className="py-3 flex items-center justify-between gap-3">
                    <div className="min-w-0">
                      <div className="text-[14.5px] font-medium text-[var(--ec-text-primary)] truncate">
                        <span className="font-mono text-[#4361EE] dark:text-[#67E8F9]">{p.receiptNumber}</span> ·{' '}
                        {p.studentName || p.studentId}
                      </div>
                      <div className="text-[13px] text-[var(--ec-text-secondary)] mt-0.5 capitalize">
                        {p.paymentMethod.replace(/_/g, ' ')} · {formatDate(p.paidAt)}
                      </div>
                    </div>
                    <div className="flex items-center gap-2.5 shrink-0">
                      <span className="font-mono text-[14px] font-semibold text-[var(--ec-text-primary)] tabular-nums">
                        {formatCurrency(p.amount, currency)}
                      </span>
                      <StatusBadge status={p.gatewayStatus} size="sm" />
                    </div>
                  </div>
                ))}
              </div>
            )}
          </SectionCard>
        </div>
      </div>
    );
  }

  if (role === 'librarian') {
    const totalCopies = libraryBooks.reduce((s, b) => s + b.quantity, 0);
    const availableCopies = libraryBooks.reduce((s, b) => s + b.availableQuantity, 0);
    const activeIssued = libraryTransactions.filter((t) => t.status === 'issued').length;
    const overdue = libraryTransactions.filter((t) => t.status === 'issued' && t.dueDate < today).length;
    const availabilityPct = totalCopies > 0 ? Math.round((availableCopies / totalCopies) * 100) : 0;

    return (
      <div className="space-y-6">
        <WelcomeStrip
          greetingName={firstName}
          title="Library Overview"
          metaParts={[institution?.name || '', ROLE_LABELS[role], activeSessionName]}
          actions={
            <button
              type="button"
              onClick={() => setActiveModule('library')}
              className="inline-flex items-center gap-2 px-4 py-2.5 rounded-[11px] bg-white/15 hover:bg-white/25 border border-white/25 text-white text-[14.5px] font-semibold backdrop-blur-sm transition-all"
            >
              <BookOpen className="w-4 h-4 text-[#0DAD9B]" />
              Manage Catalog
            </button>
          }
        />
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
          {dataLoading && libraryBooks.length === 0 ? (
            <div className="lg:col-span-12 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
              {Array.from({ length: 4 }).map((_, i) => <Skeleton key={i} variant="card" />)}
            </div>
          ) : (
            <>
              <div className="lg:col-span-5 ec-editorial-hero ec-tint-teal p-6 flex items-center justify-between gap-4">
                <div>
                  <div className="text-[13.5px] font-bold uppercase tracking-[0.06em] text-[#0A7D70] dark:text-[#5EEAD4]">
                    Collection Availability
                  </div>
                  <div className="text-[34px] font-bold font-display text-[var(--ec-text-primary)] tabular-nums mt-1">
                    {availableCopies.toLocaleString()}
                  </div>
                  <div className="text-[14px] text-[var(--ec-text-secondary)] mt-1">
                    Available of {totalCopies.toLocaleString()} total copies across {libraryBooks.length} titles
                  </div>
                  <button
                    type="button"
                    onClick={() => setActiveModule('library')}
                    className="mt-4 inline-flex items-center gap-1.5 text-[14px] font-semibold text-[#0A7D70] dark:text-[#5EEAD4] hover:underline"
                  >
                    Open Catalog <ArrowRight className="w-4 h-4" />
                  </button>
                </div>
                <MetricRing
                  percent={availabilityPct}
                  size={84}
                  strokeWidth={7}
                  color="#0DAD9B"
                />
              </div>

              <div className="lg:col-span-7 grid grid-cols-1 sm:grid-cols-3 gap-4">
                <StatCard variant="compact" accent="teal" icon={BookOpen} label="Catalog Titles" value={libraryBooks.length} subtext="Indexed titles" />
                <StatCard variant="compact" accent="blue" icon={UserCheck} label="Currently Issued" value={activeIssued} subtext="Active loans" />
                <StatCard variant="compact" accent="coral" icon={Calendar} label="Overdue Books" value={overdue} subtext="Past due date" />
              </div>
            </>
          )}
        </div>
      </div>
    );
  }

  // ==================== EXECUTIVE / ADMINISTRATOR / PRINCIPAL / STAFF OVERVIEW ====================
  const setupPct = Math.round((completedSetupCount / setupProgress.length) * 100);
  const activeStudentsCount = yearStudents.filter((s) => s.status === 'active').length;
  const inactiveOrGraduatedCount = Math.max(0, yearStudents.length - activeStudentsCount);
  const activeStudentRatio =
    yearStudents.length > 0 ? Math.round((activeStudentsCount / yearStudents.length) * 100) : null;
  const activeFacultyCount = facultyList.filter((f) => f.status === 'active').length;
  const activeFacultyRatio =
    facultyList.length > 0 ? Math.round((activeFacultyCount / facultyList.length) * 100) : null;
  const activeStaffCount = staffList.filter((s) => s.status === 'active').length;
  const activeStaffRatio =
    staffList.length > 0 ? Math.round((activeStaffCount / staffList.length) * 100) : null;

  const activeClassesCount = classes.filter((c) => c.status === 'active').length;
  const activeDeptsCount = departments.filter((d) => d.status === 'active').length;

  const pendingAdmissions = admissions.filter(
    (a) => a.status === 'submitted' || a.status === 'under_review',
  ).length;
  const approvedAdmissions = admissions.filter(
    (a) => a.status === 'enrolled' || a.status === 'approved',
  ).length;
  const admissionApprovalPct =
    admissions.length > 0 ? Math.round((approvedAdmissions / admissions.length) * 100) : null;
  const maxPipelineCount = Math.max(1, ...admissionPipeline.map((p) => p.count));

  const upcomingExams = examinations
    .filter((e) => e.status === 'scheduled' || e.status === 'ongoing')
    .sort((a, b) => (a.startDate || '').localeCompare(b.startDate || ''));
  const nextExam = upcomingExams[0];
  const openFeeInvoicesCount = studentFees.filter((f) => f.balanceAmount > 0).length;

  return (
    <div className="space-y-6">
      {/* 1. Compact Welcome Workspace */}
      <WelcomeStrip
        greetingName={firstName}
        title="Institutional Overview"
        metaParts={[institution?.name || '', ROLE_LABELS[role], activeSessionName]}
        status={
          institution?.setupCompleted
            ? { status: 'active', label: 'Operational' }
            : { status: 'pending', label: `Setup ${setupPct}%` }
        }
        actions={
          <>
            {can('students', 'create') && (
              <button
                type="button"
                onClick={() => setActiveModule('students')}
                className="inline-flex items-center gap-2 px-4 py-2.5 rounded-[11px] bg-white/14 hover:bg-white/24 border border-white/25 text-white text-[14.5px] font-semibold backdrop-blur-sm transition-all"
              >
                <Plus className="w-4 h-4 text-[#67E8F9]" />
                Enroll Student
              </button>
            )}
            {can('attendance', 'create') && (
              <button
                type="button"
                onClick={() => setActiveModule('attendance')}
                className="inline-flex items-center gap-2 px-4 py-2.5 rounded-[11px] bg-white/14 hover:bg-white/24 border border-white/25 text-white text-[14.5px] font-semibold backdrop-blur-sm transition-all"
              >
                <CheckSquare className="w-4 h-4 text-[#10B981]" />
                Attendance
              </button>
            )}
            {can('fees', 'create') && (
              <button
                type="button"
                onClick={() => setActiveModule('fees')}
                className="inline-flex items-center gap-2 px-4 py-2.5 rounded-[11px] bg-white/14 hover:bg-white/24 border border-white/25 text-white text-[14.5px] font-semibold backdrop-blur-sm transition-all"
              >
                <CreditCard className="w-4 h-4 text-[#F59E0B]" />
                Fee Desk
              </button>
            )}
            {!institution?.setupCompleted && (
              <button
                type="button"
                onClick={() => setActiveModule('setup_wizard')}
                className="inline-flex items-center gap-2 px-4.5 py-2.5 rounded-[11px] bg-gradient-to-r from-[#0DAD9B] to-[#10B981] hover:opacity-95 text-white text-[14.5px] font-bold shadow-lg shadow-[#0DAD9B]/30 transition-all"
              >
                Continue Setup
                <ArrowRight className="w-4 h-4" />
              </button>
            )}
          </>
        }
      />

      {/* Compact Onboarding Strip (only when institution setup isn't completed) */}
      {!institution?.setupCompleted && (
        <div className="ec-card ec-tint-blue p-5 sm:p-6">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 mb-3.5">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-[11px] bg-gradient-to-br from-[#4361EE] to-[#5B55E7] text-white shadow-sm shadow-[#4361EE]/30 flex items-center justify-center shrink-0">
                <ListChecks className="w-5 h-5" />
              </div>
              <div>
                <div className="text-[16px] font-bold text-[var(--ec-text-primary)] font-display">
                  Institution Onboarding
                </div>
                <div className="text-[14px] text-[var(--ec-text-secondary)]">
                  {completedSetupCount} of {setupProgress.length} foundations configured · {setupPct}% complete
                </div>
              </div>
            </div>
            <button
              type="button"
              onClick={() => setActiveModule('setup_wizard')}
              className="text-[14.5px] font-semibold text-[#2F4CD6] dark:text-[#9CB4FF] hover:underline self-start sm:self-center"
            >
              Open 10-Step Setup →
            </button>
          </div>
          <div className="h-2.5 bg-[var(--ec-surface-muted)] rounded-full overflow-hidden mb-4">
            <div
              className="h-full bg-gradient-to-r from-[#4361EE] via-[#5B55E7] to-[#06B6D4] rounded-full transition-all duration-300"
              style={{ width: `${setupPct}%` }}
            />
          </div>
          <div className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-7 gap-2.5">
            {setupProgress.map((step) => (
              <button
                key={step.label}
                type="button"
                onClick={() => setActiveModule(step.module)}
                className={`flex items-center gap-2 px-3 py-2.5 rounded-[10px] border text-left transition-colors ${
                  step.done
                    ? 'bg-emerald-500/12 border-emerald-500/35 text-[var(--ec-text-primary)]'
                    : 'bg-[var(--ec-surface)] border-[var(--ec-border)] text-[var(--ec-text-secondary)] hover:border-[#4361EE]/45'
                }`}
              >
                <CheckCircle2
                  className={`w-4 h-4 shrink-0 ${
                    step.done ? 'text-[#10B981]' : 'text-[var(--ec-text-muted)]'
                  }`}
                />
                <span className="text-[13.5px] font-medium truncate">{step.label}</span>
              </button>
            ))}
          </div>
        </div>
      )}

      {/* 2. Asymmetric Primary Overview: Hero Enrollment Panel + Institutional Capacity Matrix */}
      <section aria-label="Primary institutional overview">
        {dataLoading ? (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
            <Skeleton variant="card" className="lg:col-span-5 h-56" />
            <Skeleton variant="card" className="lg:col-span-7 h-56" />
          </div>
        ) : (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
            {/* Hero Student Enrollment Panel (Royal Blue #4361EE Gradient Accent) */}
            <div className="lg:col-span-5 ec-editorial-hero p-6 flex flex-col justify-between gap-4">
              <div className="flex items-start justify-between gap-3">
                <div>
                  <div className="flex items-center gap-2.5 text-[16px] font-bold text-[#2F4CD6] dark:text-[#9CB4FF]">
                    <span className="w-9 h-9 rounded-[10px] bg-gradient-to-br from-[#4361EE] to-[#06B6D4] text-white shadow-sm shadow-[#4361EE]/30 flex items-center justify-center shrink-0">
                      <GraduationCap className="w-5 h-5" />
                    </span>
                    <span>Total Student Enrollment</span>
                  </div>
                  <div className="flex items-baseline gap-3 mt-3.5">
                    <span className="text-[40px] sm:text-[46px] leading-none font-extrabold tracking-[-0.03em] text-[var(--ec-text-primary)] tabular-nums font-display">
                      {yearStudents.length.toLocaleString()}
                    </span>
                    {activeStudentRatio !== null && (
                      <span className="inline-flex items-center px-2.5 py-0.5 rounded-[7px] border border-[#10B981]/35 bg-[#10B981]/14 text-[13px] font-semibold text-[#047857] dark:text-[#6EE7B7] tabular-nums">
                        {activeStudentRatio}% active
                      </span>
                    )}
                  </div>
                  <p className="text-[14px] text-[var(--ec-text-secondary)] mt-2">
                    {yearStudents.length === 0
                      ? `No students enrolled for ${activeSessionName} yet`
                      : `${activeStudentsCount.toLocaleString()} active · ${inactiveOrGraduatedCount.toLocaleString()} other statuses`}
                  </p>
                </div>

                {activeStudentRatio !== null && (
                  <MetricRing
                    percent={activeStudentRatio}
                    size={66}
                    strokeWidth={6}
                    color="#4361EE"
                  />
                )}
              </div>

              {enrollmentSparkline && enrollmentSparkline.length >= 2 && (
                <div className="pt-2">
                  <div className="flex items-center justify-between text-[13px] font-semibold text-[var(--ec-text-secondary)] mb-1">
                    <span>Intake Velocity</span>
                    <span>Recent Cycles</span>
                  </div>
                  <div className="h-14 w-full">
                    <ResponsiveContainer width="100%" height="100%">
                      <AreaChart
                        data={enrollmentSparkline.map((v, i) => ({ idx: i, v }))}
                        margin={{ top: 2, right: 2, left: 2, bottom: 2 }}
                      >
                        <defs>
                          <linearGradient id="ecHeroSpark" x1="0" y1="0" x2="0" y2="1">
                            <stop offset="5%" stopColor="#4361EE" stopOpacity={0.38} />
                            <stop offset="95%" stopColor="#06B6D4" stopOpacity={0.0} />
                          </linearGradient>
                        </defs>
                        <Area
                          type="monotone"
                          dataKey="v"
                          stroke="#4361EE"
                          strokeWidth={2.5}
                          fill="url(#ecHeroSpark)"
                        />
                      </AreaChart>
                    </ResponsiveContainer>
                  </div>
                </div>
              )}

              <div className="pt-3.5 border-t border-[#4361EE]/18 dark:border-[#4361EE]/28 flex items-center justify-between gap-3">
                <button
                  type="button"
                  onClick={() => setActiveModule('students')}
                  className="inline-flex items-center gap-1.5 text-[14px] font-semibold text-[#2F4CD6] dark:text-[#9CB4FF] hover:underline group"
                >
                  <span>Open Student Directory</span>
                  <ArrowRight className="w-4 h-4 transition-transform group-hover:translate-x-0.5" />
                </button>
                <span className="text-[13px] font-mono text-[var(--ec-text-secondary)]">
                  {activeSessionName}
                </span>
              </div>
            </div>

            {/* Institutional Capacity & Academic Structure Companion Panel */}
            <div className="lg:col-span-7 ec-card overflow-hidden flex flex-col justify-between">
              {/* Top Half: Faculty (Violet #8054E9) & Staff (Teal #0DAD9B) Side-by-Side Split */}
              <div className="grid grid-cols-1 sm:grid-cols-2 divide-y sm:divide-y-0 sm:divide-x divide-[var(--ec-border)]">
                {/* Teaching Faculty — Violet Gradient Accent */}
                <div className="p-6 bg-gradient-to-br from-[#8054E9]/10 via-transparent to-transparent dark:from-[#8054E9]/18 flex flex-col justify-between gap-3.5">
                  <div className="flex items-start justify-between gap-3">
                    <div>
                      <div className="flex items-center gap-2.5 text-[16px] font-semibold text-[#6538D4] dark:text-[#D2C2FF]">
                        <span className="w-8.5 h-8.5 rounded-[9px] bg-gradient-to-br from-[#8054E9] to-[#5B55E7] text-white shadow-sm shadow-[#8054E9]/30 flex items-center justify-center shrink-0">
                          <Users className="w-4 h-4" />
                        </span>
                        <span>Teaching Faculty</span>
                      </div>
                      <div className="flex items-baseline gap-2.5 mt-3">
                        <span className="text-[32px] leading-none font-bold font-display text-[var(--ec-text-primary)] tabular-nums">
                          {facultyList.length.toLocaleString()}
                        </span>
                        {activeFacultyRatio !== null && (
                          <span className="text-[13.5px] font-mono font-semibold text-[#6538D4] dark:text-[#D2C2FF] tabular-nums">
                            {activeFacultyRatio}% active
                          </span>
                        )}
                      </div>
                    </div>
                    <button
                      type="button"
                      onClick={() => setActiveModule('faculty')}
                      className="text-[14px] font-semibold text-[#6538D4] dark:text-[#D2C2FF] hover:underline inline-flex items-center gap-1"
                    >
                      Faculty <ArrowRight className="w-4 h-4" />
                    </button>
                  </div>
                  <div>
                    <div className="h-2 w-full rounded-full bg-[var(--ec-surface-muted)] overflow-hidden">
                      <div
                        className="h-full rounded-full bg-gradient-to-r from-[#8054E9] to-[#5B55E7] transition-all duration-300"
                        style={{ width: `${activeFacultyRatio ?? 0}%` }}
                      />
                    </div>
                    <div className="text-[13.5px] text-[var(--ec-text-secondary)] mt-2">
                      {facultyList.length === 0
                        ? 'No faculty members added yet'
                        : `${activeFacultyCount} active educators across ${activeDeptsCount} departments`}
                    </div>
                  </div>
                </div>

                {/* Non-Teaching Staff — Teal Gradient Accent */}
                <div className="p-6 bg-gradient-to-br from-[#0DAD9B]/10 via-transparent to-transparent dark:from-[#0DAD9B]/18 flex flex-col justify-between gap-3.5">
                  <div className="flex items-start justify-between gap-3">
                    <div>
                      <div className="flex items-center gap-2.5 text-[16px] font-semibold text-[#0A7D70] dark:text-[#5EEAD4]">
                        <span className="w-8.5 h-8.5 rounded-[9px] bg-gradient-to-br from-[#0DAD9B] to-[#10B981] text-white shadow-sm shadow-[#0DAD9B]/30 flex items-center justify-center shrink-0">
                          <Briefcase className="w-4 h-4" />
                        </span>
                        <span>Non-Teaching Staff</span>
                      </div>
                      <div className="flex items-baseline gap-2.5 mt-3">
                        <span className="text-[32px] leading-none font-bold font-display text-[var(--ec-text-primary)] tabular-nums">
                          {staffList.length.toLocaleString()}
                        </span>
                        {activeStaffRatio !== null && (
                          <span className="text-[13.5px] font-mono font-semibold text-[#0A7D70] dark:text-[#5EEAD4] tabular-nums">
                            {activeStaffRatio}% active
                          </span>
                        )}
                      </div>
                    </div>
                    <button
                      type="button"
                      onClick={() => setActiveModule('staff')}
                      className="text-[14px] font-semibold text-[#0A7D70] dark:text-[#5EEAD4] hover:underline inline-flex items-center gap-1"
                    >
                      Staff <ArrowRight className="w-4 h-4" />
                    </button>
                  </div>
                  <div>
                    <div className="h-2 w-full rounded-full bg-[var(--ec-surface-muted)] overflow-hidden">
                      <div
                        className="h-full rounded-full bg-gradient-to-r from-[#0DAD9B] to-[#10B981] transition-all duration-300"
                        style={{ width: `${activeStaffRatio ?? 0}%` }}
                      />
                    </div>
                    <div className="text-[13.5px] text-[var(--ec-text-secondary)] mt-2">
                      {staffList.length === 0
                        ? 'No operational staff added yet'
                        : `${activeStaffCount} active admin & campus operations`}
                    </div>
                  </div>
                </div>
              </div>

              {/* Bottom Half: Academic Structure Matrix (Cyan & Indigo Accent) */}
              <div className="border-t border-[var(--ec-border)] bg-gradient-to-r from-[#06B6D4]/9 via-[#5B55E7]/7 to-transparent dark:from-[#06B6D4]/16 dark:via-[#5B55E7]/12">
                <div className="px-6 py-3 border-b border-[var(--ec-border)] flex items-center justify-between">
                  <span className="inline-flex items-center gap-2 text-[13px] font-bold uppercase tracking-[0.06em] text-[#0E7490] dark:text-[#67E8F9]">
                    <Layers className="w-4 h-4 text-[#06B6D4]" />
                    Academic Architecture
                  </span>
                  <button
                    type="button"
                    onClick={() => setActiveModule('academics')}
                    className="text-[13.5px] font-semibold text-[#463FD4] dark:text-[#C4BFFF] hover:underline inline-flex items-center gap-1"
                  >
                    Manage Academics <ArrowRight className="w-4 h-4" />
                  </button>
                </div>
                <div className="grid grid-cols-2 sm:grid-cols-4 divide-y sm:divide-y-0 sm:divide-x divide-[var(--ec-border)]">
                  <button
                    type="button"
                    onClick={() => setActiveModule('classes')}
                    className="p-4 sm:p-5 text-left hover:bg-[#06B6D4]/10 transition-colors"
                  >
                    <div className="flex items-center gap-2 text-[13.5px] font-medium text-[var(--ec-text-secondary)]">
                      <span className="w-2.5 h-2.5 rounded-full bg-[#06B6D4]" />
                      Active Classes
                    </div>
                    <div className="text-[26px] font-bold font-display text-[var(--ec-text-primary)] tabular-nums mt-1">
                      {activeClassesCount}
                    </div>
                  </button>
                  <button
                    type="button"
                    onClick={() => setActiveModule('departments')}
                    className="p-4 sm:p-5 text-left hover:bg-[#5B55E7]/10 transition-colors"
                  >
                    <div className="flex items-center gap-2 text-[13.5px] font-medium text-[var(--ec-text-secondary)]">
                      <span className="w-2.5 h-2.5 rounded-full bg-[#5B55E7]" />
                      Departments
                    </div>
                    <div className="text-[26px] font-bold font-display text-[var(--ec-text-primary)] tabular-nums mt-1">
                      {activeDeptsCount}
                    </div>
                  </button>
                  <button
                    type="button"
                    onClick={() => setActiveModule('programs')}
                    className="p-4 sm:p-5 text-left hover:bg-[#8054E9]/10 transition-colors"
                  >
                    <div className="flex items-center gap-2 text-[13.5px] font-medium text-[var(--ec-text-secondary)]">
                      <span className="w-2.5 h-2.5 rounded-full bg-[#8054E9]" />
                      Programs
                    </div>
                    <div className="text-[26px] font-bold font-display text-[var(--ec-text-primary)] tabular-nums mt-1">
                      {programs.length}
                    </div>
                  </button>
                  <button
                    type="button"
                    onClick={() => setActiveModule('subjects')}
                    className="p-4 sm:p-5 text-left hover:bg-[#0DAD9B]/10 transition-colors"
                  >
                    <div className="flex items-center gap-2 text-[13.5px] font-medium text-[var(--ec-text-secondary)]">
                      <span className="w-2.5 h-2.5 rounded-full bg-[#0DAD9B]" />
                      Subjects
                    </div>
                    <div className="text-[26px] font-bold font-display text-[var(--ec-text-primary)] tabular-nums mt-1">
                      {subjects.length}
                    </div>
                  </button>
                </div>
              </div>
            </div>
          </div>
        )}
      </section>

      {/* 3. Operational Overview (Colorful Visual Gauges & Status Pulse) */}
      <section aria-label="Operational overview" className="space-y-4">
        <div className="flex items-center justify-between">
          <h2 className="text-[21px] font-bold text-[var(--ec-text-primary)] font-display tracking-[-0.015em]">
            Daily Operations &amp; Financial Pulse
          </h2>
        </div>

        {dataLoading ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-5 gap-4">
            {Array.from({ length: 5 }).map((_, i) => (
              <Skeleton key={i} variant="card" />
            ))}
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-5 gap-4">
            {/* Attendance Today — Emerald (#10B981) Accent */}
            <button
              type="button"
              onClick={() => setActiveModule('attendance')}
              className="ec-card-interactive ec-tint-emerald p-5 text-left flex items-center justify-between gap-3"
            >
              <div className="min-w-0">
                <div className="flex items-center gap-2 text-[14px] font-semibold text-[#047857] dark:text-[#6EE7B7]">
                  <span className="w-7 h-7 rounded-[8px] bg-gradient-to-br from-[#10B981] to-[#0DAD9B] text-white flex items-center justify-center shrink-0">
                    <CheckSquare className="w-4 h-4" />
                  </span>
                  <span className="truncate">Attendance</span>
                </div>
                <div className="text-[28px] font-bold font-display text-[var(--ec-text-primary)] tabular-nums mt-2.5 leading-none">
                  {todayPresentPct !== null ? `${todayPresentPct}%` : '—'}
                </div>
                <div className="text-[13px] text-[var(--ec-text-secondary)] mt-2 truncate">
                  {todayAttendance.length === 0
                    ? 'Not logged today'
                    : `${todayAttendance.filter((a) => a.status === 'present' || a.status === 'late').length}/${todayAttendance.length} present`}
                </div>
              </div>
              <MetricRing
                percent={todayPresentPct ?? 0}
                size={60}
                strokeWidth={5.5}
                color="#10B981"
                centerLabel={todayPresentPct !== null ? `${todayPresentPct}%` : '—'}
              />
            </button>

            {/* Fee Collection — Amber (#F59E0B) Accent */}
            <button
              type="button"
              onClick={() => setActiveModule('accounting')}
              className="ec-card-interactive ec-tint-orange p-5 text-left flex items-center justify-between gap-3"
            >
              <div className="min-w-0">
                <div className="flex items-center gap-2 text-[14px] font-semibold text-[#B45309] dark:text-[#FCD34D]">
                  <span className="w-7 h-7 rounded-[8px] bg-gradient-to-br from-[#F59E0B] to-[#F05D78] text-white flex items-center justify-center shrink-0">
                    <TrendingUp className="w-4 h-4" />
                  </span>
                  <span className="truncate">Fee Collection</span>
                </div>
                <div className="text-[24px] font-bold font-display text-[var(--ec-text-primary)] tabular-nums mt-2.5 truncate leading-none">
                  {formatCurrency(collectedFeesTotal, currency)}
                </div>
                <div className="text-[13px] text-[var(--ec-text-secondary)] mt-2 truncate">
                  {payments.filter((p) => p.gatewayStatus === 'recorded').length} recorded receipts
                </div>
              </div>
              <MetricRing
                percent={feeCollectionRate ?? 0}
                size={60}
                strokeWidth={5.5}
                color="#F59E0B"
                centerLabel={feeCollectionRate !== null ? `${feeCollectionRate}%` : '—'}
              />
            </button>

            {/* Pending Fees — Coral (#F05D78) Accent */}
            <button
              type="button"
              onClick={() => setActiveModule('fees')}
              className="ec-card-interactive ec-tint-coral p-5 text-left flex flex-col justify-between gap-3"
            >
              <div className="flex items-start justify-between gap-2">
                <div className="min-w-0">
                  <div className="flex items-center gap-2 text-[14px] font-semibold text-[#C81E47] dark:text-[#FDA4AF]">
                    <span className="w-7 h-7 rounded-[8px] bg-gradient-to-br from-[#F05D78] to-[#8054E9] text-white flex items-center justify-center shrink-0">
                      <CreditCard className="w-4 h-4" />
                    </span>
                    <span className="truncate">Pending Fees</span>
                  </div>
                  <div className="text-[24px] font-bold font-display text-[var(--ec-text-primary)] tabular-nums mt-2.5 truncate leading-none">
                    {formatCurrency(pendingFeesTotal, currency)}
                  </div>
                </div>
                {openFeeInvoicesCount > 0 && (
                  <span className="px-2 py-0.5 rounded-[6px] border border-[#F05D78]/35 bg-[#F05D78]/15 text-[12.5px] font-semibold text-[#C81E47] dark:text-[#FDA4AF] tabular-nums shrink-0">
                    {openFeeInvoicesCount} open
                  </span>
                )}
              </div>
              <div>
                <div className="h-2 w-full rounded-full bg-[var(--ec-surface-muted)] overflow-hidden">
                  <div
                    className="h-full rounded-full bg-gradient-to-r from-[#F05D78] to-[#8054E9]"
                    style={{
                      width: `${
                        totalBilledFees > 0
                          ? Math.min(100, Math.round((pendingFeesTotal / totalBilledFees) * 100))
                          : 0
                      }%`,
                    }}
                  />
                </div>
                <div className="text-[13px] text-[var(--ec-text-secondary)] mt-2 truncate">
                  {totalBilledFees > 0 ? `Of ${formatCurrency(totalBilledFees, currency)} billed` : 'No invoices yet'}
                </div>
              </div>
            </button>

            {/* Admissions — Electric Indigo (#5B55E7) Accent */}
            <button
              type="button"
              onClick={() => setActiveModule('admissions')}
              className="ec-card-interactive ec-tint-purple p-5 text-left flex flex-col justify-between gap-3"
            >
              <div className="flex items-start justify-between gap-2">
                <div>
                  <div className="flex items-center gap-2 text-[14px] font-semibold text-[#463FD4] dark:text-[#C4BFFF]">
                    <span className="w-7 h-7 rounded-[8px] bg-gradient-to-br from-[#5B55E7] to-[#8054E9] text-white flex items-center justify-center shrink-0">
                      <UserCheck className="w-4 h-4" />
                    </span>
                    <span>Admissions</span>
                  </div>
                  <div className="text-[28px] font-bold font-display text-[var(--ec-text-primary)] tabular-nums mt-2.5 leading-none">
                    {admissions.length}
                  </div>
                </div>
                {pendingAdmissions > 0 && (
                  <span className="px-2 py-0.5 rounded-[6px] border border-[#5B55E7]/35 bg-[#5B55E7]/15 text-[12.5px] font-semibold text-[#463FD4] dark:text-[#C4BFFF] tabular-nums shrink-0">
                    {pendingAdmissions} review
                  </span>
                )}
              </div>
              <div>
                <div className="h-2 w-full rounded-full bg-[var(--ec-surface-muted)] overflow-hidden">
                  <div
                    className="h-full rounded-full bg-gradient-to-r from-[#5B55E7] to-[#8054E9]"
                    style={{ width: `${admissionApprovalPct ?? 0}%` }}
                  />
                </div>
                <div className="text-[13px] text-[var(--ec-text-secondary)] mt-2 truncate">
                  {admissions.length === 0 ? 'No applicants yet' : `${approvedAdmissions} approved/enrolled`}
                </div>
              </div>
            </button>

            {/* Upcoming Exams — Premium Violet (#8054E9) Accent */}
            <button
              type="button"
              onClick={() => setActiveModule('examinations')}
              className="ec-card-interactive ec-tint-pink p-5 text-left flex flex-col justify-between gap-3 sm:col-span-2 lg:col-span-1"
            >
              <div className="flex items-start justify-between gap-2">
                <div>
                  <div className="flex items-center gap-2 text-[14px] font-semibold text-[#6538D4] dark:text-[#D2C2FF]">
                    <span className="w-7 h-7 rounded-[8px] bg-gradient-to-br from-[#8054E9] to-[#F05D78] text-white flex items-center justify-center shrink-0">
                      <FileText className="w-4 h-4" />
                    </span>
                    <span>Upcoming Exams</span>
                  </div>
                  <div className="text-[28px] font-bold font-display text-[var(--ec-text-primary)] tabular-nums mt-2.5 leading-none">
                    {upcomingExams.length}
                  </div>
                </div>
                <span className="px-2 py-0.5 rounded-[6px] border border-[#8054E9]/32 bg-[#8054E9]/14 text-[12.5px] font-semibold text-[#6538D4] dark:text-[#D2C2FF] tabular-nums shrink-0">
                  {examinations.length} total
                </span>
              </div>
              <div className="text-[13px] text-[var(--ec-text-secondary)] truncate">
                {nextExam
                  ? `${nextExam.name}${nextExam.startDate ? ` · ${formatDate(nextExam.startDate)}` : ''}`
                  : `${examinations.length} total exam cycles`}
              </div>
            </button>
          </div>
        )}
      </section>

      {/* 4. Premium Analytics Workspace with Interactive Date-Range Filter */}
      <section aria-label="Institutional analytics" className="space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div>
            <h2 className="text-[22px] font-bold text-[var(--ec-text-primary)] tracking-[-0.015em] font-display">
              Institutional Analytics
            </h2>
            <p className="text-[14px] text-[var(--ec-text-secondary)] mt-0.5">
              Live enrollment, revenue, attendance, and academic metrics across your selected window
            </p>
          </div>
          <div
            className="inline-flex items-center p-1 rounded-[11px] bg-[var(--ec-surface-muted)] border border-[var(--ec-border)] w-fit"
            role="group"
            aria-label="Analytics date range"
          >
            {RANGE_OPTIONS.map((opt) => {
              const active = analyticsRange === opt.key;
              return (
                <button
                  key={opt.key}
                  type="button"
                  onClick={() => setAnalyticsRange(opt.key)}
                  className={`px-3 py-1.5 rounded-[8px] text-[13.5px] font-medium transition-colors whitespace-nowrap ${
                    active
                      ? 'bg-gradient-to-r from-[#4361EE] to-[#5B55E7] text-white shadow-sm font-semibold'
                      : 'text-[var(--ec-text-secondary)] hover:text-[var(--ec-text-primary)] border border-transparent'
                  }`}
                >
                  {opt.label}
                </button>
              );
            })}
          </div>
        </div>

        {/* Analytics Row 1: Monthly Fee Revenue (Orange/Coral) + Attendance Trends & Breakdown (Emerald) */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
          <SectionCard
            className="lg:col-span-7"
            variant="tinted-header"
            accent="orange"
            icon={TrendingUp}
            title="Monthly Revenue & Fee Collection"
            subtitle="Recorded payment receipts aggregated across billing cycles"
            action={
              <div className="text-right">
                <div className="text-[13px] font-medium text-[var(--ec-text-secondary)]">
                  Window Total
                </div>
                <div className="text-[16.5px] font-bold font-mono text-[#B45309] dark:text-[#FCD34D] tabular-nums">
                  {formatCurrency(rangedPaymentsTotal, currency)}
                </div>
              </div>
            }
          >
            {dataLoading ? (
              <div className="rounded-[10px] bg-[var(--ec-surface-elevated)] border border-[var(--ec-border)] p-5 h-64 flex items-end gap-4">
                {Array.from({ length: 6 }).map((_, i) => (
                  <div key={i} className="flex-1 flex flex-col items-center justify-end h-full gap-2">
                    <Skeleton
                      className={`w-full max-w-[48px] rounded-t-[6px] ${i % 2 === 0 ? 'h-28' : 'h-40'}`}
                    />
                    <Skeleton className="h-3 w-12 rounded-[4px]" />
                  </div>
                ))}
              </div>
            ) : monthlyCollections.length === 0 ? (
              <div className="py-14 px-6 text-center border border-dashed border-[var(--ec-border-strong)] rounded-[12px] bg-[var(--ec-surface-elevated)]">
                <div className="w-12 h-12 rounded-[12px] bg-gradient-to-br from-[#F59E0B] to-[#F05D78] text-white shadow-sm flex items-center justify-center mx-auto mb-3">
                  <CreditCard className="w-5.5 h-5.5" />
                </div>
                <p className="text-[16px] font-semibold text-[var(--ec-text-primary)]">
                  No fee transactions in this period
                </p>
                <p className="text-[14px] text-[var(--ec-text-secondary)] mt-1 max-w-md mx-auto">
                  Monthly collection charts appear automatically once fee receipts are recorded.
                </p>
              </div>
            ) : (
              <div className="h-64 w-full">
                <ResponsiveContainer width="100%" height="100%">
                  <AreaChart data={monthlyCollections} margin={{ top: 10, right: 14, left: 0, bottom: 0 }}>
                    <defs>
                      <linearGradient id="ecFeeArea" x1="0" y1="0" x2="0" y2="1">
                        <stop offset="5%" stopColor="#F59E0B" stopOpacity={0.38} />
                        <stop offset="95%" stopColor="#F05D78" stopOpacity={0.0} />
                      </linearGradient>
                    </defs>
                    <CartesianGrid strokeDasharray="3 3" stroke={gridStroke} vertical={false} />
                    <XAxis dataKey="month" stroke={axisTickColor} tick={{ fontSize: 13 }} />
                    <YAxis stroke={axisTickColor} tick={{ fontSize: 13 }} width={68} />
                    <Tooltip
                      content={<ChartTooltip valueFormatter={(v) => formatCurrency(v, currency)} />}
                    />
                    <Area
                      type="monotone"
                      dataKey="total"
                      name="Collected"
                      stroke="#F59E0B"
                      strokeWidth={2.5}
                      fill="url(#ecFeeArea)"
                      activeDot={{ r: 5, fill: '#F05D78', stroke: '#F59E0B', strokeWidth: 2 }}
                    />
                  </AreaChart>
                </ResponsiveContainer>
              </div>
            )}
          </SectionCard>

          <SectionCard
            className="lg:col-span-5"
            variant="tinted-header"
            accent="emerald"
            icon={Activity}
            title="Attendance Trends"
            subtitle={
              overallAttendanceRate !== null
                ? `${overallAttendanceRate}% overall attendance across ${rangedStudentAttendance.length} logs`
                : 'Daily presence rate & status breakdown'
            }
            action={
              <div className="inline-flex items-center p-0.5 rounded-[9px] bg-[var(--ec-surface-muted)] border border-[var(--ec-border)]">
                <button
                  type="button"
                  onClick={() => setAttendanceView('trend')}
                  className={`px-2.5 py-1 rounded-[7px] text-[13px] font-medium transition-colors ${
                    attendanceView === 'trend'
                      ? 'bg-[var(--ec-surface)] text-[var(--ec-text-primary)] shadow-xs font-semibold'
                      : 'text-[var(--ec-text-muted)] hover:text-[var(--ec-text-primary)]'
                  }`}
                >
                  Trend
                </button>
                <button
                  type="button"
                  onClick={() => setAttendanceView('breakdown')}
                  className={`px-2.5 py-1 rounded-[7px] text-[13px] font-medium transition-colors ${
                    attendanceView === 'breakdown'
                      ? 'bg-[var(--ec-surface)] text-[var(--ec-text-primary)] shadow-xs font-semibold'
                      : 'text-[var(--ec-text-muted)] hover:text-[var(--ec-text-primary)]'
                  }`}
                >
                  Split
                </button>
              </div>
            }
          >
            {dataLoading ? (
              <div className="h-64 flex items-center justify-center">
                <Skeleton variant="circle" className="w-40 h-40" />
              </div>
            ) : rangedStudentAttendance.length === 0 ? (
              <div className="py-12 px-4 text-center border border-dashed border-[var(--ec-border-strong)] rounded-[12px] bg-[var(--ec-surface-elevated)]">
                <div className="w-12 h-12 rounded-[12px] bg-gradient-to-br from-[#10B981] to-[#0DAD9B] text-white shadow-sm flex items-center justify-center mx-auto mb-3">
                  <CheckSquare className="w-5.5 h-5.5" />
                </div>
                <p className="text-[16px] font-semibold text-[var(--ec-text-primary)]">
                  No attendance logged in this period
                </p>
                <p className="text-[14px] text-[var(--ec-text-secondary)] mt-1">
                  Trends populate automatically once attendance sessions are saved.
                </p>
              </div>
            ) : attendanceView === 'trend' ? (
              <div className="space-y-3">
                <div className="h-44 w-full">
                  <ResponsiveContainer width="100%" height="100%">
                    <LineChart data={attendanceDailyTrend} margin={{ top: 8, right: 10, left: -12, bottom: 0 }}>
                      <CartesianGrid strokeDasharray="3 3" stroke={gridStroke} vertical={false} />
                      <XAxis dataKey="date" stroke={axisTickColor} tick={{ fontSize: 13 }} />
                      <YAxis domain={[0, 100]} stroke={axisTickColor} tick={{ fontSize: 13 }} />
                      <Tooltip content={<ChartTooltip valueFormatter={(v) => `${v}%`} />} />
                      <Line
                        type="monotone"
                        dataKey="rate"
                        name="Present Rate"
                        stroke="#10B981"
                        strokeWidth={2.5}
                        dot={{ r: 3.5, fill: '#10B981' }}
                        activeDot={{ r: 5.5, fill: '#0DAD9B', stroke: '#10B981', strokeWidth: 2 }}
                      />
                    </LineChart>
                  </ResponsiveContainer>
                </div>
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
                  {attendanceBreakdown.map((item) => (
                    <div
                      key={item.name}
                      className="flex items-center justify-between px-2.5 py-2 rounded-[8px] bg-[var(--ec-surface-elevated)] border border-[var(--ec-border)] text-[13px]"
                    >
                      <span className="flex items-center gap-1.5 text-[var(--ec-text-secondary)]">
                        <span
                          className="w-2.5 h-2.5 rounded-full shrink-0"
                          style={{ backgroundColor: item.color }}
                        />
                        {item.name}
                      </span>
                      <span className="font-mono font-semibold text-[var(--ec-text-primary)] tabular-nums">
                        {item.value}
                      </span>
                    </div>
                  ))}
                </div>
              </div>
            ) : (
              <div className="space-y-4">
                <div className="h-44 w-full">
                  <ResponsiveContainer width="100%" height="100%">
                    <PieChart>
                      <Pie
                        data={attendanceBreakdown}
                        dataKey="value"
                        nameKey="name"
                        cx="50%"
                        cy="50%"
                        innerRadius={48}
                        outerRadius={72}
                        paddingAngle={3}
                      >
                        {attendanceBreakdown.map((entry) => (
                          <Cell key={entry.name} fill={entry.color} stroke="transparent" />
                        ))}
                      </Pie>
                      <Tooltip content={<ChartTooltip />} />
                    </PieChart>
                  </ResponsiveContainer>
                </div>
                <div className="grid grid-cols-2 gap-2">
                  {attendanceBreakdown.map((item) => (
                    <div
                      key={item.name}
                      className="flex items-center justify-between px-3 py-2 rounded-[8px] bg-[var(--ec-surface-elevated)] border border-[var(--ec-border)]"
                    >
                      <span className="flex items-center gap-2 text-[13.5px] text-[var(--ec-text-secondary)]">
                        <span
                          className="w-2.5 h-2.5 rounded-full shrink-0"
                          style={{ backgroundColor: item.color }}
                        />
                        {item.name}
                      </span>
                      <span className="font-mono text-[13.5px] font-semibold text-[var(--ec-text-primary)] tabular-nums">
                        {item.value}
                      </span>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </SectionCard>
        </div>

        {/* Analytics Row 2: Student Enrollment Over Time (Blue + Violet Gradient) + Department Distribution */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
          <SectionCard
            className="lg:col-span-6"
            variant="tinted-header"
            accent="blue"
            icon={GraduationCap}
            title="Student Enrollment Over Time"
            subtitle="Monthly student onboarding across selected period"
          >
            {enrollmentTrend.length === 0 ? (
              <div className="py-12 px-4 text-center border border-dashed border-[var(--ec-border-strong)] rounded-[12px] bg-[var(--ec-surface-elevated)]">
                <p className="text-[16px] font-semibold text-[var(--ec-text-primary)]">
                  No enrollment activity in this window
                </p>
                <p className="text-[14px] text-[var(--ec-text-secondary)] mt-1">
                  Monthly intake bars appear as students are enrolled.
                </p>
              </div>
            ) : (
              <div className="h-60 w-full">
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={enrollmentTrend} margin={{ top: 8, right: 12, left: -12, bottom: 0 }}>
                    <defs>
                      <linearGradient id="ecEnrollBarGrad" x1="0" y1="0" x2="0" y2="1">
                        <stop offset="0%" stopColor="#4361EE" />
                        <stop offset="100%" stopColor="#8054E9" />
                      </linearGradient>
                    </defs>
                    <CartesianGrid strokeDasharray="3 3" stroke={gridStroke} vertical={false} />
                    <XAxis dataKey="month" stroke={axisTickColor} tick={{ fontSize: 13 }} />
                    <YAxis allowDecimals={false} stroke={axisTickColor} tick={{ fontSize: 13 }} />
                    <Tooltip content={<ChartTooltip />} />
                    <Bar
                      dataKey="count"
                      name="Students Enrolled"
                      fill="url(#ecEnrollBarGrad)"
                      radius={[7, 7, 0, 0]}
                      maxBarSize={40}
                    />
                  </BarChart>
                </ResponsiveContainer>
              </div>
            )}
          </SectionCard>

          <SectionCard
            className="lg:col-span-6"
            variant="tinted-header"
            accent="cyan"
            icon={Building2}
            title="Department-wise Distribution"
            subtitle="Active student distribution across academic departments"
          >
            {departmentDistribution.length === 0 ? (
              <div className="py-12 px-4 text-center border border-dashed border-[var(--ec-border-strong)] rounded-[12px] bg-[var(--ec-surface-elevated)]">
                <p className="text-[16px] font-semibold text-[var(--ec-text-primary)]">
                  No student distribution data yet
                </p>
                <p className="text-[14px] text-[var(--ec-text-secondary)] mt-1">
                  Enroll students and assign departments to view breakdown metrics.
                </p>
              </div>
            ) : (
              <div className="h-60 w-full">
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart
                    data={departmentDistribution}
                    layout="vertical"
                    margin={{ top: 4, right: 20, left: 10, bottom: 4 }}
                  >
                    <CartesianGrid strokeDasharray="3 3" stroke={gridStroke} horizontal={false} />
                    <XAxis type="number" allowDecimals={false} stroke={axisTickColor} tick={{ fontSize: 13 }} />
                    <YAxis
                      type="category"
                      dataKey="name"
                      width={132}
                      stroke={axisTickColor}
                      tick={{ fontSize: 13 }}
                    />
                    <Tooltip content={<ChartTooltip />} />
                    <Bar dataKey="count" name="Students" radius={[0, 7, 7, 0]} maxBarSize={26}>
                      {departmentDistribution.map((_, idx) => (
                        <Cell key={idx} fill={CHART_PALETTE[idx % CHART_PALETTE.length]} />
                      ))}
                    </Bar>
                  </BarChart>
                </ResponsiveContainer>
              </div>
            )}
          </SectionCard>
        </div>

        {/* Analytics Row 3: Admission Statistics + Academic Performance */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
          <SectionCard
            className="lg:col-span-5"
            variant="tinted-header"
            accent="violet"
            icon={UserCheck}
            title="Admission Statistics"
            subtitle="Live application funnel and stage conversion"
            action={
              rangedAdmissions.length > 0 ? (
                <span className="font-mono text-[14px] font-semibold text-[#6538D4] dark:text-[#D2C2FF] tabular-nums">
                  {rangedAdmissions.length} total
                </span>
              ) : undefined
            }
          >
            {admissionPipeline.length === 0 ? (
              <div className="py-12 px-4 text-center border border-dashed border-[var(--ec-border-strong)] rounded-[12px] bg-[var(--ec-surface-elevated)]">
                <p className="text-[16px] font-semibold text-[var(--ec-text-primary)]">
                  No admission applications in this window
                </p>
                <p className="text-[14px] text-[var(--ec-text-secondary)] mt-1">
                  Stage funnel bars populate automatically as applications arrive.
                </p>
              </div>
            ) : (
              <div className="space-y-4">
                {admissionPipeline.map((stage) => {
                  const pct = Math.round((stage.count / maxPipelineCount) * 100);
                  const share =
                    rangedAdmissions.length > 0
                      ? Math.round((stage.count / rangedAdmissions.length) * 100)
                      : 0;
                  return (
                    <div key={stage.stage} className="space-y-1.5">
                      <div className="flex items-center justify-between text-[14px]">
                        <span className="flex items-center gap-2 font-medium text-[var(--ec-text-primary)]">
                          <span
                            className="w-2.5 h-2.5 rounded-full shrink-0"
                            style={{ backgroundColor: stage.color }}
                          />
                          {stage.stage}
                        </span>
                        <span className="font-mono text-[13.5px] font-semibold text-[var(--ec-text-secondary)] tabular-nums">
                          {stage.count} ({share}%)
                        </span>
                      </div>
                      <div className="h-2.5 w-full rounded-full bg-[var(--ec-surface-muted)] overflow-hidden">
                        <div
                          className="h-full rounded-full transition-all duration-300"
                          style={{
                            width: `${Math.max(stage.count > 0 ? 6 : 0, pct)}%`,
                            backgroundColor: stage.color,
                          }}
                        />
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </SectionCard>

          <SectionCard
            className="lg:col-span-7"
            variant="tinted-header"
            accent="pink"
            icon={Award}
            title={canReadMarksCollection ? 'Academic Performance' : 'Examination Cycles'}
            subtitle={
              canReadMarksCollection
                ? 'Score band distribution and pass metrics across recorded evaluations'
                : 'Status distribution across scheduled institutional examinations'
            }
            action={
              academicPerformance ? (
                <div className="flex items-center gap-4 text-right">
                  <div>
                    <div className="text-[13px] font-medium text-[var(--ec-text-secondary)]">Avg Score</div>
                    <div className="text-[16px] font-bold font-mono text-[#4361EE] dark:text-[#9CB4FF] tabular-nums">
                      {academicPerformance.avgPercent}%
                    </div>
                  </div>
                  <div>
                    <div className="text-[13px] font-medium text-[var(--ec-text-secondary)]">Pass Rate</div>
                    <div className="text-[16px] font-bold font-mono text-[#10B981] tabular-nums">
                      {academicPerformance.passRate}%
                    </div>
                  </div>
                </div>
              ) : undefined
            }
          >
            {canReadMarksCollection ? (
              !academicPerformance ? (
                <div className="py-12 px-4 text-center border border-dashed border-[var(--ec-border-strong)] rounded-[12px] bg-[var(--ec-surface-elevated)]">
                  <div className="w-12 h-12 rounded-[12px] bg-gradient-to-br from-[#8054E9] to-[#F05D78] text-white shadow-sm flex items-center justify-center mx-auto mb-3">
                    <Award className="w-5.5 h-5.5" />
                  </div>
                  <p className="text-[16px] font-semibold text-[var(--ec-text-primary)]">
                    No examination marks recorded yet
                  </p>
                  <p className="text-[14px] text-[var(--ec-text-secondary)] mt-1 max-w-md mx-auto">
                    Score distributions and pass rates appear automatically once exam marks are entered.
                  </p>
                </div>
              ) : (
                <div className="h-56 w-full">
                  <ResponsiveContainer width="100%" height="100%">
                    <BarChart
                      data={academicPerformance.bands}
                      margin={{ top: 8, right: 12, left: -12, bottom: 0 }}
                    >
                      <CartesianGrid strokeDasharray="3 3" stroke={gridStroke} vertical={false} />
                      <XAxis dataKey="band" stroke={axisTickColor} tick={{ fontSize: 13 }} />
                      <YAxis allowDecimals={false} stroke={axisTickColor} tick={{ fontSize: 13 }} />
                      <Tooltip content={<ChartTooltip />} />
                      <Bar dataKey="count" name="Evaluations" radius={[7, 7, 0, 0]} maxBarSize={42}>
                        {academicPerformance.bands.map((b) => (
                          <Cell key={b.band} fill={b.color} />
                        ))}
                      </Bar>
                    </BarChart>
                  </ResponsiveContainer>
                </div>
              )
            ) : examCycleBreakdown.length === 0 ? (
              <div className="py-12 px-4 text-center border border-dashed border-[var(--ec-border-strong)] rounded-[12px] bg-[var(--ec-surface-elevated)]">
                <p className="text-[16px] font-semibold text-[var(--ec-text-primary)]">
                  No examinations scheduled yet
                </p>
                <p className="text-[14px] text-[var(--ec-text-secondary)] mt-1">
                  Examination cycle metrics appear here once assessments are created.
                </p>
              </div>
            ) : (
              <div className="h-56 w-full">
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={examCycleBreakdown} margin={{ top: 8, right: 12, left: -12, bottom: 0 }}>
                    <CartesianGrid strokeDasharray="3 3" stroke={gridStroke} vertical={false} />
                    <XAxis dataKey="name" stroke={axisTickColor} tick={{ fontSize: 13 }} />
                    <YAxis allowDecimals={false} stroke={axisTickColor} tick={{ fontSize: 13 }} />
                    <Tooltip content={<ChartTooltip />} />
                    <Bar dataKey="count" name="Examinations" radius={[7, 7, 0, 0]} maxBarSize={42}>
                      {examCycleBreakdown.map((item) => (
                        <Cell key={item.name} fill={item.color} />
                      ))}
                    </Bar>
                  </BarChart>
                </ResponsiveContainer>
              </div>
            )}
          </SectionCard>
        </div>
      </section>

      {/* 5. Operational Feeds Row */}
      <div className="grid grid-cols-1 lg:grid-cols-2 xl:grid-cols-4 gap-5">
        <SectionCard
          variant="tinted-header"
          accent="pink"
          icon={Calendar}
          title="Upcoming Events"
          action={
            <button
              type="button"
              onClick={() => setActiveModule('calendar')}
              className="text-[13.5px] font-semibold text-[#6538D4] dark:text-[#D2C2FF] hover:underline"
            >
              Calendar
            </button>
          }
        >
          {dataLoading ? (
            <div className="space-y-4 py-1">
              {Array.from({ length: 4 }).map((_, i) => (
                <Skeleton key={i} variant="text" lines={2} />
              ))}
            </div>
          ) : calendarEvents.filter((e) => e.startDate >= today).length === 0 ? (
            <div className="py-8 text-center">
              <div className="w-11 h-11 rounded-[11px] bg-[#8054E9]/12 border border-[#8054E9]/28 flex items-center justify-center text-[#8054E9] mx-auto mb-2.5">
                <Calendar className="w-5 h-5" />
              </div>
              <p className="text-[14.5px] font-semibold text-[var(--ec-text-primary)]">
                No upcoming events
              </p>
              <p className="text-[13px] text-[var(--ec-text-secondary)] mt-1">
                Schedule institutional events to display them here.
              </p>
            </div>
          ) : (
            <div className="divide-y divide-[var(--ec-border)]">
              {calendarEvents
                .filter((e) => e.startDate >= today)
                .sort((a, b) => a.startDate.localeCompare(b.startDate))
                .slice(0, 5)
                .map((ev) => (
                  <div key={ev.id} className="py-3">
                    <div className="text-[14.5px] font-semibold text-[var(--ec-text-primary)]">
                      {ev.title}
                    </div>
                    <div className="text-[13px] text-[var(--ec-text-secondary)] mt-0.5 capitalize">
                      {formatDate(ev.startDate)} · {ev.eventType.replace(/_/g, ' ')}
                    </div>
                  </div>
                ))}
            </div>
          )}
        </SectionCard>

        <SectionCard
          variant="tinted-header"
          accent="violet"
          icon={UserCheck}
          title="Recent Admissions"
          action={
            <button
              type="button"
              onClick={() => setActiveModule('admissions')}
              className="text-[13.5px] font-semibold text-[#463FD4] dark:text-[#C4BFFF] hover:underline"
            >
              View All
            </button>
          }
        >
          {dataLoading ? (
            <div className="space-y-4 py-1">
              {Array.from({ length: 4 }).map((_, i) => (
                <div key={i} className="flex items-center justify-between gap-3">
                  <Skeleton variant="text" lines={2} className="flex-1" />
                  <Skeleton className="h-6 w-20 rounded-[6px] shrink-0" />
                </div>
              ))}
            </div>
          ) : admissions.length === 0 ? (
            <p className="text-[14.5px] text-[var(--ec-text-secondary)] py-8 text-center">
              No admission applications recorded yet.
            </p>
          ) : (
            <div className="divide-y divide-[var(--ec-border)]">
              {admissions.slice(0, 5).map((adm) => (
                <div key={adm.id} className="py-3 flex items-center justify-between gap-3">
                  <div className="min-w-0">
                    <div className="text-[14.5px] font-semibold text-[var(--ec-text-primary)] truncate">
                      {adm.firstName} {adm.lastName}
                    </div>
                    <div className="text-[13px] font-mono text-[var(--ec-text-secondary)] mt-0.5">
                      {adm.applicationNumber}
                    </div>
                  </div>
                  <StatusBadge status={adm.status} size="sm" />
                </div>
              ))}
            </div>
          )}
        </SectionCard>

        <SectionCard
          variant="tinted-header"
          accent="purple"
          icon={FileText}
          title="Examinations"
          action={
            <button
              type="button"
              onClick={() => setActiveModule('examinations')}
              className="text-[13.5px] font-semibold text-[#6538D4] dark:text-[#D2C2FF] hover:underline"
            >
              View All
            </button>
          }
        >
          {dataLoading ? (
            <div className="space-y-4 py-1">
              {Array.from({ length: 4 }).map((_, i) => (
                <div key={i} className="flex items-center justify-between gap-3">
                  <Skeleton variant="text" lines={2} className="flex-1" />
                  <Skeleton className="h-6 w-20 rounded-[6px] shrink-0" />
                </div>
              ))}
            </div>
          ) : examinations.length === 0 ? (
            <p className="text-[14.5px] text-[var(--ec-text-secondary)] py-8 text-center">
              No examinations created yet.
            </p>
          ) : (
            <div className="divide-y divide-[var(--ec-border)]">
              {examinations.slice(0, 5).map((ex) => (
                <div key={ex.id} className="py-3 flex items-center justify-between gap-3">
                  <div className="min-w-0">
                    <div className="text-[14.5px] font-semibold text-[var(--ec-text-primary)] truncate">
                      {ex.name}
                    </div>
                    <div className="text-[13px] text-[var(--ec-text-secondary)] mt-0.5 capitalize">
                      {ex.examType.replace(/_/g, ' ')}{' '}
                      {ex.startDate ? `· ${formatDate(ex.startDate)}` : ''}
                    </div>
                  </div>
                  <StatusBadge status={ex.status} size="sm" />
                </div>
              ))}
            </div>
          )}
        </SectionCard>

        <SectionCard
          variant="tinted-header"
          accent="coral"
          icon={Megaphone}
          title="Recent Notices"
          action={
            <button
              type="button"
              onClick={() => setActiveModule('notices')}
              className="text-[13.5px] font-semibold text-[#C81E47] dark:text-[#FDA4AF] hover:underline"
            >
              Notice Board
            </button>
          }
        >
          {dataLoading ? (
            <div className="space-y-4 py-1">
              {Array.from({ length: 4 }).map((_, i) => (
                <div key={i} className="flex items-center justify-between gap-3">
                  <Skeleton variant="text" lines={2} className="flex-1" />
                  <Skeleton className="h-6 w-20 rounded-[6px] shrink-0" />
                </div>
              ))}
            </div>
          ) : notices.length === 0 ? (
            <p className="text-[14.5px] text-[var(--ec-text-secondary)] py-8 text-center">
              No institutional notices created yet.
            </p>
          ) : (
            <div className="divide-y divide-[var(--ec-border)]">
              {notices.slice(0, 5).map((n) => (
                <div key={n.id} className="py-3 flex items-center justify-between gap-3">
                  <div className="min-w-0">
                    <div className="text-[14.5px] font-semibold text-[var(--ec-text-primary)] truncate">
                      {n.title}
                    </div>
                    <div className="text-[13px] text-[var(--ec-text-secondary)] mt-0.5">
                      Audience: {n.targetAudience}
                    </div>
                  </div>
                  <StatusBadge status={n.status} size="sm" />
                </div>
              ))}
            </div>
          )}
        </SectionCard>
      </div>
    </div>
  );
}
