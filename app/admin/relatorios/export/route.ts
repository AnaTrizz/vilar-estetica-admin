import { verifySession } from '@/app/lib/dal';
import { createClient } from '@/app/lib/supabase-server';
import {
  SELECT_AGENDAMENTO,
  normalizar,
  type LinhaBruta,
} from '@/app/lib/agendamentos';
import { dataBR, dataHoraBR, ehData, limitesISO } from '@/app/lib/formatar';

type Despesa = {
  descricao: string;
  categoria: string | null;
  valor: number;
  data_despesa: string;
};

function numero(v: number): string {
  return v.toFixed(2).replace('.', ',');
}

function montarCSV(linhas: string[][]): string {
  const corpo = linhas
    .map((l) => l.map((c) => `"${c.replace(/"/g, '""')}"`).join(';'))
    .join('\r\n');
  return '\uFEFF' + corpo;
}

export async function GET(request: Request) {
  await verifySession();

  const { searchParams } = new URL(request.url);
  const tipo = searchParams.get('tipo') ?? 'agendamentos';
  const de = searchParams.get('de') ?? '';
  const ate = searchParams.get('ate') ?? '';
  if (!ehData(de) || !ehData(ate)) {
    return new Response('Período inválido.', { status: 400 });
  }

  const supabase = await createClient();
  let linhas: string[][];

  if (tipo === 'despesas') {
    const { data, error } = await supabase
      .from('despesas')
      .select('descricao, categoria, valor, data_despesa')
      .gte('data_despesa', de)
      .lte('data_despesa', ate)
      .order('data_despesa', { ascending: true });
    if (error) return new Response(error.message, { status: 500 });

    linhas = [['Data', 'Descrição', 'Categoria', 'Valor']];
    for (const d of (data ?? []) as unknown as Despesa[]) {
      linhas.push([
        dataBR(d.data_despesa),
        d.descricao,
        d.categoria ?? '',
        numero(Number(d.valor)),
      ]);
    }
  } else {
    const { inicio, fim } = limitesISO(de, ate);
    const { data, error } = await supabase
      .from('agendamentos')
      .select(SELECT_AGENDAMENTO)
      .gte('inicio', inicio)
      .lte('inicio', fim)
      .order('inicio', { ascending: true });
    if (error) return new Response(error.message, { status: 500 });

    linhas = [['Data e hora', 'Cliente', 'Telefone', 'Procedimentos', 'Valor', 'Status', 'Pagamento']];
    for (const a of ((data ?? []) as unknown as LinhaBruta[]).map(normalizar)) {
      linhas.push([
        dataHoraBR(a.inicio),
        a.cliente,
        a.telefone,
        a.procedimentos,
        numero(a.valor),
        a.status,
        a.pagamento,
      ]);
    }
  }

  return new Response(montarCSV(linhas), {
    headers: {
      'Content-Type': 'text/csv; charset=utf-8',
      'Content-Disposition': `attachment; filename="${tipo}-${de}-a-${ate}.csv"`,
    },
  });
}
