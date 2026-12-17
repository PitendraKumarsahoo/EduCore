import React, { useState } from 'react';
import { Building2, CheckCircle2, LogOut, Moon, Plus, ShieldCheck, Sun } from 'lucide-react';
import { useApp } from '../contexts/AppContext';
import { formatUserFriendlyError } from '../lib/firestore-error';
import { ROLE_LABELS } from '../config/permissions';
import { EduCoreMark } from './Layout';
import { Avatar, FormField, SectionCard } from './ui/Primitives';
import type { Institution } from '../types';

const COMMON_TIMEZONES = [
  'UTC',
  'America/New_York',
  'America/Chicago',
  'America/Denver',
  'America/Los_Angeles',
  'Europe/London',
  'Europe/Berlin',
  'Asia/Kolkata',
  'Asia/Singapore',
  'Asia/Dubai',
  'Australia/Sydney',
];

const COMMON_CURRENCIES = ['USD', 'INR', 'GBP', 'EUR', 'CAD', 'AUD', 'SGD', 'AED'];

export function AuthGate() {
  const {
    firebaseUser,
    signInWithGoogle,
    logout,
    pendingInvites,
    claimInvite,
    institutions,
    switchInstitution,
    createInstitution,
    pushToast,
    theme,
    setTheme,
  } = useApp();

  const [creating, setCreating] = useState(false);
  const [name, setName] = useState('');
  const [type, setType] = useState<Institution['type']>('school');
  const [code, setCode] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [address, setAddress] = useState('');
  const [timezone, setTimezone] = useState(
    Intl.DateTimeFormat().resolvedOptions().timeZone || 'UTC',
  );
  const [currency, setCurrency] = useState('USD');
  const [submitting, setSubmitting] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');

  if (!firebaseUser) {
    return (
      <div className="min-h-screen bg-[var(--ec-bg)] flex flex-col justify-center items-center p-6 relative overflow-hidden">
        <div
          aria-hidden="true"
          className="pointer-events-none fixed inset-0 bg-[radial-gradient(circle_at_12%_12%,rgba(67,97,238,0.18),transparent_44%),radial-gradient(circle_at_88%_86%,rgba(128,84,233,0.16),transparent_46%),radial-gradient(circle_at_82%_14%,rgba(6,182,212,0.12),transparent_36%)] dark:bg-[radial-gradient(circle_at_12%_12%,rgba(67,97,238,0.28),transparent_44%),radial-gradient(circle_at_88%_86%,rgba(128,84,233,0.24),transparent_46%),radial-gradient(circle_at_82%_14%,rgba(6,182,212,0.16),transparent_36%)]"
        />
        <div
          className="absolute top-5 right-5 z-10 inline-flex items-center p-1 rounded-[10px] bg-[var(--ec-surface)] border border-[var(--ec-border-strong)] shadow-sm"
          role="group"
          aria-label="Theme selector"
        >
          <button
            type="button"
            onClick={() => setTheme('light')}
            className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-[8px] text-[13.5px] font-semibold transition-colors ${
              theme === 'light'
                ? 'bg-[var(--ec-surface-elevated)] text-[var(--ec-text-primary)] border border-[var(--ec-border)]'
                : 'text-[var(--ec-text-muted)] hover:text-[var(--ec-text-primary)] border border-transparent'
            }`}
          >
            <Sun className="w-4 h-4 text-[#F59E0B]" />
            Light
          </button>
          <button
            type="button"
            onClick={() => setTheme('dark')}
            className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-[8px] text-[13.5px] font-semibold transition-colors ${
              theme === 'dark'
                ? 'bg-[var(--ec-surface-elevated)] text-[var(--ec-text-primary)] border border-[var(--ec-border)]'
                : 'text-[var(--ec-text-muted)] hover:text-[var(--ec-text-primary)] border border-transparent'
            }`}
          >
            <Moon className="w-4 h-4 text-[#06B6D4]" />
            Dark
          </button>
        </div>

        <div className="relative z-10 max-w-lg w-full ec-card overflow-hidden">
          <div className="px-8 sm:px-9 pt-8 pb-6 bg-gradient-to-r from-[#11182D] via-[#1C2B57] to-[#4361EE] border-b border-white/15 flex items-center gap-4 text-white">
            <EduCoreMark className="w-12 h-12 shrink-0 rounded-[12px] shadow-lg shadow-[#4361EE]/40 ring-1 ring-white/20" />
            <div>
              <h1 className="text-[26px] font-extrabold text-white tracking-tight font-display leading-tight">
                EduCore
              </h1>
              <p className="text-[14px] text-[#9CB4FF] font-medium mt-0.5">
                Enterprise Education ERP Platform
              </p>
            </div>
          </div>

          <div className="p-8 sm:p-9 pt-7">
            <div className="mb-7">
              <h2 className="text-[22px] font-bold text-[var(--ec-text-primary)] tracking-[-0.02em] font-display">
                Institutional Sign In
              </h2>
              <p className="text-[15px] text-[var(--ec-text-secondary)] mt-2 leading-relaxed">
                Sign in with your verified Google Workspace or institutional email account to access
                academics, administration, faculty, student, or guardian portals.
              </p>
            </div>

            <button
              type="button"
              onClick={signInWithGoogle}
              className="ec-btn-primary w-full py-3.5 text-[15.5px]"
            >
              <ShieldCheck className="w-5 h-5" />
              Sign in with Google
            </button>

            <div className="mt-7 pt-5 border-t border-[var(--ec-border)] text-[13.5px] text-[var(--ec-text-secondary)] space-y-2 leading-relaxed">
              <p>Role-based access control is enforced across all 11 institutional roles.</p>
              <p>All session actions are verified and logged for institutional security.</p>
            </div>
          </div>
        </div>
      </div>
    );
  }

  const handleCreate = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg('');
    if (name.trim().length < 2) {
      setErrorMsg('Please enter an official institution name (at least 2 characters).');
      return;
    }
    setSubmitting(true);
    try {
      await createInstitution({
        name: name.trim(),
        type,
        code: code.trim() || undefined,
        email: email.trim() || firebaseUser.email || undefined,
        phone: phone.trim() || undefined,
        address: address.trim() || undefined,
        timezone,
        currency,
      });
      pushToast('success', 'Institution created. Continue with the Setup Wizard.');
    } catch (err) {
      setErrorMsg(formatUserFriendlyError(err, 'Unable to create institution.'));
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="min-h-screen bg-[var(--ec-bg)] flex flex-col">
      <header className="h-[68px] ec-sidebar-shell border-b border-white/12 px-6 flex items-center justify-between text-white">
        <div className="flex items-center gap-3">
          <EduCoreMark className="w-10 h-10 shrink-0 rounded-[10px] shadow-md shadow-[#4361EE]/30" />
          <div>
            <span className="font-bold text-white text-[18px] font-display tracking-tight">
              EduCore
            </span>
            <span className="hidden sm:inline text-[13.5px] text-[#9CB4FF] font-medium ml-2.5">
              Education ERP
            </span>
          </div>
        </div>
        <div className="flex items-center gap-3 sm:gap-4">
          <div
            className="inline-flex items-center p-0.5 rounded-[10px] bg-white/10 border border-white/15"
            role="group"
            aria-label="Theme selector"
          >
            <button
              type="button"
              onClick={() => setTheme('light')}
              className={`p-1.5 rounded-[8px] transition-colors ${
                theme === 'light'
                  ? 'bg-white text-[#F59E0B] shadow-xs'
                  : 'text-slate-300 hover:text-white'
              }`}
              aria-label="Light theme"
            >
              <Sun className="w-4 h-4" />
            </button>
            <button
              type="button"
              onClick={() => setTheme('dark')}
              className={`p-1.5 rounded-[8px] transition-colors ${
                theme === 'dark'
                  ? 'bg-[#4361EE] text-white shadow-xs'
                  : 'text-slate-300 hover:text-white'
              }`}
              aria-label="Dark theme"
            >
              <Moon className="w-4 h-4" />
            </button>
          </div>
          <div className="hidden sm:flex items-center gap-2.5">
            <Avatar src={firebaseUser.photoURL || undefined} name={firebaseUser.displayName || 'User'} size="sm" />
            <div className="text-left">
              <div className="text-[14px] font-semibold text-white leading-tight">
                {firebaseUser.displayName || 'Authenticated User'}
              </div>
              <div className="text-[13px] text-slate-300 leading-tight">
                {firebaseUser.email}
              </div>
            </div>
          </div>
          <button
            type="button"
            onClick={logout}
            className="inline-flex items-center gap-2 px-3.5 py-2 rounded-[10px] bg-white/10 hover:bg-white/18 border border-white/15 text-[14px] font-semibold text-white transition-colors"
          >
            <LogOut className="w-4 h-4" />
            Sign Out
          </button>
        </div>
      </header>

      <main className="flex-1 max-w-4xl w-full mx-auto p-6 sm:p-8 space-y-7">
        {pendingInvites.length > 0 && (
          <SectionCard
            variant="tinted-header"
            accent="indigo"
            title="Pending Institutional Invitations"
            subtitle={`Your email (${firebaseUser.email}) has been invited to join the following institution(s):`}
          >
            <div className="space-y-3">
              {pendingInvites.map((inv) => (
                <div
                  key={inv.id}
                  className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 p-4 border border-indigo-500/25 rounded-[10px] bg-indigo-500/8"
                >
                  <div>
                    <div className="text-[16px] font-semibold text-[var(--ec-text-primary)]">
                      {inv.institutionName || inv.institutionId}
                    </div>
                    <div className="text-[14px] text-[var(--ec-text-secondary)] mt-1">
                      Assigned Role:{' '}
                      <span className="font-semibold text-[var(--ec-text-primary)]">
                        {ROLE_LABELS[inv.role]}
                      </span>
                    </div>
                  </div>
                  <button type="button" onClick={() => claimInvite(inv)} className="ec-btn-primary shrink-0">
                    <CheckCircle2 className="w-4 h-4" />
                    Accept &amp; Enter Portal
                  </button>
                </div>
              ))}
            </div>
          </SectionCard>
        )}

        {institutions.length > 0 && !creating && (
          <SectionCard
            title="Select Institution"
            subtitle="Choose an institution workspace to manage."
            action={
              <button type="button" onClick={() => setCreating(true)} className="ec-btn-primary">
                <Plus className="w-4 h-4" />
                New Institution
              </button>
            }
          >
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              {institutions.map((inst) => (
                <button
                  key={inst.id}
                  type="button"
                  onClick={() => switchInstitution(inst.id)}
                  className="text-left p-5 ec-card-interactive"
                >
                  <div className="flex items-center gap-3">
                    <div className="w-11 h-11 rounded-[11px] bg-gradient-to-br from-[#4361EE] via-[#5B55E7] to-[#8054E9] text-white shadow-sm shadow-[#4361EE]/30 flex items-center justify-center shrink-0">
                      <Building2 className="w-5 h-5" />
                    </div>
                    <div className="min-w-0">
                      <div className="font-semibold text-[16px] text-[var(--ec-text-primary)] truncate">
                        {inst.name}
                      </div>
                      <div className="text-[13.5px] text-[var(--ec-text-secondary)] mt-0.5 capitalize">
                        {inst.type.replace(/_/g, ' ')} · {inst.currency} · {inst.timezone}
                      </div>
                    </div>
                  </div>
                </button>
              ))}
            </div>
          </SectionCard>
        )}

        {(institutions.length === 0 || creating) && (
          <SectionCard
            title="Register New Institution"
            subtitle="Step 1 of Setup: Create your school, college, or university workspace."
            action={
              institutions.length > 0 ? (
                <button
                  type="button"
                  onClick={() => setCreating(false)}
                  className="ec-btn-secondary !px-3.5 !py-2 !text-[13.5px]"
                >
                  Back to list
                </button>
              ) : undefined
            }
          >
            {errorMsg && (
              <div className="mb-5 p-3.5 text-[14px] text-rose-700 dark:text-rose-200 bg-rose-500/10 border border-rose-500/30 rounded-[10px]">
                {errorMsg}
              </div>
            )}

            <form onSubmit={handleCreate} className="grid grid-cols-1 sm:grid-cols-2 gap-5">
              <FormField label="Institution Name" required className="sm:col-span-2">
                <input
                  type="text"
                  required
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="e.g. St. Xavier Institute of Technology"
                  className="ec-input"
                />
              </FormField>

              <FormField label="Institution Type" required>
                <select
                  value={type}
                  onChange={(e) => setType(e.target.value as Institution['type'])}
                  className="ec-select"
                >
                  <option value="school">School (K-12)</option>
                  <option value="college">College</option>
                  <option value="university">University</option>
                  <option value="k12_and_college">Combined School &amp; College</option>
                </select>
              </FormField>

              <FormField label="Institution Code">
                <input
                  type="text"
                  value={code}
                  onChange={(e) => setCode(e.target.value)}
                  placeholder="Optional code (e.g. SXIT)"
                  className="ec-input"
                />
              </FormField>

              <FormField label="Official Email">
                <input
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder={firebaseUser.email || 'admin@institution.edu'}
                  className="ec-input"
                />
              </FormField>

              <FormField label="Phone">
                <input
                  type="tel"
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                  placeholder="+1 (555) 000-0000"
                  className="ec-input"
                />
              </FormField>

              <FormField label="Time Zone" required>
                <select value={timezone} onChange={(e) => setTimezone(e.target.value)} className="ec-select">
                  {!COMMON_TIMEZONES.includes(timezone) && <option value={timezone}>{timezone}</option>}
                  {COMMON_TIMEZONES.map((tz) => (
                    <option key={tz} value={tz}>
                      {tz}
                    </option>
                  ))}
                </select>
              </FormField>

              <FormField label="Currency" required>
                <select value={currency} onChange={(e) => setCurrency(e.target.value)} className="ec-select">
                  {COMMON_CURRENCIES.map((c) => (
                    <option key={c} value={c}>
                      {c}
                    </option>
                  ))}
                </select>
              </FormField>

              <FormField label="Campus Address" className="sm:col-span-2">
                <input
                  type="text"
                  value={address}
                  onChange={(e) => setAddress(e.target.value)}
                  placeholder="Street, City, State, Postal Code"
                  className="ec-input"
                />
              </FormField>

              <div className="sm:col-span-2 flex items-center justify-end gap-3 pt-3 border-t border-[var(--ec-border)]">
                <button type="submit" disabled={submitting} className="ec-btn-primary px-6 py-2.5">
                  {submitting ? 'Creating Workspace...' : 'Create Institution & Start Setup'}
                </button>
              </div>
            </form>
          </SectionCard>
        )}
      </main>
    </div>
  );
}
