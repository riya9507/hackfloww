import type { SupabaseClient } from '@supabase/supabase-js'
import type { TeamMember, TeamRecord } from '@/lib/types'

function normalizeMember(row: {
  user_id: string
  role: string
  joined_at: string
  profile: unknown
}): TeamMember {
  const rawProfile = Array.isArray(row.profile) ? row.profile[0] : row.profile
  const profile = rawProfile
    ? {
        full_name: String((rawProfile as Record<string, unknown>).full_name ?? ''),
        email: String((rawProfile as Record<string, unknown>).email ?? ''),
        college: String((rawProfile as Record<string, unknown>).college ?? ''),
      }
    : null

  return {
    user_id: row.user_id,
    role: row.role === 'leader' ? 'leader' : 'member',
    joined_at: row.joined_at,
    profile,
  }
}

function sortMembers(members: TeamMember[]) {
  return [...members].sort((a, b) => {
    if (a.role === b.role) return new Date(a.joined_at).getTime() - new Date(b.joined_at).getTime()
    return a.role === 'leader' ? -1 : 1
  })
}

export async function getTeamsForUser(admin: SupabaseClient, userId: string): Promise<TeamRecord[]> {
  const { data: memberships, error: membershipError } = await admin
    .from('team_members')
    .select('team_id')
    .eq('user_id', userId)

  if (membershipError) throw membershipError

  const teamIds = (memberships ?? []).map((membership) => membership.team_id)
  if (teamIds.length === 0) return []

  const { data: teams, error: teamsError } = await admin
    .from('teams')
    .select('*, event:events(*)')
    .in('id', teamIds)
    .order('created_at', { ascending: false })

  if (teamsError) throw teamsError

  const { data: members, error: membersError } = await admin
    .from('team_members')
    .select('team_id, user_id, role, joined_at, profile:profiles(full_name, email, college)')
    .in('team_id', teamIds)
    .order('joined_at', { ascending: true })

  if (membersError) throw membersError

  const membersByTeam = new Map<string, TeamMember[]>()
  for (const row of members ?? []) {
    const list = membersByTeam.get(row.team_id) ?? []
    list.push(normalizeMember(row))
    membersByTeam.set(row.team_id, list)
  }

  return (teams ?? []).map((team) => {
    const teamMembers = sortMembers(membersByTeam.get(team.id) ?? [])
    return {
      ...team,
      members: teamMembers,
      member_count: teamMembers.length,
      is_leader: team.leader_id === userId,
    } as TeamRecord
  })
}

export async function getTeamForUser(
  admin: SupabaseClient,
  teamId: string,
  userId: string,
): Promise<TeamRecord | null> {
  const { data: membership, error: membershipError } = await admin
    .from('team_members')
    .select('team_id')
    .eq('team_id', teamId)
    .eq('user_id', userId)
    .maybeSingle()

  if (membershipError) throw membershipError
  if (!membership) return null

  const { data: team, error: teamError } = await admin
    .from('teams')
    .select('*, event:events(*)')
    .eq('id', teamId)
    .maybeSingle()

  if (teamError) throw teamError
  if (!team) return null

  const { data: members, error: membersError } = await admin
    .from('team_members')
    .select('user_id, role, joined_at, profile:profiles(full_name, email, college)')
    .eq('team_id', teamId)
    .order('joined_at', { ascending: true })

  if (membersError) throw membersError

  const teamMembers = sortMembers((members ?? []).map(normalizeMember))
  return {
    ...team,
    members: teamMembers,
    member_count: teamMembers.length,
    is_leader: team.leader_id === userId,
  } as TeamRecord
}