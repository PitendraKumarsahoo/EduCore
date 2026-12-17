import React, { createContext, useContext } from 'react';
import type { ModuleKey } from '../types';

export type ThemeMode = 'dark' | 'light';

export type AccentTone =
  | 'blue'
  | 'violet'
  | 'teal'
  | 'indigo'
  | 'emerald'
  | 'amber'
  | 'cyan'
  | 'rose'
  | 'purple'
  | 'orange'
  | 'coral'
  | 'pink'
  | 'sky'
  | 'slate';

export interface AccentTokenSet {
  pageBg: string;
  headerBg: string;
  headerBorder: string;
  iconBox: string;
  iconGradient: string;
  topBorder: string;
  sectionHeaderBg: string;
  actionText: string;
  tabActive: string;
  tabBadgeActive: string;
  softSurface: string;
  cardTint: string;
  barColor: string;
  valueAccent: string;
  strokeHex: string;
  navActiveBg: string;
  navIconActive: string;
  navDot: string;
}

const UNIFIED_PAGE_BG = 'bg-[var(--ec-bg)]';

export const ACCENT_TOKENS: Record<AccentTone, AccentTokenSet> = {
  blue: {
    pageBg: UNIFIED_PAGE_BG,
    headerBg: 'bg-gradient-to-r from-[#4361EE]/12 via-[#06B6D4]/6 to-transparent dark:from-[#4361EE]/22 dark:via-[#06B6D4]/10',
    headerBorder: 'border-[#4361EE]/30 dark:border-[#4361EE]/40',
    iconBox: 'bg-gradient-to-br from-[#4361EE] to-[#5B55E7] text-white border-transparent shadow-sm shadow-[#4361EE]/30',
    iconGradient: 'from-[#4361EE] to-[#5B55E7]',
    topBorder: '',
    sectionHeaderBg: 'bg-gradient-to-r from-[#4361EE]/11 via-[#06B6D4]/6 to-transparent dark:from-[#4361EE]/22 dark:via-[#06B6D4]/10',
    actionText: 'text-[#2F4CD6] hover:text-[#1E3AB8] dark:text-[#9CB4FF] dark:hover:text-[#C5D5FF]',
    tabActive: 'bg-gradient-to-r from-[#4361EE] via-[#5B55E7] to-[#8054E9] text-white border border-transparent shadow-sm shadow-[#4361EE]/30',
    tabBadgeActive: 'text-white/95',
    softSurface: 'bg-[#4361EE]/10 border-[#4361EE]/28 dark:bg-[#4361EE]/18 dark:border-[#4361EE]/36',
    cardTint: 'ec-tint-blue',
    barColor: 'bg-gradient-to-r from-[#4361EE] to-[#06B6D4]',
    valueAccent: 'text-[#2F4CD6] dark:text-[#9CB4FF]',
    strokeHex: '#4361EE',
    navActiveBg: 'bg-gradient-to-r from-[#4361EE] via-[#5B55E7] to-[#8054E9] text-white border-transparent shadow-md shadow-[#4361EE]/35',
    navIconActive: 'text-white',
    navDot: 'bg-[#4361EE]',
  },
  indigo: {
    pageBg: UNIFIED_PAGE_BG,
    headerBg: 'bg-gradient-to-r from-[#5B55E7]/12 via-[#8054E9]/6 to-transparent dark:from-[#5B55E7]/22 dark:via-[#8054E9]/10',
    headerBorder: 'border-[#5B55E7]/30 dark:border-[#5B55E7]/40',
    iconBox: 'bg-gradient-to-br from-[#5B55E7] to-[#8054E9] text-white border-transparent shadow-sm shadow-[#5B55E7]/30',
    iconGradient: 'from-[#5B55E7] to-[#8054E9]',
    topBorder: '',
    sectionHeaderBg: 'bg-gradient-to-r from-[#5B55E7]/11 via-[#8054E9]/6 to-transparent dark:from-[#5B55E7]/22 dark:via-[#8054E9]/10',
    actionText: 'text-[#463FD4] hover:text-[#352FB8] dark:text-[#C4BFFF] dark:hover:text-[#DDD9FF]',
    tabActive: 'bg-gradient-to-r from-[#5B55E7] to-[#8054E9] text-white border border-transparent shadow-sm shadow-[#5B55E7]/30',
    tabBadgeActive: 'text-white/95',
    softSurface: 'bg-[#5B55E7]/10 border-[#5B55E7]/28 dark:bg-[#5B55E7]/18 dark:border-[#5B55E7]/36',
    cardTint: 'ec-tint-purple',
    barColor: 'bg-gradient-to-r from-[#5B55E7] to-[#8054E9]',
    valueAccent: 'text-[#463FD4] dark:text-[#C4BFFF]',
    strokeHex: '#5B55E7',
    navActiveBg: 'bg-gradient-to-r from-[#4361EE] via-[#5B55E7] to-[#8054E9] text-white border-transparent shadow-md shadow-[#5B55E7]/35',
    navIconActive: 'text-white',
    navDot: 'bg-[#5B55E7]',
  },
  violet: {
    pageBg: UNIFIED_PAGE_BG,
    headerBg: 'bg-gradient-to-r from-[#8054E9]/12 via-[#5B55E7]/6 to-transparent dark:from-[#8054E9]/22 dark:via-[#5B55E7]/10',
    headerBorder: 'border-[#8054E9]/30 dark:border-[#8054E9]/40',
    iconBox: 'bg-gradient-to-br from-[#8054E9] to-[#5B55E7] text-white border-transparent shadow-sm shadow-[#8054E9]/30',
    iconGradient: 'from-[#8054E9] to-[#5B55E7]',
    topBorder: '',
    sectionHeaderBg: 'bg-gradient-to-r from-[#8054E9]/11 via-[#5B55E7]/6 to-transparent dark:from-[#8054E9]/22 dark:via-[#5B55E7]/10',
    actionText: 'text-[#6538D4] hover:text-[#5128B8] dark:text-[#D2C2FF] dark:hover:text-[#E5DCFF]',
    tabActive: 'bg-gradient-to-r from-[#8054E9] to-[#5B55E7] text-white border border-transparent shadow-sm shadow-[#8054E9]/30',
    tabBadgeActive: 'text-white/95',
    softSurface: 'bg-[#8054E9]/10 border-[#8054E9]/28 dark:bg-[#8054E9]/18 dark:border-[#8054E9]/36',
    cardTint: 'ec-tint-purple',
    barColor: 'bg-gradient-to-r from-[#8054E9] to-[#5B55E7]',
    valueAccent: 'text-[#6538D4] dark:text-[#D2C2FF]',
    strokeHex: '#8054E9',
    navActiveBg: 'bg-gradient-to-r from-[#4361EE] via-[#5B55E7] to-[#8054E9] text-white border-transparent shadow-md shadow-[#8054E9]/35',
    navIconActive: 'text-white',
    navDot: 'bg-[#8054E9]',
  },
  purple: {
    pageBg: UNIFIED_PAGE_BG,
    headerBg: 'bg-gradient-to-r from-[#8054E9]/12 via-[#F05D78]/6 to-transparent dark:from-[#8054E9]/22 dark:via-[#F05D78]/10',
    headerBorder: 'border-[#8054E9]/30 dark:border-[#8054E9]/40',
    iconBox: 'bg-gradient-to-br from-[#8054E9] to-[#F05D78] text-white border-transparent shadow-sm shadow-[#8054E9]/30',
    iconGradient: 'from-[#8054E9] to-[#F05D78]',
    topBorder: '',
    sectionHeaderBg: 'bg-gradient-to-r from-[#8054E9]/11 via-[#F05D78]/6 to-transparent dark:from-[#8054E9]/22 dark:via-[#F05D78]/10',
    actionText: 'text-[#6538D4] hover:text-[#5128B8] dark:text-[#D2C2FF] dark:hover:text-[#E5DCFF]',
    tabActive: 'bg-gradient-to-r from-[#8054E9] to-[#F05D78] text-white border border-transparent shadow-sm shadow-[#8054E9]/30',
    tabBadgeActive: 'text-white/95',
    softSurface: 'bg-[#8054E9]/10 border-[#8054E9]/28 dark:bg-[#8054E9]/18 dark:border-[#8054E9]/36',
    cardTint: 'ec-tint-purple',
    barColor: 'bg-gradient-to-r from-[#8054E9] to-[#F05D78]',
    valueAccent: 'text-[#6538D4] dark:text-[#D2C2FF]',
    strokeHex: '#8054E9',
    navActiveBg: 'bg-gradient-to-r from-[#4361EE] via-[#5B55E7] to-[#8054E9] text-white border-transparent shadow-md shadow-[#8054E9]/35',
    navIconActive: 'text-white',
    navDot: 'bg-[#8054E9]',
  },
  teal: {
    pageBg: UNIFIED_PAGE_BG,
    headerBg: 'bg-gradient-to-r from-[#0DAD9B]/12 via-[#10B981]/6 to-transparent dark:from-[#0DAD9B]/22 dark:via-[#10B981]/10',
    headerBorder: 'border-[#0DAD9B]/30 dark:border-[#0DAD9B]/40',
    iconBox: 'bg-gradient-to-br from-[#0DAD9B] to-[#10B981] text-white border-transparent shadow-sm shadow-[#0DAD9B]/30',
    iconGradient: 'from-[#0DAD9B] to-[#10B981]',
    topBorder: '',
    sectionHeaderBg: 'bg-gradient-to-r from-[#0DAD9B]/11 via-[#10B981]/6 to-transparent dark:from-[#0DAD9B]/22 dark:via-[#10B981]/10',
    actionText: 'text-[#0A7D70] hover:text-[#086359] dark:text-[#5EEAD4] dark:hover:text-[#99F6E4]',
    tabActive: 'bg-gradient-to-r from-[#0DAD9B] to-[#10B981] text-white border border-transparent shadow-sm shadow-[#0DAD9B]/30',
    tabBadgeActive: 'text-white/95',
    softSurface: 'bg-[#0DAD9B]/10 border-[#0DAD9B]/28 dark:bg-[#0DAD9B]/18 dark:border-[#0DAD9B]/36',
    cardTint: 'ec-tint-teal',
    barColor: 'bg-gradient-to-r from-[#0DAD9B] to-[#10B981]',
    valueAccent: 'text-[#0A7D70] dark:text-[#5EEAD4]',
    strokeHex: '#0DAD9B',
    navActiveBg: 'bg-gradient-to-r from-[#4361EE] via-[#5B55E7] to-[#8054E9] text-white border-transparent shadow-md shadow-[#4361EE]/35',
    navIconActive: 'text-white',
    navDot: 'bg-[#0DAD9B]',
  },
  cyan: {
    pageBg: UNIFIED_PAGE_BG,
    headerBg: 'bg-gradient-to-r from-[#06B6D4]/12 via-[#4361EE]/6 to-transparent dark:from-[#06B6D4]/22 dark:via-[#4361EE]/10',
    headerBorder: 'border-[#06B6D4]/30 dark:border-[#06B6D4]/40',
    iconBox: 'bg-gradient-to-br from-[#06B6D4] to-[#4361EE] text-white border-transparent shadow-sm shadow-[#06B6D4]/30',
    iconGradient: 'from-[#06B6D4] to-[#4361EE]',
    topBorder: '',
    sectionHeaderBg: 'bg-gradient-to-r from-[#06B6D4]/11 via-[#4361EE]/6 to-transparent dark:from-[#06B6D4]/22 dark:via-[#4361EE]/10',
    actionText: 'text-[#0E7490] hover:text-[#155E75] dark:text-[#67E8F9] dark:hover:text-[#A5F3FC]',
    tabActive: 'bg-gradient-to-r from-[#06B6D4] to-[#4361EE] text-white border border-transparent shadow-sm shadow-[#06B6D4]/30',
    tabBadgeActive: 'text-white/95',
    softSurface: 'bg-[#06B6D4]/10 border-[#06B6D4]/28 dark:bg-[#06B6D4]/18 dark:border-[#06B6D4]/36',
    cardTint: 'ec-tint-cyan',
    barColor: 'bg-gradient-to-r from-[#06B6D4] to-[#4361EE]',
    valueAccent: 'text-[#0E7490] dark:text-[#67E8F9]',
    strokeHex: '#06B6D4',
    navActiveBg: 'bg-gradient-to-r from-[#4361EE] via-[#5B55E7] to-[#8054E9] text-white border-transparent shadow-md shadow-[#4361EE]/35',
    navIconActive: 'text-white',
    navDot: 'bg-[#06B6D4]',
  },
  sky: {
    pageBg: UNIFIED_PAGE_BG,
    headerBg: 'bg-gradient-to-r from-[#06B6D4]/12 via-[#4361EE]/6 to-transparent dark:from-[#06B6D4]/22 dark:via-[#4361EE]/10',
    headerBorder: 'border-[#06B6D4]/32 dark:border-[#06B6D4]/40',
    iconBox: 'bg-gradient-to-br from-[#06B6D4] to-[#4361EE] text-white border-transparent shadow-sm shadow-[#06B6D4]/30',
    iconGradient: 'from-[#06B6D4] to-[#4361EE]',
    topBorder: '',
    sectionHeaderBg: 'bg-gradient-to-r from-[#06B6D4]/11 via-[#4361EE]/6 to-transparent dark:from-[#06B6D4]/22 dark:via-[#4361EE]/10',
    actionText: 'text-[#0E7490] hover:text-[#155E75] dark:text-[#67E8F9] dark:hover:text-[#A5F3FC]',
    tabActive: 'bg-gradient-to-r from-[#06B6D4] to-[#4361EE] text-white border border-transparent shadow-sm shadow-[#06B6D4]/30',
    tabBadgeActive: 'text-white/95',
    softSurface: 'bg-[#06B6D4]/10 border-[#06B6D4]/28 dark:bg-[#06B6D4]/18 dark:border-[#06B6D4]/36',
    cardTint: 'ec-tint-cyan',
    barColor: 'bg-gradient-to-r from-[#06B6D4] to-[#4361EE]',
    valueAccent: 'text-[#0E7490] dark:text-[#67E8F9]',
    strokeHex: '#06B6D4',
    navActiveBg: 'bg-gradient-to-r from-[#4361EE] via-[#5B55E7] to-[#8054E9] text-white border-transparent shadow-md shadow-[#4361EE]/35',
    navIconActive: 'text-white',
    navDot: 'bg-[#06B6D4]',
  },
  emerald: {
    pageBg: UNIFIED_PAGE_BG,
    headerBg: 'bg-gradient-to-r from-[#10B981]/12 via-[#0DAD9B]/6 to-transparent dark:from-[#10B981]/22 dark:via-[#0DAD9B]/10',
    headerBorder: 'border-[#10B981]/30 dark:border-[#10B981]/40',
    iconBox: 'bg-gradient-to-br from-[#10B981] to-[#0DAD9B] text-white border-transparent shadow-sm shadow-[#10B981]/30',
    iconGradient: 'from-[#10B981] to-[#0DAD9B]',
    topBorder: '',
    sectionHeaderBg: 'bg-gradient-to-r from-[#10B981]/11 via-[#0DAD9B]/6 to-transparent dark:from-[#10B981]/22 dark:via-[#0DAD9B]/10',
    actionText: 'text-[#047857] hover:text-[#065F46] dark:text-[#6EE7B7] dark:hover:text-[#A7F3D0]',
    tabActive: 'bg-gradient-to-r from-[#10B981] to-[#0DAD9B] text-white border border-transparent shadow-sm shadow-[#10B981]/30',
    tabBadgeActive: 'text-white/95',
    softSurface: 'bg-[#10B981]/10 border-[#10B981]/28 dark:bg-[#10B981]/18 dark:border-[#10B981]/36',
    cardTint: 'ec-tint-emerald',
    barColor: 'bg-gradient-to-r from-[#10B981] to-[#0DAD9B]',
    valueAccent: 'text-[#047857] dark:text-[#6EE7B7]',
    strokeHex: '#10B981',
    navActiveBg: 'bg-gradient-to-r from-[#4361EE] via-[#5B55E7] to-[#8054E9] text-white border-transparent shadow-md shadow-[#4361EE]/35',
    navIconActive: 'text-white',
    navDot: 'bg-[#10B981]',
  },
  amber: {
    pageBg: UNIFIED_PAGE_BG,
    headerBg: 'bg-gradient-to-r from-[#F59E0B]/13 via-[#F05D78]/6 to-transparent dark:from-[#F59E0B]/22 dark:via-[#F05D78]/10',
    headerBorder: 'border-[#F59E0B]/34 dark:border-[#F59E0B]/42',
    iconBox: 'bg-gradient-to-br from-[#F59E0B] to-[#F05D78] text-white border-transparent shadow-sm shadow-[#F59E0B]/30',
    iconGradient: 'from-[#F59E0B] to-[#F05D78]',
    topBorder: '',
    sectionHeaderBg: 'bg-gradient-to-r from-[#F59E0B]/11 via-[#F05D78]/6 to-transparent dark:from-[#F59E0B]/22 dark:via-[#F05D78]/10',
    actionText: 'text-[#B45309] hover:text-[#92400E] dark:text-[#FCD34D] dark:hover:text-[#FDE68A]',
    tabActive: 'bg-gradient-to-r from-[#F59E0B] to-[#F05D78] text-white border border-transparent shadow-sm shadow-[#F59E0B]/30',
    tabBadgeActive: 'text-white/95',
    softSurface: 'bg-[#F59E0B]/11 border-[#F59E0B]/30 dark:bg-[#F59E0B]/18 dark:border-[#F59E0B]/38',
    cardTint: 'ec-tint-orange',
    barColor: 'bg-gradient-to-r from-[#F59E0B] to-[#F05D78]',
    valueAccent: 'text-[#B45309] dark:text-[#FCD34D]',
    strokeHex: '#F59E0B',
    navActiveBg: 'bg-gradient-to-r from-[#4361EE] via-[#5B55E7] to-[#8054E9] text-white border-transparent shadow-md shadow-[#4361EE]/35',
    navIconActive: 'text-white',
    navDot: 'bg-[#F59E0B]',
  },
  orange: {
    pageBg: UNIFIED_PAGE_BG,
    headerBg: 'bg-gradient-to-r from-[#F59E0B]/13 via-[#F05D78]/6 to-transparent dark:from-[#F59E0B]/22 dark:via-[#F05D78]/10',
    headerBorder: 'border-[#F59E0B]/34 dark:border-[#F59E0B]/42',
    iconBox: 'bg-gradient-to-br from-[#F59E0B] to-[#EA580C] text-white border-transparent shadow-sm shadow-[#F59E0B]/30',
    iconGradient: 'from-[#F59E0B] to-[#EA580C]',
    topBorder: '',
    sectionHeaderBg: 'bg-gradient-to-r from-[#F59E0B]/11 via-[#EA580C]/6 to-transparent dark:from-[#F59E0B]/22 dark:via-[#EA580C]/10',
    actionText: 'text-[#B45309] hover:text-[#92400E] dark:text-[#FCD34D] dark:hover:text-[#FDE68A]',
    tabActive: 'bg-gradient-to-r from-[#F59E0B] to-[#EA580C] text-white border border-transparent shadow-sm shadow-[#F59E0B]/30',
    tabBadgeActive: 'text-white/95',
    softSurface: 'bg-[#F59E0B]/11 border-[#F59E0B]/30 dark:bg-[#F59E0B]/18 dark:border-[#F59E0B]/38',
    cardTint: 'ec-tint-orange',
    barColor: 'bg-gradient-to-r from-[#F59E0B] to-[#F05D78]',
    valueAccent: 'text-[#B45309] dark:text-[#FCD34D]',
    strokeHex: '#F59E0B',
    navActiveBg: 'bg-gradient-to-r from-[#4361EE] via-[#5B55E7] to-[#8054E9] text-white border-transparent shadow-md shadow-[#4361EE]/35',
    navIconActive: 'text-white',
    navDot: 'bg-[#F59E0B]',
  },
  coral: {
    pageBg: UNIFIED_PAGE_BG,
    headerBg: 'bg-gradient-to-r from-[#F05D78]/13 via-[#8054E9]/6 to-transparent dark:from-[#F05D78]/22 dark:via-[#8054E9]/10',
    headerBorder: 'border-[#F05D78]/32 dark:border-[#F05D78]/40',
    iconBox: 'bg-gradient-to-br from-[#F05D78] to-[#8054E9] text-white border-transparent shadow-sm shadow-[#F05D78]/30',
    iconGradient: 'from-[#F05D78] to-[#8054E9]',
    topBorder: '',
    sectionHeaderBg: 'bg-gradient-to-r from-[#F05D78]/11 via-[#8054E9]/6 to-transparent dark:from-[#F05D78]/22 dark:via-[#8054E9]/10',
    actionText: 'text-[#C81E47] hover:text-[#9F1239] dark:text-[#FDA4AF] dark:hover:text-[#FECDD3]',
    tabActive: 'bg-gradient-to-r from-[#F05D78] to-[#8054E9] text-white border border-transparent shadow-sm shadow-[#F05D78]/30',
    tabBadgeActive: 'text-white/95',
    softSurface: 'bg-[#F05D78]/11 border-[#F05D78]/30 dark:bg-[#F05D78]/18 dark:border-[#F05D78]/38',
    cardTint: 'ec-tint-coral',
    barColor: 'bg-gradient-to-r from-[#F05D78] to-[#8054E9]',
    valueAccent: 'text-[#C81E47] dark:text-[#FDA4AF]',
    strokeHex: '#F05D78',
    navActiveBg: 'bg-gradient-to-r from-[#4361EE] via-[#5B55E7] to-[#8054E9] text-white border-transparent shadow-md shadow-[#4361EE]/35',
    navIconActive: 'text-white',
    navDot: 'bg-[#F05D78]',
  },
  rose: {
    pageBg: UNIFIED_PAGE_BG,
    headerBg: 'bg-gradient-to-r from-[#F05D78]/13 via-[#8054E9]/6 to-transparent dark:from-[#F05D78]/22 dark:via-[#8054E9]/10',
    headerBorder: 'border-[#F05D78]/32 dark:border-[#F05D78]/40',
    iconBox: 'bg-gradient-to-br from-[#F05D78] to-[#8054E9] text-white border-transparent shadow-sm shadow-[#F05D78]/30',
    iconGradient: 'from-[#F05D78] to-[#8054E9]',
    topBorder: '',
    sectionHeaderBg: 'bg-gradient-to-r from-[#F05D78]/11 via-[#8054E9]/6 to-transparent dark:from-[#F05D78]/22 dark:via-[#8054E9]/10',
    actionText: 'text-[#C81E47] hover:text-[#9F1239] dark:text-[#FDA4AF] dark:hover:text-[#FECDD3]',
    tabActive: 'bg-gradient-to-r from-[#F05D78] to-[#8054E9] text-white border border-transparent shadow-sm shadow-[#F05D78]/30',
    tabBadgeActive: 'text-white/95',
    softSurface: 'bg-[#F05D78]/11 border-[#F05D78]/30 dark:bg-[#F05D78]/18 dark:border-[#F05D78]/38',
    cardTint: 'ec-tint-pink',
    barColor: 'bg-gradient-to-r from-[#F05D78] to-[#8054E9]',
    valueAccent: 'text-[#C81E47] dark:text-[#FDA4AF]',
    strokeHex: '#F05D78',
    navActiveBg: 'bg-gradient-to-r from-[#4361EE] via-[#5B55E7] to-[#8054E9] text-white border-transparent shadow-md shadow-[#4361EE]/35',
    navIconActive: 'text-white',
    navDot: 'bg-[#F05D78]',
  },
  pink: {
    pageBg: UNIFIED_PAGE_BG,
    headerBg: 'bg-gradient-to-r from-[#8054E9]/12 via-[#F05D78]/6 to-transparent dark:from-[#8054E9]/22 dark:via-[#F05D78]/10',
    headerBorder: 'border-[#8054E9]/30 dark:border-[#8054E9]/40',
    iconBox: 'bg-gradient-to-br from-[#8054E9] to-[#F05D78] text-white border-transparent shadow-sm shadow-[#8054E9]/30',
    iconGradient: 'from-[#8054E9] to-[#F05D78]',
    topBorder: '',
    sectionHeaderBg: 'bg-gradient-to-r from-[#8054E9]/11 via-[#F05D78]/6 to-transparent dark:from-[#8054E9]/22 dark:via-[#F05D78]/10',
    actionText: 'text-[#6538D4] hover:text-[#5128B8] dark:text-[#D2C2FF] dark:hover:text-[#E5DCFF]',
    tabActive: 'bg-gradient-to-r from-[#8054E9] to-[#F05D78] text-white border border-transparent shadow-sm shadow-[#8054E9]/30',
    tabBadgeActive: 'text-white/95',
    softSurface: 'bg-[#8054E9]/10 border-[#8054E9]/28 dark:bg-[#8054E9]/18 dark:border-[#8054E9]/36',
    cardTint: 'ec-tint-pink',
    barColor: 'bg-gradient-to-r from-[#8054E9] to-[#F05D78]',
    valueAccent: 'text-[#6538D4] dark:text-[#D2C2FF]',
    strokeHex: '#8054E9',
    navActiveBg: 'bg-gradient-to-r from-[#4361EE] via-[#5B55E7] to-[#8054E9] text-white border-transparent shadow-md shadow-[#4361EE]/35',
    navIconActive: 'text-white',
    navDot: 'bg-[#8054E9]',
  },
  slate: {
    pageBg: UNIFIED_PAGE_BG,
    headerBg: 'bg-gradient-to-r from-[#5B55E7]/10 via-[#4361EE]/5 to-transparent dark:from-[#5B55E7]/20 dark:via-[#4361EE]/10',
    headerBorder: 'border-[var(--ec-border-strong)]',
    iconBox: 'bg-gradient-to-br from-[#4361EE] to-[#5B55E7] text-white border-transparent shadow-sm shadow-[#4361EE]/25',
    iconGradient: 'from-[#4361EE] to-[#5B55E7]',
    topBorder: '',
    sectionHeaderBg: 'bg-gradient-to-r from-[#4361EE]/9 via-[#5B55E7]/5 to-transparent dark:from-[#4361EE]/18 dark:via-[#5B55E7]/8',
    actionText: 'text-[#2F4CD6] hover:text-[#1E3AB8] dark:text-[#9CB4FF] dark:hover:text-[#BFDBFE]',
    tabActive: 'bg-gradient-to-r from-[#4361EE] to-[#5B55E7] text-white border border-transparent shadow-sm shadow-[#4361EE]/25',
    tabBadgeActive: 'text-white/95',
    softSurface: 'bg-[#4361EE]/8 border-[#4361EE]/24 dark:bg-[#4361EE]/16 dark:border-[#4361EE]/34',
    cardTint: 'ec-tint-blue',
    barColor: 'bg-gradient-to-r from-[#4361EE] to-[#5B55E7]',
    valueAccent: 'text-[var(--ec-text-primary)]',
    strokeHex: '#4361EE',
    navActiveBg: 'bg-gradient-to-r from-[#4361EE] via-[#5B55E7] to-[#8054E9] text-white border-transparent shadow-md shadow-[#4361EE]/35',
    navIconActive: 'text-white',
    navDot: 'bg-[#4361EE]',
  },
};

