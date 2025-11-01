"use client"

import { useEffect, useState } from "react"
import { getSupabaseClient } from "@/lib/supabase-client"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import type { User } from "@/types/database"
import { Save } from "lucide-react"

export default function SettingsPage() {
  const [user, setUser] = useState<User | null>(null)
  const [formData, setFormData] = useState({
    fullName: "",
    username: "",
  })
  const [saving, setSaving] = useState(false)
  const [message, setMessage] = useState("")

  useEffect(() => {
    const fetchUser = async () => {
      const supabase = getSupabaseClient()
      const {
        data: { user: authUser },
      } = await supabase.auth.getUser()

      if (!authUser) return

      const { data: userData } = await supabase.from("users").select("*").eq("email", authUser.email).single()

      if (userData) {
        setUser(userData)
        setFormData({
          fullName: userData.full_name || "",
          username: userData.username || "",
        })
      }
    }

    fetchUser()
  }, [])

  const handleSave = async () => {
    if (!user) return

    setSaving(true)
    setMessage("")

    try {
      const supabase = getSupabaseClient()
      const { error } = await supabase
        .from("users")
        .update({
          full_name: formData.fullName,
          username: formData.username,
        })
        .eq("id", user.id)

      if (error) {
        setMessage(`Error: ${error.message}`)
        return
      }

      setMessage("Settings saved successfully!")
      setTimeout(() => setMessage(""), 3000)
    } catch (error) {
      setMessage("An error occurred while saving")
    } finally {
      setSaving(false)
    }
  }

  return (
    <div className="p-8 max-w-2xl">
      {/* Header */}
      <div className="mb-8">
        <h1 className="text-3xl font-bold text-slate-900 dark:text-white">Settings</h1>
        <p className="text-slate-600 dark:text-slate-400 mt-2">Manage your account and preferences</p>
      </div>

      {/* Profile Section */}
      <div className="bg-white dark:bg-slate-800 rounded-xl p-6 border border-slate-200 dark:border-slate-700 shadow-sm mb-6">
        <h2 className="text-lg font-semibold text-slate-900 dark:text-white mb-6">Profile Information</h2>

        <div className="space-y-6">
          <div>
            <label className="block text-sm font-medium text-slate-900 dark:text-white mb-2">Email</label>
            <Input disabled value={user?.email || ""} className="bg-slate-100 dark:bg-slate-700" />
            <p className="text-xs text-slate-600 dark:text-slate-400 mt-1">Email cannot be changed</p>
          </div>

          <div>
            <label className="block text-sm font-medium text-slate-900 dark:text-white mb-2">Full Name</label>
            <Input
              value={formData.fullName}
              onChange={(e) => setFormData({ ...formData, fullName: e.target.value })}
              placeholder="Your full name"
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-slate-900 dark:text-white mb-2">Username</label>
            <Input
              value={formData.username}
              onChange={(e) => setFormData({ ...formData, username: e.target.value })}
              placeholder="Your username"
            />
          </div>

          {message && (
            <div
              className={`text-sm p-3 rounded-lg ${
                message.includes("Error")
                  ? "bg-red-50 dark:bg-red-950 text-red-700 dark:text-red-300"
                  : "bg-green-50 dark:bg-green-950 text-green-700 dark:text-green-300"
              }`}
            >
              {message}
            </div>
          )}

          <Button onClick={handleSave} disabled={saving} className="gap-2">
            <Save className="w-4 h-4" />
            {saving ? "Saving..." : "Save Changes"}
          </Button>
        </div>
      </div>

      {/* Account Info */}
      <div className="bg-white dark:bg-slate-800 rounded-xl p-6 border border-slate-200 dark:border-slate-700 shadow-sm">
        <h2 className="text-lg font-semibold text-slate-900 dark:text-white mb-6">Account Information</h2>
        <div className="space-y-4">
          <div className="flex justify-between items-center pb-4 border-b border-slate-200 dark:border-slate-700">
            <span className="text-slate-600 dark:text-slate-400">Role</span>
            <span className="font-semibold text-slate-900 dark:text-white capitalize">{user?.role}</span>
          </div>
          <div className="flex justify-between items-center pb-4 border-b border-slate-200 dark:border-slate-700">
            <span className="text-slate-600 dark:text-slate-400">Account Status</span>
            <span className="font-semibold text-green-600 dark:text-green-400">Active</span>
          </div>
          <div className="flex justify-between items-center">
            <span className="text-slate-600 dark:text-slate-400">Member Since</span>
            <span className="font-semibold text-slate-900 dark:text-white">
              {user?.created_at ? new Date(user.created_at).toLocaleDateString() : "N/A"}
            </span>
          </div>
        </div>
      </div>
    </div>
  )
}
