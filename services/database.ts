/**
 * Database Service
 * 
 * Handles all database operations for:
 * - Assessments
 * - Safety Plans
 * - User Profiles
 * - Analytics
 */

import { getSupabase, getSupabaseSafe, isSupabaseConfigured } from '@/lib/supabase';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { Assessment, SafetyPlan, UserProfile } from '@/types';
import { User as DBUser, Assessment as DBAssessment, SafetyPlanDB } from '@/types/database';

const LOCAL_ASSESSMENTS_KEY = '@mindpath_assessments';
const LOCAL_SAFETY_PLAN_KEY = '@mindpath_safety_plan';
const LOCAL_USER_KEY = '@mindpath_user';

// ============================================
// ASSESSMENTS
// ============================================

/**
 * Save an assessment
 */
export async function saveAssessment(assessment: Assessment): Promise<{ error: Error | null }> {
  try {
    if (isSupabaseConfigured) {
      const supabase = getSupabase();
      const { data: { user } } = await supabase.auth.getUser();
      
      const { error } = await supabase.from('assessments').upsert({
        id: assessment.id,
        user_id: user?.id ?? null,
        started_at: assessment.startedAt.toISOString(),
        completed_at: assessment.completedAt?.toISOString() ?? null,
        summary_text: assessment.summary ?? null,
        severity_score: assessment.severityScore ?? null,
        severity_level: assessment.severityLevel ?? null,
        domain_scores: assessment.domains as any,
        recommendations: assessment.recommendations as any,
        risk_flags: assessment.riskFlags as any,
        answers: assessment.answers as any,
      });

      if (error) throw error;
    } else {
      // Save locally
      const existing = await getLocalAssessments();
      const updated = [assessment, ...existing.filter(a => a.id !== assessment.id)];
      await AsyncStorage.setItem(LOCAL_ASSESSMENTS_KEY, JSON.stringify(updated));
    }

    return { error: null };
  } catch (error) {
    return { error: error as Error };
  }
}

/**
 * Get all assessments for the current user
 */
export async function getAssessments(): Promise<Assessment[]> {
  try {
    if (isSupabaseConfigured) {
      const supabase = getSupabase();
      const { data: { user } } = await supabase.auth.getUser();
      
      if (!user) return getLocalAssessments();
      
      const { data, error } = await supabase
        .from('assessments')
        .select('*')
        .eq('user_id', user.id)
        .order('started_at', { ascending: false });

      if (error) throw error;
      
      return (data ?? []).map(dbAssessmentToAssessment);
    } else {
      return getLocalAssessments();
    }
  } catch {
    return getLocalAssessments();
  }
}

/**
 * Get a single assessment by ID
 */
export async function getAssessmentById(id: string): Promise<Assessment | null> {
  try {
    if (isSupabaseConfigured) {
      const supabase = getSupabase();
      
      const { data, error } = await supabase
        .from('assessments')
        .select('*')
        .eq('id', id)
        .single();

      if (error) throw error;
      if (!data) return null;
      
      return dbAssessmentToAssessment(data);
    } else {
      const assessments = await getLocalAssessments();
      return assessments.find(a => a.id === id) ?? null;
    }
  } catch {
    const assessments = await getLocalAssessments();
    return assessments.find(a => a.id === id) ?? null;
  }
}

// Helper functions
async function getLocalAssessments(): Promise<Assessment[]> {
  try {
    const stored = await AsyncStorage.getItem(LOCAL_ASSESSMENTS_KEY);
    if (!stored) return [];
    
    const parsed = JSON.parse(stored);
    return parsed.map((a: any) => ({
      ...a,
      startedAt: new Date(a.startedAt),
      completedAt: a.completedAt ? new Date(a.completedAt) : undefined,
    }));
  } catch {
    return [];
  }
}

function dbAssessmentToAssessment(db: DBAssessment): Assessment {
  return {
    id: db.id,
    userId: db.user_id ?? undefined,
    startedAt: new Date(db.started_at),
    completedAt: db.completed_at ? new Date(db.completed_at) : undefined,
    answers: (db.answers as any[]) ?? [],
    severityScore: db.severity_score ?? undefined,
    severityLevel: db.severity_level as any,
    domains: (db.domain_scores as any[]) ?? [],
    recommendations: (db.recommendations as any[]) ?? [],
    riskFlags: (db.risk_flags as any[]) ?? [],
    summary: db.summary_text ?? undefined,
  };
}

// ============================================
// SAFETY PLANS
// ============================================

/**
 * Save safety plan
 */
export async function saveSafetyPlan(safetyPlan: SafetyPlan): Promise<{ error: Error | null }> {
  try {
    if (isSupabaseConfigured) {
      const supabase = getSupabase();
      const { data: { user } } = await supabase.auth.getUser();
      
      if (!user) {
        // Save locally for guest users
        await AsyncStorage.setItem(LOCAL_SAFETY_PLAN_KEY, JSON.stringify(safetyPlan));
        return { error: null };
      }
      
      const { error } = await supabase.from('safety_plans').upsert({
        id: safetyPlan.id,
        user_id: user.id,
        created_at: safetyPlan.createdAt.toISOString(),
        updated_at: safetyPlan.updatedAt.toISOString(),
        warning_signs: safetyPlan.warningSigns as any,
        coping_strategies: safetyPlan.copingStrategies as any,
        reasons_to_live: safetyPlan.reasonsToLive as any,
        distractions: safetyPlan.distractions as any,
        people_to_call: safetyPlan.peopleToCall as any,
        professionals: safetyPlan.professionals as any,
        safe_environment: safetyPlan.safeEnvironment as any,
      });

      if (error) throw error;
    } else {
      await AsyncStorage.setItem(LOCAL_SAFETY_PLAN_KEY, JSON.stringify(safetyPlan));
    }

    return { error: null };
  } catch (error) {
    return { error: error as Error };
  }
}

