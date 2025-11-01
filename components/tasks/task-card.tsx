"use client"

import type { Task } from "@/types/database"
import { Badge } from "@/components/ui/badge"
import { getSupabaseClient } from "@/lib/supabase-client"
import { useState } from "react"

interface TaskCardProps {
  task: Task
  onUpdated: () => void
  compact?: boolean
}

const priorityColors = {
  critical: "bg-red-100 dark:bg-red-900 text-red-700 dark:text-red-300",
  high: "bg-orange-100 dark:bg-orange-900 text-orange-700 dark:text-orange-300",
  medium: "bg-yellow-100 dark:bg-yellow-900 text-yellow-700 dark:text-yellow-300",
  low: "bg-green-100 dark:bg-green-900 text-green-700 dark:text-green-300",
}

const statusColors = {
  todo: "bg-slate-100 dark:bg-slate-700 text-slate-700 dark:text-slate-300",
  in_progress: "bg-blue-100 dark:bg-blue-900 text-blue-700 dark:text-blue-300",
  blocked: "bg-red-100 dark:bg-red-900 text-red-700 dark:text-red-300",
  done: "bg-green-100 dark:bg-green-900 text-green-700 dark:text-green-300",
  cancelled: "bg-slate-200 dark:bg-slate-700 text-slate-600 dark:text-slate-400",
}

export function TaskCard({ task, onUpdated, compact }: TaskCardProps) {
  const [isUpdating, setIsUpdating] = useState(false)

  const handleStatusChange = async (newStatus: string) => {
    setIsUpdating(true)
    const supabase = getSupabaseClient()

    try {
      const { error } = await supabase.from("tasks").update({ status: newStatus }).eq("id", task.id)

      if (!error) {
        onUpdated()
      }
    } finally {
      setIsUpdating(false)
    }
  }

  if (compact) {
    return (
      <div className="bg-white dark:bg-slate-700 p-3 rounded-lg border border-slate-200 dark:border-slate-600 hover:shadow-md transition-shadow">
        <p className="text-sm font-medium text-slate-900 dark:text-white truncate">{task.title}</p>
        <div className="flex gap-2 mt-2">
          <Badge className={`text-xs ${priorityColors[task.priority as keyof typeof priorityColors]}`}>
            {task.priority}
          </Badge>
          <Badge className={`text-xs ${statusColors[task.status as keyof typeof statusColors]}`}>
            {task.status.replace("_", " ")}
          </Badge>
        </div>
      </div>
    )
  }

  return (
    <div className="bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-lg p-4 hover:shadow-md transition-shadow">
      <div className="flex items-start justify-between gap-4">
        <div className="flex-1">
          <h3 className="font-semibold text-slate-900 dark:text-white">{task.title}</h3>
          {task.description && (
            <p className="text-sm text-slate-600 dark:text-slate-400 mt-1 line-clamp-2">{task.description}</p>
          )}
          <div className="flex gap-2 mt-3">
            <Badge className={`text-xs ${priorityColors[task.priority as keyof typeof priorityColors]}`}>
              {task.priority}
            </Badge>
            <Badge className={`text-xs ${statusColors[task.status as keyof typeof statusColors]}`}>
              {task.status.replace("_", " ")}
            </Badge>
            {task.due_date && (
              <Badge variant="outline" className="text-xs">
                {new Date(task.due_date).toLocaleDateString()}
              </Badge>
            )}
          </div>
        </div>
        <div className="flex flex-col gap-2">
          <select
            value={task.status}
            onChange={(e) => handleStatusChange(e.target.value)}
            disabled={isUpdating}
            className="text-xs px-2 py-1 border border-slate-200 dark:border-slate-700 rounded bg-white dark:bg-slate-700 text-slate-900 dark:text-white"
          >
            <option value="todo">Todo</option>
            <option value="in_progress">In Progress</option>
            <option value="blocked">Blocked</option>
            <option value="done">Done</option>
          </select>
        </div>
      </div>
    </div>
  )
}
