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

export async function excluir(id: string) {
  await verifySession();
  const supabase = await createClient();

  // primeiro os procedimentos ligados ao agendamento, depois o agendamento
  const { error: erroItens } = await supabase
    .from('agendamento_procedimentos')
    .delete()
    .eq('agendamento_id', id);
  if (erroItens) throw new Error(erroItens.message);

  // .select('id') devolve as linhas apagadas: se vier vazio, o banco bloqueou (falta de política) ou o id não existe
  const { data, error } = await supabase
    .from('agendamentos')
    .delete()
    .eq('id', id)
    .select('id');
  if (error) throw new Error(error.message);
  if (!data || data.length === 0) {
    throw new Error('Não foi possível excluir: sem permissão no banco ou agendamento não encontrado.');
  }

  revalidatePath('/admin', 'layout');
}