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
          <stop stopColor="#3867F4" />
          <stop offset="0.55" stopColor="#6554E8" />
          <stop offset="1" stopColor="#8B5CF6" />
        </linearGradient>
      </defs>
    </svg>
  );
}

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
        className={`flex flex-col h-full bg-[var(--ec-sidebar-bg)] border-r border-[var(--ec-border)] transition-[width] duration-200 shrink-0 ${
          collapsed ? 'w-[72px]' : 'w-[256px]'
        }`}
      >
        {/* Brand Header */}
        <div
          className={`h-[64px] border-b border-[var(--ec-border)] bg-gradient-to-r from-[#3867F4]/10 via-[#6554E8]/5 to-transparent dark:from-[#3867F4]/16 dark:via-[#8B5CF6]/8 flex items-center shrink-0 ${
            collapsed ? 'justify-center px-2' : 'justify-between px-4'
          }`}
        >
          <div className="flex items-center gap-3 min-w-0">
            <EduCoreMark className="w-9 h-9 shrink-0 shadow-md shadow-[#3867F4]/25 rounded-[10px]" />
            {!collapsed && (
              <div className="min-w-0">
                <div className="text-[17.5px] font-bold bg-gradient-to-r from-[#3867F4] via-[#6554E8] to-[#8B5CF6] dark:from-[#60A5FA] dark:via-[#A59BFF] dark:to-[#C4B5FD] bg-clip-text text-transparent tracking-[-0.02em] truncate font-display leading-tight">
                  EduCore
                </div>
                <div className="text-[11.5px] font-medium text-[var(--ec-text-muted)] truncate mt-0.5">
                  Education ERP
                </div>
              </div>
            )}
          </div>

          {isMobile ? (
            <button
              type="button"
              onClick={() => setMobileMenuOpen(false)}
              className="p-1.5 text-[var(--ec-text-muted)] hover:text-[var(--ec-text-primary)] rounded-[8px] hover:bg-[var(--ec-surface-muted)]"
              aria-label="Close sidebar"
            >
              <X className="w-5 h-5" />
            </button>
          ) : (
            !collapsed && (
              <button
                type="button"
                onClick={toggleSidebarCollapse}
                className="p-1.5 text-[var(--ec-text-muted)] hover:text-[var(--ec-text-primary)] rounded-[8px] hover:bg-[var(--ec-surface-muted)] transition-colors"
                aria-label="Collapse sidebar"
                title="Collapse sidebar"
              >
                <PanelLeftClose className="w-4 h-4" />
              </button>
            )
          )}
        </div>

        {!isMobile && collapsed && (
          <div className="px-2 pt-3 flex justify-center shrink-0">
            <button
              type="button"
              onClick={toggleSidebarCollapse}
              className="w-10 h-9 flex items-center justify-center rounded-[9px] text-[var(--ec-text-muted)] hover:text-[var(--ec-text-primary)] hover:bg-[var(--ec-surface-muted)] transition-colors"
              aria-label="Expand sidebar"
              title="Expand sidebar"
            >
              <PanelLeftOpen className="w-4 h-4" />
            </button>
          </div>
        )}

        {/* Independent Scrollable Nav */}
        <nav
          className={`flex-1 overflow-y-auto py-3.5 space-y-3.5 ${collapsed ? 'px-2' : 'px-3'}`}
          aria-label="Main navigation"
        >
          {groupedNav.map(([group, items]) => {
            const isGroupCollapsed = Boolean(collapsedGroups[group]) && !collapsed;
            return (
              <div key={group}>
                {!collapsed ? (
                  <button
                    type="button"
                    onClick={() => toggleGroup(group)}
                    className="w-full flex items-center justify-between px-2.5 py-1 mb-1 text-[11px] font-semibold uppercase tracking-[0.07em] text-[var(--ec-text-muted)] hover:text-[var(--ec-text-secondary)] transition-colors"
                  >
                    <span className="truncate">{group}</span>
                    {isGroupCollapsed ? (
                      <ChevronRight className="w-3.5 h-3.5 shrink-0" />
                    ) : (
                      <ChevronDown className="w-3.5 h-3.5 shrink-0" />
                    )}
                  </button>
                ) : (
                  <div className="my-2 border-t border-[var(--ec-border)] mx-2" />
                )}

                {!isGroupCollapsed && (
                  <div className="space-y-0.5">
                    {items.map((item) => {
                      const Icon = item.icon;
                      const active = activeModule === item.key;
                      const itemTone = MODULE_ACCENTS[item.key] || 'indigo';
                      const itemTokens = ACCENT_TOKENS[itemTone];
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
                            collapsed ? 'justify-center px-2 py-2.5' : 'gap-2.5 px-3 py-2'
                          } text-[13.5px] rounded-[10px] transition-all duration-150 text-left border ${
                            active
                              ? `${itemTokens.navActiveBg} text-[var(--ec-text-primary)] font-semibold shadow-xs`
                              : 'border-transparent text-[var(--ec-text-secondary)] hover:bg-[var(--ec-surface)]/85 hover:text-[var(--ec-text-primary)] font-medium dark:hover:bg-[#172340]/75'
                          }`}
                        >
                          {active && !collapsed && (
                            <span
                              aria-hidden="true"
                              className={`absolute left-0 top-1.5 bottom-1.5 w-[3px] rounded-r-full ${itemTokens.navDot}`}
                            />
                          )}
                          <span
                            className={`flex items-center justify-center shrink-0 transition-transform duration-150 ${
                              active && collapsed
                                ? `w-8 h-8 rounded-[8px] ${itemTokens.iconBox}`
                                : ''
                            }`}
                          >
                            <Icon
                              className={`w-[16.5px] h-[16.5px] shrink-0 transition-colors ${
                                active
                                  ? collapsed
                                    ? 'text-white'
                                    : itemTokens.navIconActive
                                  : `${itemTokens.navIconActive} opacity-75 group-hover:opacity-100`
                              }`}
                            />
                          </span>
                          {!collapsed && <span className="truncate">{item.label}</span>}
                          {collapsed && (
                            <span
                              role="tooltip"
                              className="pointer-events-none opacity-0 group-hover:opacity-100 transition-opacity duration-150 fixed left-[78px] z-50 px-2.5 py-1 rounded-[7px] text-[12.5px] font-medium bg-[var(--ec-surface)] text-[var(--ec-text-primary)] border border-[var(--ec-border-strong)] shadow-lg whitespace-nowrap"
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
        <div className="p-2.5 border-t border-[var(--ec-border)] bg-[var(--ec-sidebar-bg)] shrink-0">
          <button
            type="button"
            onClick={onOpenProfile}
            title={collapsed ? `${userAccount?.displayName || 'Profile'}` : undefined}
            className={`w-full flex items-center ${
              collapsed ? 'justify-center p-1.5' : 'gap-2.5 p-2'
            } rounded-[9px] hover:bg-[var(--ec-surface)] border border-transparent hover:border-[var(--ec-border)] transition-colors text-left`}
          >
            <Avatar src={userAccount?.photoUrl} name={userAccount?.displayName} size="md" />
            {!collapsed && (
              <div className="min-w-0 flex-1">
                <div className="text-[13px] font-semibold text-[var(--ec-text-primary)] truncate leading-snug">
                  {userAccount?.displayName}
                </div>
                <div className="text-[11.5px] text-[var(--ec-text-muted)] truncate leading-snug">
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
            className="fixed inset-0 bg-slate-900/50 dark:bg-[#04070F]/80 backdrop-blur-[2px]"
            onClick={() => setMobileMenuOpen(false)}
          />
          <div className="relative z-10 h-full shadow-2xl">{renderSidebar(true)}</div>
        </div>
      )}

      {/* Main Content Shell */}
      <div className="flex-1 flex flex-col min-w-0">
        {/* Reimagined Top Header */}
        <header className="sticky top-0 z-30 h-[64px] bg-[var(--ec-sidebar-bg)]/92 backdrop-blur-md border-b border-[var(--ec-border)] px-4 sm:px-7 flex items-center justify-between gap-3 no-print">
          <div className="flex items-center gap-3 min-w-0">
            <button
              type="button"
              onClick={() => setMobileMenuOpen(true)}
              className="lg:hidden p-2 -ml-1 text-[var(--ec-text-secondary)] hover:text-[var(--ec-text-primary)] rounded-[9px] hover:bg-[var(--ec-surface)]"
              aria-label="Open navigation menu"
            >
              <Menu className="w-5 h-5" />
            </button>

            <div className="flex items-center gap-2.5 min-w-0">
              {institution?.logoUrl ? (
                <img
                  src={institution.logoUrl}
                  alt={institution.name}
                  referrerPolicy="no-referrer"
                  className="w-8 h-8 rounded-[8px] object-cover border border-[var(--ec-border-strong)] shrink-0"
                />
              ) : (
                <div className="hidden sm:flex w-8 h-8 rounded-[9px] bg-gradient-to-br from-[#3867F4] to-[#6554E8] text-white shadow-sm shadow-[#3867F4]/25 items-center justify-center shrink-0">
                  <Building2 className="w-4 h-4" />
                </div>
              )}
              <div className="min-w-0">
                {institutions.length > 1 ? (
                  <select
                    value={institution?.id || ''}
                    onChange={(e) => switchInstitution(e.target.value)}
                    aria-label="Switch institution"
                    className="text-[14px] font-semibold text-[var(--ec-text-primary)] bg-[var(--ec-surface)] border border-[var(--ec-border-strong)] rounded-[8px] px-2.5 py-1 max-w-[185px] sm:max-w-xs truncate focus:outline-none focus:border-[var(--ec-primary)]"
                  >
                    {institutions.map((inst) => (
                      <option key={inst.id} value={inst.id}>
                        {inst.name}
                      </option>
                    ))}
                  </select>
                ) : (
                  <div className="min-w-0">
                    <div className="flex items-center gap-1.5 text-[14.5px] font-semibold text-[var(--ec-text-primary)] tracking-[-0.015em] leading-tight">
                      <span className="truncate max-w-[160px] sm:max-w-[260px]">{institution?.name}</span>
                      <span className="hidden lg:inline text-[var(--ec-text-muted)] font-normal">/</span>
                      <span className="hidden lg:inline text-[13.5px] font-medium text-[var(--ec-text-secondary)] truncate">
                        {activeNavItem.label}
                      </span>
                    </div>
                    <div className="hidden xl:block text-[11.5px] text-[var(--ec-text-muted)] truncate leading-tight mt-0.5">
                      {greeting}, {firstName} · {activeNavItem.group}
                    </div>
                  </div>
                )}
              </div>
            </div>

            {academicYears.length > 0 && (
              <div className="hidden md:flex items-center gap-2 pl-3 border-l border-[var(--ec-border)] shrink-0">
                <span className="text-[12px] font-medium text-[var(--ec-text-muted)] whitespace-nowrap">
                  Session
                </span>
                <select
                  value={activeYearId}
                  onChange={(e) => setActiveYearId(e.target.value)}
                  aria-label="Select academic year"
                  className="text-[13px] font-medium text-[var(--ec-text-primary)] bg-[var(--ec-surface)] border border-[var(--ec-border-strong)] rounded-[8px] px-2.5 py-1 focus:outline-none focus:border-[var(--ec-primary)]"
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

          <div className="flex items-center gap-2 shrink-0">
            {/* Global Command Search */}
            <button
              type="button"
              onClick={() => setSearchOpen(true)}
              className="inline-flex items-center justify-between gap-2.5 px-3 py-1.5 sm:min-w-[175px] text-[13px] text-[var(--ec-text-secondary)] bg-[var(--ec-surface)] border border-[var(--ec-border-strong)] rounded-[9px] hover:border-[var(--ec-text-muted)] transition-colors whitespace-nowrap shrink-0"
              aria-label="Global search"
            >
              <span className="inline-flex items-center gap-2">
                <Search className="w-3.5 h-3.5 text-[var(--ec-text-muted)]" />
                <span className="hidden sm:inline font-medium">Search...</span>
              </span>
              <kbd className="hidden md:inline-flex items-center px-1.5 py-0.5 text-[10.5px] font-mono font-medium text-[var(--ec-text-muted)] bg-[var(--ec-surface-muted)] border border-[var(--ec-border)] rounded-[4px]">
                Ctrl+K
              </kbd>
            </button>

            {/* Quick Actions Menu */}
            {quickActions.length > 0 && (
              <Dropdown
                align="right"
                trigger={(_, toggle) => (
                  <button
                    type="button"
                    onClick={toggle}
                    className="inline-flex items-center gap-1.5 px-2.5 sm:px-3 py-1.5 text-[13px] font-medium text-[var(--ec-text-primary)] bg-[var(--ec-surface)] border border-[var(--ec-border-strong)] rounded-[9px] hover:bg-[var(--ec-surface-elevated)] transition-colors whitespace-nowrap shrink-0"
                    aria-label="Quick actions"
                  >
                    <Plus className="w-3.5 h-3.5 text-[var(--ec-primary)]" />
                    <span className="hidden md:inline">Quick Action</span>
                  </button>
                )}
              >
                {(close) => (
                  <div className="w-64 p-1.5">
                    <div className="px-2.5 py-1.5 flex items-center gap-1.5 text-[11px] font-semibold uppercase tracking-[0.06em] text-[var(--ec-text-muted)]">
                      <Zap className="w-3 h-3 text-[var(--ec-primary)]" />
                      Quick Shortcuts
                    </div>
                    <div className="space-y-0.5 mt-0.5">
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
                            className="w-full flex items-center gap-2.5 px-2.5 py-2 rounded-[8px] text-left hover:bg-[var(--ec-surface-elevated)] transition-colors"
                          >
                            <div className={`w-7 h-7 rounded-[8px] border ${qaTokens.iconBox} flex items-center justify-center shrink-0`}>
                              <QaIcon className="w-3.5 h-3.5" />
                            </div>
                            <div className="min-w-0">
                              <div className="text-[13px] font-medium text-[var(--ec-text-primary)] leading-tight">
                                {qa.label}
                              </div>
                              <div className="text-[11.5px] text-[var(--ec-text-muted)] leading-tight mt-0.5">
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
              className="hidden sm:inline-flex items-center p-0.5 rounded-[9px] bg-[var(--ec-surface-muted)] border border-[var(--ec-border)] shrink-0"
              role="group"
              aria-label="Theme selector"
            >
              <button
                type="button"
                onClick={() => setTheme('light')}
                className={`inline-flex items-center gap-1 px-2 py-1 rounded-[7px] text-[12px] font-medium transition-colors ${
                  theme === 'light'
                    ? 'bg-[var(--ec-surface)] text-[var(--ec-text-primary)] shadow-xs border border-[var(--ec-border)]'
                    : 'text-[var(--ec-text-muted)] hover:text-[var(--ec-text-primary)] border border-transparent'
                }`}
                aria-pressed={theme === 'light'}
                title="Light SaaS Theme"
              >
                <Sun className="w-3.5 h-3.5 text-amber-500" />
                <span className="hidden xl:inline">Light</span>
              </button>
              <button
                type="button"
                onClick={() => setTheme('dark')}
                className={`inline-flex items-center gap-1 px-2 py-1 rounded-[7px] text-[12px] font-medium transition-colors ${
                  theme === 'dark'
                    ? 'bg-[var(--ec-surface)] text-[var(--ec-text-primary)] shadow-xs border border-[var(--ec-border)]'
                    : 'text-[var(--ec-text-muted)] hover:text-[var(--ec-text-primary)] border border-transparent'
                }`}
                aria-pressed={theme === 'dark'}
                title="Midnight Navy Dark Theme"
              >
                <Moon className="w-3.5 h-3.5 text-[#38BDF8]" />
                <span className="hidden xl:inline">Dark</span>
              </button>
            </div>

            <button
              type="button"
              onClick={toggleTheme}
              className="sm:hidden p-2 text-[var(--ec-text-secondary)] hover:text-[var(--ec-text-primary)] rounded-[9px] border border-[var(--ec-border)] bg-[var(--ec-surface)]"
              aria-label={theme === 'dark' ? 'Switch to light theme' : 'Switch to dark theme'}
            >
              {theme === 'dark' ? (
                <Sun className="w-4 h-4 text-amber-400" />
              ) : (
                <Moon className="w-4 h-4 text-[#3867F4]" />
              )}
            </button>

            {/* Notifications Center */}
            <Dropdown
              align="right"
              trigger={(_, toggle) => (
                <button
                  type="button"
                  onClick={toggle}
                  className="relative p-2 text-[var(--ec-text-secondary)] hover:text-[var(--ec-text-primary)] rounded-[9px] border border-transparent hover:border-[var(--ec-border)] hover:bg-[var(--ec-surface)] transition-colors shrink-0"
                  aria-label="Notifications"
                >
                  <Bell className="w-[18px] h-[18px]" />
                  {unreadCount > 0 && (
                    <span className="absolute top-0.5 right-0.5 min-w-[17px] h-[17px] px-1 text-[10px] font-bold bg-gradient-to-r from-[#F97370] to-[#EC4899] text-white rounded-full flex items-center justify-center tabular-nums shadow-sm">
                      {unreadCount}
                    </span>
                  )}
                </button>
              )}
            >
              {(close) => (
                <div className="w-80 sm:w-96 overflow-hidden rounded-[12px]">
                  <div className="px-4 py-3 border-b border-[var(--ec-border)] flex items-center justify-between bg-[var(--ec-surface-elevated)]">
                    <div className="flex items-center gap-2">
                      <span className="text-[14px] font-semibold text-[var(--ec-text-primary)]">
                        Notifications
                      </span>
                      {unreadCount > 0 && (
                        <span className="text-[11.5px] font-mono font-semibold text-[var(--ec-primary)] tabular-nums">
                          {unreadCount} new
                        </span>
                      )}
                    </div>
                    <div className="flex items-center gap-3">
                      {unreadCount > 0 && (
                        <button
                          type="button"
                          onClick={markAllNotifsRead}
                          className="inline-flex items-center gap-1 text-[12.5px] font-medium text-[var(--ec-primary)] hover:underline"
                        >
                          <CheckCheck className="w-3.5 h-3.5" />
                          Mark all read
                        </button>
                      )}
                      <button
                        type="button"
                        onClick={close}
                        className="text-[12.5px] font-medium text-[var(--ec-text-muted)] hover:text-[var(--ec-text-primary)]"
                      >
                        Close
                      </button>
                    </div>
                  </div>
                  <div className="max-h-80 overflow-y-auto divide-y divide-[var(--ec-border)]">
                    {notifications.length === 0 ? (
                      <div className="px-6 py-10 text-center">
                        <Bell className="w-7 h-7 text-[var(--ec-text-muted)] mx-auto mb-2 opacity-60" />
                        <p className="text-[14px] font-medium text-[var(--ec-text-primary)]">
                          All caught up
                        </p>
                        <p className="text-[13px] text-[var(--ec-text-secondary)] mt-0.5">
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
                            n.isRead ? 'opacity-75' : 'bg-indigo-500/8'
                          }`}
                        >
                          <div className="flex items-start justify-between gap-2">
                            <div className="text-[13.5px] font-semibold text-[var(--ec-text-primary)]">
                              {n.title}
                            </div>
                            {!n.isRead && (
                              <span className="w-2 h-2 rounded-full bg-[var(--ec-primary)] mt-1.5 shrink-0" />
                            )}
                          </div>
                          <div className="text-[13px] text-[var(--ec-text-secondary)] mt-0.5 line-clamp-2">
                            {n.message}
                          </div>
                          <div className="text-[11.5px] text-[var(--ec-text-muted)] mt-1.5">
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
              className="hidden sm:inline-flex p-2 text-[var(--ec-text-secondary)] hover:text-[var(--ec-text-primary)] rounded-[9px] border border-transparent hover:border-[var(--ec-border)] hover:bg-[var(--ec-surface)] transition-colors shrink-0"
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
                  className="hidden sm:flex items-center gap-2 pl-1.5 pr-2.5 py-1 rounded-[9px] border border-[var(--ec-border)] bg-[var(--ec-surface)] hover:border-[var(--ec-border-strong)] transition-colors text-left shrink-0"
                >
                  <Avatar src={userAccount?.photoUrl} name={userAccount?.displayName} size="sm" />
                  <div className="hidden md:block">
                    <div className="text-[13px] font-semibold text-[var(--ec-text-primary)] leading-tight max-w-[125px] truncate">
                      {userAccount?.displayName}
                    </div>
                    <div className="text-[11px] text-[var(--ec-text-muted)] leading-tight mt-0.5">
                      {member ? ROLE_LABELS[member.role] : ''}
                    </div>
                  </div>
                  <ChevronDown className="w-3.5 h-3.5 text-[var(--ec-text-muted)] shrink-0" />
                </button>
              )}
            >
              {(close) => (
                <div className="w-60 p-1.5">
                  <div className="px-3 py-2.5 border-b border-[var(--ec-border)] mb-1">
                    <div className="text-[14px] font-semibold text-[var(--ec-text-primary)] truncate">
                      {userAccount?.displayName}
                    </div>
                    <div className="text-[12.5px] text-[var(--ec-text-secondary)] truncate">
                      {userAccount?.email}
                    </div>
                    <div className="text-[11.5px] font-medium text-[var(--ec-primary)] mt-1">
                      {member ? ROLE_LABELS[member.role] : ''}
                    </div>
                  </div>
                  <button
                    type="button"
                    onClick={() => {
                      close();
                      onOpenProfile();
                    }}
                    className="w-full flex items-center gap-2.5 px-3 py-2 text-[13.5px] text-[var(--ec-text-primary)] hover:bg-[var(--ec-surface-elevated)] rounded-[8px] text-left"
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
                  <span className="text-[12px] font-semibold text-indigo-700 dark:text-indigo-300 bg-indigo-500/10 border border-indigo-500/25 px-2.5 py-1 rounded-[6px] shrink-0">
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
