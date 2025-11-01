"use client"

import { useEffect, useState } from "react"
import { getSupabaseClient } from "@/lib/supabase-client"
import { Button } from "@/components/ui/button"
import type { MeetingRoom } from "@/types/database"
import { Calendar, Users } from "lucide-react"
import { BookRoomModal } from "@/components/meetings/book-room-modal"
import { EmptyState } from "@/components/layout/empty-state"

export default function MeetingsPage() {
  const [rooms, setRooms] = useState<MeetingRoom[]>([])
  const [loading, setLoading] = useState(true)
  const [selectedRoom, setSelectedRoom] = useState<MeetingRoom | null>(null)
  const [showBookModal, setShowBookModal] = useState(false)

  useEffect(() => {
    fetchRooms()
  }, [])

  const fetchRooms = async () => {
    const supabase = getSupabaseClient()
    setLoading(true)

    try {
      const { data, error } = await supabase.from("meeting_rooms").select("*").eq("active", true).order("name")

      if (error) throw error
      setRooms(data || [])
    } catch (error) {
      console.error("Error fetching rooms:", error)
    } finally {
      setLoading(false)
    }
  }

  const handleBookRoom = (room: MeetingRoom) => {
    setSelectedRoom(room)
    setShowBookModal(true)
  }

  return (
    <div className="p-8">
      {/* Header */}
      <div className="flex items-center justify-between mb-8">
        <div>
          <h1 className="text-3xl font-bold text-slate-900 dark:text-white">Meeting Rooms</h1>
          <p className="text-slate-600 dark:text-slate-400 mt-2">Book conference rooms and spaces</p>
        </div>
      </div>

      {/* Rooms Grid */}
      {loading ? (
        <div className="text-center py-12">
          <div className="animate-pulse">Loading meeting rooms...</div>
        </div>
      ) : rooms.length === 0 ? (
        <EmptyState
          icon={<Calendar className="w-12 h-12 text-slate-400" />}
          title="No meeting rooms available"
          description="No active meeting rooms are available at the moment"
        />
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {rooms.map((room) => (
            <div
              key={room.id}
              className="bg-white dark:bg-slate-800 rounded-xl border border-slate-200 dark:border-slate-700 p-6 hover:shadow-lg transition-shadow"
            >
              <h3 className="text-lg font-semibold text-slate-900 dark:text-white mb-2">{room.name}</h3>
              <p className="text-sm text-slate-600 dark:text-slate-400 mb-4">{room.location}</p>

              <div className="space-y-3 mb-6">
                <div className="flex items-center gap-2 text-sm text-slate-600 dark:text-slate-400">
                  <Users className="w-4 h-4" />
                  <span>Capacity: {room.capacity} people</span>
                </div>
                {room.resources && room.resources.length > 0 && (
                  <div className="flex flex-wrap gap-2">
                    {room.resources.map((resource) => (
                      <span
                        key={resource}
                        className="text-xs px-2 py-1 bg-blue-100 dark:bg-blue-900 text-blue-700 dark:text-blue-300 rounded"
                      >
                        {resource}
                      </span>
                    ))}
                  </div>
                )}
              </div>

              <Button onClick={() => handleBookRoom(room)} className="w-full gap-2">
                <Calendar className="w-4 h-4" />
                Book Room
              </Button>
            </div>
          ))}
        </div>
      )}

      {/* Book Room Modal */}
      {showBookModal && selectedRoom && (
        <BookRoomModal
          room={selectedRoom}
          onClose={() => {
            setShowBookModal(false)
            setSelectedRoom(null)
          }}
          onBookingCreated={fetchRooms}
        />
      )}
    </div>
  )
}
