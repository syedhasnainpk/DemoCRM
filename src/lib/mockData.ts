import type { Space, Folder, TaskList, Task, Profile, TimeEntry } from '../types'

export const mockProfile: Profile = {
  id: 'user-1',
  email: 'demo@workspace.com',
  full_name: 'Alex Johnson',
  avatar_url: null,
  role: 'admin',
}

export const mockWorkspace = {
  id: 'ws-1', name: 'My Workspace', slug: 'my-workspace', owner_id: 'user-1', created_at: '2026-01-01',
}

export const mockSpaces: Space[] = [
  { id: 'space-1', workspace_id: 'ws-1', name: 'Engineering', color: '#000', icon: 'building', created_at: '2026-01-01' },
  { id: 'space-2', workspace_id: 'ws-1', name: 'Design', color: '#333', icon: 'briefcase', created_at: '2026-01-05' },
  { id: 'space-3', workspace_id: 'ws-1', name: 'Marketing', color: '#555', icon: 'megaphone', created_at: '2026-01-10' },
]

export const mockFolders: Folder[] = [
  { id: 'folder-1', space_id: 'space-1', name: 'Frontend', created_at: '2026-01-01' },
  { id: 'folder-2', space_id: 'space-1', name: 'Backend', created_at: '2026-01-01' },
  { id: 'folder-3', space_id: 'space-1', name: 'DevOps', created_at: '2026-01-01' },
  { id: 'folder-4', space_id: 'space-2', name: 'Product Design', created_at: '2026-01-05' },
  { id: 'folder-5', space_id: 'space-3', name: 'Campaigns', created_at: '2026-01-10' },
]

export const mockLists: TaskList[] = [
  { id: 'list-1', folder_id: 'folder-1', space_id: 'space-1', name: 'Sprint 5', created_at: '2026-05-01' },
  { id: 'list-2', folder_id: 'folder-1', space_id: 'space-1', name: 'Backlog', created_at: '2026-01-01' },
  { id: 'list-3', folder_id: 'folder-2', space_id: 'space-1', name: 'API Development', created_at: '2026-02-01' },
  { id: 'list-4', folder_id: 'folder-3', space_id: 'space-1', name: 'Infrastructure', created_at: '2026-03-01' },
  { id: 'list-5', folder_id: 'folder-4', space_id: 'space-2', name: 'UI Components', created_at: '2026-01-05' },
  { id: 'list-6', folder_id: 'folder-5', space_id: 'space-3', name: 'Q2 Launch', created_at: '2026-04-01' },
]

export const mockTimeEntries: TimeEntry[] = [
  { id: 'te-1', task_id: 'task-1', user_id: 'user-1', duration: 120, description: 'Initial setup and config', logged_at: '2026-06-01', created_at: '' },
  { id: 'te-2', task_id: 'task-2', user_id: 'user-1', duration: 90,  description: 'Schema planning', logged_at: '2026-06-02', created_at: '' },
  { id: 'te-3', task_id: 'task-3', user_id: 'user-1', duration: 150, description: 'Auth flow implementation', logged_at: '2026-06-02', created_at: '' },
  { id: 'te-4', task_id: 'task-5', user_id: 'user-1', duration: 60,  description: 'Dashboard layout', logged_at: '2026-06-03', created_at: '' },
  { id: 'te-5', task_id: 'task-7', user_id: 'user-1', duration: 75,  description: 'REST endpoint scaffolding', logged_at: '2026-06-03', created_at: '' },
  { id: 'te-6', task_id: 'task-9', user_id: 'user-1', duration: 45,  description: 'Docker compose setup', logged_at: '2026-06-04', created_at: '' },
  { id: 'te-7', task_id: 'task-1', user_id: 'user-1', duration: 90,  description: 'Code review', logged_at: '2026-06-04', created_at: '' },
  { id: 'te-8', task_id: 'task-11', user_id: 'user-1', duration: 110, description: 'Button components', logged_at: '2026-06-05', created_at: '' },
  { id: 'te-9', task_id: 'task-13', user_id: 'user-1', duration: 80,  description: 'Email copy writing', logged_at: '2026-06-05', created_at: '' },
  { id: 'te-10', task_id: 'task-2', user_id: 'user-1', duration: 95,  description: 'Database migrations', logged_at: '2026-06-06', created_at: '' },
]

