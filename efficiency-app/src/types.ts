export type ViewType = 'kanban' | 'memo' | 'calendar' | 'stats' | 'timer' | 'meditation';

export interface Task {
  id: string;
  title: string;
  description?: string;
  category: string;
  status: 'todo' | 'in-progress' | 'done';
  dueDate?: string; // YYYY-MM-DD
  assignee?: string;
  progress?: number;
  attachments?: number;
  archived?: boolean;
}

export interface Memo {
  id: string;
  title: string;
  content?: string;
  date: string; // Display string like "10月24日"
  time: string;
  isoDate?: string; // YYYY-MM-DD for calendar sync
  imageUrl?: string;
  type: 'text' | 'voice';
}

export interface Event {
  id: string;
  title: string;
  description?: string;
  startTime: string;
  endTime: string;
  category?: string;
}

export interface UserProfile {
  name: string;
  avatar: string;
  splashQuote: string;
}

export interface Stats {
  pomodorosToday: number;
  meditationMinutesToday: number;
  weeklyFocusData: number[]; // Index 0 is Mon, 6 is Sun
  lastUpdated?: string; // ISO date to detect day change
}
