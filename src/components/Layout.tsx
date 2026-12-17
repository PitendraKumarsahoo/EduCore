import React, { useEffect, useMemo, useState } from 'react';
import {
  Award,
  BarChart3,
  Bell,
  BookOpen,
  Briefcase,
  Building2,
  Bus,
  Calendar,
  CalendarCheck,
  CheckCheck,
  CheckSquare,
  ChevronDown,
  ChevronRight,
  ClipboardList,
  Clock,
  CreditCard,
  FileText,
  FolderLock,
  GraduationCap,
  HelpCircle,
  Home,
  Landmark,
  Layers,
  LayoutDashboard,
  ListChecks,
  LogOut,
  Megaphone,
  Menu,
  MessageSquare,
  Moon,
  PanelLeftClose,
  PanelLeftOpen,
  Plus,
  Search,
  Settings,
  Shield,
  ShieldAlert,
  Sun,
  UserCheck,
  UserCog,
  Users,
  X,
  Zap,
} from 'lucide-react';
import { useApp } from '../contexts/AppContext';
import { ROLE_LABELS } from '../config/permissions';
import { ACCENT_TOKENS, MODULE_ACCENTS, ModuleAccentProvider } from '../config/theme';
import { formatDateTime } from '../utils/format';
import { upsertInstDoc } from '../lib/db';
import { Avatar, Dropdown, Modal } from './ui/Primitives';
import { FloatingQuickActions } from './FloatingQuickActions';
import type { ModuleKey } from '../types';

interface NavItem {
  key: ModuleKey;
  label: string;
  icon: React.ComponentType<{ className?: string }>;
  group: string;
}

const NAV_ITEMS: NavItem[] = [
  { key: 'dashboard', label: 'Dashboard', icon: LayoutDashboard, group: 'Overview' },
  { key: 'setup_wizard', label: 'Setup Wizard', icon: ListChecks, group: 'Overview' },
  { key: 'admissions', label: 'Admissions', icon: UserCheck, group: 'Student Lifecycle' },
  { key: 'students', label: 'Students', icon: GraduationCap, group: 'Student Lifecycle' },
  { key: 'faculty', label: 'Faculty', icon: Users, group: 'Human Resources' },
  { key: 'staff', label: 'Staff', icon: Briefcase, group: 'Human Resources' },
  { key: 'leave', label: 'Leave', icon: CalendarCheck, group: 'Human Resources' },
  { key: 'academics', label: 'Academics', icon: Landmark, group: 'Academic Management' },
  { key: 'departments', label: 'Departments', icon: Building2, group: 'Academic Management' },
  { key: 'programs', label: 'Programs', icon: Layers, group: 'Academic Management' },
  { key: 'classes', label: 'Classes / Sections', icon: ClipboardList, group: 'Academic Management' },
  { key: 'subjects', label: 'Subjects', icon: BookOpen, group: 'Academic Management' },
  { key: 'attendance', label: 'Attendance', icon: CheckSquare, group: 'Daily Operations' },
  { key: 'timetable', label: 'Timetable', icon: Clock, group: 'Daily Operations' },
  { key: 'examinations', label: 'Examinations', icon: FileText, group: 'Assessment & Exams' },
  { key: 'results', label: 'Results', icon: Award, group: 'Assessment & Exams' },
  { key: 'assignments', label: 'Assignments', icon: ClipboardList, group: 'Assessment & Exams' },
  { key: 'fees', label: 'Fees', icon: CreditCard, group: 'Finance' },
  { key: 'accounting', label: 'Accounting', icon: BarChart3, group: 'Finance' },
  { key: 'library', label: 'Library', icon: BookOpen, group: 'Campus Services' },
  { key: 'transport', label: 'Transport', icon: Bus, group: 'Campus Services' },
  { key: 'hostel', label: 'Hostel', icon: Home, group: 'Campus Services' },
  { key: 'communication', label: 'Communication', icon: MessageSquare, group: 'Communication' },
  { key: 'notices', label: 'Notices', icon: Megaphone, group: 'Communication' },
  { key: 'calendar', label: 'Calendar', icon: Calendar, group: 'Communication' },
  { key: 'reports', label: 'Reports', icon: BarChart3, group: 'Reports & Analytics' },
  { key: 'documents', label: 'Documents', icon: FolderLock, group: 'Reports & Analytics' },
  { key: 'users_roles', label: 'Users & Roles', icon: Shield, group: 'System' },
  { key: 'audit_logs', label: 'Audit Logs', icon: ShieldAlert, group: 'System' },
  { key: 'settings', label: 'Settings', icon: Settings, group: 'System' },
];

export function EduCoreMark({ className = 'w-9 h-9' }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 36 36"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={className}
      aria-hidden="true"
    >
      <rect width="36" height="36" rx="10" fill="url(#ecBrandGrad)" />
      <path
        d="M9.5 14.5L18 10L26.5 14.5L18 19L9.5 14.5Z"
        stroke="white"
        strokeWidth="1.8"
        strokeLinejoin="round"
      />
      <path
        d="M12.5 16.5V21.5C12.5 23.15 14.96 24.5 18 24.5C21.04 24.5 23.5 23.15 23.5 21.5V16.5"
        stroke="white"
        strokeWidth="1.8"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <circle cx="26.5" cy="19.5" r="1.7" fill="#38BDF8" />
      <defs>
        <linearGradient id="ecBrandGrad" x1="0" y1="0" x2="36" y2="36" gradientUnits="userSpaceOnUse">
          <stop stopColor="#4361EE" />
          <stop offset="0.52" stopColor="#5B55E7" />
          <stop offset="1" stopColor="#8054E9" />
        </linearGradient>
      </defs>
    </svg>
  );
}