export interface SubjectColorStyle {
  hex: string;
  accentBar: string;
  cardBg: string;
  badge: string;
  text: string;
  border: string;
}

export const SUBJECT_PALETTE: SubjectColorStyle[] = [
  {
    hex: '#4361EE',
    accentBar: 'from-[#4361EE] to-[#5B55E7]',
    cardBg: 'bg-gradient-to-br from-[#4361EE]/10 via-[#4361EE]/4 to-[var(--ec-surface)] dark:from-[#4361EE]/22 dark:via-[#4361EE]/10 dark:to-[var(--ec-surface)]',
    badge: 'bg-[#4361EE]/14 text-[#2F4CD6] border-[#4361EE]/32 dark:bg-[#4361EE]/24 dark:text-[#9CB4FF] dark:border-[#4361EE]/45',
    text: 'text-[#2F4CD6] dark:text-[#9CB4FF]',
    border: 'border-[#4361EE]/30 dark:border-[#4361EE]/45',
  },
  {
    hex: '#8054E9',
    accentBar: 'from-[#8054E9] to-[#5B55E7]',
    cardBg: 'bg-gradient-to-br from-[#8054E9]/10 via-[#8054E9]/4 to-[var(--ec-surface)] dark:from-[#8054E9]/22 dark:via-[#8054E9]/10 dark:to-[var(--ec-surface)]',
    badge: 'bg-[#8054E9]/14 text-[#6538D4] border-[#8054E9]/32 dark:bg-[#8054E9]/24 dark:text-[#D2C2FF] dark:border-[#8054E9]/45',
    text: 'text-[#6538D4] dark:text-[#D2C2FF]',
    border: 'border-[#8054E9]/30 dark:border-[#8054E9]/45',
  },
  {
    hex: '#0DAD9B',
    accentBar: 'from-[#0DAD9B] to-[#10B981]',
    cardBg: 'bg-gradient-to-br from-[#0DAD9B]/10 via-[#0DAD9B]/4 to-[var(--ec-surface)] dark:from-[#0DAD9B]/22 dark:via-[#0DAD9B]/10 dark:to-[var(--ec-surface)]',
    badge: 'bg-[#0DAD9B]/14 text-[#0A7D70] border-[#0DAD9B]/32 dark:bg-[#0DAD9B]/24 dark:text-[#5EEAD4] dark:border-[#0DAD9B]/45',
    text: 'text-[#0A7D70] dark:text-[#5EEAD4]',
    border: 'border-[#0DAD9B]/30 dark:border-[#0DAD9B]/45',
  },
  {
    hex: '#06B6D4',
    accentBar: 'from-[#06B6D4] to-[#4361EE]',
    cardBg: 'bg-gradient-to-br from-[#06B6D4]/10 via-[#06B6D4]/4 to-[var(--ec-surface)] dark:from-[#06B6D4]/22 dark:via-[#06B6D4]/10 dark:to-[var(--ec-surface)]',
    badge: 'bg-[#06B6D4]/14 text-[#0E7490] border-[#06B6D4]/32 dark:bg-[#06B6D4]/24 dark:text-[#67E8F9] dark:border-[#06B6D4]/45',
    text: 'text-[#0E7490] dark:text-[#67E8F9]',
    border: 'border-[#06B6D4]/30 dark:border-[#06B6D4]/45',
  },
  {
    hex: '#F59E0B',
    accentBar: 'from-[#F59E0B] to-[#F05D78]',
    cardBg: 'bg-gradient-to-br from-[#F59E0B]/12 via-[#F59E0B]/4 to-[var(--ec-surface)] dark:from-[#F59E0B]/22 dark:via-[#F59E0B]/10 dark:to-[var(--ec-surface)]',
    badge: 'bg-[#F59E0B]/14 text-[#B45309] border-[#F59E0B]/35 dark:bg-[#F59E0B]/24 dark:text-[#FCD34D] dark:border-[#F59E0B]/45',
    text: 'text-[#B45309] dark:text-[#FCD34D]',
    border: 'border-[#F59E0B]/32 dark:border-[#F59E0B]/45',
  },
  {
    hex: '#F05D78',
    accentBar: 'from-[#F05D78] to-[#8054E9]',
    cardBg: 'bg-gradient-to-br from-[#F05D78]/11 via-[#F05D78]/4 to-[var(--ec-surface)] dark:from-[#F05D78]/22 dark:via-[#F05D78]/10 dark:to-[var(--ec-surface)]',
    badge: 'bg-[#F05D78]/14 text-[#C81E47] border-[#F05D78]/32 dark:bg-[#F05D78]/24 dark:text-[#FDA4AF] dark:border-[#F05D78]/45',
    text: 'text-[#C81E47] dark:text-[#FDA4AF]',
    border: 'border-[#F05D78]/32 dark:border-[#F05D78]/45',
  },
  {
    hex: '#10B981',
    accentBar: 'from-[#10B981] to-[#0DAD9B]',
    cardBg: 'bg-gradient-to-br from-[#10B981]/11 via-[#10B981]/4 to-[var(--ec-surface)] dark:from-[#10B981]/22 dark:via-[#10B981]/10 dark:to-[var(--ec-surface)]',
    badge: 'bg-[#10B981]/14 text-[#047857] border-[#10B981]/32 dark:bg-[#10B981]/24 dark:text-[#6EE7B7] dark:border-[#10B981]/45',
    text: 'text-[#047857] dark:text-[#6EE7B7]',
    border: 'border-[#10B981]/30 dark:border-[#10B981]/45',
  },
  {
    hex: '#5B55E7',
    accentBar: 'from-[#5B55E7] to-[#06B6D4]',
    cardBg: 'bg-gradient-to-br from-[#5B55E7]/11 via-[#5B55E7]/4 to-[var(--ec-surface)] dark:from-[#5B55E7]/22 dark:via-[#5B55E7]/10 dark:to-[var(--ec-surface)]',
    badge: 'bg-[#5B55E7]/14 text-[#463FD4] border-[#5B55E7]/32 dark:bg-[#5B55E7]/24 dark:text-[#C4BFFF] dark:border-[#5B55E7]/45',
    text: 'text-[#463FD4] dark:text-[#C4BFFF]',
    border: 'border-[#5B55E7]/30 dark:border-[#5B55E7]/45',
  },
];

