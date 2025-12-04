/**
 * Authentication Service
 * 
 * Handles user authentication via Supabase:
 * - Email/Password sign up and sign in
 * - Google OAuth (using expo-auth-session)
 * - Apple OAuth
 * - Session management
 */

import { getSupabase, getSupabaseSafe, isSupabaseConfigured } from '@/lib/supabase';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { User } from '@supabase/supabase-js';
import * as AuthSession from 'expo-auth-session';
import * as WebBrowser from 'expo-web-browser';
import { Platform } from 'react-native';

// Required for web browser auth to work properly
WebBrowser.maybeCompleteAuthSession();

export interface AuthState {
  user: User | null;
  isLoading: boolean;
  isAuthenticated: boolean;
}

/**
 * Sign up with email and password
 */
export async function signUpWithEmail(
  email: string,
  password: string,
  displayName?: string
): Promise<{ user: User | null; error: Error | null }> {
  if (!isSupabaseConfigured) {
    return { user: null, error: new Error('Supabase not configured') };
  }

  try {
    const supabase = getSupabase();
    
    const { data, error } = await supabase.auth.signUp({
      email,
      password,
      options: {
        data: {
          display_name: displayName,
        },
      },
    });

    if (error) throw error;

    // Create user profile in database
    if (data.user) {
      try {
        await supabase.from('users').insert({
          id: data.user.id,
          email: data.user.email,
          display_name: displayName,
          has_completed_onboarding: false,
          preferences: {
            notifications: true,
            darkMode: 'system',
            fontSize: 'normal',
            hapticFeedback: true,
            analyticsOptIn: true,
          },
        } as any);
      } catch (dbError) {
        console.warn('Error creating user profile:', dbError);
      }
    }

    return { user: data.user, error: null };
  } catch (error) {
    return { user: null, error: error as Error };
  }
}

/**
 * Sign in with email and password
 */
export async function signInWithEmail(
  email: string,
  password: string
): Promise<{ user: User | null; error: Error | null }> {
  if (!isSupabaseConfigured) {
    return { user: null, error: new Error('Supabase not configured') };
  }

  try {
    const supabase = getSupabase();
    
    const { data, error } = await supabase.auth.signInWithPassword({
      email,
      password,
    });

    if (error) throw error;

    return { user: data.user, error: null };
  } catch (error) {
    return { user: null, error: error as Error };
  }
}

/**
 * Sign in with Google OAuth
 * Uses expo-auth-session for proper mobile OAuth flow
 */
export async function signInWithGoogle(): Promise<{ user: User | null; error: Error | null }> {
  if (!isSupabaseConfigured) {
    return { user: null, error: new Error('Supabase not configured. Please add EXPO_PUBLIC_SUPABASE_URL and EXPO_PUBLIC_SUPABASE_ANON_KEY to your .env file.') };
  }

  try {
    const supabase = getSupabase();
    
    // Get the redirect URL for the current platform
    const redirectUrl = AuthSession.makeRedirectUri({
      scheme: 'mindpath',
      path: 'auth/callback',
    });

    // Start the OAuth flow
    const { data, error } = await supabase.auth.signInWithOAuth({
      provider: 'google',
      options: {
        redirectTo: redirectUrl,
        skipBrowserRedirect: true, // We'll handle the redirect ourselves
      },
    });

    if (error) throw error;
    if (!data.url) throw new Error('No OAuth URL returned');

    // Open the browser for authentication
    const result = await WebBrowser.openAuthSessionAsync(
      data.url,
      redirectUrl,
      {
        showInRecents: true,
        preferEphemeralSession: false,
      }
    );

    if (result.type === 'success' && result.url) {
      // Extract the tokens from the URL
      const url = new URL(result.url);
      const params = new URLSearchParams(url.hash.substring(1)); // Remove the # prefix
      
      const accessToken = params.get('access_token');
      const refreshToken = params.get('refresh_token');

      if (accessToken) {
        // Set the session with the tokens
        const { data: sessionData, error: sessionError } = await supabase.auth.setSession({
          access_token: accessToken,
          refresh_token: refreshToken || '',
        });

        if (sessionError) throw sessionError;
        
        // Create user profile if it doesn't exist
        if (sessionData.user) {
          try {
            await supabase.from('users').upsert({
              id: sessionData.user.id,
              email: sessionData.user.email,
              display_name: sessionData.user.user_metadata?.full_name || sessionData.user.email?.split('@')[0],
              has_completed_onboarding: false,
              preferences: {
                notifications: true,
                darkMode: 'system',
                fontSize: 'normal',
                hapticFeedback: true,
                analyticsOptIn: true,
              },
            } as any, { onConflict: 'id' });
          } catch (dbError) {
            console.warn('Error upserting user:', dbError);
          }
        }

        return { user: sessionData.user, error: null };
      }
    }

    if (result.type === 'cancel') {
      return { user: null, error: new Error('Sign in was cancelled') };
    }

    return { user: null, error: new Error('Authentication failed') };
  } catch (error) {
    console.error('Google sign in error:', error);
    return { user: null, error: error as Error };
  }
}

/**
 * Sign in with Apple OAuth
 * Uses expo-auth-session for proper mobile OAuth flow
 */
