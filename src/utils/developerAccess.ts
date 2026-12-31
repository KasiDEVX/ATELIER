import { useEffect, useState } from 'react'
import { supabase, isSupabaseConfigured } from '../lib/supabase'

// Navigation is only presentation. Every privileged RPC checks the database membership itself.
export function useDeveloperAccess(userId: string | null, sessionToken?: string): boolean {
  const [grant, setGrant] = useState<{ userId: string; token: string; allowed: boolean } | null>(null)
  useEffect(() => {
    let live = true
    setGrant(null)
    if (!userId || !sessionToken || !isSupabaseConfigured) return
    const verify = async () => {
      try {
        const { data, error } = await supabase.rpc('atelier_admin_access')
        if (live) setGrant({ userId, token: sessionToken, allowed: !error && data === true })
      } catch {
        if (live) setGrant(null)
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
  return grantsCurrent(grant, userId, sessionToken)
}

function grantsCurrent(grant: { userId: string; token: string; allowed: boolean } | null, userId: string | null, token?: string) {
  return !!grant && grant.userId === userId && grant.token === token && grant.allowed
}
