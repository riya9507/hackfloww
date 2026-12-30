export type EventMode = 'online' | 'offline' | 'hybrid'

export type EventRecord = {
  id: string
  title: string
  slug: string
  tagline: string
  description: string
  theme: string
  mode: EventMode
  location: string
  start_date: string
  end_date: string
  registration_deadline: string
  min_team_size: number
  max_team_size: number
  prize_pool: string
  capacity: number
  status: 'draft' | 'published' | 'archived'
  created_at: string
  updated_at?: string
  registered_count?: number
  spots_left?: number
  registration_open?: boolean
  team_count?: number
}

export type Profile = {
  id: string
  full_name: string
  email: string
  college: string
  created_at?: string
}

export type RegistrationRecord = {
  id: string
  user_id: string
  event_id: string
  full_name: string
  email: string
  phone: string
  college: string
  year_of_study: string
  skills: string[]
  experience_level: 'beginner' | 'intermediate' | 'advanced'
  status: 'confirmed' | 'waitlisted' | 'cancelled'
  created_at: string
  event?: EventRecord
}

export type TeamMember = {
  user_id: string
  role: 'leader' | 'member'
  joined_at: string
  profile: {
    full_name: string
    email: string
    college: string
  } | null
}

export type TeamRecord = {
  id: string
  event_id: string
  name: string
  description: string
  invite_code: string
  leader_id: string
  max_members: number
  created_at: string
  event?: EventRecord
  members: TeamMember[]
  member_count: number
  is_leader: boolean
}

export type MeResponse = {
  user: {
    id: string
    email: string | null
  }
  profile: Profile
}