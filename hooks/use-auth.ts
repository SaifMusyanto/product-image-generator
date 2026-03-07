'use client'

import { useEffect, useState } from 'react'
import { useSupabase } from '@/components/providers/supabase-provider'
import type { User } from '@supabase/supabase-js'

interface UserData {
  user: User | null
  credits: number
  loading: boolean
  error: string | null
}

export function useAuth() {
  const [userData, setUserData] = useState<UserData>({
    user: null,
    credits: 0,
    loading: true,
    error: null,
  })

  const supabase = useSupabase()

  useEffect(() => {
    const fetchUserData = async () => {
      try {
        // Add a small delay to ensure session is initialized
        await new Promise(resolve => setTimeout(resolve, 100))
        
        const { data: { user }, error: userError } = await supabase.auth.getUser()

        if (userError) {
          console.error('[v0] Auth error:', userError)
          setUserData({
            user: null,
            credits: 0,
            loading: false,
            error: null,
          })
          return
        }

        if (user) {
          try {
            // Try to fetch user profile
            const { data: profiles, error } = await supabase
              .from('user_profiles')
              .select('credits')
              .eq('id', user.id)

            // If profile exists, use it
            if (profiles && profiles.length > 0) {
              console.log('[v0] User profile found:', profiles[0].credits)
              setUserData({
                user,
                credits: profiles[0].credits || 10,
                loading: false,
                error: null,
              })
              return
            }

            // If profile doesn't exist or error, just use default
            console.log('[v0] No profile found, using default 10 tokens')
            setUserData({
              user,
              credits: 10,
              loading: false,
              error: null,
            })
          } catch (profileError) {
            console.error('[v0] Profile error:', profileError)
            // Default to 10 tokens if anything fails
            setUserData({
              user,
              credits: 10,
              loading: false,
              error: null,
            })
          }
        } else {
          setUserData({
            user: null,
            credits: 0,
            loading: false,
            error: null,
          })
        }
      } catch (error) {
        console.error('[v0] Fetch user data error:', error)
        setUserData({
          user: null,
          credits: 0,
          loading: false,
          error: null,
        })
      }
    }

    fetchUserData()

    const {
      data: { subscription },
    } = supabase.auth.onAuthStateChange((event, session) => {
      console.log('[v0] Auth state changed:', event, !!session)
      fetchUserData()
    })

    return () => {
      subscription?.unsubscribe()
    }
  }, [supabase])

  const logout = async () => {
    await supabase.auth.signOut()
    setUserData({ user: null, credits: 0, loading: false, error: null })
  }

  return { ...userData, logout }
}
