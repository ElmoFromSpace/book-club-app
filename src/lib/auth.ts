import { supabase } from './supabase'

// Email + password sign-in. No email service needed: "Confirm email" is turned
// off in Supabase, so a new account can be used right away.
// An invite code is optional: with one you join that club right away, without one you can start your own.

export async function signIn(email: string, password: string): Promise<void> {
  const { error } = await supabase.auth.signInWithPassword({ email, password })
  if (error) throw error
}

// Creating an account also signs you in, and the database trigger
// in supabase/setup.sql creates your profile automatically.
// The invite code travels in `data`; the trigger reads it and refuses the sign-up if it's wrong.
export async function signUp(email: string, password: string, inviteCode: string): Promise<void> {
  const { error } = await supabase.auth.signUp({ 
    email, 
    password,
    options: { data: { invite_code: inviteCode.trim() } },
   })
  if (error) throw error
}

export async function signOut(): Promise<void> {
  const { error } = await supabase.auth.signOut()
  if (error) throw error
}
