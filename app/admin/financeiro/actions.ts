'use server';

import { revalidatePath } from 'next/cache';
import { verifySession } from '@/app/lib/dal';
import { createClient } from '@/app/lib/supabase-server';

export async function adicionarDespesa(formData: FormData) {
  await verifySession();

  const descricao = String(formData.get('descricao') ?? '').trim();
  const categoria = String(formData.get('categoria') ?? '').trim();
  const valor = Number(String(formData.get('valor') ?? '').replace(',', '.'));
  const data = String(formData.get('data_despesa') ?? '');

  if (
    !descricao ||
    !Number.isFinite(valor) ||
    valor <= 0 ||
    !/^\d{4}-\d{2}-\d{2}$/.test(data)
  ) {
    throw new Error('Dados da despesa inválidos.');
  }

  const supabase = await createClient();
  const { error } = await supabase.from('despesas').insert({
    descricao,
    categoria: categoria || null,
    valor,
    data_despesa: data,
  });
  if (error) throw new Error(error.message);

  revalidatePath('/admin', 'layout');
}

export async function removerDespesa(id: string) {
  await verifySession();
  const supabase = await createClient();
  const { error } = await supabase.from('despesas').delete().eq('id', id);
  if (error) throw new Error(error.message);
  revalidatePath('/admin', 'layout');
}
