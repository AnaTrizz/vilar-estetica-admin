import 'server-only';
import { cache } from 'react';
import { redirect } from 'next/navigation';
import { createClient } from '@/app/lib/supabase-server';

export const verifySession = cache(async () => {
  const supabase = await createClient();

  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    redirect('/login');
  }

  const { data: admin } = await supabase
    .from('administradores')
    .select('id, nome, cargo')
    .eq('auth_user_id', user.id)
    .maybeSingle();

  if (!admin) {
    redirect('/login');
  }

  return { userId: user.id, nome: admin.nome, cargo: admin.cargo };
});