"use client"

import { useEffect, useState } from "react"
import { getSupabaseClient } from "@/lib/supabase-client"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import type { Task } from "@/types/database"
import { Plus, ListTodo, Kanban } from "lucide-react"
import { TaskCard } from "@/components/tasks/task-card"
import { CreateTaskModal } from "@/components/tasks/create-task-modal"
import { EmptyState } from "@/components/layout/empty-state"

export default function TasksPage() {
  const [tasks, setTasks] = useState<Task[]>([])
  const [filteredTasks, setFilteredTasks] = useState<Task[]>([])
  const [loading, setLoading] = useState(true)
  const [showCreateModal, setShowCreateModal] = useState(false)
  const [viewMode, setViewMode] = useState<"list" | "kanban">("list")
  const [statusFilter, setStatusFilter] = useState<string>("all")
  const [priorityFilter, setPriorityFilter] = useState<string>("all")
  const [searchQuery, setSearchQuery] = useState("")

  useEffect(() => {
    fetchTasks()
  }, [])

  const fetchTasks = async () => {
    const supabase = getSupabaseClient()
    setLoading(true)

    try {
      const { data, error } = await supabase.from("tasks").select("*").order("created_at", { ascending: false })

      if (error) throw error
      setTasks(data || [])
    } catch (error) {
      console.error("Error fetching tasks:", error)
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    let filtered = tasks

    // Apply status filter
    if (statusFilter !== "all") {
      filtered = filtered.filter((t) => t.status === statusFilter)
    }

    // Apply priority filter
    if (priorityFilter !== "all") {
      filtered = filtered.filter((t) => t.priority === priorityFilter)
    }

    // Apply search filter
    if (searchQuery) {
      filtered = filtered.filter(
        (t) =>
          t.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
          t.description?.toLowerCase().includes(searchQuery.toLowerCase()),
      )
    }

    setFilteredTasks(filtered)
  }, [tasks, statusFilter, priorityFilter, searchQuery])

  const handleTaskCreated = () => {
    setShowCreateModal(false)
    fetchTasks()
  }

  const priorityOrder = { critical: 0, high: 1, medium: 2, low: 3 }
  const statusOrder = { in_progress: 0, todo: 1, blocked: 2, done: 3, cancelled: 4 }

  const groupedByStatus = {
    in_progress: filteredTasks.filter((t) => t.status === "in_progress"),
    todo: filteredTasks.filter((t) => t.status === "todo"),
    blocked: filteredTasks.filter((t) => t.status === "blocked"),
    done: filteredTasks.filter((t) => t.status === "done"),
  }

  return (
    <div className="p-8">
      {/* Header */}
      <div className="flex items-center justify-between mb-8">
        <div>
          <h1 className="text-3xl font-bold text-slate-900 dark:text-white">Tasks</h1>
          <p className="text-slate-600 dark:text-slate-400 mt-2">Manage your team's tasks and deadlines</p>
        </div>
        <Button onClick={() => setShowCreateModal(true)} className="gap-2">
          <Plus className="w-4 h-4" />
          New Task
        </Button>
      </div>

      {/* Controls */}
      <div className="flex flex-col md:flex-row gap-4 mb-6">
        <div className="flex-1">
          <Input placeholder="Search tasks..." value={searchQuery} onChange={(e) => setSearchQuery(e.target.value)} />
        </div>
        <select
          value={statusFilter}
          onChange={(e) => setStatusFilter(e.target.value)}
          className="px-4 py-2 border border-slate-200 dark:border-slate-700 rounded-lg bg-white dark:bg-slate-800 text-slate-900 dark:text-white"
        >
          <option value="all">All Status</option>
          <option value="todo">Todo</option>
          <option value="in_progress">In Progress</option>
          <option value="blocked">Blocked</option>
          <option value="done">Done</option>
        </select>
        <select
          value={priorityFilter}
          onChange={(e) => setPriorityFilter(e.target.value)}
          className="px-4 py-2 border border-slate-200 dark:border-slate-700 rounded-lg bg-white dark:bg-slate-800 text-slate-900 dark:text-white"
        >
          <option value="all">All Priority</option>
          <option value="critical">Critical</option>
          <option value="high">High</option>
          <option value="medium">Medium</option>
          <option value="low">Low</option>
        </select>
        <div className="flex gap-2">
          <Button
            variant={viewMode === "list" ? "default" : "outline"}
            onClick={() => setViewMode("list")}
            className="gap-2"
          >
            <ListTodo className="w-4 h-4" />
          </Button>
          <Button
            variant={viewMode === "kanban" ? "default" : "outline"}
            onClick={() => setViewMode("kanban")}
            className="gap-2"
          >
            <Kanban className="w-4 h-4" />
          </Button>
        </div>
      </div>

      {/* Content */}
      {loading ? (
        <div className="text-center py-12">
          <div className="animate-pulse">Loading tasks...</div>
        </div>
      ) : filteredTasks.length === 0 ? (
        <EmptyState
          icon={<ListTodo className="w-12 h-12 text-slate-400" />}
          title="No tasks found"
          description="Create your first task to get started with task management"
          action={{ label: "Create Task", onClick: () => setShowCreateModal(true) }}
        />
      ) : viewMode === "list" ? (
        <div className="space-y-2">
          {filteredTasks.map((task) => (
            <TaskCard key={task.id} task={task} onUpdated={fetchTasks} />
          ))}
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
          {Object.entries(groupedByStatus).map(([status, statusTasks]) => (
            <div key={status} className="bg-slate-100 dark:bg-slate-800 rounded-lg p-4">
              <h3 className="font-semibold text-slate-900 dark:text-white mb-4 capitalize">
                {status.replace("_", " ")} ({statusTasks.length})
              </h3>
              <div className="space-y-2">
                {statusTasks.map((task) => (
                  <TaskCard key={task.id} task={task} onUpdated={fetchTasks} compact />
                ))}
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Create Task Modal */}
      {showCreateModal && (
        <CreateTaskModal onClose={() => setShowCreateModal(false)} onTaskCreated={handleTaskCreated} />
      )}
    </div>
  )
}
