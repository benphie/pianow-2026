// Request body schemas for API routes

import { NextResponse } from 'next/server'
import { z } from 'zod'

type ParseResult<T> =
  | { data: T; response?: undefined }
  | { data?: undefined; response: NextResponse }

// Parses a JSON body against `schema`. Unknown fields are dropped.
// On failure, return `response` from the route handler (a 400 naming the first problem).
export async function parseBody<T extends z.ZodType>(request: Request, schema: T): Promise<ParseResult<z.output<T>>> {
  let body: unknown
  try {
    body = await request.json()
  } catch {
    return { response: NextResponse.json({ error: 'Request body must be valid JSON' }, { status: 400 }) }
  }

  const result = schema.safeParse(body)
  if (!result.success) {
    const issue = result.error.issues[0]
    const field = issue.path.join('.')
    return {
      response: NextResponse.json({ error: field ? `${field}: ${issue.message}` : issue.message }, { status: 400 }),
    }
  }

  return { data: result.data }
}

const text = (max = 200) => z.string().trim().max(max)
const requiredText = (max = 200) => z.string().trim().min(1).max(max)
const textList = z.array(text(100)).max(20)

export const MAX_CART_QUANTITY = 99

// Passwords aren't trimmed: spaces are significant. bcrypt only reads the first 72 bytes.
export const passwordInput = z
  .string()
  .min(8, 'Password must be at least 8 characters long')
  .max(72, 'Password must be at most 72 characters long')

export const changePasswordInput = z.object({
  currentPassword: z.string().min(1).max(200),
  newPassword: passwordInput,
})

export const forgotPasswordInput = z.object({ email: z.string().trim().toLowerCase().email().max(254) })

export const resetPasswordInput = z.object({ token: z.string().min(20).max(200), password: passwordInput })

export const googleSignInInput = z.object({ credential: z.string().min(1).max(8000) })

export const profileInput = z.object({
  name: requiredText(100),
  phone: text(40),
  bio: text(2000),
  location: text(),
  dateOfBirth: z.union([z.literal(''), z.iso.date()]),
  skillLevel: z.enum(['', 'Beginner', 'Intermediate', 'Advanced', 'Professional']),
  instruments: textList,
})

export const productInput = z.object({
  name: requiredText(),
  description: requiredText(5000),
  price: z.coerce.number().positive().max(1_000_000),
  category: z.enum(['piano', 'guitar', 'drums', 'audio', 'accessories', 'instruments']),
  images: z.array(text(2000)).max(20).optional(),
  brand: text(100).optional(),
  stockQuantity: z.coerce.number().int().min(0).max(100_000).optional(),
})

export const lessonInput = z.object({
  title: requiredText(),
  description: requiredText(5000),
  videoUrl: text(2000).optional(),
  youtubeUrl: text(2000).optional(),
  duration: text(50).optional(),
  level: z.enum(['Beginner', 'Intermediate', 'Advanced', 'All Levels']).optional(),
  teacherId: requiredText(100).optional(),
  thumbnail: text(2000).optional(),
  price: z.coerce.number().min(0).max(100_000).optional(),
  isFree: z.boolean().optional(),
})

export const lessonUpdate = lessonInput.partial()

export const teacherInput = z.object({
  userId: requiredText(100),
  name: requiredText(),
  bio: requiredText(5000),
  specialties: textList.optional(),
  education: textList.optional(),
  certifications: textList.optional(),
})

export const cartItemInput = z.object({
  productId: requiredText(100),
  quantity: z.number().int().min(1).max(MAX_CART_QUANTITY),
})

export const cartInput = z.object({
  items: z.array(cartItemInput).max(50),
})

export const orderInput = z.object({
  shippingAddress: z
    .object({
      street: requiredText(),
      city: requiredText(100),
      state: text(100),
      zipCode: text(20),
      country: requiredText(100),
    })
    .optional(),
})

