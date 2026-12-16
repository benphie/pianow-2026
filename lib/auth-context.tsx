'use client'

import React, { createContext, useContext, useState, useEffect } from 'react'
import { useSelectedLayoutSegment } from 'next/navigation'
import { toast } from '@/hooks/use-toast'
import { apiClient } from './api-client'
import { showWaitingToast } from './next-page-toast'

interface User {
  id: string
  name: string
  email: string
  avatar?: string
  role?: string
}

interface AuthContextType {
  user: User | null
  isLoading: boolean
  login: (email: string, password: string) => Promise<{ success: boolean; error?: string }>
  signup: (name: string, email: string, password: string) => Promise<{ success: boolean; error?: string }>
  googleLogin: (credential: string) => Promise<{ success: boolean; linked?: boolean; error?: string }>
  logout: () => Promise<void>
  isAuthenticated: boolean
}

const AuthContext = createContext<AuthContextType | undefined>(undefined)

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<User | null>(null)
  const [isLoading, setIsLoading] = useState(true)
  const section = useSelectedLayoutSegment()
  // The server only shows these to people who are not logged in
  const isSignedOutPage = section === 'welcome' || section === 'auth'

  // Check for existing session on mount
  useEffect(() => {
    const checkAuth = async () => {
      try {
        // An earlier version kept "changed" passwords here in plain text
        Object.keys(localStorage)
          .filter(key => key.startsWith('pianow_user_password_'))
          .forEach(key => localStorage.removeItem(key))
        // The shop has closed, so a cart kept from it is no longer used
        localStorage.removeItem('pianow_cart')

        // The server has already decided this visitor is signed out, so a login kept in this browser is out of date
        if (isSignedOutPage) {
          apiClient.forgetLogin()
          setUser(null)
          return
        }

        showWaitingToast()

        const storedUser = localStorage.getItem('pianow_user')
        if (storedUser) {
          try {
            const parsed = JSON.parse(storedUser)
            setUser(parsed)
          } catch (e) {}
        }

        // Refresh the details in the background
        try {
          const { user: currentUser } = await apiClient.getCurrentUser()
          if (currentUser) {
            setUser(currentUser)
            localStorage.setItem('pianow_user', JSON.stringify(currentUser))
          }
        } catch (error: any) {
          // Any other failure, such as a lost connection, must not log anyone out
          if (error?.status === 401) await logout()
        }
      } catch (error) {
        console.error('Error checking auth:', error)
      } finally {
        setIsLoading(false)
      }
    }

    checkAuth()

    const handleStorageChange = (event: Event) => {
      // Logged out in another tab
      if (event instanceof StorageEvent && event.key === 'pianow_user' && event.newValue === null && !isSignedOutPage) {
        window.location.assign('/')
        return
      }
      try {
        const storedUser = localStorage.getItem('pianow_user')
        if (storedUser) {
          setUser(JSON.parse(storedUser))
        } else {
          setUser(null)
        }
      } catch (e) {}
    }

    window.addEventListener('storage', handleStorageChange)
    window.addEventListener('pianow_auth_change', handleStorageChange)

    return () => {
      window.removeEventListener('storage', handleStorageChange)
      window.removeEventListener('pianow_auth_change', handleStorageChange)
    }
  }, [isSignedOutPage])

  const login = async (email: string, password: string): Promise<{ success: boolean; error?: string }> => {
    try {
      setIsLoading(true)
      
      const { user: loggedInUser } = await apiClient.login(email, password)
      
      setUser(loggedInUser)
      setIsLoading(false)
      if (typeof window !== 'undefined') {
        window.dispatchEvent(new Event('pianow_auth_change'))
      }
      
      return { success: true }
    } catch (error: any) {
      console.error('Login error:', error)
      setIsLoading(false)
      const errorMessage = error?.message || 'Failed to login. Please check your credentials and try again.'
      return { success: false, error: errorMessage }
    }
  }

  const signup = async (name: string, email: string, password: string): Promise<{ success: boolean; error?: string }> => {
    try {
      setIsLoading(true)
      
      const { user: newUser } = await apiClient.signup(email, password, name)
      
      setUser(newUser)
      setIsLoading(false)
      if (typeof window !== 'undefined') {
        window.dispatchEvent(new Event('pianow_auth_change'))
      }
      
      return { success: true }
    } catch (error: any) {
      console.error('Signup error:', error)
      setIsLoading(false)
      const errorMessage = error?.message || 'Failed to create account. Please try again.'
      return { success: false, error: errorMessage }
    }
  }

  const googleLogin = async (credential: string) => {
    try {
      const { user: signedInUser, linked } = await apiClient.googleLogin(credential)
      setUser(signedInUser)
      window.dispatchEvent(new Event('pianow_auth_change'))
      return { success: true, linked }
    } catch (error: any) {
      console.error('Google sign-in error:', error)
      return { success: false, error: error?.message || 'Please try again.' }
    }
  }

  const logout = async () => {
    try {
      await apiClient.logout()
    } catch (error) {
      console.error('Logout error:', error)
      toast({
        title: "You're still signed in",
        description: 'Check your connection, then try signing out again.',
        variant: 'destructive',
      })
      return
    }
    // A full page load, so no members' page is left in the browser's memory
    window.location.assign('/')
  }

  const value: AuthContextType = {
    user,
    isLoading,
    login,
    signup,
    googleLogin,
    logout,
    isAuthenticated: !!user
  }

  return (
    <AuthContext.Provider value={value}>
      {children}
    </AuthContext.Provider>
  )
}

export function useAuth() {
  const context = useContext(AuthContext)
  if (context === undefined) {
    throw new Error('useAuth must be used within an AuthProvider')
  }
  return context
}
