export type TaskStatus = 'backlog' | 'in_progress' | 'review' | 'done';
export type TaskPriority = 'low' | 'medium' | 'high';

export interface TaskAttachment {
  id: string;
  name: string;
  size: number;
  type: string;
  dataUrl: string; // Base64 data URL
  uploadedAt: number;
}

export interface Task {
  id: string;
  title: string;
  description: string;
  assignee: string;
  status: TaskStatus;
  priority: TaskPriority;
  dueDate: string; // YYYY-MM-DD format
  createdAt: number;
  updatedAt: number;
  attachments: TaskAttachment[];
}

export interface BoardColumn {
  id: TaskStatus;
  title: string;
  description: string;
  color: string;
  borderColor: string;
  bgColor: string;
}

export interface UserSession {
  isAdmin: boolean;
  unlockedAt: number | null;
}

export interface DbSettings {
  passwordHash: string | null;
  passwordSalt: string | null;
  boardName: string;
}

export interface BoardStats {
  totalTasks: number;
  backlogTasks: number;
  inProgressTasks: number;
  reviewTasks: number;
  doneTasks: number;
  totalAttachmentsSize: number; // in bytes
}
