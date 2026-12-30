import type {
  BuiltInAppDefinition,
  CustomShortcut,
  NoteItem,
  TaskItem,
  TimerStats,
  WorldClockCity,
} from '../types';

export const BANNER_IMAGE_PATH = '/src/assets/images/deskset_studio_banner_1798666780324.jpg';

export const BUILT_IN_APPS: BuiltInAppDefinition[] = [
  {
    id: 'notes',
    name: 'Notes',
    description: 'Clean scratchpad for quick drafts, outlines, and saved snippets with instant autosave.',
    category: 'Productivity',
    shortcutKey: '1',
  },
  {
    id: 'tasks',
    name: 'Tasks',
    description: 'Simple daily checklist with priority levels, due labels, and active or completed filters.',
    category: 'Productivity',
    shortcutKey: '2',
  },
  {
    id: 'timer',
    name: 'Focus Timer',
    description: 'Pomodoro and custom countdown clock with session tracking and a gentle finish chime.',
    category: 'Time',
    shortcutKey: '3',
  },
  {
    id: 'calculator',
    name: 'Calculator',
    description: 'Keyboard-ready arithmetic calculator with tabular precision and a live history tape.',
    category: 'Utilities',
    shortcutKey: '4',
  },
  {
    id: 'converter',
    name: 'Converter',
    description: 'Instant unit conversions for length, weight, temperature, volume, and data storage.',
    category: 'Utilities',
    shortcutKey: '5',
  },
  {
    id: 'clock',
    name: 'World Clock',
    description: 'Live multi-timezone desk clock with customizable cities and 12- or 24-hour display.',
    category: 'Time',
    shortcutKey: '6',
  },
];

export const INITIAL_NOTES: NoteItem[] = [
  {
    id: 'note-welcome',
    title: 'Weekly desk checklist',
    body: 'Review upcoming project milestones before Thursday.\n\nDraft concise agenda for the Friday check-in:\n- Decisions needed this week\n- Open blockers and owners\n- Quiet focus block scheduled for Tuesday morning',
    updatedAt: Date.now() - 1000 * 60 * 45,
  },
  {
    id: 'note-reading',
    title: 'Reading & reference links',
    body: 'Keep useful articles and book recommendations in one spot.\n\n- Practical Typography — Matthew Butterick\n- The Design of Everyday Things — Don Norman\n- Refactoring UI notes on spacing and contrast',
    updatedAt: Date.now() - 1000 * 60 * 60 * 14,
  },
];

export const INITIAL_TASKS: TaskItem[] = [
  {
    id: 'task-1',
    title: 'Finalize quarterly roadmap notes',
    done: false,
    priority: 'High',
    dueLabel: 'Today',
    createdAt: Date.now() - 1000 * 60 * 90,
  },
  {
    id: 'task-2',
    title: 'Reply to vendor scheduling email',
    done: false,
    priority: 'Normal',
    dueLabel: 'Tomorrow',
    createdAt: Date.now() - 1000 * 60 * 180,
  },
  {
    id: 'task-3',
    title: 'Organize downloaded PDF receipts',
    done: true,
    priority: 'Low',
    dueLabel: 'This week',
    createdAt: Date.now() - 1000 * 60 * 60 * 24,
  },
];

export const INITIAL_SHORTCUTS: CustomShortcut[] = [
  {
    id: 'shortcut-calendar',
    name: 'Google Calendar',
    url: 'https://calendar.google.com',
    description: 'Schedule, meetings, and daily agenda',
    category: 'Time',
    pinned: false,
    createdAt: Date.now() - 1000 * 60 * 60 * 48,
  },
  {
    id: 'shortcut-mdn',
    name: 'MDN Web Docs',
    url: 'https://developer.mozilla.org',
    description: 'Web standards and reference documentation',
    category: 'Utilities',
    pinned: false,
    createdAt: Date.now() - 1000 * 60 * 60 * 30,
  },
];