const SIDEBAR_ICON_COLORS: Record<string, string> = {
  blue: 'text-[#60A5FA]',
  indigo: 'text-[#8E9BFF]',
  violet: 'text-[#B794FF]',
  purple: 'text-[#C084FC]',
  teal: 'text-[#2DD4BF]',
  cyan: 'text-[#22D3EE]',
  sky: 'text-[#38BDF8]',
  emerald: 'text-[#34D399]',
  amber: 'text-[#FBBF24]',
  orange: 'text-[#FBBF24]',
  coral: 'text-[#FB7185]',
  rose: 'text-[#FB7185]',
  pink: 'text-[#F472B6]',
  slate: 'text-[#94A3B8]',
};

function getTimeGreeting(): string {
  const hour = new Date().getHours();
  if (hour < 12) return 'Good morning';
  if (hour < 17) return 'Good afternoon';
  return 'Good evening';
}

export function Layout({
  children,
  onOpenProfile,
}: {
  children: React.ReactNode;
  onOpenProfile: () => void;
}) {
  const {
    institution,
    institutions,
    switchInstitution,
    member,
    userAccount,
    activeModule,
    setActiveModule,
    activeYearId,
    setActiveYearId,
    academicYears,
    theme,
    setTheme,
    toggleTheme,
    can,
    logout,
    students,
    employees,
    classes,
    programs,
    subjects,
    examinations,
    notices,
    studentFees,
    notifications,
    setSelectedStudentIdForProfile,
    setSelectedEmployeeIdForProfile,
  } = useApp();

  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [sidebarCollapsed, setSidebarCollapsed] = useState<boolean>(() => {
    try {
      return localStorage.getItem('educore_sidebar_collapsed') === 'true';
    } catch {
      return false;
    }
  });
  const [collapsedGroups, setCollapsedGroups] = useState<Record<string, boolean>>({});
  const [searchOpen, setSearchOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [helpOpen, setHelpOpen] = useState(false);

  const toggleSidebarCollapse = () => {
    setSidebarCollapsed((prev) => {
      const next = !prev;
      try {
        localStorage.setItem('educore_sidebar_collapsed', String(next));
      } catch {
        // ignore
      }
      return next;
    });
  };

  const visibleNav = useMemo(() => {
    return NAV_ITEMS.filter((item) => can(item.key, 'view'));
  }, [can]);

  const groupedNav = useMemo(() => {
    const groups: Record<string, NavItem[]> = {};
    for (const item of visibleNav) {
      if (!groups[item.group]) groups[item.group] = [];
      groups[item.group].push(item);
    }
    return Object.entries(groups);
  }, [visibleNav]);

  useEffect(() => {
    const activeItem = visibleNav.find((n) => n.key === activeModule);
    if (activeItem && collapsedGroups[activeItem.group]) {
      setCollapsedGroups((prev) => ({ ...prev, [activeItem.group]: false }));
    }
  }, [activeModule, visibleNav]);

  const toggleGroup = (group: string) => {
    setCollapsedGroups((prev) => ({ ...prev, [group]: !prev[group] }));
  };

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        setSearchOpen(true);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, []);

  const unreadCount = useMemo(() => notifications.filter((n) => !n.isRead).length, [notifications]);

  const markNotifRead = async (id: string) => {
    if (!institution?.id) return;
    await upsertInstDoc(institution.id, 'notifications', id, { isRead: true });
  };

  const markAllNotifsRead = async () => {
    if (!institution?.id) return;
    const unread = notifications.filter((n) => !n.isRead);
    await Promise.all(
      unread.map((n) => upsertInstDoc(institution.id, 'notifications', n.id, { isRead: true })),
    );
  };

  const quickActions = useMemo(() => {
    const list: { label: string; desc: string; module: ModuleKey; icon: React.ComponentType<{ className?: string }> }[] = [];
    if (can('students', 'create')) {
      list.push({ label: 'Enroll Student', desc: 'Open student directory', module: 'students', icon: GraduationCap });
    }
    if (can('admissions', 'create')) {
      list.push({ label: 'New Admission', desc: 'Review or add applicant', module: 'admissions', icon: UserCheck });
    }
    if (can('attendance', 'create')) {
      list.push({ label: 'Mark Attendance', desc: 'Record daily attendance', module: 'attendance', icon: CheckSquare });
    }
    if (can('fees', 'create')) {
      list.push({ label: 'Record Fee Payment', desc: 'Open student fee desk', module: 'fees', icon: CreditCard });
    }
    if (can('examinations', 'create')) {
      list.push({ label: 'Schedule Exam', desc: 'Configure exam papers', module: 'examinations', icon: FileText });
    }
    if (can('notices', 'create')) {
      list.push({ label: 'Publish Notice', desc: 'Post announcement', module: 'notices', icon: Megaphone });
    }
    if (can('leave', 'create')) {
      list.push({ label: 'Leave Request', desc: 'Submit or approve leave', module: 'leave', icon: CalendarCheck });
    }
    return list;
  }, [can]);

  const searchResults = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    if (!q) return [];
    const results: { category: string; title: string; subtitle: string; onClick: () => void }[] = [];

    if (can('students', 'view')) {
      students
        .filter((s) =>
          `${s.firstName} ${s.lastName} ${s.studentCode} ${s.admissionNumber || ''} ${s.email || ''}`
            .toLowerCase()
            .includes(q),
        )
        .slice(0, 5)
        .forEach((s) =>
          results.push({
            category: 'Student',
            title: `${s.firstName} ${s.lastName}`,
            subtitle: `${s.studentCode}${s.rollNumber ? ` · Roll ${s.rollNumber}` : ''}`,
            onClick: () => {
              setSelectedStudentIdForProfile(s.id);
              setActiveModule('students');
              setSearchOpen(false);
            },
          }),
        );
    }

    if (can('faculty', 'view') || can('staff', 'view')) {
      employees
        .filter((emp) =>
          `${emp.firstName} ${emp.lastName} ${emp.employeeCode} ${emp.designation || ''}`
            .toLowerCase()
            .includes(q),
        )
        .slice(0, 5)
        .forEach((emp) =>
          results.push({
            category: emp.staffType === 'faculty' ? 'Faculty' : 'Staff',
            title: `${emp.firstName} ${emp.lastName}`,
            subtitle: `${emp.employeeCode} · ${emp.designation || emp.staffType}`,
            onClick: () => {
              setSelectedEmployeeIdForProfile(emp.id);
              setActiveModule(emp.staffType === 'faculty' ? 'faculty' : 'staff');
              setSearchOpen(false);
            },
          }),
        );
    }

    if (can('classes', 'view')) {
      classes
        .filter((c) => `${c.name} ${c.code || ''}`.toLowerCase().includes(q))
        .slice(0, 4)
        .forEach((c) =>
          results.push({
            category: 'Class',
            title: c.name,
            subtitle: c.code || 'Academic Class',
            onClick: () => {
              setActiveModule('classes');
              setSearchOpen(false);
            },
          }),
        );
    }

    if (can('programs', 'view')) {
      programs
        .filter((p) => `${p.name} ${p.code}`.toLowerCase().includes(q))
        .slice(0, 4)
        .forEach((p) =>
          results.push({
            category: 'Program',
            title: p.name,
            subtitle: p.code,
            onClick: () => {
              setActiveModule('programs');
              setSearchOpen(false);
            },
          }),
        );
    }

    if (can('subjects', 'view')) {
      subjects
        .filter((sub) => `${sub.name} ${sub.code}`.toLowerCase().includes(q))
        .slice(0, 4)
        .forEach((sub) =>
          results.push({
            category: 'Subject',
            title: sub.name,
            subtitle: sub.code,
            onClick: () => {
              setActiveModule('subjects');
              setSearchOpen(false);
            },
          }),
        );
    }

    if (can('examinations', 'view')) {
      examinations
        .filter((ex) => ex.name.toLowerCase().includes(q))
        .slice(0, 3)
        .forEach((ex) =>
          results.push({
            category: 'Examination',
            title: ex.name,
            subtitle: `${ex.examType} · ${ex.status}`,
            onClick: () => {
              setActiveModule('examinations');
              setSearchOpen(false);
            },
          }),
        );
    }

    if (can('fees', 'view')) {
      studentFees
        .filter((f) => `${f.invoiceNumber} ${f.studentName || ''} ${f.title}`.toLowerCase().includes(q))
        .slice(0, 4)
        .forEach((f) =>
          results.push({
            category: 'Fee Invoice',
            title: `${f.invoiceNumber} · ${f.title}`,
            subtitle: `${f.studentName || f.studentId} · ${f.status}`,
            onClick: () => {
              setActiveModule('fees');
              setSearchOpen(false);
            },
          }),
        );
    }

    if (can('notices', 'view')) {
      notices
        .filter((n) => `${n.title} ${n.content}`.toLowerCase().includes(q))
        .slice(0, 3)
        .forEach((n) =>
          results.push({
            category: 'Notice',
            title: n.title,
            subtitle: n.publishDate || n.status,
            onClick: () => {
              setActiveModule('notices');
              setSearchOpen(false);
            },
          }),
        );
    }

    return results;
  }, [
    searchQuery,
    can,
    students,
    employees,
    classes,
    programs,
    subjects,
    examinations,
    studentFees,
    notices,
    setActiveModule,
    setSelectedStudentIdForProfile,
    setSelectedEmployeeIdForProfile,
  ]);

  const moduleAccent = MODULE_ACCENTS[activeModule] || 'indigo';
  const activeNavItem = useMemo(
    () => NAV_ITEMS.find((item) => item.key === activeModule) || NAV_ITEMS[0],
    [activeModule],
  );
  const firstName = (userAccount?.displayName || 'User').split(' ')[0];
  const greeting = getTimeGreeting();

  const renderSidebar = (isMobile: boolean) => {
    const collapsed = !isMobile && sidebarCollapsed;
    return (
      <div
        className={`ec-sidebar-shell flex flex-col h-full transition-[width] duration-200 shrink-0 ${
          collapsed ? 'w-[76px]' : 'w-[272px]'
        }`}
      >
        {/* Brand Header */}
        <div
          className={`h-[68px] border-b border-white/10 bg-gradient-to-r from-[#4361EE]/18 via-[#5B55E7]/10 to-transparent flex items-center shrink-0 ${
            collapsed ? 'justify-center px-2' : 'justify-between px-4.5'
          }`}
        >
          <div className="flex items-center gap-3 min-w-0">
            <EduCoreMark className="w-10 h-10 shrink-0 shadow-lg shadow-[#4361EE]/35 rounded-[11px]" />
            {!collapsed && (
              <div className="min-w-0">
                <div className="text-[20px] font-extrabold text-white tracking-[-0.02em] truncate font-display leading-tight">
                  EduCore
                </div>
                <div className="text-[12.5px] font-medium text-[#9CB4FF] truncate mt-0.5">
                  Education ERP
                </div>
              </div>
            )}
          </div>

          {isMobile ? (
            <button
              type="button"
              onClick={() => setMobileMenuOpen(false)}
              className="p-2 text-slate-300 hover:text-white rounded-[9px] hover:bg-white/10 transition-colors"
              aria-label="Close sidebar"
            >
              <X className="w-5 h-5" />
            </button>
          ) : (
            !collapsed && (
              <button
                type="button"
                onClick={toggleSidebarCollapse}
                className="p-2 text-slate-300 hover:text-white rounded-[9px] hover:bg-white/10 transition-colors"
                aria-label="Collapse sidebar"
                title="Collapse sidebar"
              >
                <PanelLeftClose className="w-4.5 h-4.5" />
              </button>
            )
          )}
        </div>

        {!isMobile && collapsed && (
          <div className="px-2 pt-3 flex justify-center shrink-0">
            <button
              type="button"
              onClick={toggleSidebarCollapse}
              className="w-11 h-10 flex items-center justify-center rounded-[10px] text-slate-300 hover:text-white hover:bg-white/10 transition-colors"
              aria-label="Expand sidebar"
              title="Expand sidebar"
            >
              <PanelLeftOpen className="w-4.5 h-4.5" />
            </button>
          </div>
        )}

        {/* Independent Scrollable Nav */}
        <nav
          className={`flex-1 overflow-y-auto py-4 space-y-4 ${collapsed ? 'px-2.5' : 'px-3.5'}`}
          aria-label="Main navigation"
        >
          {groupedNav.map(([group, items], groupIdx) => {
            const isGroupCollapsed = Boolean(collapsedGroups[group]) && !collapsed;
            return (
              <div key={group} className={groupIdx > 0 && !collapsed ? 'pt-3 border-t border-white/10' : ''}>
                {!collapsed ? (
                  <button
                    type="button"
                    onClick={() => toggleGroup(group)}
                    className="w-full flex items-center justify-between px-2.5 py-1.5 mb-1 text-[12.5px] font-bold uppercase tracking-[0.075em] text-slate-400 hover:text-slate-200 transition-colors"
                  >
                    <span className="truncate">{group}</span>
                    {isGroupCollapsed ? (
                      <ChevronRight className="w-4 h-4 shrink-0" />
                    ) : (
                      <ChevronDown className="w-4 h-4 shrink-0" />
                    )}
                  </button>
                ) : (
                  groupIdx > 0 && <div className="my-2.5 border-t border-white/12 mx-2" />
                )}

                {!isGroupCollapsed && (
                  <div className="space-y-1">
                    {items.map((item) => {
                      const Icon = item.icon;
                      const active = activeModule === item.key;
                      const itemTone = MODULE_ACCENTS[item.key] || 'indigo';
                      const iconColor = SIDEBAR_ICON_COLORS[itemTone] || 'text-[#60A5FA]';
                      return (
                        <button
                          key={item.key}
                          type="button"
                          title={collapsed ? item.label : undefined}
                          onClick={() => {
                            setActiveModule(item.key);
                            if (isMobile) setMobileMenuOpen(false);
                          }}
                          className={`group relative w-full flex items-center ${
                            collapsed ? 'justify-center px-2 py-2.5' : 'gap-3 px-3.5 py-2.5'
                          } text-[16px] rounded-[11px] transition-all duration-150 text-left ${
                            active
                              ? 'bg-gradient-to-r from-[#4361EE] via-[#5B55E7] to-[#8054E9] text-white font-semibold shadow-lg shadow-[#4361EE]/30'
                              : 'text-slate-100/88 hover:bg-white/9 hover:text-white font-medium'
                          }`}
                        >
                          <span
                            className={`flex items-center justify-center shrink-0 w-8 h-8 rounded-[9px] transition-all duration-150 ${
                              active
                                ? 'bg-white/18 text-white'
                                : 'bg-white/6 group-hover:bg-white/12'
                            }`}
                          >
                            <Icon
                              className={`w-[18px] h-[18px] shrink-0 transition-colors ${
                                active ? 'text-white' : `${iconColor} group-hover:scale-105`
                              }`}
                            />
                          </span>
                          {!collapsed && <span className="truncate">{item.label}</span>}
                          {collapsed && (
                            <span
                              role="tooltip"
                              className="pointer-events-none opacity-0 group-hover:opacity-100 transition-opacity duration-150 fixed left-[84px] z-50 px-3 py-1.5 rounded-[8px] text-[13.5px] font-semibold bg-[#11182D] text-white border border-white/15 shadow-xl whitespace-nowrap"
                            >
                              {item.label}
                            </span>
                          )}
                        </button>
                      );
                    })}
                  </div>
                )}
              </div>
            );
          })}
        </nav>

        {/* Sidebar Footer Profile Card */}
        <div className="p-3 border-t border-white/10 bg-[#0E1528]/90 shrink-0">
          <button
            type="button"
            onClick={onOpenProfile}
            title={collapsed ? `${userAccount?.displayName || 'Profile'}` : undefined}
            className={`w-full flex items-center ${
              collapsed ? 'justify-center p-1.5' : 'gap-3 p-2.5'
            } rounded-[11px] bg-white/6 hover:bg-white/12 border border-white/10 hover:border-white/20 transition-all text-left`}
          >
            <Avatar src={userAccount?.photoUrl} name={userAccount?.displayName} size="md" />
            {!collapsed && (
              <div className="min-w-0 flex-1">
                <div className="text-[14.5px] font-semibold text-white truncate leading-snug">
                  {userAccount?.displayName}
                </div>
                <div className="text-[12.5px] text-slate-300 truncate leading-snug mt-0.5">
                  {member ? ROLE_LABELS[member.role] : ''}
                </div>
              </div>
            )}
          </button>
        </div>
      </div>
    );
  };

  return (
    <div className="min-h-screen bg-[var(--ec-bg)] flex text-[var(--ec-text-primary)]">
      {/* Desktop Sticky Sidebar */}
      <aside className="hidden lg:flex lg:sticky lg:top-0 lg:h-screen no-print">
        {renderSidebar(false)}
      </aside>

      {/* Mobile Navigation Drawer */}
      {mobileMenuOpen && (
        <div className="fixed inset-0 z-50 lg:hidden flex no-print">
          <div
            className="fixed inset-0 bg-[#080D1B]/70 backdrop-blur-[2px]"
            onClick={() => setMobileMenuOpen(false)}
          />
          <div className="relative z-10 h-full shadow-2xl">{renderSidebar(true)}</div>
        </div>
      )}

      {/* Main Content Shell */}
      <div className="flex-1 flex flex-col min-w-0">
        {/* Enterprise Top Header */}
        <header className="sticky top-0 z-30 h-[68px] bg-[var(--ec-surface)]/92 backdrop-blur-md border-b border-[var(--ec-border)] px-4 sm:px-7 flex items-center justify-between gap-3 no-print shadow-[0_1px_10px_rgba(17,24,45,0.04)]">
          <div className="flex items-center gap-3 min-w-0">
            <button
              type="button"
              onClick={() => setMobileMenuOpen(true)}
              className="lg:hidden p-2 -ml-1 text-[var(--ec-text-secondary)] hover:text-[var(--ec-text-primary)] rounded-[10px] hover:bg-[var(--ec-surface-muted)]"
              aria-label="Open navigation menu"
            >
              <Menu className="w-5 h-5" />
            </button>

            <div className="flex items-center gap-3 min-w-0">
              {institution?.logoUrl ? (
                <img
                  src={institution.logoUrl}
                  alt={institution.name}
                  referrerPolicy="no-referrer"
                  className="w-9 h-9 rounded-[10px] object-cover border border-[var(--ec-border-strong)] shrink-0"
                />
              ) : (
                <div className="hidden sm:flex w-9 h-9 rounded-[10px] bg-gradient-to-br from-[#4361EE] to-[#8054E9] text-white shadow-sm shadow-[#4361EE]/25 items-center justify-center shrink-0">
                  <Building2 className="w-4.5 h-4.5" />
                </div>
              )}
              <div className="min-w-0">
                {institutions.length > 1 ? (
                  <div className="flex items-center gap-2">
                    <select
                      value={institution?.id || ''}
                      onChange={(e) => switchInstitution(e.target.value)}
                      aria-label="Switch institution"
                      className="text-[15px] font-semibold text-[var(--ec-text-primary)] bg-[var(--ec-surface-elevated)] border border-[var(--ec-border-strong)] rounded-[9px] px-2.5 py-1 max-w-[195px] sm:max-w-xs truncate focus:outline-none focus:border-[var(--ec-primary)]"
                    >
                      {institutions.map((inst) => (
                        <option key={inst.id} value={inst.id}>
                          {inst.name}
                        </option>
                      ))}
                    </select>
                    <span className="hidden xl:inline text-[var(--ec-text-muted)]">/</span>
                    <span className="hidden xl:inline text-[14.5px] font-semibold text-[var(--ec-primary-text)] truncate">
                      {activeNavItem.label}
                    </span>
                  </div>
                ) : (
                  <nav aria-label="Breadcrumb" className="min-w-0">
                    <div className="flex items-center gap-1.5 text-[15px] font-semibold text-[var(--ec-text-primary)] tracking-[-0.01em] leading-tight">
                      <span className="truncate max-w-[160px] sm:max-w-[230px]">{institution?.name}</span>
                      <ChevronRight className="hidden lg:inline w-4 h-4 text-[var(--ec-text-muted)] shrink-0" />
                      <span className="hidden lg:inline text-[14.5px] font-medium text-[var(--ec-text-secondary)] truncate">
                        {activeNavItem.group}
                      </span>
                      <ChevronRight className="hidden lg:inline w-4 h-4 text-[var(--ec-text-muted)] shrink-0" />
                      <span className="hidden lg:inline text-[14.5px] font-semibold text-[var(--ec-primary-text)] truncate">
                        {activeNavItem.label}
                      </span>
                    </div>
                    <div className="hidden xl:block text-[13px] text-[var(--ec-text-muted)] truncate leading-tight mt-0.5">
                      {greeting}, {firstName}
                    </div>
                  </nav>
                )}
              </div>
            </div>

            {academicYears.length > 0 && (
              <div className="hidden md:flex items-center gap-2 pl-3 border-l border-[var(--ec-border)] shrink-0">
                <span className="text-[13px] font-semibold text-[var(--ec-text-muted)] whitespace-nowrap">
                  Session
                </span>
                <select
                  value={activeYearId}
                  onChange={(e) => setActiveYearId(e.target.value)}
                  aria-label="Select academic year"
                  className="text-[14px] font-semibold text-[var(--ec-text-primary)] bg-[var(--ec-surface-elevated)] border border-[var(--ec-border-strong)] rounded-[9px] px-2.5 py-1.5 focus:outline-none focus:border-[var(--ec-primary)]"
                >
                  <option value="">All Years</option>
                  {academicYears.map((y) => (
                    <option key={y.id} value={y.id}>
                      {y.name}
                    </option>
                  ))}
                </select>
              </div>
            )}
          </div>

          <div className="flex items-center gap-2.5 shrink-0">
            {/* Global Command Search */}
            <button
              type="button"
              onClick={() => setSearchOpen(true)}
              className="inline-flex items-center justify-between gap-2.5 px-3.5 py-2 sm:min-w-[185px] text-[14px] text-[var(--ec-text-secondary)] bg-[var(--ec-surface-elevated)] border border-[var(--ec-border-strong)] rounded-[10px] hover:border-[var(--ec-primary-border)] transition-colors whitespace-nowrap shrink-0"
              aria-label="Global search"
            >
              <span className="inline-flex items-center gap-2">
                <Search className="w-4 h-4 text-[var(--ec-primary)]" />
                <span className="hidden sm:inline font-medium">Search...</span>
              </span>
              <kbd className="hidden md:inline-flex items-center px-1.5 py-0.5 text-[11.5px] font-mono font-semibold text-[var(--ec-text-muted)] bg-[var(--ec-surface)] border border-[var(--ec-border)] rounded-[5px]">
                Ctrl+K
              </kbd>
            </button>

            {/* Quick Actions Menu with Gradient */}
            {quickActions.length > 0 && (
              <Dropdown
                align="right"
                trigger={(_, toggle) => (
                  <button
                    type="button"
                    onClick={toggle}
                    className="inline-flex items-center gap-1.5 px-3 sm:px-3.5 py-2 text-[14.5px] font-semibold text-white rounded-[10px] bg-gradient-to-r from-[#4361EE] via-[#5B55E7] to-[#8054E9] hover:from-[#3451D1] hover:to-[#6E42D9] shadow-sm shadow-[#4361EE]/30 transition-all whitespace-nowrap shrink-0"
                    aria-label="Quick actions"
                  >
                    <Plus className="w-4 h-4 text-white" />
                    <span className="hidden md:inline">Quick Action</span>
                  </button>
                )}
              >
                {(close) => (
                  <div className="w-68 p-2">
                    <div className="px-2.5 py-1.5 flex items-center gap-1.5 text-[12.5px] font-bold uppercase tracking-[0.06em] text-[var(--ec-text-muted)]">
                      <Zap className="w-3.5 h-3.5 text-[var(--ec-primary)]" />
                      Quick Shortcuts
                    </div>
                    <div className="space-y-1 mt-1">
                      {quickActions.map((qa) => {
                        const QaIcon = qa.icon;
                        const qaTokens = ACCENT_TOKENS[MODULE_ACCENTS[qa.module] || 'indigo'];
                        return (
                          <button
                            key={qa.module}
                            type="button"
                            onClick={() => {
                              setActiveModule(qa.module);
                              close();
                            }}
                            className="w-full flex items-center gap-3 px-2.5 py-2 rounded-[9px] text-left hover:bg-[var(--ec-surface-elevated)] transition-colors"
                          >
                            <div className={`w-8 h-8 rounded-[8px] border ${qaTokens.iconBox} flex items-center justify-center shrink-0`}>
                              <QaIcon className="w-4 h-4" />
                            </div>
                            <div className="min-w-0">
                              <div className="text-[14.5px] font-semibold text-[var(--ec-text-primary)] leading-tight">
                                {qa.label}
                              </div>
                              <div className="text-[13px] text-[var(--ec-text-muted)] leading-tight mt-0.5">
                                {qa.desc}
                              </div>
                            </div>
                          </button>
                        );
                      })}
                    </div>
                  </div>
                )}
              </Dropdown>
            )}

            {/* Working Theme Selector (Light / Dark) */}
            <div
              className="hidden sm:inline-flex items-center p-0.5 rounded-[10px] bg-[var(--ec-surface-muted)] border border-[var(--ec-border)] shrink-0"
              role="group"
              aria-label="Theme selector"
            >
              <button
                type="button"
                onClick={() => setTheme('light')}
                className={`inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-[8px] text-[13.5px] font-semibold transition-colors ${
                  theme === 'light'
                    ? 'bg-[var(--ec-surface)] text-[var(--ec-text-primary)] shadow-xs border border-[var(--ec-border)]'
                    : 'text-[var(--ec-text-muted)] hover:text-[var(--ec-text-primary)] border border-transparent'
                }`}
                aria-pressed={theme === 'light'}
                title="Light Enterprise Theme"
              >
                <Sun className="w-4 h-4 text-[#F59E0B]" />
                <span className="hidden xl:inline">Light</span>
              </button>
              <button
                type="button"
                onClick={() => setTheme('dark')}
                className={`inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-[8px] text-[13.5px] font-semibold transition-colors ${
                  theme === 'dark'
                    ? 'bg-[var(--ec-surface)] text-[var(--ec-text-primary)] shadow-xs border border-[var(--ec-border)]'
                    : 'text-[var(--ec-text-muted)] hover:text-[var(--ec-text-primary)] border border-transparent'
                }`}
                aria-pressed={theme === 'dark'}
                title="Deep Navy Dark Theme"
              >
                <Moon className="w-4 h-4 text-[#06B6D4]" />
                <span className="hidden xl:inline">Dark</span>
              </button>
            </div>

            <button
              type="button"
              onClick={toggleTheme}
              className="sm:hidden p-2 text-[var(--ec-text-secondary)] hover:text-[var(--ec-text-primary)] rounded-[10px] border border-[var(--ec-border)] bg-[var(--ec-surface)]"
              aria-label={theme === 'dark' ? 'Switch to light theme' : 'Switch to dark theme'}
            >
              {theme === 'dark' ? (
                <Sun className="w-4.5 h-4.5 text-[#F59E0B]" />
              ) : (
                <Moon className="w-4.5 h-4.5 text-[#4361EE]" />
              )}
            </button>

            {/* Notifications Center */}
            <Dropdown
              align="right"
              trigger={(_, toggle) => (
                <button
                  type="button"
                  onClick={toggle}
                  className="relative p-2 text-[var(--ec-text-secondary)] hover:text-[var(--ec-text-primary)] rounded-[10px] border border-[var(--ec-border)] bg-[var(--ec-surface-elevated)] hover:border-[var(--ec-primary-border)] transition-colors shrink-0"
                  aria-label="Notifications"
                >
                  <Bell className="w-[18px] h-[18px]" />
                  {unreadCount > 0 && (
                    <span className="absolute -top-1 -right-1 min-w-[18px] h-[18px] px-1 text-[11px] font-bold bg-gradient-to-r from-[#F05D78] to-[#8054E9] text-white rounded-full flex items-center justify-center tabular-nums shadow-sm">
                      {unreadCount}
                    </span>
                  )}
                </button>
              )}
            >
              {(close) => (
                <div className="w-80 sm:w-96 overflow-hidden rounded-[14px]">
                  <div className="px-4 py-3 border-b border-[var(--ec-border)] flex items-center justify-between bg-[var(--ec-surface-elevated)]">
                    <div className="flex items-center gap-2">
                      <span className="text-[15px] font-semibold text-[var(--ec-text-primary)]">
                        Notifications
                      </span>
                      {unreadCount > 0 && (
                        <span className="text-[13px] font-mono font-semibold text-[var(--ec-primary)] tabular-nums">
                          {unreadCount} new
                        </span>
                      )}
                    </div>
                    <div className="flex items-center gap-3">
                      {unreadCount > 0 && (
                        <button
                          type="button"
                          onClick={markAllNotifsRead}
                          className="inline-flex items-center gap-1 text-[13px] font-semibold text-[var(--ec-primary)] hover:underline"
                        >
                          <CheckCheck className="w-3.5 h-3.5" />
                          Mark all read
                        </button>
                      )}
                      <button
                        type="button"
                        onClick={close}
                        className="text-[13px] font-medium text-[var(--ec-text-muted)] hover:text-[var(--ec-text-primary)]"
                      >
                        Close
                      </button>
                    </div>
                  </div>
                  <div className="max-h-80 overflow-y-auto divide-y divide-[var(--ec-border)]">
                    {notifications.length === 0 ? (
                      <div className="px-6 py-10 text-center">
                        <Bell className="w-7 h-7 text-[var(--ec-text-muted)] mx-auto mb-2 opacity-60" />
                        <p className="text-[15px] font-semibold text-[var(--ec-text-primary)]">
                          All caught up
                        </p>
                        <p className="text-[13.5px] text-[var(--ec-text-secondary)] mt-0.5">
                          Institutional alerts and updates will appear here.
                        </p>
                      </div>
                    ) : (
                      notifications.map((n) => (
                        <button
                          key={n.id}
                          type="button"
                          onClick={() => {
                            markNotifRead(n.id);
                            if (n.linkModule) setActiveModule(n.linkModule as ModuleKey);
                            close();
                          }}
                          className={`w-full text-left px-4 py-3.5 hover:bg-[var(--ec-surface-elevated)] transition-colors ${
                            n.isRead ? 'opacity-75' : 'bg-[#4361EE]/10'
                          }`}
                        >
                          <div className="flex items-start justify-between gap-2">
                            <div className="text-[14.5px] font-semibold text-[var(--ec-text-primary)]">
                              {n.title}
                            </div>
                            {!n.isRead && (
                              <span className="w-2 h-2 rounded-full bg-[var(--ec-primary)] mt-1.5 shrink-0" />
                            )}
                          </div>
                          <div className="text-[13.5px] text-[var(--ec-text-secondary)] mt-0.5 line-clamp-2">
                            {n.message}
                          </div>
                          <div className="text-[12.5px] text-[var(--ec-text-muted)] mt-1.5">
                            {formatDateTime(n.createdAt)}
                          </div>
                        </button>
                      ))
                    )}
                  </div>
                </div>
              )}
            </Dropdown>

            <button
              type="button"
              onClick={() => setHelpOpen(true)}
              className="hidden sm:inline-flex p-2 text-[var(--ec-text-secondary)] hover:text-[var(--ec-text-primary)] rounded-[10px] border border-[var(--ec-border)] bg-[var(--ec-surface-elevated)] hover:border-[var(--ec-primary-border)] transition-colors shrink-0"
              aria-label="Help"
              title="System Reference"
            >
              <HelpCircle className="w-[18px] h-[18px]" />
            </button>

            {/* Profile & Role Menu */}
            <Dropdown
              align="right"
              trigger={(_, toggle) => (
                <button
                  type="button"
                  onClick={toggle}
                  className="hidden sm:flex items-center gap-2.5 pl-1.5 pr-3 py-1.5 rounded-[10px] border border-[var(--ec-border)] bg-[var(--ec-surface-elevated)] hover:border-[var(--ec-primary-border)] transition-colors text-left shrink-0"
                >
                  <Avatar src={userAccount?.photoUrl} name={userAccount?.displayName} size="sm" />
                  <div className="hidden md:block">
                    <div className="text-[14px] font-semibold text-[var(--ec-text-primary)] leading-tight max-w-[130px] truncate">
                      {userAccount?.displayName}
                    </div>
                    <div className="text-[12.5px] text-[var(--ec-text-muted)] leading-tight mt-0.5">
                      {member ? ROLE_LABELS[member.role] : ''}
                    </div>
                  </div>
                  <ChevronDown className="w-4 h-4 text-[var(--ec-text-muted)] shrink-0" />
                </button>
              )}
            >
              {(close) => (
                <div className="w-64 p-2">
                  <div className="px-3 py-2.5 border-b border-[var(--ec-border)] mb-1">
                    <div className="text-[15px] font-semibold text-[var(--ec-text-primary)] truncate">
                      {userAccount?.displayName}
                    </div>
                    <div className="text-[13.5px] text-[var(--ec-text-secondary)] truncate">
                      {userAccount?.email}
                    </div>
                    <div className="text-[13px] font-semibold text-[var(--ec-primary-text)] mt-1">
                      {member ? ROLE_LABELS[member.role] : ''}
                    </div>
                  </div>
                  <button
                    type="button"
                    onClick={() => {
                      close();
                      onOpenProfile();
                    }}
                    className="w-full flex items-center gap-2.5 px-3 py-2 text-[14.5px] text-[var(--ec-text-primary)] hover:bg-[var(--ec-surface-elevated)] rounded-[9px] text-left"
                  >
                    <UserCog className="w-4 h-4 text-[var(--ec-text-muted)]" />
                    <span>Account &amp; Preferences</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      close();
                      setHelpOpen(true);
                    }}
                    className="w-full flex items-center gap-2.5 px-3 py-2 text-[13.5px] text-[var(--ec-text-primary)] hover:bg-[var(--ec-surface-elevated)] rounded-[8px] text-left"
                  >
                    <HelpCircle className="w-4 h-4 text-[var(--ec-text-muted)]" />
                    <span>System Reference</span>
                  </button>
                  <div className="my-1 border-t border-[var(--ec-border)]" />
                  <button
                    type="button"
                    onClick={() => {
                      close();
                      logout();
                    }}
                    className="w-full flex items-center gap-2.5 px-3 py-2 text-[13.5px] font-medium text-rose-600 dark:text-rose-400 hover:bg-rose-500/10 rounded-[8px] text-left"
                  >
                    <LogOut className="w-4 h-4" />
                    <span>Sign Out</span>
                  </button>
                </div>
              )}
            </Dropdown>

            <button
              type="button"
              onClick={logout}
              className="sm:hidden inline-flex items-center justify-center p-2 text-[var(--ec-text-primary)] border border-[var(--ec-border)] bg-[var(--ec-surface)] rounded-[9px]"
              title="Sign Out"
              aria-label="Sign Out"
            >
              <LogOut className="w-4 h-4" />
            </button>
          </div>
        </header>

        {/* Main Viewport */}
        <main className="flex-1 p-5 sm:p-7 lg:p-8 max-w-[1440px] w-full mx-auto">
          <ModuleAccentProvider accent={moduleAccent} moduleKey={activeModule}>
            {children}
          </ModuleAccentProvider>
        </main>
      </div>

      {/* Global Command Search Modal */}
      <Modal
        open={searchOpen}
        onClose={() => setSearchOpen(false)}
        title="Global Institutional Search"
        subtitle="Search across records authorized for your current role."
        size="lg"
      >
        <div className="space-y-4">
          <div className="relative">
            <Search className="w-[18px] h-[18px] text-[var(--ec-text-muted)] absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
            <input
              type="text"
              autoFocus
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search students, faculty, classes, subjects, invoices, exams, notices..."
              className="ec-input pl-10"
            />
          </div>
          {searchQuery.trim() === '' ? (
            <p className="text-[14px] text-[var(--ec-text-secondary)] py-6 text-center">
              Start typing a name, ID code, invoice number, or subject code.
            </p>
          ) : searchResults.length === 0 ? (
            <p className="text-[15px] text-[var(--ec-text-secondary)] py-8 text-center">
              No authorized records matched "{searchQuery}".
            </p>
          ) : (
            <div className="divide-y divide-[var(--ec-border)] border border-[var(--ec-border)] rounded-[10px] overflow-hidden">
              {searchResults.map((res, idx) => (
                <button
                  key={`${res.category}_${idx}`}
                  type="button"
                  onClick={res.onClick}
                  className="w-full flex items-center justify-between gap-3 px-4 py-3 text-left hover:bg-[var(--ec-surface-elevated)] transition-colors"
                >
                  <div>
                    <div className="text-[15px] font-medium text-[var(--ec-text-primary)]">
                      {res.title}
                    </div>
                    <div className="text-[13.5px] text-[var(--ec-text-secondary)] mt-0.5">
                      {res.subtitle}
                    </div>
                  </div>
                  <span className="text-[13px] font-semibold text-[#4361EE] dark:text-[#9CB4FF] bg-[#4361EE]/12 border border-[#4361EE]/30 px-2.5 py-1 rounded-[6px] shrink-0">
                    {res.category}
                  </span>
                </button>
              ))}
            </div>
          )}
        </div>
      </Modal>

      {/* Help Modal */}
      <Modal open={helpOpen} onClose={() => setHelpOpen(false)} title="EduCore System Reference" size="md">
        <div className="space-y-5 text-[15px] text-[var(--ec-text-secondary)] leading-relaxed">
          <div>
            <h3 className="text-[16px] font-semibold text-[var(--ec-text-primary)]">Getting Started</h3>
            <p className="mt-1.5">
              Use the <strong className="text-[var(--ec-text-primary)]">Setup Wizard</strong> to configure
              your academic year, departments, programs, classes, sections, subjects, working days, fee
              categories, and team invitations.
            </p>
          </div>
          <div>
            <h3 className="text-[16px] font-semibold text-[var(--ec-text-primary)]">
              Your Current Access Scope
            </h3>
            <p className="mt-1.5">
              Signed in as <strong className="text-[var(--ec-text-primary)]">{userAccount?.email}</strong>{' '}
              with role{' '}
              <strong className="text-[var(--ec-text-primary)]">
                {member ? ROLE_LABELS[member.role] : 'Unknown'}
              </strong>
              . Navigation and database queries are automatically restricted to your authorized permissions.
            </p>
          </div>
          <div>
            <h3 className="text-[16px] font-semibold text-[var(--ec-text-primary)]">
              Keyboard Shortcuts &amp; Printing
            </h3>
            <p className="mt-1.5">
              Press{' '}
              <code className="font-mono text-[13px] bg-[var(--ec-surface-muted)] text-[var(--ec-text-primary)] px-1.5 py-0.5 rounded border border-[var(--ec-border)]">
                Ctrl+K
              </code>{' '}
              or{' '}
              <code className="font-mono text-[13px] bg-[var(--ec-surface-muted)] text-[var(--ec-text-primary)] px-1.5 py-0.5 rounded border border-[var(--ec-border)]">
                Cmd+K
              </code>{' '}
              to open global search. Printable receipts, ID cards, result sheets, and reports automatically
              hide sidebar navigation when printing.
            </p>
          </div>
        </div>
      </Modal>

      {/* Bottom-Right Floating Quick Actions Command Menu */}
      <FloatingQuickActions onOpenSearch={() => setSearchOpen(true)} />
    </div>
  );
}
