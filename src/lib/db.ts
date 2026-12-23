import { supabase, isSupabaseConfigured } from './supabase';
import type { Profile, SavedActivity, Plan } from '@/types';

/**
 * Fetch user profile from Supabase
 */
export async function getProfile(userId: string): Promise<Profile | null> {
  if (!isSupabaseConfigured()) return null;

  try {
    const { data, error } = await supabase
      .from('profiles')
      .select('*')
      .eq('id', userId)
      .maybeSingle();

    if (error) {
      console.warn('Error fetching profile from Supabase:', error.message);
      return null;
    }

    return data as Profile | null;
  } catch (err) {
    console.error('getProfile exception:', err);
    return null;
  }
}

/**
 * Create or update a profile
 */
export async function upsertProfile(profile: {
  id: string;
  email: string;
  full_name?: string | null;
  plan_type?: Plan;
  trial_actions_left?: number;
}): Promise<Profile | null> {
  if (!isSupabaseConfigured()) return null;

  try {
    const { data, error } = await supabase
      .from('profiles')
      .upsert(
        {
          ...profile,
          updated_at: new Date().toISOString(),
        },
        { onConflict: 'id' }
      )
      .select()
      .single();

    if (error) {
      console.warn('Error upserting profile:', error.message);
      return null;
    }

    return data as Profile;
  } catch (err) {
    console.error('upsertProfile exception:', err);
    return null;
  }
}

/**
 * Update existing profile attributes
 */
export async function updateProfile(
  userId: string,
  updates: Partial<Omit<Profile, 'id' | 'created_at'>>
): Promise<Profile | null> {
  if (!isSupabaseConfigured()) return null;

  try {
    const { data, error } = await supabase
      .from('profiles')
      .update({
        ...updates,
        updated_at: new Date().toISOString(),
      })
      .eq('id', userId)
      .select()
      .single();

    if (error) {
      console.warn('Error updating profile:', error.message);
      return null;
    }

    return data as Profile;
  } catch (err) {
    console.error('updateProfile exception:', err);
    return null;
  }
}

/**
 * Decrement trial actions left for a user
 */
export async function decrementTrial(userId: string): Promise<number | null> {
  if (!isSupabaseConfigured()) return null;

  try {
    const current = await getProfile(userId);
    if (!current) return null;

    const remaining = Math.max(0, (current.trial_actions_left ?? 3) - 1);

    const { data, error } = await supabase
      .from('profiles')
      .update({
        trial_actions_left: remaining,
        updated_at: new Date().toISOString(),
      })
      .eq('id', userId)
      .select('trial_actions_left')
      .single();

    if (error) {
      console.warn('Error decrementing trial in DB:', error.message);
      return null;
    }

    return data?.trial_actions_left ?? remaining;
  } catch (err) {
    console.error('decrementTrial exception:', err);
    return null;
  }
}

/**
 * Get all saved activities for a user, optionally filtered by module
 */
export async function getSavedActivities(
  userId: string,
  moduleType?: 'study' | 'summarizer' | 'planner'
): Promise<SavedActivity[]> {
  if (!isSupabaseConfigured()) return [];

  try {
    let query = supabase
      .from('saved_activities')
      .select('*')
      .eq('user_id', userId)
      .order('created_at', { ascending: false });

    if (moduleType) {
      query = query.eq('module_type', moduleType);
    }

    const { data, error } = await query;

    if (error) {
      console.warn('Error fetching saved activities:', error.message);
      return [];
    }

    return (data as SavedActivity[]) || [];
  } catch (err) {
    console.error('getSavedActivities exception:', err);
    return [];
  }
}

/**
 * Save an activity (summary, test, or plan) to Supabase
 */
export async function saveActivity(
  activity: Omit<SavedActivity, 'id' | 'created_at'>
): Promise<SavedActivity | null> {
  if (!isSupabaseConfigured()) return null;

  try {
    const { data, error } = await supabase
      .from('saved_activities')
      .insert({
        user_id: activity.user_id,
        module_type: activity.module_type,
        title: activity.title,
        subtitle: activity.subtitle || null,
        content_json: activity.content_json || {},
        meta: activity.meta || null,
      })
      .select()
      .single();

    if (error) {
      console.warn('Error saving activity to Supabase:', error.message);
      return null;
    }

    return data as SavedActivity;
  } catch (err) {
    console.error('saveActivity exception:', err);
    return null;
  }
}

/**
 * Delete a saved activity
 */
export async function deleteActivity(
  id: string,
  userId: string
): Promise<boolean> {
  if (!isSupabaseConfigured()) return false;

  try {
    const { error } = await supabase
      .from('saved_activities')
      .delete()
      .eq('id', id)
      .eq('user_id', userId);

    if (error) {
      console.warn('Error deleting activity:', error.message);
      return false;
    }

    return true;
  } catch (err) {
    console.error('deleteActivity exception:', err);
    return false;
  }
}
