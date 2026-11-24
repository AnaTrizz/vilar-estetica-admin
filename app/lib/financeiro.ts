import { createClient } from '@/app/lib/supabase-server';
import {
  fimDoMes,
  limitesISO,
  mesDoTimestamp,
  somarMeses,
} from '@/app/lib/formatar';

type DB = Awaited<ReturnType<typeof createClient>>;

export type AgFin = {
  inicio: string;
  status: string;
  status_pagamento: string | null;
  valor: number | null;
};
export type DespFin = { valor: number; data_despesa: string };

export type Resumo = {
  receita: number; 
  aReceber: number;
  aReceberRealizado: number; 
  previsto: number; 
  despesas: number;
  lucro: number; 
  qtd: Record<string, number>;
};

export function calcular(ags: AgFin[], desps: DespFin[]): Resumo {
  const r: Resumo = {
    receita: 0,
    aReceber: 0,
    aReceberRealizado: 0,
    previsto: 0,
    despesas: 0,
    lucro: 0,
    qtd: { pendente: 0, confirmado: 0, realizado: 0, cancelado: 0 },
  };

  for (const a of ags) {
    const v = Number(a.valor ?? 0);
    r.qtd[a.status] = (r.qtd[a.status] ?? 0) + 1;
    if (a.status === 'cancelado') continue;
    if (a.status_pagamento === 'pago') {
      r.receita += v;
    } else if (a.status_pagamento !== 'isento') {
      r.aReceber += v;
      if (a.status === 'realizado') r.aReceberRealizado += v;
    }
  }
  r.previsto = r.receita + r.aReceber;

  for (const d of desps) r.despesas += Number(d.valor ?? 0);
  r.lucro = r.receita - r.despesas;
  return r;
}

async function buscarPeriodo(supabase: DB, de: string, ate: string) {
  const { inicio, fim } = limitesISO(de, ate);
  const [ag, dp] = await Promise.all([
    supabase
      .from('agendamentos')
      .select('inicio, status, status_pagamento, valor')
      .gte('inicio', inicio)
      .lte('inicio', fim),
    supabase
      .from('despesas')
      .select('valor, data_despesa')
      .gte('data_despesa', de)
      .lte('data_despesa', ate),
  ]);
  if (ag.error) throw new Error(`agendamentos: ${ag.error.message}`);
  if (dp.error) throw new Error(`despesas: ${dp.error.message}`);
  return {
    ags: (ag.data ?? []) as unknown as AgFin[],
    desps: (dp.data ?? []) as unknown as DespFin[],
  };
}

export async function resumoPeriodo(supabase: DB, de: string, ate: string) {
  const { ags, desps } = await buscarPeriodo(supabase, de, ate);
  return calcular(ags, desps);
}

export async function serieMensal(supabase: DB, referencia: string, meses: number) {
  const ultimo = referencia.slice(0, 7);
  const primeiro = somarMeses(ultimo, -(meses - 1));
  const { ags, desps } = await buscarPeriodo(
    supabase,
    `${primeiro}-01`,
    fimDoMes(referencia)
  );

  const lista: { mes: string; receita: number; despesas: number }[] = [];
  for (let i = 0; i < meses; i++) {
    const mes = somarMeses(primeiro, i);
    const r = calcular(
      ags.filter((a) => mesDoTimestamp(a.inicio) === mes),
      desps.filter((d) => d.data_despesa.slice(0, 7) === mes)
    );
    lista.push({ mes, receita: r.receita, despesas: r.despesas });
  }
  return lista;
}