export async function signInWithApple(): Promise<{ user: User | null; error: Error | null }> {
  if (!isSupabaseConfigured) {
    return { user: null, error: new Error('Supabase not configured. Please add EXPO_PUBLIC_SUPABASE_URL and EXPO_PUBLIC_SUPABASE_ANON_KEY to your .env file.') };
  }

  // Apple Sign In is only available on iOS
  if (Platform.OS !== 'ios') {
    return { user: null, error: new Error('Apple Sign In is only available on iOS devices') };
  }

  try {
    const supabase = getSupabase();
    
    const redirectUrl = AuthSession.makeRedirectUri({
      scheme: 'mindpath',
      path: 'auth/callback',
    });

    const { data, error } = await supabase.auth.signInWithOAuth({
      provider: 'apple',
      options: {
        redirectTo: redirectUrl,
        skipBrowserRedirect: true,
      },
    });

    if (error) throw error;
    if (!data.url) throw new Error('No OAuth URL returned');

    const result = await WebBrowser.openAuthSessionAsync(
      data.url,
      redirectUrl,
      {
        showInRecents: true,
        preferEphemeralSession: false,
      }
    );

    if (result.type === 'success' && result.url) {
      const url = new URL(result.url);
      const params = new URLSearchParams(url.hash.substring(1));
      
      const accessToken = params.get('access_token');
      const refreshToken = params.get('refresh_token');

      if (accessToken) {
        const { data: sessionData, error: sessionError } = await supabase.auth.setSession({
          access_token: accessToken,
          refresh_token: refreshToken || '',
        });

        if (sessionError) throw sessionError;

        if (sessionData.user) {
          try {
            await supabase.from('users').upsert({
              id: sessionData.user.id,
              email: sessionData.user.email,
              display_name: sessionData.user.user_metadata?.full_name || 'User',
              has_completed_onboarding: false,
              preferences: {
                notifications: true,
                darkMode: 'system',
                fontSize: 'normal',
                hapticFeedback: true,
                analyticsOptIn: true,
              },
            } as any, { onConflict: 'id' });
          } catch (dbError) {
            console.warn('Error upserting user:', dbError);
          }
        }

        return { user: sessionData.user, error: null };
      }
    }

    if (result.type === 'cancel') {
      return { user: null, error: new Error('Sign in was cancelled') };
    }

    return { user: null, error: new Error('Authentication failed') };
  } catch (error) {
    console.error('Apple sign in error:', error);
    return { user: null, error: error as Error };
  }
}

/**
 * Sign out the current user
 */
export async function signOut(): Promise<{ error: Error | null }> {
  if (!isSupabaseConfigured) {
    // Clear local storage for guest users
    await AsyncStorage.multiRemove([
      '@mindpath_safety_plan',
      '@mindpath_assessments',
      '@mindpath_user',
    ]);
    return { error: null };
  }

  try {
    const supabase = getSupabase();
    const { error } = await supabase.auth.signOut();
    if (error) throw error;
    return { error: null };
  } catch (error) {
    return { error: error as Error };
  }
}

/**
 * Get the current session
 */
export async function getSession() {
  if (!isSupabaseConfigured) {
    return { session: null, error: null };
  }

  try {
    const supabase = getSupabase();
    const { data, error } = await supabase.auth.getSession();
    if (error) throw error;
    return { session: data.session, error: null };
  } catch (error) {
    return { session: null, error: error as Error };
  }
}

/**
 * Get the current user
 */
export async function getCurrentUser(): Promise<User | null> {
  if (!isSupabaseConfigured) {
    return null;
  }

  try {
    const supabase = getSupabase();
    const { data: { user } } = await supabase.auth.getUser();
    return user;
  } catch {
    return null;
  }
}

/**
 * Send password reset email
 */
export async function resetPassword(email: string): Promise<{ error: Error | null }> {
  if (!isSupabaseConfigured) {
    return { error: new Error('Supabase not configured') };
  }

  try {
    const supabase = getSupabase();
    const { error } = await supabase.auth.resetPasswordForEmail(email, {
      redirectTo: 'mindpath://auth/reset-password',
    });
    if (error) throw error;
    return { error: null };
  } catch (error) {
    return { error: error as Error };
  }
}

/**
 * Delete user account and all data (Right to be forgotten)
 */
export async function deleteAccount(): Promise<{ error: Error | null }> {
  if (!isSupabaseConfigured) {
    // Clear local storage for guest users
    await AsyncStorage.multiRemove([
      '@mindpath_safety_plan',
      '@mindpath_assessments',
      '@mindpath_user',
    ]);
    return { error: null };
  }

  try {
    const supabase = getSupabase();
    const user = await getCurrentUser();
    
    if (!user) {
      throw new Error('No user logged in');
    }

    // Delete all user data from database
    // The database should have CASCADE DELETE set up, but we'll be explicit
    await supabase.from('assessments').delete().eq('user_id', user.id);
    await supabase.from('safety_plans').delete().eq('user_id', user.id);
    await supabase.from('analytics_events').delete().eq('user_id', user.id);
    await supabase.from('users').delete().eq('id', user.id);

    // Sign out
    await supabase.auth.signOut();

    return { error: null };
  } catch (error) {
    return { error: error as Error };
  }
}

/**
 * Listen to auth state changes
 */
export function onAuthStateChange(
  callback: (user: User | null) => void
): (() => void) | undefined {
  const supabase = getSupabaseSafe();
  
  if (!supabase) {
    callback(null);
    return undefined;
  }

  const { data: { subscription } } = supabase.auth.onAuthStateChange(
    (event, session) => {
      callback(session?.user ?? null);
    }
  );

  return () => subscription.unsubscribe();
}

