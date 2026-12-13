import React, { useEffect, useId, useMemo, useRef, useState } from 'react';
import QRCode from 'qrcode';
import {
  AlertCircle,
  AlertTriangle,
  ArrowDown,
  ArrowRight,
  ArrowUp,
  ArrowUpDown,
  Check,
  CheckCircle2,
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  Columns3,
  Download,
  Filter,
  Info,
  MoreVertical,
  Plus,
  RotateCcw,
  Search,
  X,
} from 'lucide-react';
import type { ToastMessage } from '../../contexts/AppContext';
import type { ModuleKey } from '../../types';
import { ACCENT_TOKENS, type AccentTone, useModuleAccent, useModuleKey } from '../../config/theme';

export function AnimatedNumber({
  value,
  formatter,
  duration = 420,
}: {
  value: number;
  formatter?: (val: number) => string;
  duration?: number;
}) {
  const [display, setDisplay] = useState<number>(value);
  const prevRef = useRef<number>(value);

  useEffect(() => {
    const prefersReduced =
      typeof window !== 'undefined' &&
      window.matchMedia &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (prefersReduced || duration <= 0) {
      prevRef.current = value;
      setDisplay(value);
      return;
    }

    const from = prevRef.current;
    const to = value;
    if (from === to) return;

    let rafId = 0;
    const start = performance.now();
    const step = (now: number) => {
      const elapsed = now - start;
      const t = Math.min(1, elapsed / duration);
      const eased = 1 - Math.pow(1 - t, 3);
      const next = from + (to - from) * eased;
      setDisplay(Number.isInteger(to) ? Math.round(next) : next);
      if (t < 1) {
        rafId = requestAnimationFrame(step);
      } else {
        prevRef.current = to;
        setDisplay(to);
      }
    };
    rafId = requestAnimationFrame(step);
    return () => cancelAnimationFrame(rafId);
  }, [value, duration]);

  return <>{formatter ? formatter(display) : display.toLocaleString()}</>;
}

