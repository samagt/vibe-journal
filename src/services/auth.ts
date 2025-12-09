import { supabase } from "../lib/supabaseClient";

/**
 * Create a new user with email + password.
 */
export async function signUp(email: string, password: string) {
  const { data, error } = await supabase.auth.signUp({
    email,
    password,
  });
  if (error) throw error;
  return data;
}

/**
 * Sign in an existing user.
 */
export async function signIn(email: string, password: string) {
  const { data, error } = await supabase.auth.signInWithPassword({
    email,
    password,
  });
  if (error) throw error;
  return data;
}

/**
 * Sign out the current user.
 */
export async function signOut() {
  const { error } = await supabase.auth.signOut();
  if (error) throw error;
}

/**
 * Get the current authenticated user (session).
 */
export async function getCurrentUser() {
  const { data, error } = await supabase.auth.getUser();

  // When no one is logged in yet, Supabase returns "Auth session missing".
  // We treat that as "no user", not as an error.
  if (error) {
    if (error.message && error.message.includes("Auth session missing")) {
      return null;
    }
    // Any other error is real and should be thrown
    throw error;
  }

  return data.user;
}

/**
 * Subscribe to auth state changes (optional helper)
 * Use this if you want your UI to react when the user logs in/out.
 */
export function onAuthStateChange(callback: (event: string, session: any) => void) {
  return supabase.auth.onAuthStateChange((event, session) => {
    callback(event, session);
  });
}
