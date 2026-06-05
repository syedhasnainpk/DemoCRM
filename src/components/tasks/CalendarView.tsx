import { useState } from 'react'
import { ChevronLeft, ChevronRight } from 'lucide-react'
import { format, startOfMonth, endOfMonth, eachDayOfInterval, startOfWeek, endOfWeek, isSameMonth, isToday, isSameDay } from 'date-fns'
import type { Task } from '../../types'
import { useAppStore } from '../../store/appStore'

export function CalendarView({ tasks }: { tasks: Task[] }) {
  const [current, setCurrent] = useState(new Date())
  const { openTaskModal } = useAppStore()

  const monthStart = startOfMonth(current)
  const monthEnd = endOfMonth(current)
  const calStart = startOfWeek(monthStart, { weekStartsOn: 1 })
  const calEnd = endOfWeek(monthEnd, { weekStartsOn: 1 })
  const days = eachDayOfInterval({ start: calStart, end: calEnd })
  const weeks = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun']

  const tasksOnDay = (day: Date) =>
    tasks.filter((t) => t.due_date && isSameDay(new Date(t.due_date), day))

  return (
    <div className="h-full flex flex-col p-4">
      {/* Header */}
      <div className="flex items-center justify-between mb-4">
        <h2 className="text-lg font-semibold text-gray-900">{format(current, 'MMMM yyyy')}</h2>
        <div className="flex items-center gap-1">
          <button onClick={() => setCurrent((d) => new Date(d.getFullYear(), d.getMonth() - 1))}
            className="p-1.5 rounded-md hover:bg-gray-100 cursor-pointer text-gray-500">
            <ChevronLeft size={18} />
          </button>
          <button onClick={() => setCurrent(new Date())}
            className="px-3 py-1 text-xs font-medium rounded-md border border-gray-300 hover:bg-gray-50 cursor-pointer">
            Today
          </button>
          <button onClick={() => setCurrent((d) => new Date(d.getFullYear(), d.getMonth() + 1))}
            className="p-1.5 rounded-md hover:bg-gray-100 cursor-pointer text-gray-500">
            <ChevronRight size={18} />
          </button>
        </div>
      </div>

      {/* Grid */}
      <div className="flex-1 flex flex-col min-h-0">
        <div className="grid grid-cols-7 mb-1">
          {weeks.map((d) => (
            <div key={d} className="text-center text-xs font-medium text-gray-400 py-1">{d}</div>
          ))}
        </div>
        <div className="flex-1 grid grid-cols-7 grid-rows-[repeat(6,1fr)] gap-px bg-gray-200 rounded-lg overflow-hidden">
          {days.map((day) => {
            const dayTasks = tasksOnDay(day)
            const inMonth = isSameMonth(day, current)
            const today = isToday(day)
            return (
              <div key={day.toISOString()} className={`bg-white p-1.5 min-h-0 flex flex-col ${!inMonth ? 'bg-gray-50' : ''}`}>
                <div className={`w-6 h-6 flex items-center justify-center text-xs font-medium rounded-full mb-1 self-start
                  ${today ? 'bg-black text-white' : inMonth ? 'text-gray-700' : 'text-gray-300'}`}>
                  {format(day, 'd')}
                </div>
                <div className="space-y-0.5 overflow-hidden flex-1">
                  {dayTasks.slice(0, 3).map((task) => (
                    <div
                      key={task.id}
                      onClick={() => openTaskModal(task.id)}
                      className="text-xs px-1 py-0.5 rounded bg-gray-900 text-white truncate cursor-pointer hover:bg-gray-700 transition-colors"
                    >
                      {task.title}
                    </div>
                  ))}
                  {dayTasks.length > 3 && (
                    <div className="text-xs text-gray-400 px-1">+{dayTasks.length - 3} more</div>
                  )}
                </div>
              </div>
            )
          })}
        </div>
      </div>
    </div>
  )
}
