import { useState } from 'react'
import type { Task } from '../../types'
import { useAppStore } from '../../store/appStore'

interface Node {
  id: string
  title: string
  status: Task['status']
  priority: Task['priority']
  children: Node[]
  x: number
  y: number
}

const STATUS_COLORS: Record<Task['status'], string> = {
  todo: '#e5e5e5',
  in_progress: '#404040',
  in_review: '#737373',
  done: '#000000',
  cancelled: '#d4d4d4',
}

function buildTree(tasks: Task[], parentId: string | null = null, depth = 0, startY = 0): { nodes: Node[]; totalHeight: number } {
  const children = tasks.filter((t) => t.parent_id === parentId)
  const nodes: Node[] = []
  let y = startY
  const X_SPACING = 220
  const Y_SPACING = 54

  children.forEach((task) => {
    const subtasks = tasks.filter((t) => t.parent_id === task.id)
    const subResult = subtasks.length > 0
      ? buildTree(tasks, task.id, depth + 1, y)
      : { nodes: [], totalHeight: Y_SPACING }

    const nodeY = y + subResult.totalHeight / 2 - Y_SPACING / 2

    nodes.push({
      id: task.id,
      title: task.title,
      status: task.status,
      priority: task.priority,
      children: subResult.nodes,
      x: depth * X_SPACING + 160,
      y: nodeY,
    })

    y += Math.max(subResult.totalHeight, Y_SPACING)
  })

  return { nodes, totalHeight: y - startY || Y_SPACING }
}

function NodeComponent({ node, onOpen }: { node: Node; onOpen: (id: string) => void }) {
  const [hovered, setHovered] = useState(false)
  const textColor = ['in_progress', 'done'].includes(node.status) ? '#fff' : '#111'

  return (
    <g>
      {/* Connector lines to children */}
      {node.children.map((child) => (
        <g key={child.id}>
          <path
            d={`M ${node.x + 80} ${node.y + 18} C ${(node.x + 80 + child.x) / 2} ${node.y + 18}, ${(node.x + 80 + child.x) / 2} ${child.y + 18}, ${child.x} ${child.y + 18}`}
            fill="none" stroke="#d4d4d4" strokeWidth="1.5"
          />
          <NodeComponent node={child} onOpen={onOpen} />
        </g>
      ))}

      {/* Node box */}
      <g transform={`translate(${node.x}, ${node.y})`}
        onClick={() => onOpen(node.id)}
        onMouseEnter={() => setHovered(true)}
        onMouseLeave={() => setHovered(false)}
        style={{ cursor: 'pointer' }}>
        <rect
          x="0" y="0" width="160" height="36" rx="8"
          fill={STATUS_COLORS[node.status]}
          stroke={hovered ? '#000' : 'transparent'}
          strokeWidth="2"
        />
        <text x="8" y="22" fontSize="11" fill={textColor} fontWeight="500">
          {node.title.length > 18 ? node.title.slice(0, 18) + '…' : node.title}
        </text>
        {/* Priority dot */}
        <circle cx="148" cy="18" r="4" fill={node.priority === 'urgent' ? '#fff' : textColor === '#fff' ? '#aaa' : '#999'} />
      </g>
    </g>
  )
}

export function MindMapView({ tasks }: { tasks: Task[] }) {
  const { openTaskModal } = useAppStore()
  const rootTasks = tasks.filter((t) => !t.parent_id)
  const allTasks = tasks

  const { nodes, totalHeight } = buildTree(allTasks, null, 0, 20)
  const svgHeight = Math.max(totalHeight + 60, 400)
  const svgWidth = 900

  if (rootTasks.length === 0) {
    return (
      <div className="h-full flex items-center justify-center text-gray-400 text-sm">
        No tasks to display
      </div>
    )
  }

  return (
    <div className="h-full overflow-auto bg-gray-50 p-4">
      <div className="bg-white rounded-xl border border-gray-200 overflow-auto p-4 min-h-full">
        <div className="flex items-center gap-4 mb-4 flex-wrap">
          <span className="text-xs font-medium text-gray-500">Status legend:</span>
          {Object.entries(STATUS_COLORS).map(([status, color]) => (
            <div key={status} className="flex items-center gap-1.5">
              <div className="w-3 h-3 rounded" style={{ background: color, border: '1px solid #e5e5e5' }} />
              <span className="text-xs text-gray-500 capitalize">{status.replace('_', ' ')}</span>
            </div>
          ))}
          <span className="text-xs text-gray-400 ml-auto">Click any node to open task</span>
        </div>
        <svg width={svgWidth} height={svgHeight} className="overflow-visible">
          {/* Central hub */}
          <rect x="20" y={svgHeight / 2 - 20} width="120" height="40" rx="10" fill="#000" />
          <text x="80" y={svgHeight / 2 + 5} textAnchor="middle" fontSize="12" fill="#fff" fontWeight="600">Tasks</text>
          {/* Hub to first level connectors */}
          {nodes.map((node) => (
            <path key={`hub-${node.id}`}
              d={`M 140 ${svgHeight / 2} C ${(140 + node.x) / 2} ${svgHeight / 2}, ${(140 + node.x) / 2} ${node.y + 18}, ${node.x} ${node.y + 18}`}
              fill="none" stroke="#a3a3a3" strokeWidth="1.5"
            />
          ))}
          {nodes.map((node) => <NodeComponent key={node.id} node={node} onOpen={openTaskModal} />)}
        </svg>
      </div>
    </div>
  )
}