export function Sparkline({
  data,
  color = '#6366F1',
  height = 36,
  className = '',
}: {
  data: number[];
  color?: string;
  height?: number;
  className?: string;
}) {
  const gradId = useId().replace(/:/g, '');
  if (!data || data.length < 2) return null;

  const width = 120;
  const padY = 4;
  const min = Math.min(...data);
  const max = Math.max(...data);
  const span = max - min || 1;

  const points = data.map((v, idx) => {
    const x = (idx / (data.length - 1)) * width;
    const y = height - padY - ((v - min) / span) * (height - padY * 2);
    return `${x.toFixed(1)},${y.toFixed(1)}`;
  });

  const linePath = `M ${points.join(' L ')}`;
  const areaPath = `${linePath} L ${width},${height} L 0,${height} Z`;

  return (
    <svg
      viewBox={`0 0 ${width} ${height}`}
      className={`w-full overflow-visible ${className}`}
      style={{ height }}
      aria-hidden="true"
      preserveAspectRatio="none"
    >
      <defs>
        <linearGradient id={gradId} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor={color} stopOpacity={0.36} />
          <stop offset="100%" stopColor={color} stopOpacity={0.0} />
        </linearGradient>
      </defs>
      <path d={areaPath} fill={`url(#${gradId})`} />
      <path
        d={linePath}
        fill="none"
        stroke={color}
        strokeWidth="2"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}

export function MetricRing({
  percent,
  size = 64,
  strokeWidth = 6,
  color = 'var(--ec-primary)',
  trackColor = 'var(--ec-surface-subtle)',
  centerLabel,
  className = '',
}: {
  percent: number;
  size?: number;
  strokeWidth?: number;
  color?: string;
  trackColor?: string;
  centerLabel?: string;
  className?: string;
}) {
  const clamped = Math.min(100, Math.max(0, Number.isFinite(percent) ? percent : 0));
  const radius = (size - strokeWidth) / 2;
  const circumference = 2 * Math.PI * radius;
  const offset = circumference - (clamped / 100) * circumference;

  return (
    <div
      className={`relative inline-flex items-center justify-center shrink-0 ${className}`}
      style={{ width: size, height: size }}
    >
      <svg width={size} height={size} viewBox={`0 0 ${size} ${size}`} className="-rotate-90" aria-hidden="true">
        <circle
          cx={size / 2}
          cy={size / 2}
          r={radius}
          fill="none"
          stroke={trackColor}
          strokeWidth={strokeWidth}
        />
        <circle
          cx={size / 2}
          cy={size / 2}
          r={radius}
          fill="none"
          stroke={color}
          strokeWidth={strokeWidth}
          strokeDasharray={circumference}
          strokeDashoffset={offset}
          strokeLinecap="round"
          style={{ transition: 'stroke-dashoffset 450ms cubic-bezier(0.16, 1, 0.3, 1)' }}
        />
      </svg>
      <span className="absolute inset-0 flex items-center justify-center text-[13px] font-bold text-[var(--ec-text-primary)] tabular-nums font-mono">
        {centerLabel ?? `${Math.round(clamped)}%`}
      </span>
    </div>
  );
}

export function Tooltip({
  content,
  children,
  position = 'top',
}: {
  content: React.ReactNode;
  children: React.ReactNode;
  position?: 'top' | 'bottom';
}) {
  const [visible, setVisible] = useState(false);
  return (
    <span
      className="relative inline-flex items-center"
      onMouseEnter={() => setVisible(true)}
      onMouseLeave={() => setVisible(false)}
      onFocus={() => setVisible(true)}
      onBlur={() => setVisible(false)}
    >
      {children}
      {visible && content && (
        <span
          role="tooltip"
          className={`pointer-events-none absolute left-1/2 -translate-x-1/2 z-50 px-2.5 py-1.5 rounded-[7px] text-[12px] font-medium bg-[var(--ec-surface-elevated)] text-[var(--ec-text-primary)] border border-[var(--ec-border-strong)] shadow-lg whitespace-nowrap ${
            position === 'top' ? 'bottom-full mb-1.5' : 'top-full mt-1.5'
          }`}
        >
          {content}
        </span>
      )}
    </span>
  );
}

export interface ActionMenuItem {
  label: string;
  icon?: React.ComponentType<{ className?: string }>;
  onClick: () => void;
  tone?: 'default' | 'danger';
  disabled?: boolean;
}

export function ActionMenu({
  items,
  label = 'Row actions',
}: {
  items: ActionMenuItem[];
  label?: string;
}) {
  const visibleItems = items.filter(Boolean);
  if (visibleItems.length === 0) return null;

  return (
    <Dropdown
      align="right"
      trigger={(open, toggle) => (
        <button
          type="button"
          onClick={toggle}
          aria-expanded={open}
          aria-label={label}
          className="inline-flex items-center justify-center w-8 h-8 rounded-[8px] border border-transparent hover:border-[var(--ec-border-strong)] hover:bg-[var(--ec-surface-elevated)] text-[var(--ec-text-secondary)] hover:text-[var(--ec-text-primary)] transition-colors"
        >
          <MoreVertical className="w-4 h-4" />
        </button>
      )}
    >
      {(close) => (
        <div className="w-48 p-1.5 space-y-0.5">
          {visibleItems.map((item, idx) => {
            const Icon = item.icon;
            return (
              <button
                key={`${item.label}_${idx}`}
                type="button"
                disabled={item.disabled}
                onClick={() => {
                  close();
                  item.onClick();
                }}
                className={`w-full flex items-center gap-2.5 px-2.5 py-2 text-[13px] font-medium rounded-[7px] text-left transition-colors disabled:opacity-45 ${
                  item.tone === 'danger'
                    ? 'text-rose-600 dark:text-rose-400 hover:bg-rose-500/10'
                    : 'text-[var(--ec-text-primary)] hover:bg-[var(--ec-surface-elevated)]'
                }`}
              >
                {Icon && <Icon className="w-3.5 h-3.5 shrink-0 opacity-85" />}
                <span className="truncate">{item.label}</span>
              </button>
            );
          })}
        </div>
      )}
    </Dropdown>
  );
}

export function PageHeader({
  title,
  subtitle,
  eyebrow,
  actions,
  accent,
  module: moduleOverride,
  icon: Icon,
}: {
  title: string;
  subtitle?: string;
  eyebrow?: string;
  actions?: React.ReactNode;
  accent?: AccentTone;
  module?: ModuleKey;
  icon?: React.ComponentType<{ className?: string }>;
}) {
  const resolvedModule = useModuleKey(moduleOverride);
  const resolvedAccent = useModuleAccent(accent);
  return (
    <div
      data-module={accent ? undefined : resolvedModule}
      data-accent={resolvedAccent}
      className="ec-page-header px-5 py-4.5 sm:px-6 sm:py-5 mb-6 flex flex-col gap-3.5 sm:flex-row sm:items-center sm:justify-between no-print"
    >
      <div className="flex items-start sm:items-center gap-3.5 min-w-0">
        {Icon && (
          <div className="ec-page-header-icon hidden sm:flex w-11 h-11 rounded-[12px] border items-center justify-center shrink-0">
            <Icon className="w-[20px] h-[20px]" />
          </div>
        )}
        <div className="min-w-0">
          {eyebrow && (
            <div className="text-[11.5px] font-bold uppercase tracking-[0.07em] text-[var(--page-accent-text)] mb-1">
              {eyebrow}
            </div>
          )}
          <h1 className="text-[22px] sm:text-[25px] leading-[1.18] font-bold tracking-[-0.025em] text-[var(--ec-text-primary)]">
            {title}
          </h1>
          {subtitle && (
            <p className="text-[13.75px] sm:text-[14px] leading-relaxed text-[var(--ec-text-secondary)] mt-1">
              {subtitle}
            </p>
          )}
        </div>
      </div>
      {actions && <div className="flex flex-wrap items-center gap-2.5 shrink-0">{actions}</div>}
    </div>
  );
}

export function StatCard({
  label,
  value,
  subtext,
  actionLabel,
  onAction,
  icon: Icon,
  accent,
  trend,
  variant = 'default',
  sparklineData,
  progress,
}: {
  label: string;
  value: string | number;
  subtext?: string;
  actionLabel?: string;
  onAction?: () => void;
  icon?: React.ComponentType<{ className?: string }>;
  accent?: AccentTone;
  trend?: { text: string; tone?: 'positive' | 'warning' | 'danger' | 'neutral' };
  variant?: 'default' | 'hero' | 'compact';
  sparklineData?: number[];
  progress?: number | null;
}) {
  const resolvedAccent = useModuleAccent(accent);
  const tokens = ACCENT_TOKENS[resolvedAccent];
  const trendToneCls =
    trend?.tone === 'positive'
      ? 'text-emerald-700 bg-emerald-500/10 border-emerald-500/25 dark:text-emerald-300'
      : trend?.tone === 'warning'
        ? 'text-amber-700 bg-amber-500/10 border-amber-500/25 dark:text-amber-300'
        : trend?.tone === 'danger'
          ? 'text-rose-700 bg-rose-500/10 border-rose-500/25 dark:text-rose-300'
          : 'text-[var(--ec-text-secondary)] bg-[var(--ec-surface-muted)] border-[var(--ec-border)]';

  const renderedValue = typeof value === 'number' ? <AnimatedNumber value={value} /> : value;

  if (variant === 'compact') {
    return (
      <div className={`ec-card-interactive ${tokens.cardTint} p-4 flex flex-col justify-between gap-3`}>
        <div className="flex items-start justify-between gap-3">
          <div className="min-w-0 flex-1">
            <div className="flex items-center gap-2.5">
              {Icon && (
                <div className={`w-8 h-8 rounded-[9px] border ${tokens.iconBox} flex items-center justify-center shrink-0`}>
                  <Icon className="w-[15.5px] h-[15.5px]" />
                </div>
              )}
              <span className="text-[13px] font-semibold text-[var(--ec-text-secondary)] truncate">
                {label}
              </span>
            </div>
            <div className="flex items-baseline gap-2 flex-wrap mt-2.5">
              <div className="text-[22px] sm:text-[24px] leading-tight font-bold text-[var(--ec-text-primary)] tabular-nums tracking-[-0.02em] font-display">
                {renderedValue}
              </div>
              {trend?.text && (
                <span className={`inline-flex items-center px-1.5 py-0.5 rounded-[5px] border text-[11px] font-semibold tabular-nums ${trendToneCls}`}>
                  {trend.text}
                </span>
              )}
            </div>
          </div>
          {actionLabel && onAction && (
            <button
              type="button"
              onClick={onAction}
              title={actionLabel}
              className={`p-1.5 rounded-[7px] border border-transparent hover:border-[var(--ec-border)] hover:bg-[var(--ec-surface)]/80 ${tokens.actionText} transition-colors shrink-0`}
            >
              <ArrowRight className="w-4 h-4" />
            </button>
          )}
        </div>

        <div className="space-y-1.5">
          {typeof progress === 'number' && (
            <div className="h-1.5 w-full rounded-full bg-[var(--ec-surface-muted)] overflow-hidden">
              <div
                className={`h-full rounded-full ${tokens.barColor} transition-all duration-300`}
                style={{ width: `${Math.min(100, Math.max(0, progress))}%` }}
              />
            </div>
          )}
          {subtext && (
            <div className="text-[12.5px] text-[var(--ec-text-secondary)] leading-snug truncate">
              {subtext}
            </div>
          )}
        </div>
      </div>
    );
  }

  return (
    <div
      className={`ec-card-interactive ${tokens.cardTint} ${variant === 'hero' ? 'p-5 sm:p-5.5' : 'p-5'} flex flex-col justify-between`}
    >
      <div>
        <div className="flex items-start justify-between gap-3">
          <div className="text-[13.5px] font-semibold text-[var(--ec-text-secondary)] leading-snug">
            {label}
          </div>
          {Icon && (
            <div
              className={`w-10 h-10 rounded-[11px] border ${tokens.iconBox} flex items-center justify-center shrink-0`}
            >
              <Icon className="w-[18px] h-[18px]" />
            </div>
          )}
        </div>

        <div className="flex items-baseline gap-2.5 flex-wrap mt-3">
          <div
            className={`${
              variant === 'hero' ? 'text-[30px] sm:text-[34px]' : 'text-[26px] sm:text-[30px]'
            } leading-[1.12] font-bold text-[var(--ec-text-primary)] tabular-nums tracking-[-0.025em] font-display`}
          >
            {renderedValue}
          </div>
          {trend?.text && (
            <span
              className={`inline-flex items-center px-2 py-0.5 rounded-[6px] border text-[11.5px] font-semibold tabular-nums ${trendToneCls}`}
            >
              {trend.text}
            </span>
          )}
        </div>

        {sparklineData && sparklineData.length >= 2 && (
          <div className="mt-3">
            <Sparkline data={sparklineData} color={tokens.strokeHex} height={32} />
          </div>
        )}

        {typeof progress === 'number' && (
          <div className="mt-3">
            <div className="h-1.5 w-full rounded-full bg-[var(--ec-surface-muted)] overflow-hidden">
              <div
                className={`h-full rounded-full ${tokens.barColor} transition-all duration-300`}
                style={{ width: `${Math.min(100, Math.max(0, progress))}%` }}
              />
            </div>
          </div>
        )}

        {subtext && (
          <div className="text-[13px] text-[var(--ec-text-secondary)] mt-2 leading-snug">
            {subtext}
          </div>
        )}
      </div>

      {actionLabel && onAction && (
        <button
          type="button"
          onClick={onAction}
          className={`mt-4 pt-3 border-t border-[var(--ec-border)] inline-flex items-center justify-between w-full text-[13.5px] font-semibold ${tokens.actionText} group transition-colors`}
        >
          <span>{actionLabel}</span>
          <ArrowRight className="w-4 h-4 transition-transform duration-150 group-hover:translate-x-0.5" />
        </button>
      )}
    </div>
  );
}

export function SectionCard({
  title,
  subtitle,
  action,
  children,
  className = '',
  noPadding = false,
  accent,
  variant = 'default',
  icon: Icon,
}: {
  title?: string;
  subtitle?: string;
  action?: React.ReactNode;
  children: React.ReactNode;
  className?: string;
  noPadding?: boolean;
  accent?: AccentTone;
  variant?: 'default' | 'tinted-header' | 'top-accent';
  icon?: React.ComponentType<{ className?: string }>;
}) {
  const resolvedAccent = useModuleAccent(accent);
  const tokens = ACCENT_TOKENS[resolvedAccent];
  return (
    <section
      className={`ec-card overflow-hidden ${className}`}
    >
      {(title || action) && (
        <div
          className={`px-5 sm:px-6 py-4 border-b border-[var(--ec-border)] flex items-start sm:items-center justify-between gap-4 ${
            variant === 'tinted-header' ? tokens.sectionHeaderBg : 'bg-[var(--ec-surface)]'
          }`}
        >
          <div className="flex items-center gap-3 min-w-0">
            {Icon && (
              <div
                className={`w-8.5 h-8.5 rounded-[9px] border ${tokens.iconBox} flex items-center justify-center shrink-0`}
              >
                <Icon className="w-4 h-4" />
              </div>
            )}
            <div className="min-w-0">
              {title && (
                <h2 className="text-[16.5px] sm:text-[17.5px] font-semibold text-[var(--ec-text-primary)] tracking-[-0.015em]">
                  {title}
                </h2>
              )}
              {subtitle && (
                <p className="text-[13px] text-[var(--ec-text-secondary)] mt-0.5">
                  {subtitle}
                </p>
              )}
            </div>
          </div>
          {action && <div className="shrink-0">{action}</div>}
        </div>
      )}
      <div className={noPadding ? '' : 'p-5 sm:p-6'}>{children}</div>
    </section>
  );
}

export function FormSection({
  title,
  description,
  children,
  withDivider = false,
}: {
  title: string;
  description?: string;
  children: React.ReactNode;
  withDivider?: boolean;
}) {
  return (
    <div className={withDivider ? 'border-t border-[var(--ec-border)] pt-5 mt-5' : ''}>
      <div className="mb-4">
        <h3 className="text-[16px] font-semibold text-[var(--ec-text-primary)]">{title}</h3>
        {description && (
          <p className="text-[13.5px] text-[var(--ec-text-secondary)] mt-0.5">{description}</p>
        )}
      </div>
      {children}
    </div>
  );
}

export function FormField({
  label,
  required,
  helper,
  error,
  children,
  className = '',
}: {
  label: string;
  required?: boolean;
  helper?: string;
  error?: string;
  children: React.ReactNode;
  className?: string;
}) {
  return (
    <div className={className}>
      <label className="ec-label">
        {label}
        {required && <span className="text-rose-500 ml-0.5">*</span>}
      </label>
      {children}
      {error ? (
        <p className="text-[13px] text-rose-600 dark:text-rose-400 mt-1">{error}</p>
      ) : helper ? (
        <p className="ec-helper">{helper}</p>
      ) : null}
    </div>
  );
}

export function Avatar({
  src,
  name,
  size = 'md',
}: {
  src?: string;
  name?: string;
  size?: 'sm' | 'md' | 'lg' | 'xl';
}) {
  const dims = {
    sm: 'w-8 h-8 text-[12px]',
    md: 'w-9 h-9 text-[13px]',
    lg: 'w-11 h-11 text-[15px]',
    xl: 'w-16 h-16 text-[20px]',
  }[size];

  const initials =
    (name || 'U')
      .trim()
      .split(/\s+/)
      .slice(0, 2)
      .map((part) => part[0]?.toUpperCase() || '')
      .join('') || 'U';

  if (src) {
    return (
      <img
        src={src}
        alt={name || 'User avatar'}
        referrerPolicy="no-referrer"
        className={`${dims} rounded-[10px] object-cover border border-[var(--ec-border-strong)] shrink-0 bg-[var(--ec-surface-muted)]`}
      />
    );
  }

  return (
    <div
      className={`${dims} rounded-[10px] bg-gradient-to-br from-[#3867F4] to-[#6554E8] text-white font-semibold flex items-center justify-center shrink-0 shadow-sm shadow-[#3867F4]/20`}
    >
      {initials}
    </div>
  );
}

export function Tabs<T extends string>({
  items,
  value,
  onChange,
  className = '',
  accent,
}: {
  items: { key: T; label: string; count?: number }[];
  value: T;
  onChange: (key: T) => void;
  className?: string;
  accent?: AccentTone;
}) {
  const resolvedAccent = useModuleAccent(accent);
  const tokens = ACCENT_TOKENS[resolvedAccent];
  return (
    <div
      className={`flex flex-wrap items-center gap-1 p-1 bg-[var(--ec-surface-muted)] border border-[var(--ec-border)] rounded-[11px] w-fit ${className}`}
      role="tablist"
    >
      {items.map((tab) => {
        const active = value === tab.key;
        return (
          <button
            key={tab.key}
            type="button"
            role="tab"
            aria-selected={active}
            onClick={() => onChange(tab.key)}
            className={`px-3.5 py-2 text-[14px] font-medium rounded-[8px] transition-all duration-150 whitespace-nowrap shrink-0 ${
              active
                ? `${tokens.tabActive} font-semibold`
                : 'text-[var(--ec-text-secondary)] hover:text-[var(--ec-text-primary)] hover:bg-[var(--ec-surface)]/70 border border-transparent'
            }`}
          >
            {tab.label}
            {typeof tab.count === 'number' && (
              <span
                className={`ml-1.5 text-[12.5px] tabular-nums ${
                  active ? tokens.tabBadgeActive : 'text-[var(--ec-text-muted)]'
                }`}
              >
                ({tab.count})
              </span>
            )}
          </button>
        );
      })}
    </div>
  );
}

export function SearchBar({
  value,
  onChange,
  placeholder = 'Search...',
  className = '',
}: {
  value: string;
  onChange: (val: string) => void;
  placeholder?: string;
  className?: string;
}) {
  return (
    <div className={`relative ${className}`}>
      <Search className="w-[17px] h-[17px] text-[var(--ec-text-muted)] absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
      <input
        type="text"
        value={value}
        onChange={(e) => onChange(e.target.value)}
        placeholder={placeholder}
        className="ec-input pl-10 pr-9"
      />
      {value && (
        <button
          type="button"
          onClick={() => onChange('')}
          aria-label="Clear search"
          className="absolute right-2.5 top-1/2 -translate-y-1/2 p-1 text-[var(--ec-text-muted)] hover:text-[var(--ec-text-primary)] rounded"
        >
          <X className="w-4 h-4" />
        </button>
      )}
    </div>
  );
}

export function FilterBar({ children, className = '' }: { children: React.ReactNode; className?: string }) {
  return <div className={`flex flex-wrap items-center gap-3 ${className}`}>{children}</div>;
}

export function Skeleton({
  variant = 'rect',
  lines = 3,
  columns = 5,
  className = '',
}: {
  variant?: 'rect' | 'text' | 'heading' | 'circle' | 'card' | 'table-row';
  lines?: number;
  columns?: number;
  className?: string;
}) {
  if (variant === 'circle') {
    return <div aria-hidden="true" className={`ec-skeleton rounded-full shrink-0 ${className || 'w-10 h-10'}`} />;
  }

  if (variant === 'heading') {
    return <div aria-hidden="true" className={`ec-skeleton rounded-[6px] h-7 ${className || 'w-48'}`} />;
  }

  if (variant === 'text') {
    return (
      <div aria-hidden="true" className={`space-y-2.5 ${className}`}>
        {Array.from({ length: Math.max(1, lines) }).map((_, i) => (
          <div
            key={i}
            className={`ec-skeleton h-3.5 rounded-[5px] ${
              i === lines - 1 && lines > 1 ? 'w-2/3' : 'w-full'
            }`}
          />
        ))}
      </div>
    );
  }

  if (variant === 'card') {
    return (
      <div
        aria-hidden="true"
        className={`ec-card p-5 flex flex-col justify-between ${className}`}
      >
        <div>
          <div className="flex items-start justify-between gap-3">
            <div className="ec-skeleton h-4 w-28 rounded-[5px]" />
            <div className="ec-skeleton w-9 h-9 rounded-[9px] shrink-0" />
          </div>
          <div className="ec-skeleton h-8 w-24 rounded-[6px] mt-3.5" />
          <div className="ec-skeleton h-3.5 w-36 rounded-[5px] mt-2" />
        </div>
        <div className="mt-4 pt-3 border-t border-[var(--ec-border)] flex items-center justify-between">
          <div className="ec-skeleton h-3.5 w-24 rounded-[5px]" />
          <div className="ec-skeleton h-3.5 w-4 rounded-[4px]" />
        </div>
      </div>
    );
  }

  if (variant === 'table-row') {
    return (
      <tr aria-hidden="true" className="ec-tr">
        {Array.from({ length: Math.max(1, columns) }).map((_, idx) => (
          <td key={idx} className="ec-td">
            <div
              className={`ec-skeleton h-4 rounded-[5px] ${
                idx === 0
                  ? 'w-24'
                  : idx === columns - 1
                    ? 'w-20 ml-auto'
                    : idx % 2 === 1
                      ? 'w-40'
                      : 'w-28'
              }`}
            />
          </td>
        ))}
      </tr>
    );
  }

  return <div aria-hidden="true" className={`ec-skeleton rounded-[8px] ${className || 'h-4 w-full'}`} />;
}

export function LoadingState({
  variant = 'cards',
  message,
  columns = 5,
  rows = 5,
}: {
  variant?: 'cards' | 'table' | 'shell';
  message?: string;
  columns?: number;
  rows?: number;
}) {
  if (variant === 'shell') {
    return (
      <div className="min-h-screen bg-[var(--ec-bg)] flex">
        <div className="hidden lg:flex w-[256px] bg-[var(--ec-sidebar-bg)] border-r border-[var(--ec-border)] p-5 flex-col gap-6 shrink-0">
          <div className="flex items-center gap-3">
            <Skeleton className="w-10 h-10 rounded-[10px] shrink-0" />
            <div className="space-y-2 flex-1">
              <Skeleton className="h-4 w-24 rounded-[5px]" />
              <Skeleton className="h-3 w-32 rounded-[5px]" />
            </div>
          </div>
          <div className="space-y-3">
            {Array.from({ length: 8 }).map((_, i) => (
              <Skeleton key={i} className="h-9 rounded-[8px]" />
            ))}
          </div>
        </div>
        <div className="flex-1 flex flex-col">
          <div className="h-[64px] bg-[var(--ec-sidebar-bg)] border-b border-[var(--ec-border)] px-6 flex items-center justify-between">
            <Skeleton className="h-5 w-48 rounded-[6px]" />
            <Skeleton className="h-9 w-56 rounded-[10px]" />
          </div>
          <div className="p-6 sm:p-8 max-w-[1440px] w-full mx-auto space-y-6">
            <div className="space-y-2.5">
              <Skeleton variant="heading" className="w-64" />
              <Skeleton className="h-4 w-80 rounded-[5px]" />
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-5">
              {Array.from({ length: 4 }).map((_, i) => (
                <Skeleton key={i} variant="card" />
              ))}
            </div>
            {message && <p className="text-[14px] text-[var(--ec-text-secondary)]">{message}</p>}
          </div>
        </div>
      </div>
    );
  }

  if (variant === 'table') {
    return (
      <div className="ec-card overflow-hidden">
        <div className="p-4 border-b border-[var(--ec-border)] flex items-center justify-between gap-3">
          <Skeleton className="h-10 w-64 rounded-[10px]" />
          <Skeleton className="h-10 w-36 rounded-[10px]" />
        </div>
        <div className="overflow-x-auto">
          <table className="ec-table">
            <thead className="ec-thead">
              <tr>
                {Array.from({ length: Math.max(2, columns) }).map((_, i) => (
                  <th key={i} className="ec-th">
                    <Skeleton className={`h-3.5 rounded-[5px] ${i === columns - 1 ? 'w-16 ml-auto' : 'w-24'}`} />
                  </th>
                ))}
              </tr>
            </thead>
            <tbody className="ec-tbody">
              {Array.from({ length: Math.max(1, rows) }).map((_, i) => (
                <Skeleton key={i} variant="table-row" columns={Math.max(2, columns)} />
              ))}
            </tbody>
          </table>
        </div>
      </div>
    );
  }

  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-5">
      {Array.from({ length: 4 }).map((_, i) => (
        <Skeleton key={i} variant="card" />
      ))}
    </div>
  );
}

