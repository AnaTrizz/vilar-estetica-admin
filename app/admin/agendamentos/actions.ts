'use server';

import { revalidatePath } from 'next/cache';
import { verifySession } from '@/app/lib/dal';
import { createClient } from '@/app/lib/supabase-server';

async function atualizar(id: string, campos: Record<string, string | null>) {
  await verifySession(); 
  const supabase = await createClient();
  const { error } = await supabase.from('agendamentos').update(campos).eq('id', id);
  if (error) throw new Error(error.message);
  revalidatePath('/admin', 'layout');
}

export async function confirmar(id: string) {
  await atualizar(id, { status: 'confirmado' });
}

export async function marcarRealizado(id: string) {
  await atualizar(id, {
    status: 'realizado',
    data_conclusao: new Date().toISOString(),
  });
}

export async function cancelar(id: string) {
  await atualizar(id, { status: 'cancelado' });
}

export async function marcarPago(id: string) {
  await atualizar(id, { status_pagamento: 'pago' });
}

export async function marcarIsento(id: string) {
  await atualizar(id, { status_pagamento: 'isento' });
}

export async function marcarPendente(id: string) {
  await atualizar(id, { status_pagamento: 'pendente' });
}
