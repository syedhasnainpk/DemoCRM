import { useState } from 'react'
import { Play, Square, Clock, Calendar, Loader2 } from 'lucide-react'
import { Avatar } from '../components/ui/Avatar'
import { Button } from '../components/ui/Button'
import { useTimeEntries } from '../hooks/useTasks'
import { useAllTasks } from '../hooks/useTasks'
import { useLists, useSpaces, useWorkspace } from '../hooks/useWorkspace'
import { useAuthStore } from '../store/authStore'
import { logTime } from '../lib/db/timeEntries'
import { useQueryClient } from '@tanstack/react-query'

export function TimeTracking() {
  const { user } = useAuthStore()
  const qc = useQueryClient()

  const { data: workspace } = useWorkspace()
  const { data: spaces = [] } = useSpaces(workspace?.id)
  const { data: lists = [] } = useLists(spaces.map((s) => s.id))
  const { data: allTasks = [] } = useAllTasks(lists.map((l) => l.id))
  const { data: timeEntries = [], isLoading } = useTimeEntries()

  const [running, setRunning] = useState(false)
  const [seconds, setSeconds] = useState(0)
  const [timerRef, setTimerRef] = useState<ReturnType<typeof setInterval> | null>(null)
  const [description, setDescription] = useState('')
  const [selectedTaskId, setSelectedTaskId] = useState('')
  const [manualMins, setManualMins] = useState('')
  const [manualTaskId, setManualTaskId] = useState('')
  const [saving, setSaving] = useState(false)

  const totalLogged = timeEntries.reduce((s, e) => s + e.duration, 0)
  const today = new Date().toISOString().split('T')[0]
  const todayLogged = timeEntries.filter((e) => e.logged_at === today).reduce((s, e) => s + e.duration, 0)

  const startTimer = () => {
    setRunning(true)
    const ref = setInterval(() => setSeconds((s) => s + 1), 1000)
    setTimerRef(ref)
  }

  const stopTimer = async () => {
    if (timerRef) clearInterval(timerRef)
    setRunning(false)
    const mins = Math.ceil(seconds / 60)
    if (mins > 0 && selectedTaskId && user) {
      await logTime(selectedTaskId, user.id, mins, description || undefined)
      qc.invalidateQueries({ queryKey: ['time-entries', user.id] })
    }
    setSeconds(0)
    setDescription('')
  }

  const handleManualLog = async () => {
    const mins = parseInt(manualMins)
    if (!mins || !manualTaskId || !user) return
    setSaving(true)
    try {
      await logTime(manualTaskId, user.id, mins)
      qc.invalidateQueries({ queryKey: ['time-entries', user.id] })
      setManualMins('')
    } finally {
      setSaving(false)
    }
  }

  const fmt = (s: number) =>
    `${String(Math.floor(s / 3600)).padStart(2, '0')}:${String(Math.floor((s % 3600) / 60)).padStart(2, '0')}:${String(s % 60).padStart(2, '0')}`

  return (
    <div className="h-full overflow-y-auto p-6 bg-gray-50">
      <div className="mb-6">
        <h1 className="text-xl font-bold text-gray-900">Time Tracking</h1>
        <p className="text-sm text-gray-500">Track time spent on tasks</p>
      </div>

      {/* Live Timer */}
      <div className="bg-white rounded-xl border border-gray-200 p-6 mb-4">
        <h3 className="text-sm font-semibold text-gray-700 mb-3">Live Timer</h3>
        <div className="flex items-center gap-4 flex-wrap">
          <div className={`text-4xl font-mono font-bold tracking-widest ${running ? 'text-gray-900' : 'text-gray-300'}`}>
            {fmt(seconds)}
          </div>
          <select value={selectedTaskId} onChange={(e) => setSelectedTaskId(e.target.value)}
            className="flex-1 min-w-48 px-3 py-2 text-sm border border-gray-300 rounded-md outline-none focus:border-black bg-white">
            <option value="">Select task...</option>
            {allTasks.map((t) => <option key={t.id} value={t.id}>{t.title}</option>)}
          </select>
          <input value={description} onChange={(e) => setDescription(e.target.value)}
            placeholder="What are you working on?"
            className="flex-1 min-w-48 px-3 py-2 text-sm border border-gray-300 rounded-md outline-none focus:border-black" />
          {!running
            ? <Button onClick={startTimer} size="lg"><Play size={16} /> Start</Button>
            : <Button onClick={stopTimer} variant="secondary" size="lg"><Square size={16} /> Stop & Log</Button>
          }
        </div>
      </div>

      {/* Manual log */}
      <div className="bg-white rounded-xl border border-gray-200 p-5 mb-6">
        <h3 className="text-sm font-semibold text-gray-700 mb-3">Log Time Manually</h3>
        <div className="flex items-center gap-3 flex-wrap">
          <select value={manualTaskId} onChange={(e) => setManualTaskId(e.target.value)}
            className="flex-1 min-w-48 px-3 py-2 text-sm border border-gray-300 rounded-md outline-none focus:border-black bg-white">
            <option value="">Select task...</option>
            {allTasks.map((t) => <option key={t.id} value={t.id}>{t.title}</option>)}
          </select>
          <input type="number" value={manualMins} onChange={(e) => setManualMins(e.target.value)}
            placeholder="Minutes" className="w-28 px-3 py-2 text-sm border border-gray-300 rounded-md outline-none focus:border-black" />
          <Button onClick={handleManualLog} disabled={!manualMins || !manualTaskId || saving}>
            {saving ? 'Logging...' : 'Log time'}
          </Button>
        </div>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-3 gap-4 mb-6">
        {[
          { label: 'Today', value: `${Math.floor(todayLogged / 60)}h ${todayLogged % 60}m`, sub: 'logged today' },
          { label: 'Total logged', value: `${Math.floor(totalLogged / 60)}h ${totalLogged % 60}m`, sub: 'all time' },
          { label: 'Entries', value: timeEntries.length, sub: 'total entries' },
        ].map((s) => (
          <div key={s.label} className="bg-white rounded-xl border border-gray-200 p-5">
            <div className="flex items-center gap-2 mb-2">
              <Clock size={16} className="text-gray-400" />
              <span className="text-xs font-medium text-gray-400 uppercase tracking-wide">{s.label}</span>
            </div>
            <div className="text-2xl font-bold text-gray-900">{s.value}</div>
            <div className="text-xs text-gray-400 mt-0.5">{s.sub}</div>
          </div>
        ))}
      </div>

      {/* Log table */}
      <div className="bg-white rounded-xl border border-gray-200">
        <div className="px-5 py-4 border-b border-gray-100">
          <h2 className="font-semibold text-gray-900 text-sm">Time Log</h2>
        </div>
        {isLoading ? (
          <div className="flex justify-center py-8"><Loader2 size={20} className="animate-spin text-gray-300" /></div>
        ) : timeEntries.length === 0 ? (
          <p className="text-sm text-gray-400 text-center py-8">No time logged yet</p>
        ) : (
          <div className="divide-y divide-gray-50">
            {timeEntries.map((entry) => {
              const task = allTasks.find((t) => t.id === entry.task_id)
              return (
                <div key={entry.id} className="flex items-center gap-4 px-5 py-3 hover:bg-gray-50 transition-colors">
                  <Avatar name={user?.full_name ?? null} size="sm" />
                  <div className="flex-1 min-w-0">
                    <p className="text-sm font-medium text-gray-900 truncate">{task?.title ?? 'Unknown task'}</p>
                    <p className="text-xs text-gray-400">{entry.description ?? 'No description'}</p>
                  </div>
                  <div className="flex items-center gap-4 shrink-0">
                    <div className="flex items-center gap-1 text-xs text-gray-400">
                      <Calendar size={12} />{entry.logged_at}
                    </div>
                    <span className="text-sm font-semibold text-gray-900 w-16 text-right">
                      {Math.floor(entry.duration / 60)}h {entry.duration % 60}m
                    </span>
                  </div>
                </div>
              )
            })}
          </div>
        )}
      </div>
    </div>
  )
}
