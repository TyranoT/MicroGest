export type IssueStatus = 'todo' | 'doing' | 'done';
export type IssueType = 'task' | 'bug' | 'story';
export type IssuePriority = 'high' | 'medium' | 'low';

export const STATUSES: readonly IssueStatus[] = ['todo', 'doing', 'done'];

export interface Project {
  id: string;
  key: string;
  name: string;
  color: string;
  nextNumber: number;
  createdAt: string;
}

export interface Issue {
  id: string;
  projectId: string;
  number: number;
  title: string;
  description: string;
  type: IssueType;
  priority: IssuePriority;
  status: IssueStatus;
  labels: string[];
  order: number;
  createdAt: string;
  updatedAt: string;
}

export interface AppState {
  version: 1;
  projects: Project[];
  issues: Issue[];
  lastProjectKey: string | null;
}

export const EMPTY_STATE: AppState = {
  version: 1,
  projects: [],
  issues: [],
  lastProjectKey: null,
};