export const mockTasks: Task[] = [
  // ── Sprint 5 (list-1) ───────────────────────────────────────────────────────
  {
    id: 'task-1', list_id: 'list-1', title: 'Set up CI/CD pipeline', description: 'Configure GitHub Actions for automated testing and deployment.',
    status: 'done', priority: 'high', assignee_id: 'user-1',
    due_date: '2026-06-03', start_date: '2026-06-01',
    parent_id: null, position: 0, estimated_time: 180, tags: ['devops', 'setup'],
    created_by: 'user-1', created_at: '2026-06-01', updated_at: '2026-06-03',
    time_entries: [
      { id: 'te-1', task_id: 'task-1', user_id: 'user-1', duration: 120, description: 'Initial setup', logged_at: '2026-06-01', created_at: '' },
      { id: 'te-7', task_id: 'task-1', user_id: 'user-1', duration: 90, description: 'Code review', logged_at: '2026-06-04', created_at: '' },
    ],
    comments: [],
  },
  {
    id: 'task-2', list_id: 'list-1', title: 'Design database schema', description: 'Model all entities, relationships, and indexes for the application.',
    status: 'done', priority: 'urgent', assignee_id: 'user-1',
    due_date: '2026-06-05', start_date: '2026-06-02',
    parent_id: null, position: 1, estimated_time: 240, tags: ['database', 'architecture'],
    created_by: 'user-1', created_at: '2026-06-02', updated_at: '2026-06-05',
    time_entries: [
      { id: 'te-2', task_id: 'task-2', user_id: 'user-1', duration: 90, description: 'Schema planning', logged_at: '2026-06-02', created_at: '' },
      { id: 'te-10', task_id: 'task-2', user_id: 'user-1', duration: 95, description: 'Database migrations', logged_at: '2026-06-06', created_at: '' },
    ],
    comments: [],
    subtasks: [
      { id: 'task-2a', list_id: 'list-1', title: 'Users & auth tables', description: null, status: 'done', priority: 'normal', assignee_id: 'user-1', due_date: null, start_date: null, parent_id: 'task-2', position: 0, estimated_time: 60, tags: [], created_by: 'user-1', created_at: '2026-06-02', updated_at: '2026-06-03' },
      { id: 'task-2b', list_id: 'list-1', title: 'Tasks & projects tables', description: null, status: 'done', priority: 'normal', assignee_id: null, due_date: null, start_date: null, parent_id: 'task-2', position: 1, estimated_time: 60, tags: [], created_by: 'user-1', created_at: '2026-06-02', updated_at: '2026-06-04' },
      { id: 'task-2c', list_id: 'list-1', title: 'Indexes & foreign keys', description: null, status: 'done', priority: 'low', assignee_id: null, due_date: null, start_date: null, parent_id: 'task-2', position: 2, estimated_time: 45, tags: [], created_by: 'user-1', created_at: '2026-06-02', updated_at: '2026-06-05' },
    ],
  },
  {
    id: 'task-3', list_id: 'list-1', title: 'Implement authentication', description: 'JWT-based auth with refresh tokens, OAuth support.',
    status: 'in_progress', priority: 'urgent', assignee_id: 'user-1',
    due_date: '2026-06-10', start_date: '2026-06-06',
    parent_id: null, position: 2, estimated_time: 360, tags: ['auth', 'security'],
    created_by: 'user-1', created_at: '2026-06-03', updated_at: '2026-06-06',
    time_entries: [
      { id: 'te-3', task_id: 'task-3', user_id: 'user-1', duration: 150, description: 'Auth flow implementation', logged_at: '2026-06-06', created_at: '' },
    ],
    comments: [],
    subtasks: [
      { id: 'task-3a', list_id: 'list-1', title: 'Login endpoint', description: null, status: 'done', priority: 'high', assignee_id: 'user-1', due_date: null, start_date: null, parent_id: 'task-3', position: 0, estimated_time: 90, tags: [], created_by: 'user-1', created_at: '2026-06-06', updated_at: '2026-06-07' },
      { id: 'task-3b', list_id: 'list-1', title: 'Token refresh logic', description: null, status: 'in_progress', priority: 'high', assignee_id: 'user-1', due_date: null, start_date: null, parent_id: 'task-3', position: 1, estimated_time: 90, tags: [], created_by: 'user-1', created_at: '2026-06-06', updated_at: '2026-06-08' },
      { id: 'task-3c', list_id: 'list-1', title: 'OAuth integration', description: null, status: 'todo', priority: 'normal', assignee_id: null, due_date: null, start_date: null, parent_id: 'task-3', position: 2, estimated_time: 120, tags: [], created_by: 'user-1', created_at: '2026-06-06', updated_at: '2026-06-06' },
    ],
  },
  {
    id: 'task-4', list_id: 'list-1', title: 'Build notification system', description: 'Real-time notifications via WebSockets.',
    status: 'in_progress', priority: 'high', assignee_id: 'user-1',
    due_date: '2026-06-14', start_date: '2026-06-08',
    parent_id: null, position: 3, estimated_time: 300, tags: ['feature', 'realtime'],
    created_by: 'user-1', created_at: '2026-06-05', updated_at: '2026-06-08',
    time_entries: [],
    comments: [],
  },
  {
    id: 'task-5', list_id: 'list-1', title: 'Dashboard UI components', description: 'Stats cards, charts, and activity feed.',
    status: 'in_review', priority: 'high', assignee_id: 'user-1',
    due_date: '2026-06-12', start_date: '2026-06-05',
    parent_id: null, position: 4, estimated_time: 240, tags: ['frontend', 'ui'],
    created_by: 'user-1', created_at: '2026-06-04', updated_at: '2026-06-09',
    time_entries: [
      { id: 'te-4', task_id: 'task-5', user_id: 'user-1', duration: 60, description: 'Dashboard layout', logged_at: '2026-06-05', created_at: '' },
    ],
    comments: [],
  },
  {
    id: 'task-6', list_id: 'list-1', title: 'Write E2E test suite', description: 'Cypress tests for critical user flows.',
    status: 'todo', priority: 'normal', assignee_id: null,
    due_date: '2026-06-22', start_date: '2026-06-16',
    parent_id: null, position: 5, estimated_time: 360, tags: ['testing', 'qa'],
    created_by: 'user-1', created_at: '2026-06-05', updated_at: '2026-06-05',
    time_entries: [], comments: [],
  },
  {
    id: 'task-14', list_id: 'list-1', title: 'Performance optimization', description: 'Lighthouse score > 90, reduce bundle size.',
    status: 'todo', priority: 'low', assignee_id: null,
    due_date: '2026-06-28', start_date: '2026-06-23',
    parent_id: null, position: 6, estimated_time: 180, tags: ['performance'],
    created_by: 'user-1', created_at: '2026-06-05', updated_at: '2026-06-05',
    time_entries: [], comments: [],
  },
  {
    id: 'task-15', list_id: 'list-1', title: 'Security audit & pen testing', description: 'External security review before launch.',
    status: 'todo', priority: 'urgent', assignee_id: null,
    due_date: '2026-07-05', start_date: '2026-06-28',
    parent_id: null, position: 7, estimated_time: 480, tags: ['security'],
    created_by: 'user-1', created_at: '2026-06-05', updated_at: '2026-06-05',
    time_entries: [], comments: [],
  },

  // ── Backlog (list-2) ─────────────────────────────────────────────────────────
  {
    id: 'task-16', list_id: 'list-2', title: 'Dark mode support', description: null,
    status: 'todo', priority: 'low', assignee_id: null,
    due_date: '2026-07-15', start_date: null,
    parent_id: null, position: 0, estimated_time: 240, tags: ['ui', 'theme'],
    created_by: 'user-1', created_at: '2026-05-20', updated_at: '2026-05-20',
    time_entries: [], comments: [],
  },
  {
    id: 'task-17', list_id: 'list-2', title: 'Mobile app (React Native)', description: null,
    status: 'todo', priority: 'normal', assignee_id: null,
    due_date: '2026-09-01', start_date: null,
    parent_id: null, position: 1, estimated_time: 2400, tags: ['mobile'],
    created_by: 'user-1', created_at: '2026-05-15', updated_at: '2026-05-15',
    time_entries: [], comments: [],
  },
  {
    id: 'task-18', list_id: 'list-2', title: 'Multi-language support (i18n)', description: null,
    status: 'todo', priority: 'low', assignee_id: null,
    due_date: null, start_date: null,
    parent_id: null, position: 2, estimated_time: 480, tags: ['i18n'],
    created_by: 'user-1', created_at: '2026-05-10', updated_at: '2026-05-10',
    time_entries: [], comments: [],
  },

  // ── API Development (list-3) ─────────────────────────────────────────────────
  {
    id: 'task-7', list_id: 'list-3', title: 'Users REST endpoints', description: 'CRUD for user management.',
    status: 'done', priority: 'high', assignee_id: 'user-1',
    due_date: '2026-05-28', start_date: '2026-05-22',
    parent_id: null, position: 0, estimated_time: 180, tags: ['api', 'users'],
    created_by: 'user-1', created_at: '2026-05-20', updated_at: '2026-05-28',
    time_entries: [
      { id: 'te-5', task_id: 'task-7', user_id: 'user-1', duration: 75, description: 'REST endpoint scaffolding', logged_at: '2026-05-25', created_at: '' },
    ],
    comments: [],
  },
  {
    id: 'task-8', list_id: 'list-3', title: 'Tasks API with filtering', description: 'Support filtering, sorting, pagination.',
    status: 'in_progress', priority: 'urgent', assignee_id: 'user-1',
    due_date: '2026-06-08', start_date: '2026-06-01',
    parent_id: null, position: 1, estimated_time: 240, tags: ['api', 'tasks'],
    created_by: 'user-1', created_at: '2026-05-28', updated_at: '2026-06-04',
    time_entries: [], comments: [],
  },
  {
    id: 'task-19', list_id: 'list-3', title: 'File upload service', description: 'S3-backed file attachments on tasks.',
    status: 'todo', priority: 'normal', assignee_id: null,
    due_date: '2026-06-18', start_date: '2026-06-12',
    parent_id: null, position: 2, estimated_time: 300, tags: ['api', 'storage'],
    created_by: 'user-1', created_at: '2026-06-01', updated_at: '2026-06-01',
    time_entries: [], comments: [],
  },

  // ── Infrastructure (list-4) ──────────────────────────────────────────────────
  {
    id: 'task-9', list_id: 'list-4', title: 'Docker & compose setup', description: 'Containerize all services.',
    status: 'done', priority: 'high', assignee_id: 'user-1',
    due_date: '2026-05-20', start_date: '2026-05-15',
    parent_id: null, position: 0, estimated_time: 120, tags: ['docker', 'devops'],
    created_by: 'user-1', created_at: '2026-05-14', updated_at: '2026-05-20',
    time_entries: [
      { id: 'te-6', task_id: 'task-9', user_id: 'user-1', duration: 45, description: 'Docker compose setup', logged_at: '2026-05-18', created_at: '' },
    ],
    comments: [],
  },
  {
    id: 'task-10', list_id: 'list-4', title: 'Kubernetes deployment config', description: null,
    status: 'in_progress', priority: 'high', assignee_id: 'user-1',
    due_date: '2026-06-15', start_date: '2026-06-05',
    parent_id: null, position: 1, estimated_time: 360, tags: ['k8s', 'devops'],
    created_by: 'user-1', created_at: '2026-05-28', updated_at: '2026-06-05',
    time_entries: [], comments: [],
  },
  {
    id: 'task-20', list_id: 'list-4', title: 'Monitoring & alerting (Grafana)', description: null,
    status: 'todo', priority: 'normal', assignee_id: null,
    due_date: '2026-06-25', start_date: '2026-06-18',
    parent_id: null, position: 2, estimated_time: 240, tags: ['monitoring'],
    created_by: 'user-1', created_at: '2026-06-01', updated_at: '2026-06-01',
    time_entries: [], comments: [],
  },

  // ── UI Components (list-5) ───────────────────────────────────────────────────
  {
    id: 'task-11', list_id: 'list-5', title: 'Design system foundation', description: 'Colors, typography, spacing tokens.',
    status: 'done', priority: 'urgent', assignee_id: 'user-1',
    due_date: '2026-05-15', start_date: '2026-05-05',
    parent_id: null, position: 0, estimated_time: 480, tags: ['design', 'system'],
    created_by: 'user-1', created_at: '2026-05-01', updated_at: '2026-05-15',
    time_entries: [
      { id: 'te-8', task_id: 'task-11', user_id: 'user-1', duration: 110, description: 'Component library setup', logged_at: '2026-05-10', created_at: '' },
    ],
    comments: [],
  },
  {
    id: 'task-12', list_id: 'list-5', title: 'Interactive prototypes (Figma)', description: null,
    status: 'in_review', priority: 'high', assignee_id: 'user-1',
    due_date: '2026-06-10', start_date: '2026-06-01',
    parent_id: null, position: 1, estimated_time: 360, tags: ['design', 'figma'],
    created_by: 'user-1', created_at: '2026-05-20', updated_at: '2026-06-08',
    time_entries: [], comments: [],
  },
  {
    id: 'task-21', list_id: 'list-5', title: 'User research & usability testing', description: null,
    status: 'todo', priority: 'normal', assignee_id: null,
    due_date: '2026-06-20', start_date: '2026-06-12',
    parent_id: null, position: 2, estimated_time: 300, tags: ['research', 'ux'],
    created_by: 'user-1', created_at: '2026-06-01', updated_at: '2026-06-01',
    time_entries: [], comments: [],
  },

  // ── Q2 Launch (list-6) ───────────────────────────────────────────────────────
  {
    id: 'task-13', list_id: 'list-6', title: 'Launch email campaign', description: 'Drip campaign for product launch.',
    status: 'in_progress', priority: 'high', assignee_id: 'user-1',
    due_date: '2026-06-15', start_date: '2026-06-05',
    parent_id: null, position: 0, estimated_time: 240, tags: ['email', 'launch'],
    created_by: 'user-1', created_at: '2026-06-01', updated_at: '2026-06-06',
    time_entries: [
      { id: 'te-9', task_id: 'task-13', user_id: 'user-1', duration: 80, description: 'Email copy writing', logged_at: '2026-06-06', created_at: '' },
    ],
    comments: [],
  },
  {
    id: 'task-22', list_id: 'list-6', title: 'Social media content calendar', description: null,
    status: 'todo', priority: 'normal', assignee_id: null,
    due_date: '2026-06-12', start_date: '2026-06-08',
    parent_id: null, position: 1, estimated_time: 180, tags: ['social', 'content'],
    created_by: 'user-1', created_at: '2026-06-03', updated_at: '2026-06-03',
    time_entries: [], comments: [],
  },
  {
    id: 'task-23', list_id: 'list-6', title: 'Press release & media outreach', description: null,
    status: 'todo', priority: 'high', assignee_id: null,
    due_date: '2026-06-18', start_date: '2026-06-12',
    parent_id: null, position: 2, estimated_time: 120, tags: ['pr', 'launch'],
    created_by: 'user-1', created_at: '2026-06-03', updated_at: '2026-06-03',
    time_entries: [], comments: [],
  },
  {
    id: 'task-24', list_id: 'list-6', title: 'Product Hunt submission', description: null,
    status: 'cancelled', priority: 'low', assignee_id: null,
    due_date: '2026-06-20', start_date: null,
    parent_id: null, position: 3, estimated_time: 60, tags: ['launch'],
    created_by: 'user-1', created_at: '2026-06-03', updated_at: '2026-06-05',
    time_entries: [], comments: [],
  },
]
