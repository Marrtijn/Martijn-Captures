import { createClient } from '@/lib/supabase/server';

// Alleen op de server. Het beheerders-e-mailadres komt uit ADMIN_EMAIL en wordt nooit naar de browser gestuurd.
export async function getSession() {
  const supabase = await createClient();
  const { data } = await supabase.auth.getUser();
  const user = data?.user || null;
  const admin = (process.env.ADMIN_EMAIL || '').trim().toLowerCase();
  const isAdmin = !!(user && admin && user.email?.toLowerCase() === admin && user.email_confirmed_at);
  return {
    supabase,
    user: user ? { id: user.id, name: user.user_metadata?.name || 'Lid' } : null,
    isAdmin,
  };
}
