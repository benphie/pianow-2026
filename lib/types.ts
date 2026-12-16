// Shared types for the application

export interface User {
  id: string
  email: string
  name: string
  password?: string // Hashed password - should not be sent to client
  avatar?: string
  phone?: string
  role?: 'user' | 'teacher' | 'admin'
  createdAt: string
  updatedAt: string
}

export interface UserProfile {
  name: string
  email: string
  phone: string
  bio: string
  location: string
  dateOfBirth: string
  skillLevel: string
  instruments: string[]
  avatar: string
  memberSince: string
}

export type UserProfileUpdate = Omit<UserProfile, 'email' | 'avatar' | 'memberSince'>

export interface Lesson {
  id: string
  title: string
  description: string
  videoUrl?: string
  youtubeUrl?: string
  duration: string
  level: 'Beginner' | 'Intermediate' | 'Advanced' | 'All Levels'
  teacherId: string
  thumbnail?: string
  price?: number
  isFree: boolean
  createdAt: string
  updatedAt: string
}

export interface Teacher {
  id: string
  userId: string
  name: string
  bio: string
  specialties: string[]
  education: string[]
  certifications: string[]
  rating: number
  totalStudents: number
  avatar?: string
  // What the teacher offers for private lessons. Amounts are whole Uganda shillings.
  area?: string
  lessonTypes: LessonType[]
  hourlyRate?: number
  travelFee: number
  acceptingBookings: boolean
  createdAt: string
  updatedAt: string
}

export type LessonType = 'home' | 'studio' | 'online'

export type BookingStatus = 'pending' | 'confirmed' | 'declined' | 'cancelled' | 'completed'

// A private lesson a student asked a teacher for. Date and time are East Africa Time.
export interface LessonBooking {
  id: string
  studentId: string
  studentName: string
  teacherId: string
  teacherName: string
  lessonType: LessonType
  date: string
  time: string
  durationMinutes: number
  price: number
  contactPhone: string
  address?: string
  goal?: string
  notes?: string
  status: BookingStatus
  createdAt: string
}

export interface TeacherApplication {
  id: string
  userId?: string
  firstName: string
  lastName: string
  email: string
  phone: string
  location: string
  instruments: string[]
  experience: string
  education?: string
  certifications?: string
  teachingExperience?: string
  timezone?: string
  availableHours?: string
  preferredAgeGroups?: string[]
  bio: string
  teachingPhilosophy?: string
  sampleVideoUrl?: string
  references?: string
  status: 'pending' | 'under_review' | 'approved' | 'rejected'
  createdAt: string
  updatedAt: string
}

// What applicants and admins see for each status
export function applicationStatusLabel(status: TeacherApplication['status']) {
  if (status === 'approved') return 'Approved'
  if (status === 'rejected') return 'Not accepted'
  return 'Under review'
}

export interface PracticeSessionRecord {
  id: string
  userId?: string
  date: string
  duration: number
  instrument: string
  lesson: string
  section?: string
  bpm?: number
  targetBpm?: number
  techniques?: string[]
  notes?: string
  rating?: number
  createdAt: string
}

export interface NotificationRecord {
  id: string
  userId?: string
  type: string
  title: string
  message: string
  read: boolean
  href?: string
  createdAt: string
}

export interface LessonBookingRecord {
  id: string
  userId: string
  teacherId: string
  teacherName: string
  instrument: string
  date: string
  time: string
  durationMinutes: number
  price: number
  status: 'confirmed' | 'pending' | 'completed' | 'cancelled'
  notes?: string
  createdAt: string
}
