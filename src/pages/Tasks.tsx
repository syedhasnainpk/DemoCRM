import { useState } from 'react'
import { List, LayoutGrid, Calendar, GanttChart, Table2, Network, Users, Filter, SortAsc, Plus, Loader2 } from 'lucide-react'
import { useAppStore } from '../store/appStore'
import { useAuthStore } from '../store/authStore'
import { useTasks, useAllTasks, useCreateTask, useUpdateTask, useDeleteTask } from '../hooks/useTasks'
import { useLists } from '../hooks/useWorkspace'
import { useWorkspace, useSpaces } from '../hooks/useWorkspace'
import { ListView } from '../components/tasks/ListView'
import { BoardView } from '../components/tasks/BoardView'
import { CalendarView } from '../components/tasks/CalendarView'
import { GanttView } from '../components/tasks/GanttView'
import { TableView } from '../components/tasks/TableView'
import { TaskModal } from '../components/tasks/TaskModal'
import { NewTaskModal } from '../components/tasks/NewTaskModal'
import { WorkloadView } from '../components/tasks/WorkloadView'
import { MindMapView } from '../components/tasks/MindMapView'
import type { ViewType } from '../types'

const views: { key: ViewType; icon: React.ElementType; label: string }[] = [
  { key: 'list', icon: List, label: 'List' },
  { key: 'board', icon: LayoutGrid, label: 'Board' },
  { key: 'calendar', icon: Calendar, label: 'Calendar' },
  { key: 'gantt', icon: GanttChart, label: 'Gantt' },
  { key: 'table', icon: Table2, label: 'Table' },
  { key: 'workload', icon: Users, label: 'Workload' },
  { key: 'mindmap', icon: Network, label: 'Mind Map' },
]

export function Tasks() {
  const { activeView, setActiveView, activeListId, taskModalId, closeTaskModal } = useAppStore()
  const { user } = useAuthStore()
  const [showNewTask, setShowNewTask] = useState(false)

  const { data: workspace } = useWorkspace()
  const { data: spaces = [] } = useSpaces(workspace?.id)
  const { data: allLists = [] } = useLists(spaces.map((s) => s.id))

  // Tasks for active list, or all tasks if no list selected
  const { data: listTasks = [], isLoading: listLoading } = useTasks(activeListId)
  const allListIds = allLists.map((l) => l.id)
  const { data: allTasks = [], isLoading: allLoading } = useAllTasks(activeListId ? [] : allListIds)

  const tasks = activeListId ? listTasks : allTasks
  const isLoading = activeListId ? listLoading : allLoading

  const createTask = useCreateTask(activeListId ?? '')
  const updateTask = useUpdateTask(activeListId)
  const deleteTask = useDeleteTask(activeListId)

  const activeList = allLists.find((l) => l.id === activeListId)
  const listName = activeList?.name ?? 'All Tasks'

  const taskForModal = tasks.find((t) => t.id === taskModalId)
    ?? tasks.flatMap((t) => t.subtasks ?? []).find((t) => t.id === taskModalId)

  return (
    <div className="h-full flex flex-col bg-white">
      {/* Header */}
      <div className="border-b border-gray-200 px-5 py-3 flex items-center justify-between shrink-0">
        <div>
          <h1 className="text-base font-semibold text-gray-900">{listName}</h1>
          <p className="text-xs text-gray-400 mt-0.5">
            {tasks.filter((t) => !t.parent_id).length} tasks
          </p>
        </div>
        <div className="flex items-center gap-2">
          <button className="flex items-center gap-1.5 px-3 py-1.5 text-xs text-gray-600 rounded-md border border-gray-300 hover:bg-gray-50 cursor-pointer">
            <Filter size={13} /> Filter
          </button>
          <button className="flex items-center gap-1.5 px-3 py-1.5 text-xs text-gray-600 rounded-md border border-gray-300 hover:bg-gray-50 cursor-pointer">
            <SortAsc size={13} /> Sort
          </button>
          <button
            onClick={() => setShowNewTask(true)}
            disabled={!activeListId}
            className="flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium bg-black text-white rounded-md hover:bg-gray-800 cursor-pointer disabled:opacity-40 disabled:cursor-not-allowed"
          >
            <Plus size={13} /> Add task
          </button>
        </div>
      </div>

      {/* View tabs */}
      <div className="flex items-center gap-0.5 border-b border-gray-200 px-4 shrink-0 bg-gray-50">
        {views.map(({ key, icon: Icon, label }) => (
          <button key={key} onClick={() => setActiveView(key)}
            className={`flex items-center gap-1.5 px-3 py-2 text-xs font-medium transition-colors cursor-pointer border-b-2 -mb-px
              ${activeView === key ? 'border-black text-gray-900 bg-white' : 'border-transparent text-gray-500 hover:text-gray-700'}`}>
            <Icon size={14} />{label}
          </button>
        ))}
      </div>

      {/* Content */}
      <div className="flex-1 overflow-hidden">
        {isLoading ? (
          <div className="h-full flex items-center justify-center">
            <Loader2 size={24} className="animate-spin text-gray-300" />
          </div>
        ) : tasks.length === 0 && activeListId ? (
          <div className="h-full flex flex-col items-center justify-center text-center gap-3">
            <div className="w-12 h-12 rounded-full bg-gray-100 flex items-center justify-center">
              <List size={20} className="text-gray-400" />
            </div>
            <p className="text-sm font-medium text-gray-600">No tasks yet</p>
            <p className="text-xs text-gray-400">Create your first task to get started</p>
            <button onClick={() => setShowNewTask(true)}
              className="flex items-center gap-1.5 px-4 py-2 text-sm bg-black text-white rounded-md hover:bg-gray-800 cursor-pointer mt-1">
              <Plus size={14} /> Add first task
            </button>
          </div>
        ) : !activeListId ? (
          <div className="h-full flex flex-col items-center justify-center text-center gap-2">
            <p className="text-sm text-gray-500">Select a list from the sidebar to view tasks</p>
          </div>
        ) : (
          <>
            {activeView === 'list' && (
              <ListView tasks={tasks} onUpdateTask={(id, updates) => updateTask.mutate({ id, ...updates })} onDeleteTask={(id) => deleteTask.mutate(id)} />
            )}
            {activeView === 'board' && (
              <BoardView tasks={tasks} onUpdateTask={(id, updates) => updateTask.mutate({ id, ...updates })} />
            )}
            {activeView === 'calendar' && <CalendarView tasks={tasks} />}
            {activeView === 'gantt' && <GanttView tasks={tasks} />}
            {activeView === 'table' && (
              <TableView tasks={tasks} onUpdateTask={(id, updates) => updateTask.mutate({ id, ...updates })} />
            )}
            {activeView === 'workload' && <WorkloadView tasks={tasks} />}
            {activeView === 'mindmap' && <MindMapView tasks={tasks} />}
          </>
        )}
      </div>

      {/* New task modal */}
      {showNewTask && activeListId && user && (
        <NewTaskModal
          listId={activeListId}
          userId={user.id}
          onClose={() => setShowNewTask(false)}
          onSave={async (input) => {
            await createTask.mutateAsync(input)
            setShowNewTask(false)
          }}
        />
      )}

      {/* Task detail modal */}
      {taskForModal && (
        <TaskModal
          task={taskForModal}
          onClose={closeTaskModal}
          onUpdate={(id, updates) => updateTask.mutate({ id, ...updates })}
        />
      )}
    </div>
  )
}