export function ErrorState({
  title = 'Unable to load records',
  description = 'Something went wrong while loading this section. Please try again.',
  onRetry,
  retryLabel = 'Try Again',
}: {
  title?: string;
  description?: string;
  onRetry?: () => void;
  retryLabel?: string;
}) {
  return (
    <div className="ec-card border-rose-300/70 dark:border-rose-500/30 p-8 sm:p-10 text-center flex flex-col items-center justify-center">
      <div className="w-12 h-12 rounded-[12px] bg-rose-500/10 border border-rose-500/25 flex items-center justify-center text-rose-600 dark:text-rose-400 mb-4">
        <AlertTriangle className="w-6 h-6" />
      </div>
      <h3 className="text-[18px] font-semibold text-[var(--ec-text-primary)]">{title}</h3>
      <p className="text-[15px] text-[var(--ec-text-secondary)] mt-1.5 max-w-md leading-relaxed">
        {description}
      </p>
      {onRetry && (
        <button type="button" onClick={onRetry} className="mt-5 ec-btn-primary">
          <RotateCcw className="w-4 h-4" />
          {retryLabel}
        </button>
      )}
    </div>
  );
}

export function Dropdown({
  trigger,
  children,
  align = 'right',
}: {
  trigger: (open: boolean, toggle: () => void) => React.ReactNode;
  children: (close: () => void) => React.ReactNode;
  align?: 'left' | 'right';
}) {
  const [open, setOpen] = useState(false);
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const onDoc = (e: MouseEvent) => {
      if (ref.current && !ref.current.contains(e.target as Node)) {
        setOpen(false);
      }
    };
    document.addEventListener('mousedown', onDoc);
    return () => document.removeEventListener('mousedown', onDoc);
  }, []);

  return (
    <div ref={ref} className="relative">
      {trigger(open, () => setOpen((v) => !v))}
      {open && (
        <div
          className={`ec-dropdown-enter absolute ${
            align === 'right' ? 'right-0' : 'left-0'
          } mt-2 bg-[var(--ec-surface)] border border-[var(--ec-border-strong)] rounded-[12px] shadow-[0_14px_34px_-8px_rgba(20,24,32,0.18)] dark:shadow-[0_18px_42px_-8px_rgba(4,7,15,0.78)] z-40`}
        >
          {children(() => setOpen(false))}
        </div>
      )}
    </div>
  );
}

