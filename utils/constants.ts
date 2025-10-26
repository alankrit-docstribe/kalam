// Theme Colors
export const THEME_COLORS = {
  primary: "#13538a",
  secondary: "#3f51b5",
  primaryDark: "#0d3a5e",
  secondaryDark: "#2f4482",
  success: "#10b981",
  warning: "#f59e0b",
  error: "#ef4444",
  info: "#3b82f6"
} as const;

// Layout Constants
export const LAYOUT = {
  mobileBreakpoint: 768,
  desktopLeftPanelWidth: 40, // percentage
  desktopRightPanelWidth: 60, // percentage
  headerHeight: 80,
  floatingButtonsHeight: 80
} as const;

// Task Categories
export const TASK_CATEGORIES = {
  'IP Admission': { 
    icon: 'Bed', 
    color: 'bg-purple-100 text-purple-800',
    priority: 1
  },
  'Radiology': { 
    icon: 'Scan', 
    color: 'bg-blue-100 text-blue-800',
    priority: 2
  },
  'Lab Tests': { 
    icon: 'TestTube', 
    color: 'bg-green-100 text-green-800',
    priority: 3
  },
  'Referrals': { 
    icon: 'UserCheck', 
    color: 'bg-orange-100 text-orange-800',
    priority: 4
  },
  'Follow up': { 
    icon: 'Calendar', 
    color: 'bg-indigo-100 text-indigo-800',
    priority: 5
  },
  'Medication': { 
    icon: 'Pill', 
    color: 'bg-red-100 text-red-800',
    priority: 6
  }
} as const;

// Task Priorities
export const TASK_PRIORITIES = {
  today: {
    label: 'Today',
    color: 'bg-red-100 text-red-800 border-red-200',
    weight: 4
  },
  'scheduled-pending': {
    label: 'Scheduled/Pending',
    color: 'bg-blue-100 text-blue-800 border-blue-200',
    weight: 3
  },
  new: {
    label: 'New',
    color: 'bg-green-100 text-green-800 border-green-200',
    weight: 2
  },
  declined: {
    label: 'Declined',
    color: 'bg-gray-100 text-gray-800 border-gray-200',
    weight: 1
  }
} as const;

// Visit Types
export const VISIT_TYPES = {
  routine: {
    label: 'Routine',
    color: 'bg-blue-100 text-blue-800'
  },
  'follow-up': {
    label: 'Follow-up',
    color: 'bg-green-100 text-green-800'
  },
  emergency: {
    label: 'Emergency',
    color: 'bg-red-100 text-red-800'
  },
  consultation: {
    label: 'Consultation',
    color: 'bg-purple-100 text-purple-800'
  }
} as const;

// Floating Action Button Config
export const FLOATING_ACTIONS = {
  prescription: {
    icon: 'FileText',
    color: THEME_COLORS.secondary,
    activeColor: THEME_COLORS.secondaryDark
  },
  call: {
    icon: 'Phone', 
    color: THEME_COLORS.primary,
    activeColor: THEME_COLORS.primaryDark
  },
  addTask: {
    icon: 'Plus',
    color: '#1976d2',
    activeColor: '#1565c0'
  },
  history: {
    icon: 'Clock',
    color: THEME_COLORS.primary,
    activeColor: THEME_COLORS.primaryDark
  },
  escalation: {
    icon: 'AlertTriangle',
    color: '#f44336',
    activeColor: '#d32f2f'
  }
} as const;