import { useEffect, useState } from 'react'
import { supabase, isSupabaseConfigured } from '../lib/supabase'

// Navigation is presentation only. Privileged reads enforce membership on the
// server. Preserve a confirmed same-account grant during access-token refresh
// so a rotation does not reset the current route or destroy local simulation.
export function useDeveloperAccess(userId: string | null, sessionToken?: string): boolean {
  const [grant, setGrant] = useState<{ userId: string; allowed: boolean } | null>(null)
  useEffect(() => {
    let live = true
    let sequence = 0
    if (!userId || !sessionToken || !isSupabaseConfigured) {
      setGrant(null)
      return
    }
    setGrant(previous => previous?.userId === userId ? previous : null)
    const verify = async () => {
      const request = ++sequence
      try {
        const { data, error } = await supabase.rpc('atelier_admin_access')
        if (live && request === sequence) setGrant({ userId, allowed: !error && data === true })
      } catch {
        if (live && request === sequence) setGrant({ userId, allowed: false })
      }
    }
    void verify()
    const onFocus = () => { void verify() }
    window.addEventListener('focus', onFocus)
    return () => {
      live = false
      window.removeEventListener('focus', onFocus)
    }
  }, [userId, sessionToken])
  // Never retain authorization across users, logout or recovery.
  return !!sessionToken && !!grant && grant.userId === userId && grant.allowed
}
