"use client"

import { useState } from "react"
import Link from "next/link"
import { usePathname } from "next/navigation"
import type { User } from "@/types/database"
import { LayoutDashboard, CheckSquare2, Clock, Calendar, Users, LogOut, Settings } from "lucide-react"
import { Button } from "@/components/ui/button"
import { getSupabaseClient } from "@/lib/supabase-client"
import { useRouter } from "next/navigation"

interface SidebarProps {
  isOpen: boolean
  user: User
}

const MENU_ITEMS = {
  admin: [
    { icon: LayoutDashboard, label: "Dashboard", href: "/dashboard" },
    { icon: Users, label: "Users", href: "/admin/users" },
    { icon: CheckSquare2, label: "Tasks", href: "/tasks" },
    { icon: Clock, label: "Check-in", href: "/checkin" },
    { icon: Calendar, label: "Meetings", href: "/meetings" },
  ],
  leader: [
    { icon: LayoutDashboard, label: "Dashboard", href: "/dashboard" },
    { icon: CheckSquare2, label: "Tasks", href: "/tasks" },
    { icon: Clock, label: "Check-in", href: "/checkin" },
    { icon: Calendar, label: "Meetings", href: "/meetings" },
  ],
  staff: [
    { icon: CheckSquare2, label: "Tasks", href: "/tasks" },
    { icon: Clock, label: "Check-in", href: "/checkin" },
    { icon: Calendar, label: "Meetings", href: "/meetings" },
  ],
}

export function Sidebar({ isOpen, user }: SidebarProps) {
  const pathname = usePathname()
  const router = useRouter()
  const [isLoggingOut, setIsLoggingOut] = useState(false)

  const menuItems = MENU_ITEMS[user.role as keyof typeof MENU_ITEMS] || []

  const handleLogout = async () => {
    setIsLoggingOut(true)
    const supabase = getSupabaseClient()
    await supabase.auth.signOut()
    router.push("/auth/login")
  }

  return (
    <aside
      className={`${
        isOpen ? "w-64" : "w-0"
      } transition-all duration-300 bg-white dark:bg-slate-800 border-r border-slate-200 dark:border-slate-700 flex flex-col overflow-hidden`}
    >
      {/* Logo */}
      <div className="p-6 border-b border-slate-200 dark:border-slate-700">
        <div className="flex items-center gap-2">
          <div className="w-8 h-8 bg-green-600 rounded-lg flex items-center justify-center text-white font-bold">V</div>
          <div className="flex-1">
            <h2 className="font-bold text-slate-900 dark:text-white">Vine CRM</h2>
            <p className="text-xs text-slate-500 dark:text-slate-400 capitalize">{user.role}</p>
          </div>
        </div>
      </div>

      {/* Navigation */}
      <nav className="flex-1 p-4 space-y-2 overflow-y-auto">
        {menuItems.map((item) => {
          const Icon = item.icon
          const isActive = pathname === item.href || pathname.startsWith(item.href)

          return (
            <Link
              key={item.href}
              href={item.href}
              className={`flex items-center gap-3 px-4 py-2.5 rounded-lg font-medium transition-all ${
                isActive
                  ? "bg-green-100 dark:bg-green-900 text-green-700 dark:text-green-300"
                  : "text-slate-600 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-700"
              }`}
            >
              <Icon className="w-5 h-5" />
              {item.label}
            </Link>
          )
        })}
      </nav>

      {/* Settings & Logout */}
      <div className="p-4 border-t border-slate-200 dark:border-slate-700 space-y-2">
        <Link
          href="/settings"
          className={`flex items-center gap-3 px-4 py-2.5 rounded-lg font-medium transition-all ${
            pathname === "/settings"
              ? "bg-green-100 dark:bg-green-900 text-green-700 dark:text-green-300"
              : "text-slate-600 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-700"
          }`}
        >
          <Settings className="w-5 h-5" />
          Settings
        </Link>
        <Button
          variant="ghost"
          className="w-full justify-start gap-3 text-slate-600 dark:text-slate-400 hover:bg-red-50 dark:hover:bg-red-900 hover:text-red-600 dark:hover:text-red-300"
          onClick={handleLogout}
          disabled={isLoggingOut}
        >
          <LogOut className="w-5 h-5" />
          {isLoggingOut ? "Logging out..." : "Logout"}
        </Button>
      </div>
    </aside>
  )
}
