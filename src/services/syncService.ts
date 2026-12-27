import { supabase, isSupabaseConfigured } from '../lib/supabase'
import { UserProgress, userProgress as defaultProgress } from '../data/userProgress'
import { storageService, safelyInitializeProgressFields } from './storageService'

/**
 * SyncService — bridges localStorage ↔ Supabase cloud.
 *
 * localStorage remains the primary data source for UI speed.
 * Supabase acts as the cloud source of truth for cross-device sync.
 *
 * Data flow:
 *   Login → pullFromCloud → compare timestamps → hydrate localStorage
 *   Save  → localStorage (instant) → pushToCloud (debounced background)
 */

let debounceTimer: ReturnType<typeof setTimeout> | null = null
let activeSyncUserId: string | null = null
let lastSyncTime: string | null = null
let syncEpoch = 0

const DEBOUNCE_MS = 2000

async function pullFromCloud(userId: string): Promise<{ progress: UserProgress; updatedAt: string } | null> {
  if (!isSupabaseConfigured) return null

  try {
    const { data, error } = await supabase
      .from('user_progress')
      .select('progress, updated_at')
      .eq('user_id', userId)
      .single()

    if (error) {
      // PGRST116 = no rows found — this is expected for new users
      if (error.code === 'PGRST116') return null
      console.warn('[SyncService] Pull error:', error.message)
      return null
    }

    return {
      progress: data.progress as UserProgress,
      updatedAt: data.updated_at as string,
    }
  } catch (err) {
    console.warn('[SyncService] Pull failed (offline?):', err)
    return null
  }
}

async function pushToCloud(userId: string, progress: UserProgress): Promise<boolean> {
  if (!isSupabaseConfigured) return false

  try {
    const now = new Date().toISOString()
    const { error } = await supabase
      .from('user_progress')
      .upsert(
        {
          user_id: userId,
          progress: progress,
          version: storageService.getSchemaVersion(),
          updated_at: now,
        },
        { onConflict: 'user_id' }
      )

    if (error) {
      console.warn('[SyncService] Push error:', error.message)
      return false
    }

    lastSyncTime = now
    return true
  } catch (err) {
    console.warn('[SyncService] Push failed (offline?):', err)
    return false
  }
}

/**
 * Hydrate: pull from cloud, compare with local, use the newer version.
 * Returns the winning UserProgress.
 */
async function hydrate(userId: string): Promise<UserProgress> {
  const localProgress = storageService.loadProgress(userId)
  const localUpdatedAt = storageService.getUpdatedAt(userId)

  const cloudData = await pullFromCloud(userId)

  // No cloud data — push local to cloud as initial seed OR start fresh
  if (!cloudData) {
    if (localProgress) {
      await pushToCloud(userId, localProgress)
      return localProgress
    }
    // New user entirely!
    const freshProgress = { ...defaultProgress }
    storageService.saveProgress(userId, freshProgress)
    return freshProgress
  }

  // Compare timestamps — last-write-wins
  const cloudTime = new Date(cloudData.updatedAt).getTime()
  const localTime = localUpdatedAt ? new Date(localUpdatedAt).getTime() : 0

  if (cloudTime > localTime) {
    // Cloud is newer — hydrate localStorage
    const sanitizedCloud = safelyInitializeProgressFields(cloudData.progress)
    storageService.saveProgress(userId, sanitizedCloud)
    lastSyncTime = cloudData.updatedAt
    return sanitizedCloud
  } else {
    // Local is newer (offline edits) — push to cloud
    if (localProgress) {
      await pushToCloud(userId, localProgress)
    }
    return localProgress || safelyInitializeProgressFields(cloudData.progress)
  }
}

/**
 * Queue a debounced push to cloud after a local save.
 */
function queuePush(progress: UserProgress): void {
  const ownerId = activeSyncUserId
  if (!ownerId) return
  const epoch = syncEpoch
  const snapshot = structuredClone(progress)
  if (debounceTimer) clearTimeout(debounceTimer)

  debounceTimer = setTimeout(() => {
    debounceTimer = null
    if (activeSyncUserId === ownerId && syncEpoch === epoch) {
      void pushToCloud(ownerId, snapshot)
    }
  }, DEBOUNCE_MS)
}

function startSync(userId: string): void {
  if (activeSyncUserId !== userId) stopSync()
  activeSyncUserId = userId
}

function stopSync(): void {
  syncEpoch++
  activeSyncUserId = null
  if (debounceTimer) {
    clearTimeout(debounceTimer)
    debounceTimer = null
  }
}

function getLastSyncTime(): string | null {
  return lastSyncTime
}

function isSyncing(): boolean {
  return activeSyncUserId !== null
}

export const syncService = {
  pullFromCloud,
  pushToCloud,
  hydrate,
  queuePush,
  startSync,
  stopSync,
  getLastSyncTime,
  isSyncing,
}