export const teacherApplicationInput = z.object({
  firstName: requiredText(100),
  lastName: requiredText(100),
  email: z.string().trim().toLowerCase().email().max(254),
  phone: requiredText(40),
  location: text().optional(),
  instruments: textList.optional(),
  experience: text(5000).optional(),
  education: text(5000).optional(),
  certifications: text(5000).optional(),
  teachingExperience: text(5000).optional(),
  timezone: text(100).optional(),
  availableHours: text(500).optional(),
  preferredAgeGroups: textList.optional(),
  bio: text(5000).optional(),
  teachingPhilosophy: text(5000).optional(),
  sampleVideoUrl: text(2000).optional(),
  references: text(5000).optional(),
})

export const applicationDecision = z.object({ status: z.enum(['approved', 'rejected']) })

export const practiceSessionInput = z.object({
  date: z.string().regex(/^\d{4}-\d{2}-\d{2}$/, 'Use the format YYYY-MM-DD'),
  duration: z.coerce.number().int().min(1).max(1440),
  instrument: text(50).optional(),
  lesson: requiredText(),
  section: text().nullish(),
  bpm: z.number().int().min(1).max(400).nullish(),
  targetBpm: z.number().int().min(1).max(400).nullish(),
  techniques: textList.optional(),
  notes: text(2000).nullish(),
  rating: z.number().int().min(1).max(5).nullish(),
})

const lessonType = z.enum(['home', 'studio', 'online'])

export const lessonDetailsInput = z
  .object({
    area: text(80),
    lessonTypes: z.array(lessonType).max(3).transform(types => [...new Set(types)]),
    hourlyRate: z.number().int().min(1_000).max(10_000_000).nullable(),
    travelFee: z.number().int().min(0).max(1_000_000),
    acceptingBookings: z.boolean(),
  })
  .refine(details => !details.acceptingBookings || (details.area && details.lessonTypes.length > 0 && details.hourlyRate), {
    message: 'To take bookings, set your area, at least one lesson type and your hourly rate.',
  })

export const bookingInput = z
  .object({
    teacherId: requiredText(100),
    lessonType,
    date: z.string().regex(/^\d{4}-\d{2}-\d{2}$/, 'Choose a date.'),
    time: z.string().regex(/^([01]\d|2[0-3]):[0-5]\d$/, 'Choose a time.'),
    durationMinutes: z.union([z.literal(30), z.literal(45), z.literal(60), z.literal(90)]),
    address: text(300).optional(),
    contactPhone: z.string().trim().regex(/^\+?[\d\s-]{7,20}$/, 'Enter a phone number the teacher can call.'),
    goal: text(200).optional(),
    notes: text(1000).optional(),
  })
  .refine(booking => booking.lessonType !== 'home' || booking.address, {
    message: 'Enter the address where the lesson will be.',
  })

export const bookingAction = z.object({ action: z.enum(['accept', 'decline', 'complete', 'cancel']) })

const isSecureLink = (value: string) => {
  try {
    return new URL(value).protocol === 'https:'
  } catch {
    return false
  }
}

export const liveClassInput = z
  .object({
    title: requiredText(120),
    description: text(1000).optional(),
    hostName: requiredText(100),
    date: z.string().regex(/^\d{4}-\d{2}-\d{2}$/, 'Choose a date.'),
    time: z.string().regex(/^([01]\d|2[0-3]):[0-5]\d$/, 'Choose a time.'),
    durationMinutes: z.number().int().min(15).max(240),
    joinUrl: z.string().trim().max(500),
    capacity: z.number().int().min(1).max(100_000).nullable().optional(),
  })
  .refine(liveClass => isSecureLink(liveClass.joinUrl), {
    message: 'Enter the https:// link people use to join, such as a YouTube Live or Google Meet link.',
  })

export const reviewInput = z.object({
  rating: z.number().int().min(1).max(5),
  comment: text(1000).optional(),
})