export function getSubjectColorStyle(subjectKey: string): SubjectColorStyle {
  let hash = 0;
  for (let i = 0; i < subjectKey.length; i += 1) {
    hash = (hash * 31 + subjectKey.charCodeAt(i)) >>> 0;
  }
  return SUBJECT_PALETTE[hash % SUBJECT_PALETTE.length];
}

export const MODULE_ACCENTS: Record<ModuleKey, AccentTone> = {
  dashboard: 'indigo',
  setup_wizard: 'blue',
  admissions: 'violet',
  students: 'blue',
  faculty: 'purple',
  staff: 'teal',
  leave: 'coral',
  academics: 'cyan',
  departments: 'indigo',
  programs: 'violet',
  classes: 'sky',
  subjects: 'teal',
  attendance: 'emerald',
  timetable: 'sky',
  examinations: 'pink',
  results: 'indigo',
  assignments: 'violet',
  fees: 'orange',
  accounting: 'emerald',
  library: 'teal',
  transport: 'amber',
  hostel: 'purple',
  communication: 'sky',
  notices: 'coral',
  calendar: 'pink',
  reports: 'indigo',
  documents: 'cyan',
  users_roles: 'blue',
  audit_logs: 'coral',
  settings: 'indigo',
};

const ModuleAccentContext = createContext<AccentTone>('indigo');
const ModuleKeyContext = createContext<ModuleKey>('dashboard');

export function ModuleAccentProvider({
  accent,
  moduleKey = 'dashboard',
  children,
}: {
  accent: AccentTone;
  moduleKey?: ModuleKey;
  children: React.ReactNode;
}) {
  return React.createElement(
    ModuleKeyContext.Provider,
    { value: moduleKey },
    React.createElement(ModuleAccentContext.Provider, { value: accent }, children),
  );
}

export function useModuleAccent(override?: AccentTone): AccentTone {
  const ctx = useContext(ModuleAccentContext);
  return override || ctx || 'indigo';
}

export function useModuleKey(override?: ModuleKey): ModuleKey {
  const ctx = useContext(ModuleKeyContext);
  return override || ctx || 'dashboard';
}
