"use client"

import type React from "react"

import { useState, useEffect } from "react"
import { useRouter } from "next/navigation"
import { Sidebar } from "@/components/layout/sidebar"
import { Topbar } from "@/components/layout/topbar"
import { getSupabaseClient } from "@/lib/supabase-client"
import type { User } from "@/types/database"

export default function AppLayout({
  children,
}: {
  children: React.ReactNode
}) {
  const router = useRouter()
  const [user, setUser] = useState<User | null>(null)
  const [sidebarOpen, setSidebarOpen] = useState(true)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    const initializeUser = async () => {
      const supabase = getSupabaseClient()
      const {
        data: { user: authUser },
      } = await supabase.auth.getUser()

      if (!authUser) {
        router.push("/auth/login")
        return
      }

      // Fetch user details
      const { data: userData, error } = await supabase.from("users").select("*").eq("email", authUser.email).single()

      if (error || !userData) {
        router.push("/auth/login")
        return
      }

      setUser(userData)
      setLoading(false)
    }

    initializeUser()
  }, [router])

  if (loading) {
    return (
      <div className="h-screen flex items-center justify-center">
        <div className="animate-pulse text-slate-600 dark:text-slate-400">Loading...</div>
      </div>
    )
  }

  if (!user) {
    return null
  }

  return (
    <div className="flex h-screen bg-white dark:bg-slate-950">
      {/* Sidebar */}
      <Sidebar isOpen={sidebarOpen} user={user} />

      {/* Main Content */}
      <div className="flex-1 flex flex-col overflow-hidden">
        {/* Topbar */}
        <Topbar onToggleSidebar={() => setSidebarOpen(!sidebarOpen)} user={user} />

        {/* Content */}
        <main className="flex-1 overflow-auto bg-slate-50 dark:bg-slate-900">{children}</main>
      </div>
    </div>
  )
}
