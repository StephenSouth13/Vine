"use client"

import { useEffect, useState } from "react"
import { getSupabaseClient } from "@/lib/supabase-client"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import type { User } from "@/types/database"
import { Search, XCircle, Users } from "lucide-react"
import { EmptyState } from "@/components/layout/empty-state"

export default function AdminUsersPage() {
  const [users, setUsers] = useState<User[]>([])
  const [filteredUsers, setFilteredUsers] = useState<User[]>([])
  const [loading, setLoading] = useState(true)
  const [searchQuery, setSearchQuery] = useState("")
  const [roleFilter, setRoleFilter] = useState<string>("all")
  const [updating, setUpdating] = useState<string | null>(null)

  useEffect(() => {
    fetchUsers()
  }, [])

  const fetchUsers = async () => {
    const supabase = getSupabaseClient()
    setLoading(true)

    try {
      const { data, error } = await supabase.from("users").select("*").order("created_at", { ascending: false })

      if (error) throw error
      setUsers(data || [])
    } catch (error) {
      console.error("Error fetching users:", error)
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    let filtered = users

    // Apply role filter
    if (roleFilter !== "all") {
      filtered = filtered.filter((u) => u.role === roleFilter)
    }

    // Apply search filter
    if (searchQuery) {
      filtered = filtered.filter(
        (u) =>
          u.full_name?.toLowerCase().includes(searchQuery.toLowerCase()) ||
          u.email.toLowerCase().includes(searchQuery.toLowerCase()) ||
          u.username?.toLowerCase().includes(searchQuery.toLowerCase()),
      )
    }

    setFilteredUsers(filtered)
  }, [users, roleFilter, searchQuery])

  const handleApprove = async (userId: string, newRole: string) => {
    setUpdating(userId)

    try {
      const supabase = getSupabaseClient()
      const { error } = await supabase.from("users").update({ role: newRole }).eq("id", userId)

      if (error) throw error
      await fetchUsers()
    } catch (error) {
      console.error("Error updating user:", error)
    } finally {
      setUpdating(null)
    }
  }

  const handleReject = async (userId: string) => {
    setUpdating(userId)

    try {
      const supabase = getSupabaseClient()
      const { error } = await supabase.from("users").update({ disabled: true, role: "pending" }).eq("id", userId)

      if (error) throw error
      await fetchUsers()
    } catch (error) {
      console.error("Error rejecting user:", error)
    } finally {
      setUpdating(null)
    }
  }

  const getRoleColor = (role: string) => {
    const colors = {
      admin: "bg-red-100 dark:bg-red-900 text-red-700 dark:text-red-300",
      leader: "bg-blue-100 dark:bg-blue-900 text-blue-700 dark:text-blue-300",
      staff: "bg-green-100 dark:bg-green-900 text-green-700 dark:text-green-300",
      pending: "bg-yellow-100 dark:bg-yellow-900 text-yellow-700 dark:text-yellow-300",
    }
    return colors[role as keyof typeof colors] || colors.pending
  }

  return (
    <div className="p-8">
      {/* Header */}
      <div className="mb-8">
        <h1 className="text-3xl font-bold text-slate-900 dark:text-white">User Management</h1>
        <p className="text-slate-600 dark:text-slate-400 mt-2">Manage user accounts and roles</p>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4 mb-8">
        <div className="bg-white dark:bg-slate-800 rounded-lg p-4 border border-slate-200 dark:border-slate-700">
          <p className="text-sm text-slate-600 dark:text-slate-400">Total Users</p>
          <p className="text-2xl font-bold text-slate-900 dark:text-white mt-1">{users.length}</p>
        </div>
        <div className="bg-white dark:bg-slate-800 rounded-lg p-4 border border-slate-200 dark:border-slate-700">
          <p className="text-sm text-slate-600 dark:text-slate-400">Pending Approval</p>
          <p className="text-2xl font-bold text-yellow-600 dark:text-yellow-400 mt-1">
            {users.filter((u) => u.role === "pending").length}
          </p>
        </div>
        <div className="bg-white dark:bg-slate-800 rounded-lg p-4 border border-slate-200 dark:border-slate-700">
          <p className="text-sm text-slate-600 dark:text-slate-400">Admins</p>
          <p className="text-2xl font-bold text-red-600 dark:text-red-400 mt-1">
            {users.filter((u) => u.role === "admin").length}
          </p>
        </div>
        <div className="bg-white dark:bg-slate-800 rounded-lg p-4 border border-slate-200 dark:border-slate-700">
          <p className="text-sm text-slate-600 dark:text-slate-400">Disabled</p>
          <p className="text-2xl font-bold text-red-600 dark:text-red-400 mt-1">
            {users.filter((u) => u.disabled).length}
          </p>
        </div>
      </div>

      {/* Controls */}
      <div className="flex flex-col md:flex-row gap-4 mb-6">
        <div className="flex-1 relative">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
          <Input
            placeholder="Search by name, email, or username..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="pl-10"
          />
        </div>
        <select
          value={roleFilter}
          onChange={(e) => setRoleFilter(e.target.value)}
          className="px-4 py-2 border border-slate-200 dark:border-slate-700 rounded-lg bg-white dark:bg-slate-800 text-slate-900 dark:text-white"
        >
          <option value="all">All Roles</option>
          <option value="pending">Pending</option>
          <option value="admin">Admin</option>
          <option value="leader">Leader</option>
          <option value="staff">Staff</option>
        </select>
      </div>

      {/* Users Table */}
      {loading ? (
        <div className="text-center py-12">
          <div className="animate-pulse">Loading users...</div>
        </div>
      ) : filteredUsers.length === 0 ? (
        <EmptyState
          icon={<Users className="w-12 h-12 text-slate-400" />}
          title="No users found"
          description="No users match your search criteria"
        />
      ) : (
        <div className="bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-lg overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead className="bg-slate-50 dark:bg-slate-700 border-b border-slate-200 dark:border-slate-600">
                <tr>
                  <th className="px-6 py-3 text-left font-semibold text-slate-900 dark:text-white">Name</th>
                  <th className="px-6 py-3 text-left font-semibold text-slate-900 dark:text-white">Email</th>
                  <th className="px-6 py-3 text-left font-semibold text-slate-900 dark:text-white">Role</th>
                  <th className="px-6 py-3 text-left font-semibold text-slate-900 dark:text-white">Status</th>
                  <th className="px-6 py-3 text-left font-semibold text-slate-900 dark:text-white">Joined</th>
                  <th className="px-6 py-3 text-right font-semibold text-slate-900 dark:text-white">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-200 dark:divide-slate-700">
                {filteredUsers.map((user) => (
                  <tr key={user.id} className="hover:bg-slate-50 dark:hover:bg-slate-700 transition-colors">
                    <td className="px-6 py-4">
                      <div>
                        <p className="font-medium text-slate-900 dark:text-white">
                          {user.full_name || user.username || "N/A"}
                        </p>
                      </div>
                    </td>
                    <td className="px-6 py-4 text-slate-600 dark:text-slate-400">{user.email}</td>
                    <td className="px-6 py-4">
                      <span className={`text-xs font-semibold px-3 py-1 rounded-full ${getRoleColor(user.role)}`}>
                        {user.role}
                      </span>
                    </td>
                    <td className="px-6 py-4">
                      <span
                        className={`text-xs font-semibold px-3 py-1 rounded-full ${
                          user.disabled
                            ? "bg-red-100 dark:bg-red-900 text-red-700 dark:text-red-300"
                            : "bg-green-100 dark:bg-green-900 text-green-700 dark:text-green-300"
                        }`}
                      >
                        {user.disabled ? "Disabled" : "Active"}
                      </span>
                    </td>
                    <td className="px-6 py-4 text-slate-600 dark:text-slate-400 text-sm">
                      {new Date(user.created_at).toLocaleDateString()}
                    </td>
                    <td className="px-6 py-4 text-right">
                      <div className="flex gap-2 justify-end flex-wrap">
                        {user.role === "pending" && (
                          <>
                            <select
                              value="staff"
                              onChange={(e) => handleApprove(user.id, e.target.value)}
                              disabled={updating === user.id}
                              className="text-xs px-2 py-1 border border-green-200 dark:border-green-700 rounded bg-green-50 dark:bg-green-900 text-green-700 dark:text-green-300"
                            >
                              <option value="">Approve as...</option>
                              <option value="staff">Staff</option>
                              <option value="leader">Leader</option>
                              <option value="admin">Admin</option>
                            </select>
                            <Button
                              size="sm"
                              variant="outline"
                              onClick={() => handleReject(user.id)}
                              disabled={updating === user.id}
                              className="text-xs"
                            >
                              <XCircle className="w-3 h-3 mr-1" />
                              Reject
                            </Button>
                          </>
                        )}
                        {user.role !== "pending" && (
                          <select
                            value={user.role}
                            onChange={(e) => handleApprove(user.id, e.target.value)}
                            disabled={updating === user.id}
                            className="text-xs px-2 py-1 border border-slate-200 dark:border-slate-700 rounded bg-white dark:bg-slate-700 text-slate-900 dark:text-white"
                          >
                            <option value="staff">Staff</option>
                            <option value="leader">Leader</option>
                            <option value="admin">Admin</option>
                          </select>
                        )}
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  )
}
