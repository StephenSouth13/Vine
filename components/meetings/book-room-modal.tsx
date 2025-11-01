"use client"

import type React from "react"

import { useState } from "react"
import { getSupabaseClient } from "@/lib/supabase-client"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import type { MeetingRoom } from "@/types/database"
import { X, Loader2 } from "lucide-react"

interface BookRoomModalProps {
  room: MeetingRoom
  onClose: () => void
  onBookingCreated: () => void
}

export function BookRoomModal({ room, onClose, onBookingCreated }: BookRoomModalProps) {
  const [formData, setFormData] = useState({
    title: "",
    date: "",
    startTime: "",
    endTime: "",
    description: "",
  })
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState("")

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setLoading(true)
    setError("")

    try {
      if (!formData.date || !formData.startTime || !formData.endTime) {
        throw new Error("Please fill in all required fields")
      }

      const supabase = getSupabaseClient()
      const {
        data: { user },
      } = await supabase.auth.getUser()

      if (!user) throw new Error("Not authenticated")

      // Get organizer ID
      const { data: userData } = await supabase.from("users").select("id").eq("email", user.email).single()

      if (!userData) throw new Error("User not found")

      // Create time range
      const startDateTime = new Date(`${formData.date}T${formData.startTime}`)
      const endDateTime = new Date(`${formData.date}T${formData.endTime}`)

      if (endDateTime <= startDateTime) {
        throw new Error("End time must be after start time")
      }

      // Check for conflicts
      const { data: existingBookings } = await supabase
        .from("room_bookings")
        .select("*")
        .eq("room_id", room.id)
        .eq("status", "confirmed")

      const hasConflict = existingBookings?.some((booking) => {
        const bookingStart = new Date(booking.time_range.split(",")[0].replace("[", "")).getTime()
        const bookingEnd = new Date(booking.time_range.split(",")[1].replace("]", "")).getTime()
        const newStart = startDateTime.getTime()
        const newEnd = endDateTime.getTime()
        return newStart < bookingEnd && newEnd > bookingStart
      })

      if (hasConflict) {
        throw new Error("This room has a conflict during the selected time")
      }

      const { error: insertError } = await supabase.from("room_bookings").insert({
        room_id: room.id,
        organizer_id: userData.id,
        title: formData.title,
        description: formData.description,
        time_range: `[${startDateTime.toISOString()},${endDateTime.toISOString()})`,
        status: "confirmed",
      })

      if (insertError) throw insertError

      onBookingCreated()
      onClose()
    } catch (err: any) {
      setError(err.message || "Failed to book room")
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
      <div className="bg-white dark:bg-slate-800 rounded-lg shadow-lg w-full max-w-md">
        {/* Header */}
        <div className="flex items-center justify-between p-6 border-b border-slate-200 dark:border-slate-700">
          <h2 className="text-lg font-semibold text-slate-900 dark:text-white">Book {room.name}</h2>
          <button
            onClick={onClose}
            className="text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Form */}
        <form onSubmit={handleSubmit} className="p-6 space-y-4">
          {error && (
            <div className="bg-red-50 dark:bg-red-950 border border-red-200 dark:border-red-800 rounded p-3 text-sm text-red-700 dark:text-red-300">
              {error}
            </div>
          )}

          <div>
            <label className="block text-sm font-medium text-slate-900 dark:text-white mb-2">Meeting Title</label>
            <Input
              value={formData.title}
              onChange={(e) => setFormData({ ...formData, title: e.target.value })}
              placeholder="Team Standup"
              required
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-slate-900 dark:text-white mb-2">Date</label>
            <Input
              type="date"
              value={formData.date}
              onChange={(e) => setFormData({ ...formData, date: e.target.value })}
              required
            />
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-slate-900 dark:text-white mb-2">Start Time</label>
              <Input
                type="time"
                value={formData.startTime}
                onChange={(e) => setFormData({ ...formData, startTime: e.target.value })}
                required
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-slate-900 dark:text-white mb-2">End Time</label>
              <Input
                type="time"
                value={formData.endTime}
                onChange={(e) => setFormData({ ...formData, endTime: e.target.value })}
                required
              />
            </div>
          </div>

          <div>
            <label className="block text-sm font-medium text-slate-900 dark:text-white mb-2">Description</label>
            <textarea
              value={formData.description}
              onChange={(e) => setFormData({ ...formData, description: e.target.value })}
              placeholder="Meeting details"
              className="w-full px-4 py-2 border border-slate-200 dark:border-slate-700 rounded-lg bg-white dark:bg-slate-700 text-slate-900 dark:text-white"
              rows={2}
            />
          </div>

          {/* Actions */}
          <div className="flex gap-3 justify-end pt-4">
            <Button variant="outline" onClick={onClose} disabled={loading}>
              Cancel
            </Button>
            <Button type="submit" disabled={loading}>
              {loading ? (
                <>
                  <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                  Booking...
                </>
              ) : (
                "Confirm Booking"
              )}
            </Button>
          </div>
        </form>
      </div>
    </div>
  )
}
