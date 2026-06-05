import { useState } from 'react'
import { Bell, CheckCheck, Trash2, Circle } from 'lucide-react'
import type { Notification } from '../types'
import { Button } from '../components/ui/Button'

const seedNotifications: Notification[] = [
  { id: 'n-1', user_id: 'user-1', title: 'Task assigned to you', body: '"Design database schema" was assigned to you by Admin', link: '/tasks', read: false, created_at: '2026-06-03T09:00:00Z' },
  { id: 'n-2', user_id: 'user-1', title: 'Due date approaching', body: '"Build authentication flow" is due in 2 days', link: '/tasks', read: false, created_at: '2026-06-03T08:30:00Z' },
  { id: 'n-3', user_id: 'user-1', title: 'Comment on your task', body: 'Someone commented on "Set up project repository"', link: '/tasks', read: false, created_at: '2026-06-02T17:00:00Z' },
  { id: 'n-4', user_id: 'user-1', title: 'Goal updated', body: '"Launch Product v1.0" progress updated to 65%', link: '/goals', read: true, created_at: '2026-06-02T14:00:00Z' },
  { id: 'n-5', user_id: 'user-1', title: 'Automation triggered', body: '"Auto-assign urgent tasks" was triggered 3 times today', link: '/automations', read: true, created_at: '2026-06-02T10:00:00Z' },
  { id: 'n-6', user_id: 'user-1', title: 'Task status changed', body: '"Homepage wireframes" moved to In Review', link: '/tasks', read: true, created_at: '2026-06-01T16:30:00Z' },
  { id: 'n-7', user_id: 'user-1', title: 'New doc created', body: '"Technical Spec" was added to your workspace', link: '/docs', read: true, created_at: '2026-06-01T11:00:00Z' },
]

function timeAgo(dateStr: string) {
  const diff = Date.now() - new Date(dateStr).getTime()
  const mins = Math.floor(diff / 60000)
  if (mins < 60) return `${mins}m ago`
  const hrs = Math.floor(mins / 60)
  if (hrs < 24) return `${hrs}h ago`
  return `${Math.floor(hrs / 24)}d ago`
}

export function Notifications() {
  const [notifications, setNotifications] = useState<Notification[]>(seedNotifications)
  const [filter, setFilter] = useState<'all' | 'unread'>('all')

  const unreadCount = notifications.filter((n) => !n.read).length

  const markAllRead = () => setNotifications((ns) => ns.map((n) => ({ ...n, read: true })))
  const markRead = (id: string) => setNotifications((ns) => ns.map((n) => n.id === id ? { ...n, read: true } : n))
  const deleteNotif = (id: string) => setNotifications((ns) => ns.filter((n) => n.id !== id))

  const visible = filter === 'unread' ? notifications.filter((n) => !n.read) : notifications

  return (
    <div className="h-full overflow-y-auto p-6 bg-gray-50">
      <div className="flex items-center justify-between mb-6">
        <div className="flex items-center gap-3">
          <div>
            <h1 className="text-xl font-bold text-gray-900 flex items-center gap-2">
              Notifications
              {unreadCount > 0 && (
                <span className="text-xs bg-black text-white px-2 py-0.5 rounded-full">{unreadCount}</span>
              )}
            </h1>
            <p className="text-sm text-gray-500">Your activity and mentions</p>
          </div>
        </div>
        <div className="flex items-center gap-2">
          {unreadCount > 0 && (
            <Button variant="secondary" size="sm" onClick={markAllRead}>
              <CheckCheck size={14} /> Mark all read
            </Button>
          )}
        </div>
      </div>

      {/* Filter tabs */}
      <div className="flex gap-1 mb-4 bg-white rounded-lg border border-gray-200 p-1 w-fit">
        {(['all', 'unread'] as const).map((f) => (
          <button key={f} onClick={() => setFilter(f)}
            className={`px-4 py-1.5 text-xs font-medium rounded-md transition-colors cursor-pointer capitalize
              ${filter === f ? 'bg-black text-white' : 'text-gray-500 hover:text-gray-700'}`}>
            {f} {f === 'unread' && unreadCount > 0 ? `(${unreadCount})` : ''}
          </button>
        ))}
      </div>

      <div className="space-y-2">
        {visible.length === 0 ? (
          <div className="bg-white rounded-xl border border-gray-200 p-12 text-center">
            <Bell size={32} className="text-gray-200 mx-auto mb-3" />
            <p className="text-sm font-medium text-gray-500">You're all caught up!</p>
            <p className="text-xs text-gray-400 mt-1">No {filter === 'unread' ? 'unread ' : ''}notifications</p>
          </div>
        ) : (
          visible.map((notif) => (
            <div key={notif.id}
              onClick={() => markRead(notif.id)}
              className={`bg-white rounded-xl border px-5 py-4 flex items-start gap-4 cursor-pointer transition-all
                ${notif.read ? 'border-gray-100 opacity-70' : 'border-gray-200 hover:border-gray-300'}`}>
              <div className="mt-1 shrink-0">
                {notif.read
                  ? <Circle size={8} className="text-gray-300 mt-1" />
                  : <div className="w-2 h-2 rounded-full bg-black mt-1" />}
              </div>
              <div className="flex-1 min-w-0">
                <div className="flex items-start justify-between gap-2">
                  <p className={`text-sm ${notif.read ? 'text-gray-500' : 'font-semibold text-gray-900'}`}>{notif.title}</p>
                  <span className="text-xs text-gray-400 shrink-0">{timeAgo(notif.created_at)}</span>
                </div>
                <p className="text-xs text-gray-500 mt-0.5">{notif.body}</p>
              </div>
              <button onClick={(e) => { e.stopPropagation(); deleteNotif(notif.id) }}
                className="p-1 rounded hover:bg-red-50 text-gray-300 hover:text-red-500 cursor-pointer shrink-0">
                <Trash2 size={14} />
              </button>
            </div>
          ))
        )}
      </div>
    </div>
  )
}
