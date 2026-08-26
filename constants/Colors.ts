const tintColorLight = '#2563eb';
const tintColorDark = '#60a5fa';

export const Colors = {
  light: {
    text: '#0f172a',
    textSecondary: '#64748b',
    textMuted: '#94a3b8',
    background: '#ffffff',
    backgroundSecondary: '#f8fafc',
    backgroundTertiary: '#f1f5f9',
    tint: tintColorLight,
    tabIconDefault: '#94a3b8',
    tabIconSelected: tintColorLight,
    border: '#e2e8f0',
    borderLight: '#f1f5f9',
    card: '#ffffff',
    primary: '#2563eb',
    primaryLight: '#3b82f6',
    primaryDark: '#1d4ed8',
    accent: '#6366f1',
    success: '#10b981',
    successLight: '#d1fae5',
    warning: '#f59e0b',
    warningLight: '#fef3c7',
    error: '#ef4444',
    errorLight: '#fee2e2',
    info: '#3b82f6',
    infoLight: '#dbeafe',
  },
  dark: {
    text: '#f8fafc',
    textSecondary: '#94a3b8',
    textMuted: '#64748b',
    background: '#0f172a',
    backgroundSecondary: '#1e293b',
    backgroundTertiary: '#334155',
    tint: tintColorDark,
    tabIconDefault: '#64748b',
    tabIconSelected: tintColorDark,
    border: '#334155',
    borderLight: '#1e293b',
    card: '#1e293b',
    primary: '#3b82f6',
    primaryLight: '#60a5fa',
    primaryDark: '#2563eb',
    accent: '#818cf8',
    success: '#34d399',
    successLight: '#064e3b',
    warning: '#fbbf24',
    warningLight: '#78350f',
    error: '#f87171',
    errorLight: '#7f1d1d',
    info: '#60a5fa',
    infoLight: '#1e3a8a',
  },
};

export const StatusColors = {
  in_stock: { bg: '#d1fae5', text: '#065f46', dot: '#10b981' },
  low_stock: { bg: '#fef3c7', text: '#92400e', dot: '#f59e0b' },
  out_of_stock: { bg: '#fee2e2', text: '#991b1b', dot: '#ef4444' },
  damaged: { bg: '#fce7f3', text: '#9d174d', dot: '#ec4899' },
  quarantined: { bg: '#e0e7ff', text: '#3730a3', dot: '#6366f1' },
};

export const TaskPriorityColors = {
  low: { bg: '#f1f5f9', text: '#475569', dot: '#94a3b8' },
  medium: { bg: '#dbeafe', text: '#1e40af', dot: '#3b82f6' },
  high: { bg: '#fef3c7', text: '#92400e', dot: '#f59e0b' },
  urgent: { bg: '#fee2e2', text: '#991b1b', dot: '#ef4444' },
};

export const TaskStatusColors = {
  pending: { bg: '#f1f5f9', text: '#475569' },
  in_progress: { bg: '#dbeafe', text: '#1e40af' },
  completed: { bg: '#d1fae5', text: '#065f46' },
  cancelled: { bg: '#fee2e2', text: '#991b1b' },
  on_hold: { bg: '#fef3c7', text: '#92400e' },
};

export const Gradients = {
  primary: ['#2563eb', '#3b82f6', '#60a5fa'],
  accent: ['#4f46e5', '#6366f1', '#818cf8'],
  success: ['#059669', '#10b981', '#34d399'],
  dark: ['#0f172a', '#1e293b', '#334155'],
};