/**
 * Get safety plan
 */
export async function getSafetyPlan(): Promise<SafetyPlan | null> {
  try {
    if (isSupabaseConfigured) {
      const supabase = getSupabase();
      const { data: { user } } = await supabase.auth.getUser();
      
      if (!user) return getLocalSafetyPlan();
      
      const { data, error } = await supabase
        .from('safety_plans')
        .select('*')
        .eq('user_id', user.id)
        .single();

      if (error || !data) return getLocalSafetyPlan();
      
      return dbSafetyPlanToSafetyPlan(data);
    } else {
      return getLocalSafetyPlan();
    }
  } catch {
    return getLocalSafetyPlan();
  }
}

async function getLocalSafetyPlan(): Promise<SafetyPlan | null> {
  try {
    const stored = await AsyncStorage.getItem(LOCAL_SAFETY_PLAN_KEY);
    if (!stored) return null;
    
    const parsed = JSON.parse(stored);
    return {
      ...parsed,
      createdAt: new Date(parsed.createdAt),
      updatedAt: new Date(parsed.updatedAt),
    };
  } catch {
    return null;
  }
}

function dbSafetyPlanToSafetyPlan(db: SafetyPlanDB): SafetyPlan {
  return {
    id: db.id,
    userId: db.user_id,
    createdAt: new Date(db.created_at),
    updatedAt: new Date(db.updated_at),
    warningSigns: (db.warning_signs as string[]) ?? [],
    copingStrategies: (db.coping_strategies as string[]) ?? [],
    reasonsToLive: (db.reasons_to_live as string[]) ?? [],
    distractions: (db.distractions as string[]) ?? [],
    peopleToCall: (db.people_to_call as any[]) ?? [],
    professionals: (db.professionals as any[]) ?? [],
    safeEnvironment: (db.safe_environment as string[]) ?? [],
    emergencyContacts: [],
  };
}

// ============================================
// USER PROFILE
// ============================================

/**
 * Get user profile
 */
export async function getUserProfile(): Promise<UserProfile | null> {
  try {
    if (isSupabaseConfigured) {
      const supabase = getSupabase();
      const { data: { user } } = await supabase.auth.getUser();
      
      if (!user) return null;
      
      const { data, error } = await supabase
        .from('users')
        .select('*')
        .eq('id', user.id)
        .single();

      if (error || !data) return null;
      
      return {
        id: data.id,
        email: data.email ?? undefined,
        displayName: data.display_name ?? undefined,
        postcode: data.postcode ?? undefined,
        createdAt: new Date(data.created_at),
        lastActiveAt: new Date(data.last_active_at),
        hasCompletedOnboarding: data.has_completed_onboarding,
        preferences: data.preferences as any ?? {
          notifications: true,
          darkMode: 'system',
          fontSize: 'normal',
          hapticFeedback: true,
          analyticsOptIn: true,
        },
      };
    }
    
    return null;
  } catch {
    return null;
  }
}

/**
 * Update user profile
 */
export async function updateUserProfile(
  updates: Partial<Pick<UserProfile, 'displayName' | 'postcode' | 'preferences' | 'hasCompletedOnboarding'>>
): Promise<{ error: Error | null }> {
  try {
    if (isSupabaseConfigured) {
      const supabase = getSupabase();
      const { data: { user } } = await supabase.auth.getUser();
      
      if (!user) {
        return { error: new Error('Not authenticated') };
      }
      
      const { error } = await supabase
        .from('users')
        .update({
          display_name: updates.displayName,
          postcode: updates.postcode,
          preferences: updates.preferences as any,
          has_completed_onboarding: updates.hasCompletedOnboarding,
          last_active_at: new Date().toISOString(),
        })
        .eq('id', user.id);

      if (error) throw error;
    }

    return { error: null };
  } catch (error) {
    return { error: error as Error };
  }
}

// ============================================
// ANALYTICS (Anonymized)
// ============================================

/**
 * Track an analytics event (anonymized)
 */
export async function trackEvent(
  eventType: string,
  eventData?: Record<string, any>,
  postcode?: string
): Promise<void> {
  try {
    if (!isSupabaseConfigured) return;
    
    const supabase = getSupabase();
    const { data: { user } } = await supabase.auth.getUser();
    
    // Generate a session ID for anonymous tracking
    let sessionId = await AsyncStorage.getItem('@mindpath_session_id');
    if (!sessionId) {
      sessionId = `session_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;
      await AsyncStorage.setItem('@mindpath_session_id', sessionId);
    }

    await supabase.from('analytics_events').insert({
      event_type: eventType,
      event_data: eventData ?? null,
      user_id: user?.id ?? null,
      session_id: sessionId,
      postcode: postcode ?? null,
    });
  } catch {
    // Silently fail - analytics shouldn't break the app
  }
}

/**
 * Get anonymous population statistics (for admin/research)
 */
export async function getPopulationStats(): Promise<any> {
  try {
    if (!isSupabaseConfigured) return null;
    
    const supabase = getSupabase();
    const { data, error } = await supabase.rpc('get_anonymous_stats');
    
    if (error) throw error;
    return data;
  } catch {
    return null;
  }
}