export const INITIAL_PINNED_APPS: string[] = ['notes', 'timer'];

export const INITIAL_TIMER_STATS: TimerStats = {
  completedSessions: 3,
  totalMinutes: 75,
  lastSessionAt: Date.now() - 1000 * 60 * 120,
};

export const INITIAL_CLOCKS: WorldClockCity[] = [
  { id: 'clock-sf', city: 'San Francisco', region: 'United States', timeZone: 'America/Los_Angeles' },
  { id: 'clock-ny', city: 'New York', region: 'United States', timeZone: 'America/New_York' },
  { id: 'clock-ldn', city: 'London', region: 'United Kingdom', timeZone: 'Europe/London' },
  { id: 'clock-tyo', city: 'Tokyo', region: 'Japan', timeZone: 'Asia/Tokyo' },
];

export const AVAILABLE_TIMEZONES: WorldClockCity[] = [
  { id: 'clock-sf', city: 'San Francisco', region: 'United States', timeZone: 'America/Los_Angeles' },
  { id: 'clock-den', city: 'Denver', region: 'United States', timeZone: 'America/Denver' },
  { id: 'clock-chi', city: 'Chicago', region: 'United States', timeZone: 'America/Chicago' },
  { id: 'clock-ny', city: 'New York', region: 'United States', timeZone: 'America/New_York' },
  { id: 'clock-tor', city: 'Toronto', region: 'Canada', timeZone: 'America/Toronto' },
  { id: 'clock-sao', city: 'São Paulo', region: 'Brazil', timeZone: 'America/Sao_Paulo' },
  { id: 'clock-ldn', city: 'London', region: 'United Kingdom', timeZone: 'Europe/London' },
  { id: 'clock-par', city: 'Paris', region: 'France', timeZone: 'Europe/Paris' },
  { id: 'clock-ber', city: 'Berlin', region: 'Germany', timeZone: 'Europe/Berlin' },
  { id: 'clock-dxb', city: 'Dubai', region: 'UAE', timeZone: 'Asia/Dubai' },
  { id: 'clock-bom', city: 'Mumbai', region: 'India', timeZone: 'Asia/Kolkata' },
  { id: 'clock-sgp', city: 'Singapore', region: 'Singapore', timeZone: 'Asia/Singapore' },
  { id: 'clock-hkg', city: 'Hong Kong', region: 'China', timeZone: 'Asia/Hong_Kong' },
  { id: 'clock-tyo', city: 'Tokyo', region: 'Japan', timeZone: 'Asia/Tokyo' },
  { id: 'clock-syd', city: 'Sydney', region: 'Australia', timeZone: 'Australia/Sydney' },
  { id: 'clock-akl', city: 'Auckland', region: 'New Zealand', timeZone: 'Pacific/Auckland' },
];

export function formatRelativeTime(timestamp: number): string {
  const diffMs = Date.now() - timestamp;
  const minutes = Math.floor(diffMs / 60000);
  if (minutes < 1) return 'Just now';
  if (minutes < 60) return `${minutes}m ago`;
  const hours = Math.floor(minutes / 60);
  if (hours < 24) return `${hours}h ago`;
  const days = Math.floor(hours / 24);
  if (days === 1) return 'Yesterday';
  if (days < 7) return `${days}d ago`;
  return new Date(timestamp).toLocaleDateString(undefined, {
    month: 'short',
    day: 'numeric',
  });
}

export function normalizeSafeUrl(raw: string): string | null {
  const trimmed = raw.trim();
  if (!trimmed) return null;
  const candidate = /^https?:\/\//i.test(trimmed) ? trimmed : `https://${trimmed}`;
  try {
    const parsed = new URL(candidate);
    if (parsed.protocol !== 'http:' && parsed.protocol !== 'https:') return null;
    return parsed.toString();
  } catch {
    return null;
  }
}
