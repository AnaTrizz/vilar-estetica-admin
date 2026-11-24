import { primeiro } from '@/app/lib/formatar';

export const SELECT_AGENDAMENTO =
  'id, inicio, status, status_pagamento, valor, clientes(nome, telefone), agendamento_procedimentos(valor_cobrado, procedimentos(nome))';

type Relacao<T> = T | T[] | null;

export type LinhaBruta = {
  id: string;
  inicio: string;
  status: string;
  status_pagamento: string | null;
  valor: number | null;
  clientes: Relacao<{ nome: string; telefone: string }>;
  agendamento_procedimentos:
    | { valor_cobrado: number; procedimentos: Relacao<{ nome: string }> }[]
    | null;
};

export type Agendamento = {
  id: string;
  inicio: string;
  status: string;
  pagamento: string;
  valor: number;
  cliente: string;
  telefone: string;
  procedimentos: string;
};

export function normalizar(l: LinhaBruta): Agendamento {
  const cliente = primeiro(l.clientes);
  const itens = l.agendamento_procedimentos ?? [];
  const soma = itens.reduce((t, i) => t + Number(i.valor_cobrado ?? 0), 0);
  const nomes = itens
    .map((i) => primeiro(i.procedimentos)?.nome ?? '')
    .filter(Boolean)
    .join(', ');

  return {
    id: l.id,
    inicio: l.inicio,
    status: l.status,
    pagamento: l.status_pagamento ?? 'pendente',
    valor: Number(l.valor ?? soma),
    cliente: cliente?.nome ?? '—',
    telefone: cliente?.telefone ?? '',
    procedimentos: nomes || '—',
  };
}
