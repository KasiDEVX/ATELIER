import type { User } from '@supabase/supabase-js'

// Whitelist of emails that have developer privileges
const DEV_EMAILS = [
  "kasivishwanathan2007@gmail.com"
];

/**
 * Checks if a user has developer access privileges.
 * Designed to be future-proof so that it can be upgraded to check user roles
 * (e.g. user, moderator, admin) without changing the callers.
 * 
 * @param user - The user object from supabase auth or custom session
 * @returns boolean indicating if user has developer status
 */
export function isDeveloper(user: User | { email?: string; role?: string; user_metadata?: any } | null | undefined): boolean {
  if (!user) return false;

  // 1. Future-proof: Check for custom role property
  if ('role' in user && (user.role === 'admin' || user.role === 'moderator')) {
    return true;
  }

  // 2. Future-proof: Check for role in Supabase user_metadata
  if ('user_metadata' in user && user.user_metadata && (user.user_metadata.role === 'admin' || user.user_metadata.role === 'developer')) {
    return true;
  }

  // 3. Fallback: Email Whitelist
  return !!user.email && DEV_EMAILS.includes(user.email);
}
