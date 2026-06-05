export type Priority = 'urgent' | 'high' | 'normal' | 'low' | 'none'
export type TaskStatus = 'todo' | 'in_progress' | 'in_review' | 'done' | 'cancelled'

export interface Workspace {
  id: string
  name: string
  slug: string
  owner_id: string
  created_at: string
}

export interface Space {
  id: string
  workspace_id: string
  name: string
  color: string
  icon: string
  created_at: string
}

export interface Folder {
  id: string
  space_id: string
  name: string
  created_at: string
}

export interface TaskList {
  id: string
  folder_id: string | null
  space_id: string
  name: string
  created_at: string
}

export interface Task {
  id: string
  list_id: string
  title: string
  description: string | null
  status: TaskStatus
  priority: Priority
  assignee_id: string | null
  due_date: string | null
  start_date: string | null
  parent_id: string | null
  position: number
  estimated_time: number | null
  tags: string[]
  created_by: string
  created_at: string
  updated_at: string
  subtasks?: Task[]
  time_entries?: TimeEntry[]
  comments?: Comment[]
}

export interface TimeEntry {
  id: string
  task_id: string
  user_id: string
  duration: number
  description: string | null
  logged_at: string
  created_at: string
}

export interface Comment {
  id: string
  task_id: string
  user_id: string
  content: string
  created_at: string
  user?: Profile
}

export interface Profile {
  id: string
  email: string
  full_name: string | null
  avatar_url: string | null
  role: 'admin' | 'member' | 'viewer'
}

export interface Automation {
  id: string
  workspace_id: string
  name: string
  trigger_type: string
  trigger_config: Record<string, unknown>
  action_type: string
  action_config: Record<string, unknown>
  enabled: boolean
  created_at: string
}

export type ViewType = 'list' | 'board' | 'calendar' | 'gantt' | 'table' | 'workload' | 'mindmap'

// ── Docs ──────────────────────────────────────────────────────────────────────
export interface Doc {
  id: string
  workspace_id: string
  space_id: string | null
  title: string
  content: string        // markdown / rich text stored as string
  emoji: string
  created_by: string
  created_at: string
  updated_at: string
}

// ── Goals ─────────────────────────────────────────────────────────────────────
export type GoalStatus = 'on_track' | 'at_risk' | 'off_track' | 'done'

export interface Goal {
  id: string
  workspace_id: string
  name: string
  description: string | null
  status: GoalStatus
  due_date: string | null
  owner_id: string
  created_at: string
  key_results?: KeyResult[]
}

export interface KeyResult {
  id: string
  goal_id: string
  title: string
  target: number
  current: number
  unit: string
  created_at: string
}

// ── Notifications ─────────────────────────────────────────────────────────────
export interface Notification {
  id: string
  user_id: string
  title: string
  body: string
  link: string | null
  read: boolean
  created_at: string
}

// ── Custom Fields ─────────────────────────────────────────────────────────────
export type CustomFieldType = 'text' | 'number' | 'date' | 'checkbox' | 'dropdown' | 'url'

export interface CustomField {
  id: string
  list_id: string
  name: string
  type: CustomFieldType
  options: string[]        // for dropdown
  created_at: string
}

export interface TaskCustomValue {
  id: string
  task_id: string
  field_id: string
  value: string
  created_at: string
}

// ── Templates ─────────────────────────────────────────────────────────────────
export interface TaskTemplate {
  id: string
  workspace_id: string
  name: string
  description: string | null
  tasks: TemplateTask[]
  created_at: string
}

export interface TemplateTask {
  title: string
  description: string | null
  priority: string
  estimated_time: number | null
  tags: string[]
  subtasks: { title: string }[]
}

export interface DashboardWidget {
  id: string
  type: 'task_count' | 'completion_rate' | 'time_tracked' | 'priority_breakdown' | 'status_chart' | 'recent_activity'
  title: string
  config: Record<string, unknown>
  position: { x: number; y: number; w: number; h: number }
}