export function Pagination({
  page,
  totalPages,
  totalItems,
  pageSize,
  onPageChange,
}: {
  page: number;
  totalPages: number;
  totalItems: number;
  pageSize: number;
  onPageChange: (nextPage: number) => void;
}) {
  const safePage = Math.min(Math.max(1, page), Math.max(1, totalPages));
  return (
    <div className="px-4 sm:px-5 py-3.5 border-t border-[var(--ec-border)] bg-[var(--ec-surface-elevated)] flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 text-[13.5px] text-[var(--ec-text-secondary)]">
      <div className="tabular-nums">
        Showing {totalItems === 0 ? 0 : (safePage - 1) * pageSize + 1}–
        {Math.min(safePage * pageSize, totalItems)} of {totalItems} records
      </div>
      <div className="flex items-center gap-2">
        <button
          type="button"
          disabled={safePage <= 1}
          onClick={() => onPageChange(Math.max(1, safePage - 1))}
          className="inline-flex items-center justify-center w-9 h-9 border border-[var(--ec-border-strong)] bg-[var(--ec-surface)] text-[var(--ec-text-primary)] rounded-[8px] disabled:opacity-40 hover:bg-[var(--ec-surface-muted)] transition-colors"
          aria-label="Previous page"
        >
          <ChevronLeft className="w-4 h-4" />
        </button>
        <span className="px-2 tabular-nums font-medium text-[var(--ec-text-primary)]">
          Page {safePage} of {totalPages}
        </span>
        <button
          type="button"
          disabled={safePage >= totalPages}
          onClick={() => onPageChange(Math.min(totalPages, safePage + 1))}
          className="inline-flex items-center justify-center w-9 h-9 border border-[var(--ec-border-strong)] bg-[var(--ec-surface)] text-[var(--ec-text-primary)] rounded-[8px] disabled:opacity-40 hover:bg-[var(--ec-surface-muted)] transition-colors"
          aria-label="Next page"
        >
          <ChevronRight className="w-4 h-4" />
        </button>
      </div>
    </div>
  );
}

interface StatusVisualStyle {
  classes: string;
  label: string;
}

const TONE_SUCCESS =
  'bg-emerald-500/10 text-emerald-700 border-emerald-500/25 dark:bg-emerald-500/15 dark:text-emerald-300 dark:border-emerald-500/30';
const TONE_WARNING =
  'bg-amber-500/10 text-amber-800 border-amber-500/25 dark:bg-amber-500/15 dark:text-amber-300 dark:border-amber-500/30';
const TONE_VIOLET =
  'bg-violet-500/10 text-violet-800 border-violet-500/25 dark:bg-violet-500/15 dark:text-violet-300 dark:border-violet-500/30';
const TONE_INFO =
  'bg-indigo-500/10 text-indigo-700 border-indigo-500/25 dark:bg-indigo-500/15 dark:text-indigo-300 dark:border-indigo-500/30';
const TONE_CYAN =
  'bg-teal-500/10 text-teal-800 border-teal-500/25 dark:bg-cyan-500/15 dark:text-cyan-300 dark:border-cyan-500/30';
const TONE_DANGER =
  'bg-rose-500/10 text-rose-700 border-rose-500/25 dark:bg-rose-500/15 dark:text-rose-300 dark:border-rose-500/30';
const TONE_NEUTRAL =
  'bg-[var(--ec-surface-muted)] text-[var(--ec-text-secondary)] border-[var(--ec-border-strong)]';

const STATUS_STYLES: Record<string, StatusVisualStyle> = {
  active: { classes: TONE_SUCCESS, label: 'Active' },
  current: { classes: TONE_SUCCESS, label: 'Current Session' },
  current_session: { classes: TONE_SUCCESS, label: 'Current Session' },
  configured: { classes: TONE_SUCCESS, label: 'Configured' },
  present: { classes: TONE_SUCCESS, label: 'Present' },
  paid: { classes: TONE_SUCCESS, label: 'Paid' },
  recorded: { classes: TONE_SUCCESS, label: 'Recorded' },
  approved: { classes: TONE_SUCCESS, label: 'Approved' },
  accepted: { classes: TONE_SUCCESS, label: 'Accepted' },
  enrolled: { classes: TONE_SUCCESS, label: 'Enrolled' },
  completed: { classes: TONE_SUCCESS, label: 'Completed' },
  published: { classes: TONE_SUCCESS, label: 'Published' },
  verified: { classes: TONE_SUCCESS, label: 'Verified' },
  returned: { classes: TONE_SUCCESS, label: 'Returned' },
  available: { classes: TONE_SUCCESS, label: 'Available' },
  graded: { classes: TONE_SUCCESS, label: 'Graded' },
  pass: { classes: TONE_SUCCESS, label: 'Pass' },
  passed: { classes: TONE_SUCCESS, label: 'Passed' },
  income: { classes: TONE_SUCCESS, label: 'Income' },
  yes: { classes: TONE_SUCCESS, label: 'Yes' },

  pending: { classes: TONE_WARNING, label: 'Pending' },
  partial: { classes: TONE_WARNING, label: 'Partial' },
  late: { classes: TONE_WARNING, label: 'Late' },
  under_review: { classes: TONE_VIOLET, label: 'Under Review' },
  documents_pending: { classes: TONE_WARNING, label: 'Docs Pending' },
  reserved: { classes: TONE_WARNING, label: 'Reserved' },
  on_leave: { classes: TONE_WARNING, label: 'On Leave' },
  leave: { classes: TONE_WARNING, label: 'Leave' },
  maintenance: { classes: TONE_WARNING, label: 'Maintenance' },
  flagged: { classes: TONE_WARNING, label: 'Flagged' },
  not_configured: { classes: TONE_WARNING, label: 'Not Configured' },

  scheduled: { classes: TONE_INFO, label: 'Scheduled' },
  ongoing: { classes: TONE_CYAN, label: 'Ongoing' },
  submitted: { classes: TONE_INFO, label: 'Submitted' },
  issued: { classes: TONE_INFO, label: 'Issued' },
  occupied: { classes: TONE_INFO, label: 'Occupied' },

  absent: { classes: TONE_DANGER, label: 'Absent' },
  unpaid: { classes: TONE_DANGER, label: 'Unpaid' },
  overdue: { classes: TONE_DANGER, label: 'Overdue' },
  rejected: { classes: TONE_DANGER, label: 'Rejected' },
  revoked: { classes: TONE_DANGER, label: 'Revoked' },
  suspended: { classes: TONE_DANGER, label: 'Suspended' },
  withdrawn: { classes: TONE_DANGER, label: 'Withdrawn' },
  refunded: { classes: TONE_DANGER, label: 'Refunded' },
  failed: { classes: TONE_DANGER, label: 'Failed' },
  fail: { classes: TONE_DANGER, label: 'Fail' },
  lost: { classes: TONE_DANGER, label: 'Lost' },
  damaged: { classes: TONE_DANGER, label: 'Damaged' },
  out_of_stock: { classes: TONE_DANGER, label: 'Out of Stock' },
  cancelled: { classes: TONE_DANGER, label: 'Cancelled' },
  expense: { classes: TONE_DANGER, label: 'Expense' },

  inactive: { classes: TONE_NEUTRAL, label: 'Inactive' },
  draft: { classes: TONE_NEUTRAL, label: 'Draft' },
  archived: { classes: TONE_NEUTRAL, label: 'Archived' },
  graduated: { classes: TONE_NEUTRAL, label: 'Graduated' },
  transferred: { classes: TONE_NEUTRAL, label: 'Transferred' },
  resigned: { classes: TONE_NEUTRAL, label: 'Resigned' },
  waived: { classes: TONE_NEUTRAL, label: 'Waived' },
  checked_out: { classes: TONE_NEUTRAL, label: 'Checked Out' },
  closed: { classes: TONE_NEUTRAL, label: 'Closed' },
  holiday: { classes: TONE_NEUTRAL, label: 'Holiday' },
  no: { classes: TONE_NEUTRAL, label: 'No' },
};

function formatStatusLabel(raw: string): string {
  return raw
    .trim()
    .replace(/[_-]+/g, ' ')
    .replace(/\b\w/g, (ch) => ch.toUpperCase());
}

export function isKnownStatus(status: string): boolean {
  const key = status.trim().toLowerCase().replace(/[\s-]+/g, '_');
  return Boolean(STATUS_STYLES[key]);
}

export function StatusBadge({
  status,
  label,
  size = 'md',
}: {
  status: string;
  label?: string;
  size?: 'sm' | 'md';
}) {
  const key = status.trim().toLowerCase().replace(/[\s-]+/g, '_');
  const s = STATUS_STYLES[key] || {
    classes: TONE_NEUTRAL,
    label: formatStatusLabel(status),
  };
  const sizing = size === 'sm' ? 'px-2 py-0.5 text-[11.5px]' : 'px-2.5 py-1 text-[12px]';

  return (
    <span
      className={`inline-flex items-center justify-center font-semibold leading-none tracking-[0.01em] rounded-[6px] border whitespace-nowrap ${sizing} ${s.classes}`}
    >
      {label || s.label}
    </span>
  );
}

export function EmptyState({
  icon: Icon,
  title,
  description,
  actionLabel,
  onAction,
  secondaryAction,
  accent,
}: {
  icon?: React.ComponentType<{ className?: string }>;
  title: string;
  description: string;
  actionLabel?: string;
  onAction?: () => void;
  secondaryAction?: React.ReactNode;
  accent?: AccentTone;
}) {
  const resolvedAccent = useModuleAccent(accent);
  const tokens = ACCENT_TOKENS[resolvedAccent];
  return (
    <div className="ec-card px-6 py-14 text-center flex flex-col items-center justify-center">
      {Icon && (
        <div className={`w-13 h-13 rounded-[12px] border ${tokens.iconBox} flex items-center justify-center mb-4`}>
          <Icon className="w-6 h-6" />
        </div>
      )}
      <h3 className="text-[18px] font-semibold text-[var(--ec-text-primary)]">{title}</h3>
      <p className="text-[14.5px] text-[var(--ec-text-secondary)] mt-1.5 max-w-md leading-relaxed">
        {description}
      </p>
      {(actionLabel || secondaryAction) && (
        <div className="flex flex-wrap items-center justify-center gap-3 mt-6">
          {actionLabel && onAction && (
            <button type="button" onClick={onAction} className="ec-btn-primary px-5">
              {actionLabel}
            </button>
          )}
          {secondaryAction}
        </div>
      )}
    </div>
  );
}

