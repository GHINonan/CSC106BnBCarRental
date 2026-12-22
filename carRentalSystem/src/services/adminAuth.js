import { requireSupabase } from '../supabase'

export async function getAdminUser() {
  const supabase = requireSupabase()

  const { data, error } = await supabase.auth.getUser()

  if (error || !data.user) return null

  const { data: admin, error: adminError } = await supabase
    .from('admin_users')
    .select('user_id')
    .eq('user_id', data.user.id)
    .maybeSingle()

  if (adminError) throw adminError

  return admin ? data.user : null
}

export async function signInAdmin(email, password) {
  const supabase = requireSupabase()

  const { error } = await supabase.auth.signInWithPassword({
    email: email.trim(),
    password,
  })

  if (error) throw error

  try {
    const admin = await getAdminUser()

    if (!admin) {
      throw new Error('This account has no administrator access.')
    }

    return admin
  } catch (error) {
    await supabase.auth.signOut({ scope: 'local' })
    throw error
  }
}

export async function signOutAdmin() {
  const supabase = requireSupabase()

  const { error } = await supabase.auth.signOut({
    scope: 'local',
  })

  if (error) throw error
}