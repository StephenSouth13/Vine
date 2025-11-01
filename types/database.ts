export type RoleEnum = "admin" | "leader" | "staff" | "pending"
export type PriorityEnum = "low" | "medium" | "high" | "critical"
export type TaskStatusEnum = "todo" | "in_progress" | "blocked" | "done" | "cancelled"
export type BookingStatusEnum = "pending" | "confirmed" | "cancelled"
export type CheckinTypeEnum = "in" | "out"

export interface User {
  id: string
  email: string
  username: string | null
  full_name: string | null
  role: RoleEnum
  disabled: boolean
  avatar_url: string | null
  metadata: Record<string, any>
  created_at: string
  updated_at: string
}

export interface Task {
  id: string
  title: string
  description: string | null
  module: string | null
  sub_module: string | null
  feature: string | null
  priority: PriorityEnum
  status: TaskStatusEnum
  creator_id: string | null
  assignee_id: string | null
  team_id: string | null
  due_date: string | null
  metadata: Record<string, any>
  created_at: string
  updated_at: string
}

export interface Checkin {
  id: string
  user_id: string
  check_type: CheckinTypeEnum
  ts: string
  location: string | null
  metadata: Record<string, any>
}

export interface MeetingRoom {
  id: string
  name: string
  capacity: number
  location: string | null
  resources: string[]
  active: boolean
  metadata: Record<string, any>
  created_at: string
}

export interface RoomBooking {
  id: string
  room_id: string
  organizer_id: string | null
  attendees: string[]
  time_range: any // tstzrange from Postgres
  title: string | null
  description: string | null
  status: BookingStatusEnum
  created_at: string
  updated_at: string
}

export interface LeaveRequest {
  id: string
  user_id: string
  leave_type: string | null
  start_date: string
  end_date: string
  days: number
  reason: string | null
  status: string
  approver_id: string | null
  created_at: string
  updated_at: string
}

export interface Team {
  id: string
  name: string
  org_unit_id: string | null
  lead_user_id: string | null
  created_at: string
}

export interface OrgUnit {
  id: string
  name: string
  parent_id: string | null
  metadata: Record<string, any>
  created_at: string
}
