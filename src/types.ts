export type BuiltInAppId =
  | 'notes'
  | 'tasks'
  | 'timer'
  | 'calculator'
  | 'converter'
  | 'clock';

export type WorkspaceView = 'home' | 'pinned' | BuiltInAppId;

export type AppCategory = 'Productivity' | 'Utilities' | 'Time' | 'Custom';

export interface BuiltInAppDefinition {
  id: BuiltInAppId;
  name: string;
  description: string;
  category: Exclude<AppCategory, 'Custom'>;
  shortcutKey: string;
}

export interface CustomShortcut {
  id: string;
  name: string;
  url: string;
  description: string;
  category: AppCategory;
  pinned: boolean;
  createdAt: number;
}

export interface NoteItem {
  id: string;
  title: string;
  body: string;
  updatedAt: number;
}

export type TaskPriority = 'Low' | 'Normal' | 'High';

export interface TaskItem {
  id: string;
  title: string;
  done: boolean;
  priority: TaskPriority;
  dueLabel: string;
  createdAt: number;
}

export interface CalcHistoryEntry {
  id: string;
  expression: string;
  result: string;
  timestamp: number;
}

export interface TimerStats {
  completedSessions: number;
  totalMinutes: number;
  lastSessionAt: number | null;
}

export interface WorldClockCity {
  id: string;
  city: string;
  region: string;
  timeZone: string;
}
