import { eachDayOfInterval, format, addDays, isToday } from 'date-fns'
import type { Task } from '../../types'

const MEMBERS = [
  { id: 'user-1', name: 'You', capacity: 8 },
  { id: 'user-2', name: 'Alex Kim', capacity: 8 },
  { id: 'user-3', name: 'Sarah Chen', capacity: 6 },
  { id: 'user-4', name: 'Jordan Lee', capacity: 8 },
]

export function WorkloadView({ tasks }: { tasks: Task[] }) {
  const today = new Date()
  const days = eachDayOfInterval({ start: today, end: addDays(today, 13) })

  // Distribute tasks to members for demo
  const assignedTasks = tasks.map((t, i) => ({
    ...t,
    assignee_id: MEMBERS[i % MEMBERS.length].id,
  }))

  return (
    <div className="h-full flex flex-col overflow-hidden">
      <div className="flex border-b border-gray-200 bg-white shrink-0">
        <div className="w-44 shrink-0 px-4 py-2.5 border-r border-gray-200">
          <span className="text-xs font-medium text-gray-500">Member</span>
        </div>
        <div className="flex-1 overflow-x-auto">
          <div className="flex" style={{ minWidth: days.length * 60 }}>
            {days.map((day) => (
              <div key={day.toISOString()} style={{ width: 60 }}
                className={`text-center py-2.5 border-r border-gray-100 shrink-0
                  ${day.getDay() === 0 || day.getDay() === 6 ? 'bg-gray-50' : ''}`}>
                <div className="text-xs text-gray-400">{format(day, 'EEE')}</div>
                <div className={`text-xs font-medium mt-0.5 ${isToday(day) ? 'text-white bg-black rounded-full w-5 h-5 flex items-center justify-center mx-auto' : 'text-gray-600'}`}>
                  {format(day, 'd')}
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>

      <div className="flex-1 overflow-auto">
        {MEMBERS.map((member) => {
          const memberTasks = assignedTasks.filter((t) => t.assignee_id === member.id && !t.parent_id)
          return (
            <div key={member.id} className="flex border-b border-gray-100 min-h-16">
              <div className="w-44 shrink-0 px-4 py-3 border-r border-gray-200 bg-white">
                <div className="flex items-center gap-2">
                  <div className="w-7 h-7 rounded-full bg-black text-white flex items-center justify-center text-xs font-semibold shrink-0">
                    {member.name.split(' ').map((n) => n[0]).join('').slice(0, 2)}
                  </div>
                  <div>
                    <p className="text-xs font-medium text-gray-800">{member.name}</p>
                    <p className="text-xs text-gray-400">{memberTasks.length} tasks</p>
                  </div>
                </div>
                {/* Capacity bar */}
                <div className="mt-2">
                  <div className="flex justify-between text-xs text-gray-400 mb-0.5">
                    <span>Load</span>
                    <span>{Math.min(memberTasks.length, member.capacity)}/{member.capacity}h</span>
                  </div>
                  <div className="h-1 bg-gray-100 rounded-full">
                    <div className={`h-1 rounded-full ${memberTasks.length > member.capacity ? 'bg-gray-800' : 'bg-black'}`}
                      style={{ width: `${Math.min((memberTasks.length / member.capacity) * 100, 100)}%` }} />
                  </div>
                </div>
              </div>

              {/* Task bars per day */}
              <div className="flex-1 overflow-x-auto">
                <div className="relative flex h-full" style={{ minWidth: days.length * 60 }}>
                  {days.map((day) => (
                    <div key={day.toISOString()} style={{ width: 60 }}
                      className={`border-r border-gray-100 h-full shrink-0 p-1 ${day.getDay() === 0 || day.getDay() === 6 ? 'bg-gray-50' : ''}`}>
                      {memberTasks
                        .filter((t) => t.due_date && format(new Date(t.due_date), 'yyyy-MM-dd') === format(day, 'yyyy-MM-dd'))
                        .map((t) => (
                          <div key={t.id} title={t.title}
                            className="text-xs bg-black text-white px-1 py-0.5 rounded mb-0.5 truncate cursor-pointer hover:bg-gray-800">
                            {t.title.slice(0, 10)}{t.title.length > 10 ? '…' : ''}
                          </div>
                        ))}
                    </div>
                  ))}
                </div>
              </div>
            </div>
          )
        })}
      </div>
    </div>
  )
}
