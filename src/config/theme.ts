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
    headerBg: 'bg-gradient-to-r from-[#3867F4]/10 via-[#38BDF8]/5 to-transparent dark:from-[#3867F4]/20 dark:via-[#38BDF8]/10',
    headerBorder: 'border-[#3867F4]/25 dark:border-[#3867F4]/35',
    iconBox: 'bg-gradient-to-br from-[#3867F4] to-[#38BDF8] text-white border-transparent shadow-sm shadow-[#3867F4]/25',
    iconGradient: 'from-[#3867F4] to-[#38BDF8]',
    topBorder: '',
    sectionHeaderBg: 'bg-gradient-to-r from-[#3867F4]/9 via-[#38BDF8]/5 to-transparent dark:from-[#3867F4]/18 dark:via-[#38BDF8]/8',
    actionText: 'text-[#2954D9] hover:text-[#1E40AF] dark:text-[#7EB2FF] dark:hover:text-[#A8CCFF]',
    tabActive: 'bg-gradient-to-r from-[#3867F4] to-[#6554E8] text-white border border-transparent shadow-sm shadow-[#3867F4]/25',
    tabBadgeActive: 'text-white/90',
    softSurface: 'bg-[#3867F4]/8 border-[#3867F4]/22 dark:bg-[#3867F4]/15 dark:border-[#3867F4]/32',
    cardTint: 'ec-tint-blue',
    barColor: 'bg-gradient-to-r from-[#3867F4] to-[#38BDF8]',
    valueAccent: 'text-[#1D4ED8] dark:text-[#7EB2FF]',
    strokeHex: '#3867F4',
    navActiveBg: 'bg-gradient-to-r from-[#3867F4]/14 via-[#38BDF8]/8 to-transparent border-[#3867F4]/28 dark:from-[#3867F4]/24 dark:via-[#38BDF8]/10 dark:border-[#3867F4]/40',
    navIconActive: 'text-[#3867F4] dark:text-[#60A5FA]',
    navDot: 'bg-[#3867F4]',
  },
  indigo: {
    pageBg: UNIFIED_PAGE_BG,
    headerBg: 'bg-gradient-to-r from-[#6554E8]/10 via-[#3867F4]/5 to-transparent dark:from-[#6554E8]/20 dark:via-[#3867F4]/10',
    headerBorder: 'border-[#6554E8]/25 dark:border-[#6554E8]/35',
    iconBox: 'bg-gradient-to-br from-[#6554E8] to-[#3867F4] text-white border-transparent shadow-sm shadow-[#6554E8]/25',
    iconGradient: 'from-[#6554E8] to-[#3867F4]',
    topBorder: '',
    sectionHeaderBg: 'bg-gradient-to-r from-[#6554E8]/9 via-[#3867F4]/5 to-transparent dark:from-[#6554E8]/18 dark:via-[#3867F4]/8',
    actionText: 'text-[#5543DA] hover:text-[#4338CA] dark:text-[#A59BFF] dark:hover:text-[#C4BEFF]',
    tabActive: 'bg-gradient-to-r from-[#6554E8] to-[#3867F4] text-white border border-transparent shadow-sm shadow-[#6554E8]/25',
    tabBadgeActive: 'text-white/90',
    softSurface: 'bg-[#6554E8]/8 border-[#6554E8]/22 dark:bg-[#6554E8]/15 dark:border-[#6554E8]/32',
    cardTint: 'ec-tint-purple',
    barColor: 'bg-gradient-to-r from-[#6554E8] to-[#3867F4]',
    valueAccent: 'text-[#4F3FE0] dark:text-[#A59BFF]',
    strokeHex: '#6554E8',
    navActiveBg: 'bg-gradient-to-r from-[#6554E8]/14 via-[#3867F4]/8 to-transparent border-[#6554E8]/28 dark:from-[#6554E8]/24 dark:via-[#3867F4]/10 dark:border-[#6554E8]/40',
    navIconActive: 'text-[#6554E8] dark:text-[#A59BFF]',
    navDot: 'bg-[#6554E8]',
  },
  violet: {
    pageBg: UNIFIED_PAGE_BG,
    headerBg: 'bg-gradient-to-r from-[#8B5CF6]/10 via-[#6554E8]/5 to-transparent dark:from-[#8B5CF6]/20 dark:via-[#6554E8]/10',
    headerBorder: 'border-[#8B5CF6]/25 dark:border-[#8B5CF6]/35',
    iconBox: 'bg-gradient-to-br from-[#8B5CF6] to-[#6554E8] text-white border-transparent shadow-sm shadow-[#8B5CF6]/25',
    iconGradient: 'from-[#8B5CF6] to-[#6554E8]',
    topBorder: '',
    sectionHeaderBg: 'bg-gradient-to-r from-[#8B5CF6]/9 via-[#6554E8]/5 to-transparent dark:from-[#8B5CF6]/18 dark:via-[#6554E8]/8',
    actionText: 'text-[#6D28D9] hover:text-[#5B21B6] dark:text-[#C4B5FD] dark:hover:text-[#DDD6FE]',
    tabActive: 'bg-gradient-to-r from-[#8B5CF6] to-[#6554E8] text-white border border-transparent shadow-sm shadow-[#8B5CF6]/25',
    tabBadgeActive: 'text-white/90',
    softSurface: 'bg-[#8B5CF6]/8 border-[#8B5CF6]/22 dark:bg-[#8B5CF6]/15 dark:border-[#8B5CF6]/32',
    cardTint: 'ec-tint-purple',
    barColor: 'bg-gradient-to-r from-[#8B5CF6] to-[#6554E8]',
    valueAccent: 'text-[#6D28D9] dark:text-[#C4B5FD]',
    strokeHex: '#8B5CF6',
    navActiveBg: 'bg-gradient-to-r from-[#8B5CF6]/14 via-[#6554E8]/8 to-transparent border-[#8B5CF6]/28 dark:from-[#8B5CF6]/24 dark:via-[#6554E8]/10 dark:border-[#8B5CF6]/40',
    navIconActive: 'text-[#8B5CF6] dark:text-[#C4B5FD]',
    navDot: 'bg-[#8B5CF6]',
  },
  purple: {
    pageBg: UNIFIED_PAGE_BG,
    headerBg: 'bg-gradient-to-r from-[#8B5CF6]/10 via-[#EC4899]/5 to-transparent dark:from-[#8B5CF6]/20 dark:via-[#EC4899]/10',
    headerBorder: 'border-[#8B5CF6]/25 dark:border-[#8B5CF6]/35',
    iconBox: 'bg-gradient-to-br from-[#8B5CF6] to-[#EC4899] text-white border-transparent shadow-sm shadow-[#8B5CF6]/25',
    iconGradient: 'from-[#8B5CF6] to-[#EC4899]',
    topBorder: '',
    sectionHeaderBg: 'bg-gradient-to-r from-[#8B5CF6]/9 via-[#EC4899]/5 to-transparent dark:from-[#8B5CF6]/18 dark:via-[#EC4899]/8',
    actionText: 'text-[#7C3AED] hover:text-[#6D28D9] dark:text-[#D8B4FE] dark:hover:text-[#E9D5FF]',
    tabActive: 'bg-gradient-to-r from-[#8B5CF6] to-[#EC4899] text-white border border-transparent shadow-sm shadow-[#8B5CF6]/25',
    tabBadgeActive: 'text-white/90',
    softSurface: 'bg-[#8B5CF6]/8 border-[#8B5CF6]/22 dark:bg-[#8B5CF6]/15 dark:border-[#8B5CF6]/32',
    cardTint: 'ec-tint-purple',
    barColor: 'bg-gradient-to-r from-[#8B5CF6] to-[#EC4899]',
    valueAccent: 'text-[#7C3AED] dark:text-[#D8B4FE]',
    strokeHex: '#8B5CF6',
    navActiveBg: 'bg-gradient-to-r from-[#8B5CF6]/14 via-[#EC4899]/7 to-transparent border-[#8B5CF6]/28 dark:from-[#8B5CF6]/24 dark:via-[#EC4899]/10 dark:border-[#8B5CF6]/40',
    navIconActive: 'text-[#8B5CF6] dark:text-[#D8B4FE]',
    navDot: 'bg-[#8B5CF6]',
  },
  teal: {
    pageBg: UNIFIED_PAGE_BG,
    headerBg: 'bg-gradient-to-r from-[#0D9488]/10 via-[#06B6D4]/5 to-transparent dark:from-[#0D9488]/20 dark:via-[#06B6D4]/10',
    headerBorder: 'border-[#0D9488]/25 dark:border-[#06B6D4]/35',
    iconBox: 'bg-gradient-to-br from-[#0D9488] to-[#06B6D4] text-white border-transparent shadow-sm shadow-[#0D9488]/25',
    iconGradient: 'from-[#0D9488] to-[#06B6D4]',
    topBorder: '',
    sectionHeaderBg: 'bg-gradient-to-r from-[#0D9488]/9 via-[#06B6D4]/5 to-transparent dark:from-[#0D9488]/18 dark:via-[#06B6D4]/8',
    actionText: 'text-[#0F766E] hover:text-[#115E59] dark:text-[#5EEAD4] dark:hover:text-[#99F6E4]',
    tabActive: 'bg-gradient-to-r from-[#0D9488] to-[#06B6D4] text-white border border-transparent shadow-sm shadow-[#0D9488]/25',
    tabBadgeActive: 'text-white/90',
    softSurface: 'bg-[#0D9488]/8 border-[#0D9488]/22 dark:bg-[#0D9488]/15 dark:border-[#06B6D4]/32',
    cardTint: 'ec-tint-teal',
    barColor: 'bg-gradient-to-r from-[#0D9488] to-[#06B6D4]',
    valueAccent: 'text-[#0F766E] dark:text-[#5EEAD4]',
    strokeHex: '#0D9488',
    navActiveBg: 'bg-gradient-to-r from-[#0D9488]/14 via-[#06B6D4]/8 to-transparent border-[#0D9488]/28 dark:from-[#0D9488]/24 dark:via-[#06B6D4]/10 dark:border-[#06B6D4]/40',
    navIconActive: 'text-[#0D9488] dark:text-[#5EEAD4]',
    navDot: 'bg-[#0D9488]',
  },
  cyan: {
    pageBg: UNIFIED_PAGE_BG,
    headerBg: 'bg-gradient-to-r from-[#06B6D4]/10 via-[#3867F4]/5 to-transparent dark:from-[#06B6D4]/20 dark:via-[#3867F4]/10',
    headerBorder: 'border-[#06B6D4]/25 dark:border-[#06B6D4]/35',
    iconBox: 'bg-gradient-to-br from-[#06B6D4] to-[#3867F4] text-white border-transparent shadow-sm shadow-[#06B6D4]/25',
    iconGradient: 'from-[#06B6D4] to-[#3867F4]',
    topBorder: '',
    sectionHeaderBg: 'bg-gradient-to-r from-[#06B6D4]/9 via-[#3867F4]/5 to-transparent dark:from-[#06B6D4]/18 dark:via-[#3867F4]/8',
    actionText: 'text-[#0E7490] hover:text-[#155E75] dark:text-[#67E8F9] dark:hover:text-[#A5F3FC]',
    tabActive: 'bg-gradient-to-r from-[#06B6D4] to-[#3867F4] text-white border border-transparent shadow-sm shadow-[#06B6D4]/25',
    tabBadgeActive: 'text-white/90',
    softSurface: 'bg-[#06B6D4]/8 border-[#06B6D4]/22 dark:bg-[#06B6D4]/15 dark:border-[#06B6D4]/32',
    cardTint: 'ec-tint-cyan',
    barColor: 'bg-gradient-to-r from-[#06B6D4] to-[#3867F4]',
    valueAccent: 'text-[#0E7490] dark:text-[#67E8F9]',
    strokeHex: '#06B6D4',
    navActiveBg: 'bg-gradient-to-r from-[#06B6D4]/14 via-[#3867F4]/8 to-transparent border-[#06B6D4]/28 dark:from-[#06B6D4]/24 dark:via-[#3867F4]/10 dark:border-[#06B6D4]/40',
    navIconActive: 'text-[#0891B2] dark:text-[#67E8F9]',
    navDot: 'bg-[#06B6D4]',
  },
  sky: {
    pageBg: UNIFIED_PAGE_BG,
    headerBg: 'bg-gradient-to-r from-[#38BDF8]/12 via-[#3867F4]/5 to-transparent dark:from-[#38BDF8]/20 dark:via-[#3867F4]/10',
    headerBorder: 'border-[#38BDF8]/30 dark:border-[#38BDF8]/35',
    iconBox: 'bg-gradient-to-br from-[#38BDF8] to-[#3867F4] text-white border-transparent shadow-sm shadow-[#38BDF8]/25',
    iconGradient: 'from-[#38BDF8] to-[#3867F4]',
    topBorder: '',
    sectionHeaderBg: 'bg-gradient-to-r from-[#38BDF8]/10 via-[#3867F4]/5 to-transparent dark:from-[#38BDF8]/18 dark:via-[#3867F4]/8',
    actionText: 'text-[#0369A1] hover:text-[#075985] dark:text-[#7DD3FC] dark:hover:text-[#BAE6FD]',
    tabActive: 'bg-gradient-to-r from-[#0EA5E9] to-[#3867F4] text-white border border-transparent shadow-sm shadow-[#38BDF8]/25',
    tabBadgeActive: 'text-white/90',
    softSurface: 'bg-[#38BDF8]/10 border-[#38BDF8]/25 dark:bg-[#38BDF8]/15 dark:border-[#38BDF8]/32',
    cardTint: 'ec-tint-blue',
    barColor: 'bg-gradient-to-r from-[#38BDF8] to-[#3867F4]',
    valueAccent: 'text-[#0369A1] dark:text-[#7DD3FC]',
    strokeHex: '#38BDF8',
    navActiveBg: 'bg-gradient-to-r from-[#38BDF8]/14 via-[#3867F4]/8 to-transparent border-[#38BDF8]/30 dark:from-[#38BDF8]/24 dark:via-[#3867F4]/10 dark:border-[#38BDF8]/40',
    navIconActive: 'text-[#0284C7] dark:text-[#7DD3FC]',
    navDot: 'bg-[#38BDF8]',
  },
  emerald: {
    pageBg: UNIFIED_PAGE_BG,
    headerBg: 'bg-gradient-to-r from-[#10B981]/10 via-[#0D9488]/5 to-transparent dark:from-[#10B981]/20 dark:via-[#0D9488]/10',
    headerBorder: 'border-[#10B981]/25 dark:border-[#10B981]/35',
    iconBox: 'bg-gradient-to-br from-[#10B981] to-[#0D9488] text-white border-transparent shadow-sm shadow-[#10B981]/25',
    iconGradient: 'from-[#10B981] to-[#0D9488]',
    topBorder: '',
    sectionHeaderBg: 'bg-gradient-to-r from-[#10B981]/9 via-[#0D9488]/5 to-transparent dark:from-[#10B981]/18 dark:via-[#0D9488]/8',
    actionText: 'text-[#047857] hover:text-[#065F46] dark:text-[#6EE7B7] dark:hover:text-[#A7F3D0]',
    tabActive: 'bg-gradient-to-r from-[#10B981] to-[#0D9488] text-white border border-transparent shadow-sm shadow-[#10B981]/25',
    tabBadgeActive: 'text-white/90',
    softSurface: 'bg-[#10B981]/8 border-[#10B981]/22 dark:bg-[#10B981]/15 dark:border-[#10B981]/32',
    cardTint: 'ec-tint-emerald',
    barColor: 'bg-gradient-to-r from-[#10B981] to-[#0D9488]',
    valueAccent: 'text-[#047857] dark:text-[#6EE7B7]',
    strokeHex: '#10B981',
    navActiveBg: 'bg-gradient-to-r from-[#10B981]/14 via-[#0D9488]/8 to-transparent border-[#10B981]/28 dark:from-[#10B981]/24 dark:via-[#0D9488]/10 dark:border-[#10B981]/40',
    navIconActive: 'text-[#10B981] dark:text-[#6EE7B7]',
    navDot: 'bg-[#10B981]',
  },
  amber: {
    pageBg: UNIFIED_PAGE_BG,
    headerBg: 'bg-gradient-to-r from-[#F59E0B]/10 via-[#F97370]/5 to-transparent dark:from-[#F59E0B]/20 dark:via-[#F97370]/10',
    headerBorder: 'border-[#F59E0B]/28 dark:border-[#F59E0B]/35',
    iconBox: 'bg-gradient-to-br from-[#F59E0B] to-[#F97370] text-white border-transparent shadow-sm shadow-[#F59E0B]/25',
    iconGradient: 'from-[#F59E0B] to-[#F97370]',
    topBorder: '',
    sectionHeaderBg: 'bg-gradient-to-r from-[#F59E0B]/9 via-[#F97370]/4 to-transparent dark:from-[#F59E0B]/18 dark:via-[#F97370]/8',
    actionText: 'text-[#B45309] hover:text-[#92400E] dark:text-[#FCD34D] dark:hover:text-[#FDE68A]',
    tabActive: 'bg-gradient-to-r from-[#F59E0B] to-[#F97316] text-white border border-transparent shadow-sm shadow-[#F59E0B]/25',
    tabBadgeActive: 'text-white/90',
    softSurface: 'bg-[#F59E0B]/10 border-[#F59E0B]/25 dark:bg-[#F59E0B]/15 dark:border-[#F59E0B]/32',
    cardTint: 'ec-tint-orange',
    barColor: 'bg-gradient-to-r from-[#F59E0B] to-[#F97370]',
    valueAccent: 'text-[#B45309] dark:text-[#FCD34D]',
    strokeHex: '#F59E0B',
    navActiveBg: 'bg-gradient-to-r from-[#F59E0B]/14 via-[#F97370]/8 to-transparent border-[#F59E0B]/28 dark:from-[#F59E0B]/24 dark:via-[#F97370]/10 dark:border-[#F59E0B]/40',
    navIconActive: 'text-[#D97706] dark:text-[#FCD34D]',
    navDot: 'bg-[#F59E0B]',
  },
  orange: {
    pageBg: UNIFIED_PAGE_BG,
    headerBg: 'bg-gradient-to-r from-[#F59E0B]/10 via-[#F97370]/5 to-transparent dark:from-[#F59E0B]/20 dark:via-[#F97370]/10',
    headerBorder: 'border-[#F59E0B]/28 dark:border-[#F59E0B]/35',
    iconBox: 'bg-gradient-to-br from-[#F59E0B] to-[#EA580C] text-white border-transparent shadow-sm shadow-[#F59E0B]/25',
    iconGradient: 'from-[#F59E0B] to-[#EA580C]',
    topBorder: '',
    sectionHeaderBg: 'bg-gradient-to-r from-[#F59E0B]/9 via-[#EA580C]/4 to-transparent dark:from-[#F59E0B]/18 dark:via-[#EA580C]/8',
    actionText: 'text-[#C2410C] hover:text-[#9A3412] dark:text-[#FDBA74] dark:hover:text-[#FED7AA]',
    tabActive: 'bg-gradient-to-r from-[#F59E0B] to-[#EA580C] text-white border border-transparent shadow-sm shadow-[#F59E0B]/25',
    tabBadgeActive: 'text-white/90',
    softSurface: 'bg-[#F59E0B]/10 border-[#F59E0B]/25 dark:bg-[#F59E0B]/15 dark:border-[#F59E0B]/32',
    cardTint: 'ec-tint-orange',
    barColor: 'bg-gradient-to-r from-[#F59E0B] to-[#EA580C]',
    valueAccent: 'text-[#C2410C] dark:text-[#FCD34D]',
    strokeHex: '#F59E0B',
    navActiveBg: 'bg-gradient-to-r from-[#F59E0B]/14 via-[#EA580C]/8 to-transparent border-[#F59E0B]/28 dark:from-[#F59E0B]/24 dark:via-[#EA580C]/10 dark:border-[#F59E0B]/40',
    navIconActive: 'text-[#EA580C] dark:text-[#FDBA74]',
    navDot: 'bg-[#F59E0B]',
  },
  coral: {
    pageBg: UNIFIED_PAGE_BG,
    headerBg: 'bg-gradient-to-r from-[#F97370]/12 via-[#EC4899]/5 to-transparent dark:from-[#F97370]/20 dark:via-[#EC4899]/10',
    headerBorder: 'border-[#F97370]/28 dark:border-[#F97370]/36',
    iconBox: 'bg-gradient-to-br from-[#F97370] to-[#EC4899] text-white border-transparent shadow-sm shadow-[#F97370]/25',
    iconGradient: 'from-[#F97370] to-[#EC4899]',
    topBorder: '',
    sectionHeaderBg: 'bg-gradient-to-r from-[#F97370]/9 via-[#EC4899]/4 to-transparent dark:from-[#F97370]/18 dark:via-[#EC4899]/8',
    actionText: 'text-[#C81E3B] hover:text-[#9F1239] dark:text-[#FCA5A5] dark:hover:text-[#FECACA]',
    tabActive: 'bg-gradient-to-r from-[#F97370] to-[#EC4899] text-white border border-transparent shadow-sm shadow-[#F97370]/25',
    tabBadgeActive: 'text-white/90',
    softSurface: 'bg-[#F97370]/10 border-[#F97370]/25 dark:bg-[#F97370]/15 dark:border-[#F97370]/32',
    cardTint: 'ec-tint-coral',
    barColor: 'bg-gradient-to-r from-[#F97370] to-[#EC4899]',
    valueAccent: 'text-[#C81E3B] dark:text-[#FCA5A5]',
    strokeHex: '#F97370',
    navActiveBg: 'bg-gradient-to-r from-[#F97370]/14 via-[#EC4899]/8 to-transparent border-[#F97370]/28 dark:from-[#F97370]/24 dark:via-[#EC4899]/10 dark:border-[#F97370]/40',
    navIconActive: 'text-[#E11D48] dark:text-[#FCA5A5]',
    navDot: 'bg-[#F97370]',
  },
  rose: {
    pageBg: UNIFIED_PAGE_BG,
    headerBg: 'bg-gradient-to-r from-[#EC4899]/10 via-[#F97370]/5 to-transparent dark:from-[#EC4899]/20 dark:via-[#F97370]/10',
    headerBorder: 'border-[#EC4899]/25 dark:border-[#EC4899]/35',
    iconBox: 'bg-gradient-to-br from-[#EC4899] to-[#F97370] text-white border-transparent shadow-sm shadow-[#EC4899]/25',
    iconGradient: 'from-[#EC4899] to-[#F97370]',
    topBorder: '',
    sectionHeaderBg: 'bg-gradient-to-r from-[#EC4899]/9 via-[#F97370]/4 to-transparent dark:from-[#EC4899]/18 dark:via-[#F97370]/8',
    actionText: 'text-[#BE185D] hover:text-[#9D174D] dark:text-[#F9A8D4] dark:hover:text-[#FBCFE8]',
    tabActive: 'bg-gradient-to-r from-[#EC4899] to-[#F97370] text-white border border-transparent shadow-sm shadow-[#EC4899]/25',
    tabBadgeActive: 'text-white/90',
    softSurface: 'bg-[#EC4899]/8 border-[#EC4899]/22 dark:bg-[#EC4899]/15 dark:border-[#EC4899]/32',
    cardTint: 'ec-tint-pink',
    barColor: 'bg-gradient-to-r from-[#EC4899] to-[#F97370]',
    valueAccent: 'text-[#BE185D] dark:text-[#F9A8D4]',
    strokeHex: '#EC4899',
    navActiveBg: 'bg-gradient-to-r from-[#EC4899]/14 via-[#F97370]/8 to-transparent border-[#EC4899]/28 dark:from-[#EC4899]/24 dark:via-[#F97370]/10 dark:border-[#EC4899]/40',
    navIconActive: 'text-[#EC4899] dark:text-[#F9A8D4]',
    navDot: 'bg-[#EC4899]',
  },
  pink: {
    pageBg: UNIFIED_PAGE_BG,
    headerBg: 'bg-gradient-to-r from-[#EC4899]/10 via-[#8B5CF6]/5 to-transparent dark:from-[#EC4899]/20 dark:via-[#8B5CF6]/10',
    headerBorder: 'border-[#EC4899]/25 dark:border-[#EC4899]/35',
    iconBox: 'bg-gradient-to-br from-[#EC4899] to-[#8B5CF6] text-white border-transparent shadow-sm shadow-[#EC4899]/25',
    iconGradient: 'from-[#EC4899] to-[#8B5CF6]',
    topBorder: '',
    sectionHeaderBg: 'bg-gradient-to-r from-[#EC4899]/9 via-[#8B5CF6]/5 to-transparent dark:from-[#EC4899]/18 dark:via-[#8B5CF6]/8',
    actionText: 'text-[#BE185D] hover:text-[#9D174D] dark:text-[#F9A8D4] dark:hover:text-[#FBCFE8]',
    tabActive: 'bg-gradient-to-r from-[#EC4899] to-[#8B5CF6] text-white border border-transparent shadow-sm shadow-[#EC4899]/25',
    tabBadgeActive: 'text-white/90',
    softSurface: 'bg-[#EC4899]/8 border-[#EC4899]/22 dark:bg-[#EC4899]/15 dark:border-[#EC4899]/32',
    cardTint: 'ec-tint-pink',
    barColor: 'bg-gradient-to-r from-[#EC4899] to-[#8B5CF6]',
    valueAccent: 'text-[#BE185D] dark:text-[#F9A8D4]',
    strokeHex: '#EC4899',
    navActiveBg: 'bg-gradient-to-r from-[#EC4899]/14 via-[#8B5CF6]/8 to-transparent border-[#EC4899]/28 dark:from-[#EC4899]/24 dark:via-[#8B5CF6]/10 dark:border-[#EC4899]/40',
    navIconActive: 'text-[#EC4899] dark:text-[#F9A8D4]',
    navDot: 'bg-[#EC4899]',
  },
  slate: {
    pageBg: UNIFIED_PAGE_BG,
    headerBg: 'bg-gradient-to-r from-[#6554E8]/8 via-[#3867F4]/4 to-transparent dark:from-[#6554E8]/16 dark:via-[#3867F4]/8',
    headerBorder: 'border-[var(--ec-border)]',
    iconBox: 'bg-gradient-to-br from-[#3867F4] to-[#6554E8] text-white border-transparent shadow-sm shadow-[#3867F4]/20',
    iconGradient: 'from-[#3867F4] to-[#6554E8]',
    topBorder: '',
    sectionHeaderBg: 'bg-gradient-to-r from-[#3867F4]/7 via-[#6554E8]/4 to-transparent dark:from-[#3867F4]/14 dark:via-[#6554E8]/6',
    actionText: 'text-[#2954D9] hover:text-[#1E40AF] dark:text-[#93B4FF] dark:hover:text-[#BFDBFE]',
    tabActive: 'bg-gradient-to-r from-[#3867F4] to-[#6554E8] text-white border border-transparent shadow-sm shadow-[#3867F4]/20',
    tabBadgeActive: 'text-white/90',
    softSurface: 'bg-[#3867F4]/6 border-[#3867F4]/18 dark:bg-[#3867F4]/12 dark:border-[#3867F4]/28',
    cardTint: 'ec-tint-blue',
    barColor: 'bg-gradient-to-r from-[#3867F4] to-[#6554E8]',
    valueAccent: 'text-[var(--ec-text-primary)]',
    strokeHex: '#3867F4',
    navActiveBg: 'bg-gradient-to-r from-[#3867F4]/12 via-[#6554E8]/6 to-transparent border-[#3867F4]/25 dark:from-[#3867F4]/20 dark:via-[#6554E8]/8 dark:border-[#3867F4]/35',
    navIconActive: 'text-[#3867F4] dark:text-[#93B4FF]',
    navDot: 'bg-[#3867F4]',
  },
};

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
