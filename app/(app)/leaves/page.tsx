"use client"

import { useEffect, useState } from "react"
import { getSupabaseClient } from "@/lib/supabase-client"
import { Button } from "@/components/ui/button"
import type { LeaveRequest, User } from "@/types/database"
import { Plus, Calendar } from "lucide-react"
import { CreateLeaveModal } from "@/components/leaves/create-leave-modal"
import { EmptyState } from "@/components/layout/empty-state"

export default function LeavesPage() {
  const [user, setUser] = useState<User | null>(null)
  const [leaves, setLeaves] = useState<LeaveRequest[]>([])
  const [loading, setLoading] = useState(true)
  const [showCreateModal, setShowCreateModal] = useState(false)

  useEffect(() => {
    initializeUser()
  }, [])

  const initializeUser = async () => {
    const supabase = getSupabaseClient()
    const {
      data: { user: authUser },
    } = await supabase.auth.getUser()

    if (!authUser) return

    const { data: userData } = await supabase.from("users").select("*").eq("email", authUser.email).single()

    if (userData) {
      setUser(userData)
      fetchLeaves(userData.id)
    }
  }

  const fetchLeaves = async (userId: string) => {
    const supabase = getSupabaseClient()
    setLoading(true)

    try {
      const { data, error } = await supabase
        .from("leave_requests")
        .select("*")
        .eq("user_id", userId)
        .order("start_date", { ascending: false })

      if (error) throw error
      setLeaves(data || [])
    } catch (error) {
      console.error("Error fetching leaves:", error)
    } finally {
      setLoading(false)
    }
  }

  const handleLeaveCreated = () => {
    setShowCreateModal(false)
    if (user) {
      fetchLeaves(user.id)
    }
  }

  const getStatusBadge = (status: string) => {
    const colors = {
      pending: "bg-yellow-100 dark:bg-yellow-900 text-yellow-700 dark:text-yellow-300",
      approved: "bg-green-100 dark:bg-green-900 text-green-700 dark:text-green-300",
      rejected: "bg-red-100 dark:bg-red-900 text-red-700 dark:text-red-300",
    }
    return colors[status as keyof typeof colors] || colors.pending
  }

  return (
    <div className="p-8 max-w-4xl">
      {/* Header */}
      <div className="flex items-center justify-between mb-8">
        <div>
          <h1 className="text-3xl font-bold text-slate-900 dark:text-white">Leave Requests</h1>
          <p className="text-slate-600 dark:text-slate-400 mt-2">Manage your time off</p>
        </div>
        <Button onClick={() => setShowCreateModal(true)} className="gap-2">
          <Plus className="w-4 h-4" />
          Request Leave
        </Button>
      </div>

      {/* Requests List */}
      {loading ? (
        <div className="text-center py-12">
          <div className="animate-pulse">Loading leave requests...</div>
        </div>
      ) : leaves.length === 0 ? (
        <EmptyState
          icon={<Calendar className="w-12 h-12 text-slate-400" />}
          title="No leave requests"
          description="Submit your first leave request to plan your time off"
          action={{ label: "Request Leave", onClick: () => setShowCreateModal(true) }}
        />
      ) : (
        <div className="space-y-4">
          {leaves.map((leave) => (
            <div
              key={leave.id}
              className="bg-white dark:bg-slate-800 rounded-lg border border-slate-200 dark:border-slate-700 p-6"
            >
              <div className="flex items-start justify-between mb-4">
                <div>
                  <h3 className="font-semibold text-slate-900 dark:text-white">
                    {leave.leave_type || "Leave Request"}
                  </h3>
                  <p className="text-sm text-slate-600 dark:text-slate-400 mt-1">
                    {new Date(leave.start_date).toLocaleDateString()} - {new Date(leave.end_date).toLocaleDateString()}
                  </p>
                </div>
                <span className={`text-xs font-semibold px-3 py-1 rounded-full ${getStatusBadge(leave.status)}`}>
                  {leave.status}
                </span>
              </div>

              <div className="grid grid-cols-2 gap-4 text-sm text-slate-600 dark:text-slate-400 mb-4">
                <div>
                  <p className="text-xs font-medium text-slate-500 dark:text-slate-400 mb-1">Duration</p>
                  <p className="font-semibold text-slate-900 dark:text-white">{leave.days} days</p>
                </div>
                <div>
                  <p className="text-xs font-medium text-slate-500 dark:text-slate-400 mb-1">Reason</p>
                  <p className="font-semibold text-slate-900 dark:text-white">{leave.reason || "Not specified"}</p>
                </div>
              </div>

              {leave.status === "rejected" && (
                <p className="text-sm text-red-600 dark:text-red-400 italic">Request was rejected</p>
              )}
            </div>
          ))}
        </div>
      )}

      {/* Create Leave Modal */}
      {showCreateModal && (
        <CreateLeaveModal onClose={() => setShowCreateModal(false)} onLeaveCreated={handleLeaveCreated} />
      )}
    </div>
  )
}
