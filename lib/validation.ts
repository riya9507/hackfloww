import { z } from 'zod'

export const registrationSchema = z.object({
  event_id: z.string().trim().uuid('Invalid event.'),
  full_name: z.string().trim().min(2, 'Full name must be at least 2 characters.').max(80),
  email: z.string().trim().email('Enter a valid email address.').max(120),
  phone: z
    .string()
    .trim()
    .min(7, 'Enter a valid phone number.')
    .max(20)
    .regex(/^[+\d][\d\s-]{6,19}$/, 'Enter a valid phone number.'),
  college: z.string().trim().min(2, 'College or organization is required.').max(120),
  year_of_study: z.enum(['1st Year', '2nd Year', '3rd Year', '4th Year', 'Graduate', 'Other']),
  skills: z.array(z.string().trim().min(1).max(30)).max(12).default([]),
  experience_level: z.enum(['beginner', 'intermediate', 'advanced']),
})

export const teamCreateSchema = z.object({
  event_id: z.string().trim().uuid('Invalid event.'),
  name: z.string().trim().min(3, 'Team name must be at least 3 characters.').max(50),
  description: z.string().trim().max(300, 'Description must be 300 characters or fewer.').default(''),
})

export const teamUpdateSchema = z.object({
  name: z.string().trim().min(3, 'Team name must be at least 3 characters.').max(50),
  description: z.string().trim().max(300, 'Description must be 300 characters or fewer.').default(''),
})

export const joinTeamSchema = z.object({
  invite_code: z.string().trim().min(4, 'Enter a valid invite code.').max(20),
})

export const transferSchema = z.object({
  user_id: z.string().trim().uuid('Invalid member.'),
})