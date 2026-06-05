import { useMemo } from 'react'
import { format, eachDayOfInterval, differenceInDays, startOfDay, addDays } from 'date-fns'
import type { Task } from '../../types'
import { PriorityBadge } from '../ui/Badge'
import { useAppStore } from '../../store/appStore'

export function GanttView({ tasks }: { tasks: Task[] }) {
  const { openTaskModal } = useAppStore()
  const ganttTasks = tasks.filter((t) => t.start_date && t.due_date && !t.parent_id)

  const { days, start } = useMemo(() => {
    if (ganttTasks.length === 0) {
      const s = new Date()
      return { days: eachDayOfInterval({ start: s, end: addDays(s, 30) }), start: s }
    }
    const dates = ganttTasks.flatMap((t) => [new Date(t.start_date!), new Date(t.due_date!)])
    const minDate = new Date(Math.min(...dates.map((d) => d.getTime())))
    const maxDate = new Date(Math.max(...dates.map((d) => d.getTime())))
    const s = addDays(minDate, -3)
    const e = addDays(maxDate, 3)
    return { days: eachDayOfInterval({ start: s, end: e }), start: s }
  }, [ganttTasks])

  const cellWidth = 36

  const barLeft = (task: Task) => differenceInDays(startOfDay(new Date(task.start_date!)), startOfDay(start)) * cellWidth
  const barWidth = (task: Task) => Math.max(1, differenceInDays(new Date(task.due_date!), new Date(task.start_date!)) + 1) * cellWidth

  if (ganttTasks.length === 0) {
    return (
      <div className="h-full flex items-center justify-center text-gray-400 text-sm">
        No tasks with start and due dates to display
      </div>
    )
  }

  return (
    <div className="h-full flex overflow-hidden">
      {/* Task list */}
      <div className="w-72 shrink-0 border-r border-gray-200 flex flex-col">
        <div className="h-10 border-b border-gray-200 px-4 flex items-center">
          <span className="text-xs font-medium text-gray-500">Task name</span>
        </div>
        <div className="overflow-y-auto flex-1">
          {ganttTasks.map((task) => (
            <div
              key={task.id}
              onClick={() => openTaskModal(task.id)}
              className="h-12 px-4 flex items-center gap-3 border-b border-gray-100 hover:bg-gray-50 cursor-pointer"
            >
              <div className="flex-1 min-w-0">
                <p className="text-sm font-medium text-gray-900 truncate">{task.title}</p>
              </div>
              <PriorityBadge priority={task.priority} />
            </div>
          ))}
        </div>
      </div>

      {/* Chart */}
      <div className="flex-1 overflow-auto">
        {/* Header */}
        <div className="sticky top-0 z-10 bg-white border-b border-gray-200 flex" style={{ minWidth: days.length * cellWidth }}>
          {days.map((day) => (
            <div
              key={day.toISOString()}
              className={`shrink-0 h-10 flex flex-col items-center justify-center border-r border-gray-100 text-xs
                ${day.getDay() === 0 || day.getDay() === 6 ? 'bg-gray-50 text-gray-300' : 'text-gray-500'}`}
              style={{ width: cellWidth }}
            >
              <span>{format(day, 'd')}</span>
              {day.getDate() === 1 && <span className="text-gray-400">{format(day, 'MMM')}</span>}
            </div>
          ))}
        </div>

        {/* Bars */}
        <div style={{ minWidth: days.length * cellWidth }}>
          {ganttTasks.map((task) => (
            <div key={task.id} className="relative h-12 border-b border-gray-100 flex items-center">
              {/* Background grid */}
              {days.map((day) => (
                <div
                  key={day.toISOString()}
                  className={`absolute top-0 bottom-0 border-r border-gray-100 ${day.getDay() === 0 || day.getDay() === 6 ? 'bg-gray-50' : ''}`}
                  style={{ left: differenceInDays(day, start) * cellWidth, width: cellWidth }}
                />
              ))}
              {/* Bar */}
              <div
                onClick={() => openTaskModal(task.id)}
                className="absolute h-6 rounded-md bg-black hover:bg-gray-800 transition-colors cursor-pointer flex items-center px-2"
                style={{ left: barLeft(task), width: barWidth(task) }}
              >
                <span className="text-xs text-white truncate">{task.title}</span>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  )
}
