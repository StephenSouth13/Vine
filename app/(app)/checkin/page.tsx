"use client"

import { useEffect, useState } from "react"
import { getSupabaseClient } from "@/lib/supabase-client"
import type { Checkin, User } from "@/types/database"
import { Clock, LogIn, LogOut } from "lucide-react"
import { EmptyState } from "@/components/layout/empty-state"

export default function CheckinPage() {
  const [user, setUser] = useState<User | null>(null)
  const [checkins, setCheckins] = useState<Checkin[]>([])
  const [loading, setLoading] = useState(true)
  const [isCheckingIn, setIsCheckingIn] = useState(false)
  const [lastCheckinType, setLastCheckinType] = useState<"in" | "out" | null>(null)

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
      fetchCheckins(userData.id)
    }
  }

  const fetchCheckins = async (userId: string) => {
    const supabase = getSupabaseClient()
    setLoading(true)

    try {
      const { data, error } = await supabase
        .from("checkins")
        .select("*")
        .eq("user_id", userId)
        .order("ts", { ascending: false })
        .limit(20)

      if (error) throw error
      setCheckins(data || [])

      // Determine last check-in type
      if (data && data.length > 0) {
        setLastCheckinType(data[0].check_type)
      }
    } catch (error) {
      console.error("Error fetching check-ins:", error)
    } finally {
      setLoading(false)
    }
  }

  const handleCheckin = async (type: "in" | "out") => {
    if (!user) return

    setIsCheckingIn(true)
    const supabase = getSupabaseClient()

    try {
      const { error } = await supabase.from("checkins").insert({
        user_id: user.id,
        check_type: type,
        ts: new Date().toISOString(),
        metadata: {
          timezone: Intl.DateTimeFormat().resolvedOptions().timeZone,
        },
      })

      if (error) throw error

      setLastCheckinType(type)
      await fetchCheckins(user.id)
    } catch (error) {
      console.error("Error recording check-in:", error)
    } finally {
      setIsCheckingIn(false)
    }
  }

  if (loading || !user) {
    return (
      <div className="p-8">
        <div className="animate-pulse">Loading check-in data...</div>
      </div>
    )
  }

  const canCheckIn = lastCheckinType !== "in"
  const canCheckOut = lastCheckinType === "in"

  return (
    <div className="p-8 max-w-4xl">
      {/* Header */}
      <div className="mb-8">
        <h1 className="text-3xl font-bold text-slate-900 dark:text-white">Check-in / Check-out</h1>
        <p className="text-slate-600 dark:text-slate-400 mt-2">Track your work hours and attendance</p>
      </div>

      {/* Quick Actions */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-8">
        <button
          onClick={() => handleCheckin("in")}
          disabled={!canCheckIn || isCheckingIn}
          className={`p-8 rounded-xl border-2 text-center transition-all ${
            canCheckIn
              ? "bg-green-50 dark:bg-green-900 border-green-200 dark:border-green-700 hover:shadow-lg cursor-pointer"
              : "bg-slate-50 dark:bg-slate-700 border-slate-200 dark:border-slate-600 opacity-50 cursor-not-allowed"
          }`}
        >
          <LogIn className="w-12 h-12 mx-auto mb-3 text-green-600 dark:text-green-400" />
          <h3 className="text-lg font-semibold text-slate-900 dark:text-white mb-2">Check In</h3>
          <p className="text-sm text-slate-600 dark:text-slate-400">
            {isCheckingIn ? "Recording..." : "Start your shift"}
          </p>
        </button>

        <button
          onClick={() => handleCheckin("out")}
          disabled={!canCheckOut || isCheckingIn}
          className={`p-8 rounded-xl border-2 text-center transition-all ${
            canCheckOut
              ? "bg-red-50 dark:bg-red-900 border-red-200 dark:border-red-700 hover:shadow-lg cursor-pointer"
              : "bg-slate-50 dark:bg-slate-700 border-slate-200 dark:border-slate-600 opacity-50 cursor-not-allowed"
          }`}
        >
          <LogOut className="w-12 h-12 mx-auto mb-3 text-red-600 dark:text-red-400" />
          <h3 className="text-lg font-semibold text-slate-900 dark:text-white mb-2">Check Out</h3>
          <p className="text-sm text-slate-600 dark:text-slate-400">
            {isCheckingIn ? "Recording..." : "End your shift"}
          </p>
        </button>
      </div>

      {/* History */}
      <div className="bg-white dark:bg-slate-800 rounded-xl border border-slate-200 dark:border-slate-700 shadow-sm overflow-hidden">
        <div className="p-6 border-b border-slate-200 dark:border-slate-700">
          <h2 className="text-lg font-semibold text-slate-900 dark:text-white">Recent Check-ins</h2>
        </div>

        {checkins.length === 0 ? (
          <div className="p-8">
            <EmptyState
              icon={<Clock className="w-12 h-12 text-slate-400" />}
              title="No check-ins yet"
              description="Check in to start tracking your work hours"
            />
          </div>
        ) : (
          <div className="divide-y divide-slate-200 dark:divide-slate-700">
            {checkins.map((checkin) => (
              <div
                key={checkin.id}
                className="p-4 flex items-center justify-between hover:bg-slate-50 dark:hover:bg-slate-700 transition-colors"
              >
                <div className="flex items-center gap-4">
                  <div
                    className={`w-12 h-12 rounded-full flex items-center justify-center ${
                      checkin.check_type === "in" ? "bg-green-100 dark:bg-green-900" : "bg-red-100 dark:bg-red-900"
                    }`}
                  >
                    {checkin.check_type === "in" ? (
                      <LogIn
                        className={`w-6 h-6 ${
                          checkin.check_type === "in"
                            ? "text-green-600 dark:text-green-400"
                            : "text-red-600 dark:text-red-400"
                        }`}
                      />
                    ) : (
                      <LogOut
                        className={`w-6 h-6 ${
                          checkin.check_type === "in"
                            ? "text-green-600 dark:text-green-400"
                            : "text-red-600 dark:text-red-400"
                        }`}
                      />
                    )}
                  </div>
                  <div>
                    <p className="font-semibold text-slate-900 dark:text-white capitalize">
                      {checkin.check_type === "in" ? "Checked In" : "Checked Out"}
                    </p>
                    <p className="text-sm text-slate-600 dark:text-slate-400">
                      {new Date(checkin.ts).toLocaleString()}
                    </p>
                  </div>
                </div>
                {checkin.location && (
                  <span className="text-sm text-slate-600 dark:text-slate-400">{checkin.location}</span>
                )}
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  )
}