export function Modal({
  open,
  onClose,
  title,
  subtitle,
  children,
  size = 'lg',
  footer,
}: {
  open: boolean;
  onClose: () => void;
  title: string;
  subtitle?: string;
  children: React.ReactNode;
  size?: 'sm' | 'md' | 'lg' | 'xl' | '2xl';
  footer?: React.ReactNode;
}) {
  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [open, onClose]);

  if (!open) return null;

  const sizeMap = {
    sm: 'max-w-md',
    md: 'max-w-lg',
    lg: 'max-w-2xl',
    xl: 'max-w-4xl',
    '2xl': 'max-w-6xl',
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 dark:bg-[#04070F]/80 backdrop-blur-[3px] p-4 overflow-y-auto no-print"
      role="dialog"
      aria-modal="true"
    >
      <div
        className={`ec-modal-enter bg-[var(--ec-surface)] border border-[var(--ec-border-strong)] rounded-[14px] shadow-[0_24px_60px_-14px_rgba(20,24,32,0.28)] dark:shadow-[0_24px_64px_-12px_rgba(0,0,0,0.8)] w-full ${sizeMap[size]} max-h-[90vh] flex flex-col`}
      >
        <div className="flex items-start justify-between gap-4 px-6 py-5 border-b border-[var(--ec-border)] bg-gradient-to-r from-[#3867F4]/8 via-[#6554E8]/4 to-transparent dark:from-[#3867F4]/14 dark:via-[#6554E8]/6 rounded-t-[14px] shrink-0">
          <div>
            <h2 className="text-[19px] font-semibold text-[var(--ec-text-primary)] tracking-[-0.015em]">
              {title}
            </h2>
            {subtitle && (
              <p className="text-[14px] text-[var(--ec-text-secondary)] mt-0.5">{subtitle}</p>
            )}
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close modal"
            className="p-2 text-[var(--ec-text-muted)] hover:text-[var(--ec-text-primary)] rounded-[8px] hover:bg-[var(--ec-surface-muted)] transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>
        <div className="p-6 overflow-y-auto flex-1">{children}</div>
        {footer && (
          <div className="px-6 py-4 border-t border-[var(--ec-border)] bg-[var(--ec-surface-elevated)] flex items-center justify-end gap-3 shrink-0 rounded-b-[14px]">
            {footer}
          </div>
        )}
      </div>
    </div>
  );
}

export function ConfirmDialog({
  open,
  onClose,
  onConfirm,
  title,
  description,
  confirmLabel = 'Confirm',
  destructive = false,
  loading = false,
}: {
  open: boolean;
  onClose: () => void;
  onConfirm: () => void;
  title: string;
  description: string;
  confirmLabel?: string;
  destructive?: boolean;
  loading?: boolean;
}) {
  return (
    <Modal
      open={open}
      onClose={onClose}
      title={title}
      size="sm"
      footer={
        <>
          <button type="button" onClick={onClose} disabled={loading} className="ec-btn-secondary">
            Cancel
          </button>
          <button
            type="button"
            onClick={onConfirm}
            disabled={loading}
            className={destructive ? 'ec-btn-danger' : 'ec-btn-primary'}
          >
            {loading ? 'Processing...' : confirmLabel}
          </button>
        </>
      }
    >
      <p className="text-[15px] text-[var(--ec-text-secondary)] leading-relaxed">{description}</p>
    </Modal>
  );
}

export function ToastContainer({
  toasts,
  onDismiss,
}: {
  toasts: ToastMessage[];
  onDismiss: (id: string) => void;
}) {
  if (toasts.length === 0) return null;
  return (
    <div className="fixed bottom-5 right-5 z-[60] flex flex-col gap-2.5 max-w-sm w-full px-4 sm:px-0 no-print">
      {toasts.map((t) => (
        <div
          key={t.id}
          role="status"
          className={`ec-dropdown-enter flex items-start gap-3 p-4 rounded-[12px] border shadow-[0_12px_30px_-6px_rgba(20,24,32,0.18)] dark:shadow-[0_14px_34px_-6px_rgba(0,0,0,0.75)] bg-[var(--ec-surface)] ${
            t.type === 'error'
              ? 'border-rose-400/50 text-rose-900 dark:text-rose-200'
              : t.type === 'success'
                ? 'border-emerald-400/50 text-emerald-900 dark:text-emerald-200'
                : 'border-[var(--ec-border-strong)] text-[var(--ec-text-primary)]'
          }`}
        >
          {t.type === 'error' ? (
            <AlertCircle className="w-5 h-5 text-rose-600 dark:text-rose-400 shrink-0 mt-0.5" />
          ) : t.type === 'success' ? (
            <CheckCircle2 className="w-5 h-5 text-emerald-600 dark:text-emerald-400 shrink-0 mt-0.5" />
          ) : (
            <Info className="w-5 h-5 text-indigo-600 dark:text-cyan-400 shrink-0 mt-0.5" />
          )}
          <div className="text-[14px] font-medium flex-1 leading-snug">{t.text}</div>
          <button
            type="button"
            onClick={() => onDismiss(t.id)}
            className="text-[var(--ec-text-muted)] hover:text-[var(--ec-text-primary)] p-0.5 rounded"
            aria-label="Dismiss notification"
          >
            <X className="w-4 h-4" />
          </button>
        </div>
      ))}
    </div>
  );
}

export interface SelectOption {
  value: string;
  label: string;
  meta?: string;
}

export function SearchableSelect({
  label,
  required,
  value,
  onChange,
  options,
  placeholder = 'Select an option...',
  disabled = false,
}: {
  label?: string;
  required?: boolean;
  value: string;
  onChange: (value: string) => void;
  options: SelectOption[];
  placeholder?: string;
  disabled?: boolean;
}) {
  const [open, setOpen] = useState(false);
  const [queryText, setQueryText] = useState('');
  const containerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const onDocClick = (e: MouseEvent) => {
      if (containerRef.current && !containerRef.current.contains(e.target as Node)) {
        setOpen(false);
      }
    };
    document.addEventListener('mousedown', onDocClick);
    return () => document.removeEventListener('mousedown', onDocClick);
  }, []);

  const selected = options.find((o) => o.value === value);
  const filtered = useMemo(() => {
    const q = queryText.trim().toLowerCase();
    if (!q) return options.slice(0, 60);
    return options
      .filter(
        (o) => o.label.toLowerCase().includes(q) || (o.meta && o.meta.toLowerCase().includes(q)),
      )
      .slice(0, 60);
  }, [options, queryText]);

  return (
    <div ref={containerRef} className="relative">
      {label && (
        <label className="ec-label">
          {label}
          {required && <span className="text-rose-500 ml-0.5">*</span>}
        </label>
      )}
      <button
        type="button"
        disabled={disabled}
        onClick={() => setOpen((v) => !v)}
        className="w-full flex items-center justify-between gap-2 px-3.5 py-2.5 text-[14.5px] bg-[var(--ec-surface-muted)] border border-[var(--ec-border-strong)] rounded-[10px] text-left hover:border-[var(--ec-text-muted)] focus:outline-none focus:border-[var(--ec-primary)] focus:ring-2 focus:ring-indigo-500/20 disabled:opacity-60"
      >
        <span className={selected ? 'text-[var(--ec-text-primary)] truncate' : 'text-[var(--ec-text-muted)] truncate'}>
          {selected ? `${selected.label}${selected.meta ? ` · ${selected.meta}` : ''}` : placeholder}
        </span>
        <ChevronDown className="w-4 h-4 text-[var(--ec-text-muted)] shrink-0" />
      </button>
      {open && (
        <div className="ec-dropdown-enter absolute z-40 mt-1.5 w-full bg-[var(--ec-surface)] border border-[var(--ec-border-strong)] rounded-[10px] shadow-[0_14px_30px_-8px_rgba(20,24,32,0.2)] dark:shadow-[0_16px_40px_-6px_rgba(0,0,0,0.75)]">
          <div className="p-2.5 border-b border-[var(--ec-border)]">
            <div className="relative">
              <Search className="w-4 h-4 text-[var(--ec-text-muted)] absolute left-3 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                autoFocus
                value={queryText}
                onChange={(e) => setQueryText(e.target.value)}
                placeholder="Search..."
                className="ec-input pl-9 py-2 text-[14px]"
              />
            </div>
          </div>
          <div className="max-h-60 overflow-y-auto py-1">
            {value && (
              <button
                type="button"
                onClick={() => {
                  onChange('');
                  setOpen(false);
                }}
                className="w-full px-3.5 py-2 text-[13px] font-medium text-[var(--ec-text-secondary)] hover:bg-[var(--ec-surface-muted)] text-left"
              >
                Clear selection
              </button>
            )}
            {filtered.length === 0 ? (
              <div className="px-3.5 py-4 text-[13.5px] text-[var(--ec-text-secondary)] text-center">
                No matching records found
              </div>
            ) : (
              filtered.map((opt) => (
                <button
                  key={opt.value}
                  type="button"
                  onClick={() => {
                    onChange(opt.value);
                    setOpen(false);
                    setQueryText('');
                  }}
                  className={`w-full px-3.5 py-2.5 text-[14px] text-left flex items-center justify-between hover:bg-[var(--ec-surface-elevated)] ${
                    opt.value === value
                      ? 'bg-indigo-500/10 text-indigo-700 dark:text-indigo-200 font-medium'
                      : 'text-[var(--ec-text-primary)]'
                  }`}
                >
                  <div className="truncate">
                    <span>{opt.label}</span>
                    {opt.meta && (
                      <span className="text-[13px] text-[var(--ec-text-secondary)] ml-2">
                        {opt.meta}
                      </span>
                    )}
                  </div>
                  {opt.value === value && (
                    <Check className="w-4 h-4 text-indigo-600 dark:text-indigo-300 shrink-0" />
                  )}
                </button>
              ))
            )}
          </div>
        </div>
      )}
    </div>
  );
}

export interface TableColumn<T> {
  key: string;
  header: string;
  align?: 'left' | 'right';
  sortValue?: (row: T) => string | number | boolean | null | undefined;
  render: (row: T) => React.ReactNode;
  defaultHidden?: boolean;
}

export interface TableSortRule {
  key: string;
  dir: 'asc' | 'desc';
}

export type TableFilterType = 'select' | 'text' | 'number-range' | 'date-range';

export interface TableFilterField<T> {
  key: string;
  label: string;
  type: TableFilterType;
  placeholder?: string;
  options?: { value: string; label: string }[];
  getValue: (row: T) => string | number | boolean | null | undefined;
}

type ColumnFilterValue = string | { min?: string; max?: string };

function isFilterValueActive(val: ColumnFilterValue | undefined): boolean {
  if (!val) return false;
  if (typeof val === 'string') return val.trim().length > 0;
  return Boolean(val.min?.trim() || val.max?.trim());
}

function compareSortValues(
  av: string | number | boolean | null | undefined,
  bv: string | number | boolean | null | undefined,
  dir: 'asc' | 'desc',
): number {
  const aEmpty = av === null || av === undefined || av === '';
  const bEmpty = bv === null || bv === undefined || bv === '';
  if (aEmpty && bEmpty) return 0;
  if (aEmpty) return 1;
  if (bEmpty) return -1;

  let cmp = 0;
  if (typeof av === 'number' && typeof bv === 'number') {
    cmp = av - bv;
  } else if (typeof av === 'boolean' && typeof bv === 'boolean') {
    cmp = Number(av) - Number(bv);
  } else {
    cmp = String(av).localeCompare(String(bv), undefined, { numeric: true, sensitivity: 'base' });
  }
  return dir === 'asc' ? cmp : -cmp;
}

