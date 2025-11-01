"use client"

import { useEffect, useState } from "react"
import { getSupabaseClient } from "@/lib/supabase-client"
import { StatCard } from "@/components/layout/stat-card"
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, BarChart, Bar } from "recharts"
import { Users, CheckSquare2, Calendar, Clock, TrendingUp } from "lucide-react"

interface DashboardStats {
  totalUsers: number
  openTasks: number
  upcomingMeetings: number
  todayCheckIns: number
}

export default function DashboardPage() {
  const [stats, setStats] = useState<DashboardStats>({
    totalUsers: 0,
    openTasks: 0,
    upcomingMeetings: 0,
    todayCheckIns: 0,
  })
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    const fetchStats = async () => {
      const supabase = getSupabaseClient()

      try {
        // Get total users
        const { data: users } = await supabase.from("users").select("id", { count: "exact" }).eq("disabled", false)

        // Get open tasks
        const { data: tasks } = await supabase
          .from("tasks")
          .select("id", { count: "exact" })
          .in("status", ["todo", "in_progress"])

        // Get upcoming meetings
        const { data: meetings } = await supabase
          .from("room_bookings")
          .select("id", { count: "exact" })
          .eq("status", "confirmed")
          .gte("time_range", new Date().toISOString())

        // Get today's check-ins
        const today = new Date()
        today.setHours(0, 0, 0, 0)
        const { data: checkins } = await supabase
          .from("checkins")
          .select("id", { count: "exact" })
          .gte("ts", today.toISOString())

        setStats({
          totalUsers: users?.length || 0,
          openTasks: tasks?.length || 0,
          upcomingMeetings: meetings?.length || 0,
          todayCheckIns: checkins?.length || 0,
        })
      } catch (error) {
        console.error("Error fetching dashboard stats:", error)
      } finally {
        setLoading(false)
      }
    }

    fetchStats()
  }, [])

  const chartData = [
    { name: "Mon", value: 240 },
    { name: "Tue", value: 221 },
    { name: "Wed", value: 229 },
    { name: "Thu", value: 200 },
    { name: "Fri", value: 250 },
    { name: "Sat", value: 210 },
    { name: "Sun", value: 290 },
  ]

  const taskDistribution = [
    { name: "Todo", value: 45 },
    { name: "In Progress", value: 28 },
    { name: "Done", value: 67 },
  ]

  return (
    <div className="p-8">
      {/* Header */}
      <div className="mb-8">
        <h1 className="text-3xl font-bold text-slate-900 dark:text-white">Dashboard</h1>
        <p className="text-slate-600 dark:text-slate-400 mt-2">Welcome back! Here's your business overview.</p>
      </div>

      {/* Stats Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
        <StatCard
          title="Total Users"
          value={stats.totalUsers}
          icon={<Users className="w-6 h-6" />}
          trend="+12% this month"
          trendUp
        />
        <StatCard
          title="Open Tasks"
          value={stats.openTasks}
          icon={<CheckSquare2 className="w-6 h-6" />}
          trend="-5% from last week"
          trendUp={false}
        />
        <StatCard
          title="Upcoming Meetings"
          value={stats.upcomingMeetings}
          icon={<Calendar className="w-6 h-6" />}
          trend="Next 7 days"
        />
        <StatCard
          title="Today's Check-ins"
          value={stats.todayCheckIns}
          icon={<Clock className="w-6 h-6" />}
          trend="Current shift"
        />
      </div>

      {/* Charts */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Check-ins Trend */}
        <div className="bg-white dark:bg-slate-800 rounded-xl p-6 border border-slate-200 dark:border-slate-700 shadow-sm">
          <h2 className="text-lg font-semibold text-slate-900 dark:text-white mb-4">Check-ins by Day</h2>
          <ResponsiveContainer width="100%" height={300}>
            <LineChart data={chartData}>
              <CartesianGrid strokeDasharray="3 3" stroke="var(--color-slate-200)" />
              <XAxis stroke="var(--color-slate-600)" />
              <YAxis stroke="var(--color-slate-600)" />
              <Tooltip />
              <Line type="monotone" dataKey="value" stroke="#16a34a" strokeWidth={2} dot={{ fill: "#16a34a", r: 4 }} />
            </LineChart>
          </ResponsiveContainer>
        </div>

        {/* Task Distribution */}
        <div className="bg-white dark:bg-slate-800 rounded-xl p-6 border border-slate-200 dark:border-slate-700 shadow-sm">
          <h2 className="text-lg font-semibold text-slate-900 dark:text-white mb-4">Task Distribution</h2>
          <ResponsiveContainer width="100%" height={300}>
            <BarChart data={taskDistribution}>
              <CartesianGrid strokeDasharray="3 3" stroke="var(--color-slate-200)" />
              <XAxis stroke="var(--color-slate-600)" />
              <YAxis stroke="var(--color-slate-600)" />
              <Tooltip />
              <Bar dataKey="value" fill="#16a34a" radius={[8, 8, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </div>
      </div>

      {/* Activity Feed */}
      <div className="mt-8 bg-white dark:bg-slate-800 rounded-xl p-6 border border-slate-200 dark:border-slate-700 shadow-sm">
        <h2 className="text-lg font-semibold text-slate-900 dark:text-white mb-4">Recent Activity</h2>
        <div className="space-y-4">
          {[1, 2, 3, 4, 5].map((i) => (
            <div
              key={i}
              className="flex items-center gap-4 pb-4 border-b border-slate-200 dark:border-slate-700 last:border-0"
            >
              <div className="w-2 h-2 bg-green-600 rounded-full flex-shrink-0 mt-1" />
              <div className="flex-1">
                <p className="text-sm font-medium text-slate-900 dark:text-white">User activity #{i}</p>
                <p className="text-xs text-slate-600 dark:text-slate-400">
                  {i} hour{i > 1 ? "s" : ""} ago
                </p>
              </div>
              <TrendingUp className="w-4 h-4 text-slate-400" />
            </div>
          ))}
        </div>
      </div>
    </div>
  )
}
