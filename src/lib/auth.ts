import { supabase } from './supabase'

// Email + password sign-in. No email service needed: "Confirm email" is turned
// off in Supabase, so a new account can be used right away.
// (Before sharing the app we'll add an invite-only rule so only club members can join.)

export async function signIn(email: string, password: string): Promise<void> {
  const { error } = await supabase.auth.signInWithPassword({ email, password })
  if (error) throw error
}

// Creating an account also signs you in, and the database trigger
// in 002_profiles.sql creates your profile automatically.
export async function signUp(email: string, password: string): Promise<void> {
  const { error } = await supabase.auth.signUp({ email, password })
  if (error) throw error
}

export async function signOut(): Promise<void> {
  const { error } = await supabase.auth.signOut()
  if (error) throw error
}