export function CsvExportButton({
  onClick,
  label = 'Export CSV',
  size = 'sm',
  disabled = false,
  title = 'Export table data to CSV',
  className = '',
}: {
  onClick: () => void;
  label?: string;
  size?: 'sm' | 'md';
  disabled?: boolean;
  title?: string;
  className?: string;
}) {
  const [exported, setExported] = useState(false);
  const timerRef = useRef<number | null>(null);

  useEffect(() => {
    return () => {
      if (timerRef.current) window.clearTimeout(timerRef.current);
    };
  }, []);

  const handleClick = () => {
    if (disabled) return;
    onClick();
    setExported(true);
    if (timerRef.current) window.clearTimeout(timerRef.current);
    timerRef.current = window.setTimeout(() => setExported(false), 1800);
  };

  const sizeClasses =
    size === 'md'
      ? 'px-3.5 py-2 text-[13.5px] rounded-[10px]'
      : 'px-3 py-1.5 text-[12.5px] rounded-[8px]';

  return (
    <button
      type="button"
      disabled={disabled}
      onClick={handleClick}
      title={title}
      className={`no-print inline-flex items-center justify-center gap-1.5 font-medium border transition-all duration-150 whitespace-nowrap shrink-0 disabled:opacity-50 disabled:cursor-not-allowed ${
        exported
          ? 'bg-emerald-600 text-white border-emerald-600 shadow-sm'
          : 'bg-emerald-500/10 hover:bg-emerald-500/18 text-emerald-700 dark:text-emerald-300 border-emerald-500/30 hover:border-emerald-500/50'
      } ${sizeClasses} ${className}`}
    >
      {exported ? (
        <>
          <Check className="w-3.5 h-3.5 shrink-0" />
          <span>Exported</span>
        </>
      ) : (
        <>
          <Download className="w-3.5 h-3.5 shrink-0" />
          <span>{label}</span>
        </>
      )}
    </button>
  );
}

export function DataTable<T extends { id: string }>({
  rows,
  columns,
  searchPlaceholder = 'Search records...',
  searchFilter,
  filters,
  columnFilters,
  defaultSort,
  onExport,
  bulkActions,
  emptyState,
  pageSize = 15,
  loading = false,
}: {
  rows: T[];
  columns: TableColumn<T>[];
  searchPlaceholder?: string;
  searchFilter?: (row: T, query: string) => boolean;
  filters?: React.ReactNode;
  columnFilters?: TableFilterField<T>[];
  defaultSort?: TableSortRule[];
  onExport?: (filteredRows: T[]) => void;
  bulkActions?: (selectedIds: string[], clearSelection: () => void) => React.ReactNode;
  emptyState: React.ReactNode;
  pageSize?: number;
  loading?: boolean;
}) {
  const [search, setSearch] = useState('');
  const [sortRules, setSortRules] = useState<TableSortRule[]>(() => defaultSort || []);
  const [filterValues, setFilterValues] = useState<Record<string, ColumnFilterValue>>({});
  const [filtersOpen, setFiltersOpen] = useState(false);
  const [sortMenuOpen, setSortMenuOpen] = useState(false);
  const [page, setPage] = useState(1);
  const [selectedIds, setSelectedIds] = useState<string[]>([]);
  const [hiddenCols, setHiddenCols] = useState<string[]>(() =>
    columns.filter((c) => c.defaultHidden).map((c) => c.key),
  );
  const [colMenuOpen, setColMenuOpen] = useState(false);
  const colMenuRef = useRef<HTMLDivElement>(null);
  const sortMenuRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const onDocClick = (e: MouseEvent) => {
      if (colMenuRef.current && !colMenuRef.current.contains(e.target as Node)) {
        setColMenuOpen(false);
      }
      if (sortMenuRef.current && !sortMenuRef.current.contains(e.target as Node)) {
        setSortMenuOpen(false);
      }
    };
    document.addEventListener('mousedown', onDocClick);
    return () => document.removeEventListener('mousedown', onDocClick);
  }, []);

  const sortableColumns = useMemo(() => columns.filter((c) => Boolean(c.sortValue)), [columns]);

  const activeFilterEntries = useMemo(() => {
    if (!columnFilters || columnFilters.length === 0) return [];
    return columnFilters
      .map((field) => {
        const val = filterValues[field.key];
        if (!isFilterValueActive(val)) return null;
        return { field, val: val! };
      })
      .filter((x): x is { field: TableFilterField<T>; val: ColumnFilterValue } => Boolean(x));
  }, [columnFilters, filterValues]);

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return rows.filter((row) => {
      if (q && searchFilter && !searchFilter(row, q)) return false;
      if (activeFilterEntries.length > 0) {
        for (const { field, val } of activeFilterEntries) {
          const raw = field.getValue(row);
          if (field.type === 'select') {
            const target = typeof val === 'string' ? val : '';
            if (target && String(raw ?? '') !== target) return false;
          } else if (field.type === 'text') {
            const needle = (typeof val === 'string' ? val : '').trim().toLowerCase();
            if (needle && !String(raw ?? '').toLowerCase().includes(needle)) return false;
          } else if (field.type === 'number-range' && typeof val === 'object') {
            const num = raw === null || raw === undefined || raw === '' ? NaN : Number(raw);
            if (val.min?.trim()) {
              const minVal = Number(val.min);
              if (!Number.isFinite(num) || num < minVal) return false;
            }
            if (val.max?.trim()) {
              const maxVal = Number(val.max);
              if (!Number.isFinite(num) || num > maxVal) return false;
            }
          } else if (field.type === 'date-range' && typeof val === 'object') {
            const strVal = String(raw ?? '').slice(0, 10);
            if (val.min?.trim() && (!strVal || strVal < val.min.trim())) return false;
            if (val.max?.trim() && (!strVal || strVal > val.max.trim())) return false;
          }
        }
      }
      return true;
    });
  }, [rows, search, searchFilter, activeFilterEntries]);

  const sorted = useMemo(() => {
    if (sortRules.length === 0) return filtered;
    const ruleFns = sortRules
      .map((rule) => {
        const col = columns.find((c) => c.key === rule.key);
        return col?.sortValue ? { dir: rule.dir, fn: col.sortValue } : null;
      })
      .filter((x): x is { dir: 'asc' | 'desc'; fn: NonNullable<TableColumn<T>['sortValue']> } => Boolean(x));

    if (ruleFns.length === 0) return filtered;
    return [...filtered].sort((a, b) => {
      for (const { dir, fn } of ruleFns) {
        const res = compareSortValues(fn(a), fn(b), dir);
        if (res !== 0) return res;
      }
      return 0;
    });
  }, [filtered, sortRules, columns]);

  const totalPages = Math.max(1, Math.ceil(sorted.length / pageSize));
  const safePage = Math.min(page, totalPages);
  const pageRows = sorted.slice((safePage - 1) * pageSize, safePage * pageSize);

  const visibleColumns = columns.filter((c) => !hiddenCols.includes(c.key));

  const toggleSort = (key: string, multi: boolean) => {
    setPage(1);
    setSortRules((prev) => {
      const idx = prev.findIndex((r) => r.key === key);
      if (multi) {
        if (idx === -1) return [...prev, { key, dir: 'asc' }];
        if (prev[idx].dir === 'asc') {
          return prev.map((r, i) => (i === idx ? { ...r, dir: 'desc' } : r));
        }
        return prev.filter((_, i) => i !== idx);
      }
      if (idx === 0 && prev.length === 1) {
        if (prev[0].dir === 'asc') return [{ key, dir: 'desc' }];
        return [];
      }
      return [{ key, dir: 'asc' }];
    });
  };

  const setColumnFilter = (key: string, value: ColumnFilterValue) => {
    setPage(1);
    setFilterValues((prev) => ({ ...prev, [key]: value }));
  };

  const clearAllFilters = () => {
    setPage(1);
    setFilterValues({});
    setSearch('');
  };

  const allOnPageSelected =
    pageRows.length > 0 && pageRows.every((r) => selectedIds.includes(r.id));

  const toggleAllOnPage = () => {
    if (allOnPageSelected) {
      const pageIds = new Set(pageRows.map((r) => r.id));
      setSelectedIds((prev) => prev.filter((id) => !pageIds.has(id)));
    } else {
      const next = new Set(selectedIds);
      pageRows.forEach((r) => next.add(r.id));
      setSelectedIds(Array.from(next));
    }
  };

  if (loading && rows.length === 0) {
    return (
      <div className="ec-card overflow-hidden">
        <div className="p-4 border-b border-[var(--ec-border)] flex items-center justify-between gap-3">
          <Skeleton className="h-10 w-64 rounded-[10px]" />
          <Skeleton className="h-10 w-36 rounded-[10px]" />
        </div>
        <div className="overflow-x-auto">
          <table className="ec-table">
            <thead className="ec-thead">
              <tr>
                {bulkActions && <th className="w-12 px-5 py-4" />}
                {visibleColumns.map((col) => (
                  <th
                    key={col.key}
                    className={`ec-th ${col.align === 'right' ? 'text-right' : 'text-left'}`}
                  >
                    {col.header}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody className="ec-tbody">
              {Array.from({ length: 5 }).map((_, idx) => (
                <Skeleton
                  key={idx}
                  variant="table-row"
                  columns={visibleColumns.length + (bulkActions ? 1 : 0)}
                />
              ))}
            </tbody>
          </table>
        </div>
      </div>
    );
  }

  if (rows.length === 0) {
    return <>{emptyState}</>;
  }

  return (
    <div className="ec-card overflow-hidden">
      <div className="p-4 border-b border-[var(--ec-border)] flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between bg-[var(--ec-surface)]">
        <div className="flex flex-wrap items-center gap-3 flex-1">
          {searchFilter && (
            <div className="relative flex-1 min-w-[220px] max-w-sm">
              <Search className="w-[17px] h-[17px] text-[var(--ec-text-muted)] absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
              <input
                type="text"
                value={search}
                onChange={(e) => {
                  setSearch(e.target.value);
                  setPage(1);
                }}
                placeholder={searchPlaceholder}
                className="ec-input pl-10 pr-8 !py-2"
              />
              {search && (
                <button
                  type="button"
                  onClick={() => {
                    setSearch('');
                    setPage(1);
                  }}
                  aria-label="Clear search"
                  className="absolute right-2.5 top-1/2 -translate-y-1/2 p-0.5 text-[var(--ec-text-muted)] hover:text-[var(--ec-text-primary)] rounded"
                >
                  <X className="w-3.5 h-3.5" />
                </button>
              )}
            </div>
          )}
          {filters}
        </div>
        <div className="flex flex-wrap items-center gap-2 shrink-0">
          {bulkActions && selectedIds.length > 0 && (
            <div className="flex items-center gap-2.5 px-3 py-1.5 bg-indigo-500/10 border border-indigo-500/30 rounded-[10px]">
              <span className="text-[13.5px] font-semibold text-indigo-700 dark:text-indigo-200 tabular-nums">
                {selectedIds.length} selected
              </span>
              {bulkActions(selectedIds, () => setSelectedIds([]))}
            </div>
          )}

          {columnFilters && columnFilters.length > 0 && (
            <button
              type="button"
              onClick={() => setFiltersOpen((v) => !v)}
              className={`inline-flex items-center gap-1.5 px-3.5 py-2 text-[13.5px] font-medium border rounded-[10px] transition-colors ${
                filtersOpen || activeFilterEntries.length > 0
                  ? 'bg-indigo-500/10 text-indigo-700 dark:text-indigo-300 border-indigo-500/35'
                  : 'text-[var(--ec-text-primary)] bg-[var(--ec-surface)] border-[var(--ec-border-strong)] hover:bg-[var(--ec-surface-elevated)]'
              }`}
            >
              <Filter className="w-4 h-4" />
              Filters
              {activeFilterEntries.length > 0 && (
                <span className="ml-0.5 px-1.5 py-0.5 text-[11px] font-bold rounded-full bg-indigo-600 text-white tabular-nums leading-none">
                  {activeFilterEntries.length}
                </span>
              )}
            </button>
          )}

          {sortableColumns.length > 0 && (
            <div ref={sortMenuRef} className="relative">
              <button
                type="button"
                onClick={() => setSortMenuOpen((v) => !v)}
                className={`inline-flex items-center gap-1.5 px-3.5 py-2 text-[13.5px] font-medium border rounded-[10px] transition-colors ${
                  sortRules.length > 0
                    ? 'bg-indigo-500/10 text-indigo-700 dark:text-indigo-300 border-indigo-500/35'
                    : 'text-[var(--ec-text-primary)] bg-[var(--ec-surface)] border-[var(--ec-border-strong)] hover:bg-[var(--ec-surface-elevated)]'
                }`}
              >
                <ArrowUpDown className="w-4 h-4" />
                Sort
                {sortRules.length > 0 && (
                  <span className="ml-0.5 px-1.5 py-0.5 text-[11px] font-bold rounded-full bg-indigo-600 text-white tabular-nums leading-none">
                    {sortRules.length}
                  </span>
                )}
              </button>
              {sortMenuOpen && (
                <div className="ec-dropdown-enter absolute right-0 mt-1.5 w-80 sm:w-96 bg-[var(--ec-surface)] border border-[var(--ec-border-strong)] rounded-[12px] shadow-[0_14px_30px_-8px_rgba(20,24,32,0.18)] dark:shadow-[0_16px_40px_-6px_rgba(0,0,0,0.75)] z-30 p-3.5 space-y-3">
                  <div className="flex items-center justify-between">
                    <div>
                      <div className="text-[13.5px] font-semibold text-[var(--ec-text-primary)]">Multi-Column Sort</div>
                      <div className="text-[12px] text-[var(--ec-text-secondary)]">
                        Tip: Hold Shift + click headers to stack sorts.
                      </div>
                    </div>
                    {sortRules.length > 0 && (
                      <button
                        type="button"
                        onClick={() => {
                          setSortRules([]);
                          setPage(1);
                        }}
                        className="text-[12.5px] font-medium text-rose-600 dark:text-rose-400 hover:underline"
                      >
                        Clear
                      </button>
                    )}
                  </div>

                  {sortRules.length === 0 ? (
                    <div className="text-[13px] text-[var(--ec-text-secondary)] py-2 border border-dashed border-[var(--ec-border-strong)] rounded-[8px] text-center">
                      No active sort columns. Add a rule below.
                    </div>
                  ) : (
                    <div className="space-y-2 max-h-56 overflow-y-auto">
                      {sortRules.map((rule, idx) => (
                        <div key={`${rule.key}-${idx}`} className="flex items-center gap-2">
                          <span className="text-[12px] font-mono font-semibold text-[var(--ec-text-muted)] w-5 shrink-0">
                            {idx === 0 ? '1.' : `${idx + 1}.`}
                          </span>
                          <select
                            value={rule.key}
                            onChange={(e) => {
                              const nextKey = e.target.value;
                              setPage(1);
                              setSortRules((prev) =>
                                prev.map((r, i) => (i === idx ? { ...r, key: nextKey } : r)),
                              );
                            }}
                            className="ec-select !py-1.5 !px-2.5 !text-[13px] flex-1"
                          >
                            {sortableColumns
                              .filter(
                                (c) => c.key === rule.key || !sortRules.some((sr) => sr.key === c.key),
                              )
                              .map((c) => (
                                <option key={c.key} value={c.key}>
                                  {c.header}
                                </option>
                              ))}
                          </select>
                          <button
                            type="button"
                            onClick={() => {
                              setPage(1);
                              setSortRules((prev) =>
                                prev.map((r, i) =>
                                  i === idx ? { ...r, dir: r.dir === 'asc' ? 'desc' : 'asc' } : r,
                                ),
                              );
                            }}
                            className="inline-flex items-center gap-1 px-2.5 py-1.5 text-[12.5px] font-medium rounded-[8px] border border-[var(--ec-border-strong)] bg-[var(--ec-surface-elevated)] text-[var(--ec-text-primary)] hover:bg-[var(--ec-surface-muted)] shrink-0"
                          >
                            {rule.dir === 'asc' ? (
                              <>
                                <ArrowUp className="w-3.5 h-3.5 text-indigo-500" />
                                Asc
                              </>
                            ) : (
                              <>
                                <ArrowDown className="w-3.5 h-3.5 text-indigo-500" />
                                Desc
                              </>
                            )}
                          </button>
                          <button
                            type="button"
                            onClick={() => {
                              setPage(1);
                              setSortRules((prev) => prev.filter((_, i) => i !== idx));
                            }}
                            aria-label="Remove sort rule"
                            className="p-1.5 text-[var(--ec-text-muted)] hover:text-rose-600 dark:hover:text-rose-400 rounded-[6px]"
                          >
                            <X className="w-3.5 h-3.5" />
                          </button>
                        </div>
                      ))}
                    </div>
                  )}

                  {sortableColumns.some((c) => !sortRules.some((sr) => sr.key === c.key)) && (
                    <button
                      type="button"
                      onClick={() => {
                        const nextCol = sortableColumns.find(
                          (c) => !sortRules.some((sr) => sr.key === c.key),
                        );
                        if (!nextCol) return;
                        setPage(1);
                        setSortRules((prev) => [...prev, { key: nextCol.key, dir: 'asc' }]);
                      }}
                      className="w-full inline-flex items-center justify-center gap-1.5 px-3 py-1.5 text-[13px] font-medium text-indigo-700 dark:text-indigo-300 bg-indigo-500/10 border border-indigo-500/25 rounded-[8px] hover:bg-indigo-500/15 transition-colors"
                    >
                      <Plus className="w-3.5 h-3.5" />
                      Add sort column
                    </button>
                  )}
                </div>
              )}
            </div>
          )}

          <div ref={colMenuRef} className="relative">
            <button
              type="button"
              onClick={() => setColMenuOpen((v) => !v)}
              className="ec-btn-secondary !px-3.5 !py-2 !text-[13.5px]"
            >
              <Columns3 className="w-4 h-4 text-[var(--ec-text-muted)]" />
              Columns
            </button>
            {colMenuOpen && (
              <div className="ec-dropdown-enter absolute right-0 mt-1.5 w-52 bg-[var(--ec-surface)] border border-[var(--ec-border-strong)] rounded-[10px] shadow-[0_14px_30px_-8px_rgba(20,24,32,0.18)] dark:shadow-[0_16px_40px_-6px_rgba(0,0,0,0.75)] z-30 p-2">
                {columns.map((c) => {
                  const checked = !hiddenCols.includes(c.key);
                  return (
                    <label
                      key={c.key}
                      className="flex items-center gap-2.5 px-2.5 py-2 text-[13.5px] text-[var(--ec-text-primary)] hover:bg-[var(--ec-surface-elevated)] rounded-[8px] cursor-pointer"
                    >
                      <input
                        type="checkbox"
                        checked={checked}
                        onChange={() =>
                          setHiddenCols((prev) =>
                            checked ? [...prev, c.key] : prev.filter((k) => k !== c.key),
                          )
                        }
                        className="rounded border-[var(--ec-border-strong)] text-indigo-600 focus:ring-indigo-500"
                      />
                      <span>{c.header}</span>
                    </label>
                  );
                })}
              </div>
            )}
          </div>
          {onExport && (
            <CsvExportButton
              size="md"
              onClick={() => onExport(sorted)}
              disabled={sorted.length === 0}
              title={`Export ${sorted.length} visible row${sorted.length === 1 ? '' : 's'} to CSV`}
            />
          )}
        </div>
      </div>

      {filtersOpen && columnFilters && columnFilters.length > 0 && (
        <div className="p-4 border-b border-[var(--ec-border)] bg-[var(--ec-surface-elevated)] space-y-3">
          <div className="flex items-center justify-between gap-2">
            <span className="text-[12px] font-semibold uppercase tracking-[0.05em] text-[var(--ec-text-secondary)]">
              Multi-Column Filters
            </span>
            {activeFilterEntries.length > 0 && (
              <button
                type="button"
                onClick={clearAllFilters}
                className="text-[12.5px] font-semibold text-indigo-600 dark:text-indigo-400 hover:underline"
              >
                Reset all ({activeFilterEntries.length})
              </button>
            )}
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
            {columnFilters.map((field) => {
              const val = filterValues[field.key];
              if (field.type === 'select') {
                return (
                  <div key={field.key}>
                    <label className="block text-[12px] font-medium text-[var(--ec-text-secondary)] mb-1">
                      {field.label}
                    </label>
                    <select
                      value={typeof val === 'string' ? val : ''}
                      onChange={(e) => setColumnFilter(field.key, e.target.value)}
                      className="ec-select !py-1.5 !px-3 !text-[13.5px]"
                    >
                      <option value="">All {field.label}</option>
                      {(field.options || []).map((opt) => (
                        <option key={opt.value} value={opt.value}>
                          {opt.label}
                        </option>
                      ))}
                    </select>
                  </div>
                );
              }
              if (field.type === 'text') {
                return (
                  <div key={field.key}>
                    <label className="block text-[12px] font-medium text-[var(--ec-text-secondary)] mb-1">
                      {field.label}
                    </label>
                    <input
                      type="text"
                      value={typeof val === 'string' ? val : ''}
                      onChange={(e) => setColumnFilter(field.key, e.target.value)}
                      placeholder={field.placeholder || `Filter by ${field.label.toLowerCase()}...`}
                      className="ec-input !py-1.5 !px-3 !text-[13.5px]"
                    />
                  </div>
                );
              }
              const rangeVal = typeof val === 'object' ? val : { min: '', max: '' };
              return (
                <div key={field.key}>
                  <label className="block text-[12px] font-medium text-[var(--ec-text-secondary)] mb-1">
                    {field.label}
                  </label>
                  <div className="grid grid-cols-2 gap-1.5">
                    <input
                      type={field.type === 'date-range' ? 'date' : 'number'}
                      value={rangeVal.min || ''}
                      onChange={(e) =>
                        setColumnFilter(field.key, { ...rangeVal, min: e.target.value })
                      }
                      placeholder={field.type === 'date-range' ? 'From' : 'Min'}
                      className="ec-input !py-1.5 !px-2.5 !text-[13px]"
                    />
                    <input
                      type={field.type === 'date-range' ? 'date' : 'number'}
                      value={rangeVal.max || ''}
                      onChange={(e) =>
                        setColumnFilter(field.key, { ...rangeVal, max: e.target.value })
                      }
                      placeholder={field.type === 'date-range' ? 'To' : 'Max'}
                      className="ec-input !py-1.5 !px-2.5 !text-[13px]"
                    />
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {(activeFilterEntries.length > 0 || sortRules.length > 1) && (
        <div className="px-4 py-2.5 border-b border-[var(--ec-border)] bg-[var(--ec-surface-elevated)]/60 flex flex-wrap items-center gap-2 text-[12.5px]">
          {activeFilterEntries.map(({ field, val }) => {
            let displayVal = '';
            if (typeof val === 'string') {
              const matchedOpt = field.options?.find((o) => o.value === val);
              displayVal = matchedOpt ? matchedOpt.label : val;
            } else {
              displayVal = `${val.min || '…'} – ${val.max || '…'}`;
            }
            return (
              <span
                key={field.key}
                className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-[7px] bg-indigo-500/10 border border-indigo-500/25 text-indigo-800 dark:text-indigo-200 font-medium"
              >
                <span className="text-indigo-600 dark:text-indigo-400">{field.label}:</span>
                <span>{displayVal}</span>
                <button
                  type="button"
                  onClick={() => setColumnFilter(field.key, field.type === 'select' || field.type === 'text' ? '' : {})}
                  aria-label={`Remove ${field.label} filter`}
                  className="hover:text-rose-600 dark:hover:text-rose-300"
                >
                  <X className="w-3.5 h-3.5" />
                </button>
              </span>
            );
          })}
          {sortRules.length > 1 && (
            <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-[7px] bg-[var(--ec-surface-muted)] border border-[var(--ec-border-strong)] text-[var(--ec-text-primary)]">
              <ArrowUpDown className="w-3.5 h-3.5 text-indigo-500" />
              Sorted by:{' '}
              {sortRules
                .map((r) => {
                  const col = columns.find((c) => c.key === r.key);
                  return `${col?.header || r.key} (${r.dir})`;
                })
                .join(' → ')}
            </span>
          )}
          {activeFilterEntries.length > 0 && (
            <button
              type="button"
              onClick={clearAllFilters}
              className="ml-auto text-[12.5px] font-medium text-[var(--ec-text-secondary)] hover:text-indigo-600 dark:hover:text-indigo-300"
            >
              Clear filters
            </button>
          )}
        </div>
      )}

      {/* Desktop & Tablet Table View */}
      <div className="hidden md:block overflow-x-auto">
        <table className="ec-table">
          <thead className="ec-thead">
            <tr>
              {bulkActions && (
                <th className="w-12 px-4 py-3">
                  <input
                    type="checkbox"
                    checked={allOnPageSelected}
                    onChange={toggleAllOnPage}
                    aria-label="Select all on page"
                    className="rounded border-[var(--ec-border-strong)] text-indigo-600 focus:ring-indigo-500"
                  />
                </th>
              )}
              {visibleColumns.map((col) => {
                const sortIdx = sortRules.findIndex((r) => r.key === col.key);
                const activeRule = sortIdx >= 0 ? sortRules[sortIdx] : null;
                return (
                  <th
                    key={col.key}
                    className={`ec-th ${col.align === 'right' ? 'text-right' : 'text-left'}`}
                  >
                    {col.sortValue ? (
                      <button
                        type="button"
                        onClick={(e) => toggleSort(col.key, e.shiftKey)}
                        title="Click to sort (Shift+Click for multi-column sort)"
                        className={`inline-flex items-center gap-1.5 hover:text-[var(--ec-text-primary)] transition-colors ${
                          activeRule ? 'text-indigo-600 dark:text-indigo-300' : ''
                        }`}
                      >
                        <span>{col.header}</span>
                        {activeRule ? (
                          <span className="inline-flex items-center gap-0.5 text-indigo-600 dark:text-indigo-400">
                            {activeRule.dir === 'asc' ? (
                              <ArrowUp className="w-3.5 h-3.5" />
                            ) : (
                              <ArrowDown className="w-3.5 h-3.5" />
                            )}
                            {sortRules.length > 1 && (
                              <span className="text-[10.5px] font-mono font-bold">{sortIdx + 1}</span>
                            )}
                          </span>
                        ) : (
                          <ArrowUpDown className="w-3 h-3 opacity-40" />
                        )}
                      </button>
                    ) : (
                      col.header
                    )}
                  </th>
                );
              })}
            </tr>
          </thead>
          <tbody className="ec-tbody">
            {pageRows.length === 0 ? (
              <tr>
                <td
                  colSpan={visibleColumns.length + (bulkActions ? 1 : 0)}
                  className="px-5 py-12 text-center text-[14.5px] text-[var(--ec-text-secondary)]"
                >
                  <div>No matching records found for the current search or filter.</div>
                  {(activeFilterEntries.length > 0 || search) && (
                    <button
                      type="button"
                      onClick={clearAllFilters}
                      className="mt-3 ec-btn-secondary !py-1.5 !px-3.5 !text-[13px]"
                    >
                      Reset Filters
                    </button>
                  )}
                </td>
              </tr>
            ) : (
              pageRows.map((row) => {
                const isSelected = selectedIds.includes(row.id);
                return (
                  <tr
                    key={row.id}
                    className={`transition-colors ${
                      isSelected
                        ? 'bg-indigo-500/10 hover:bg-indigo-500/15'
                        : 'ec-tr'
                    }`}
                  >
                    {bulkActions && (
                      <td className="px-4 py-3">
                        <input
                          type="checkbox"
                          checked={selectedIds.includes(row.id)}
                          onChange={() =>
                            setSelectedIds((prev) =>
                              prev.includes(row.id)
                                ? prev.filter((id) => id !== row.id)
                                : [...prev, row.id],
                            )
                          }
                          aria-label="Select row"
                          className="rounded border-[var(--ec-border-strong)] text-indigo-600 focus:ring-indigo-500"
                        />
                      </td>
                    )}
                    {visibleColumns.map((col) => (
                      <td
                        key={col.key}
                        className={`ec-td ${
                          col.align === 'right' ? 'text-right tabular-nums' : 'text-left'
                        }`}
                      >
                        {col.render(row)}
                      </td>
                    ))}
                  </tr>
                );
              })
            )}
          </tbody>
        </table>
      </div>

      {/* Responsive Mobile Record Cards */}
      <div className="md:hidden divide-y divide-[var(--ec-border)] bg-[var(--ec-surface)]">
        {pageRows.length === 0 ? (
          <div className="px-5 py-10 text-center text-[14px] text-[var(--ec-text-secondary)]">
            <div>No matching records found for the current search or filter.</div>
            {(activeFilterEntries.length > 0 || search) && (
              <button
                type="button"
                onClick={clearAllFilters}
                className="mt-3 ec-btn-secondary !py-1.5 !px-3.5 !text-[13px]"
              >
                Reset Filters
              </button>
            )}
          </div>
        ) : (
          pageRows.map((row) => {
            const isSelected = selectedIds.includes(row.id);
            const firstCol = visibleColumns[0];
            const actionCol = visibleColumns.find(
              (c) => c.key === 'actions' || c.header.toLowerCase() === 'actions',
            );
            const middleCols = visibleColumns.filter(
              (c) => c !== firstCol && c !== actionCol,
            );
            return (
              <div
                key={row.id}
                className={`p-4 space-y-3 ${isSelected ? 'bg-indigo-500/8' : ''}`}
              >
                <div className="flex items-start justify-between gap-3">
                  <div className="flex items-start gap-2.5 min-w-0 flex-1">
                    {bulkActions && (
                      <input
                        type="checkbox"
                        checked={isSelected}
                        onChange={() =>
                          setSelectedIds((prev) =>
                            prev.includes(row.id)
                              ? prev.filter((id) => id !== row.id)
                              : [...prev, row.id],
                          )
                        }
                        aria-label="Select row"
                        className="mt-1 rounded border-[var(--ec-border-strong)] text-indigo-600 focus:ring-indigo-500"
                      />
                    )}
                    {firstCol && <div className="min-w-0 flex-1">{firstCol.render(row)}</div>}
                  </div>
                  {actionCol && <div className="shrink-0">{actionCol.render(row)}</div>}
                </div>

                {middleCols.length > 0 && (
                  <div className="grid grid-cols-2 gap-x-4 gap-y-2.5 pt-2 border-t border-[var(--ec-border)]/70">
                    {middleCols.map((col) => (
                      <div key={col.key} className="min-w-0">
                        <div className="text-[11px] font-semibold uppercase tracking-[0.05em] text-[var(--ec-text-muted)]">
                          {col.header}
                        </div>
                        <div className="text-[13px] text-[var(--ec-text-primary)] mt-0.5 break-words">
                          {col.render(row)}
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            );
          })
        )}
      </div>

      <Pagination
        page={safePage}
        totalPages={totalPages}
        totalItems={sorted.length}
        pageSize={pageSize}
        onPageChange={setPage}
      />
    </div>
  );
}

export function QrCodeCanvas({ value, size = 96 }: { value: string; size?: number }) {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    if (!canvasRef.current || !value) return;
    QRCode.toCanvas(canvasRef.current, value, {
      width: size,
      margin: 1,
      color: { dark: '#0f172a', light: '#ffffff' },
    }).catch((err) => console.error('QR render failed:', err));
  }, [value, size]);

  return (
    <canvas
      ref={canvasRef}
      width={size}
      height={size}
      className="rounded-[8px] border border-slate-200 bg-white"
    />
  );
}
