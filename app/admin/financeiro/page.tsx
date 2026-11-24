import { Suspense } from 'react';
import { connection } from 'next/server';
import { verifySession } from '@/app/lib/dal';
import { createClient } from '@/app/lib/supabase-server';
import { resumoPeriodo, serieMensal } from '@/app/lib/financeiro';
import {
  SELECT_AGENDAMENTO,
  normalizar,
  type LinhaBruta,
} from '@/app/lib/agendamentos';
import {
  brl,
  dataBR,
  dataHoraBR,
  ehMes,
  fimDoMes,
  hojeBR,
  mesExtenso,
  um,
} from '@/app/lib/formatar';
import {
  Aviso,
  Barras,
  BotaoAcao,
  Carregando,
  Cartao,
  Selo,
  Titulo,
  tabela,
  ui,
} from '../componentes';
import { marcarPago } from '../agendamentos/actions';
import { adicionarDespesa, removerDespesa } from './actions';

type SP = Promise<Record<string, string | string[] | undefined>>;
type Despesa = {
  id: string;
  descricao: string;
  categoria: string | null;
  valor: number;
  data_despesa: string;
};

async function Conteudo({ searchParams }: { searchParams: SP }) {
  await connection();
  await verifySession();

  const sp = await searchParams;
  const supabase = await createClient();
  const hoje = hojeBR();
  const mesParam = um(sp.mes) ?? '';
  const mes = ehMes(mesParam) ? mesParam : hoje.slice(0, 7);
  const de = `${mes}-01`;
  const ate = fimDoMes(de);

  const [resumo, serie, despesasRes, pendentesRes] = await Promise.all([
    resumoPeriodo(supabase, de, ate),
    serieMensal(supabase, de, 6),
    supabase
      .from('despesas')
      .select('id, descricao, categoria, valor, data_despesa')
      .gte('data_despesa', de)
      .lte('data_despesa', ate)
      .order('data_despesa', { ascending: false }),
    supabase
      .from('agendamentos')
      .select(SELECT_AGENDAMENTO)
      .neq('status', 'cancelado')
      .eq('status_pagamento', 'pendente')
      .order('inicio', { ascending: true }),
  ]);

  const despesas = (despesasRes.data ?? []) as unknown as Despesa[];
  const pendentes = ((pendentesRes.data ?? []) as unknown as LinhaBruta[]).map(
    normalizar
  );

  return (
    <>
      <Titulo titulo="Financeiro" descricao={`Resultado de ${mesExtenso(mes)}`}>
        <form action="/admin/financeiro" className="flex items-center gap-2 text-sm">
          <input type="month" name="mes" defaultValue={mes} className={ui.campo} />
          <button type="submit" className={ui.botao}>
            Ver mês
          </button>
        </form>
      </Titulo>

      <div className="mb-8 grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
        <Cartao titulo="Receita" valor={brl(resumo.receita)} tom="verde" detalhe="Pagamentos já recebidos" />
        <Cartao titulo="A receber" valor={brl(resumo.aReceber)} tom="ambar" detalhe="Pagamento ainda não recebido" />
        <Cartao titulo="Despesas" valor={brl(resumo.despesas)} tom="vermelho" />
        <Cartao
          titulo="Lucro"
          valor={brl(resumo.lucro)}
          tom={resumo.lucro >= 0 ? 'verde' : 'vermelho'}
          detalhe="Receita menos despesas"
        />
      </div>

      <div className="mb-8">
        <Barras dados={serie} />
      </div>

      <h2 className="mb-2 font-serif text-xl">Pagamentos pendentes (todos os meses)</h2>
      {pendentesRes.error && (
        <Aviso texto={`Erro ao carregar pendências: ${pendentesRes.error.message}`} />
      )}
      <div className={`${tabela.caixa} mb-8`}>
        <table className="w-full text-sm">
          <thead className={tabela.cabeca}>
            <tr>
              <th className={tabela.th}>Data</th>
              <th className={tabela.th}>Cliente</th>
              <th className={tabela.th}>Procedimentos</th>
              <th className={tabela.th}>Status</th>
              <th className={tabela.th}>Valor</th>
              <th className={tabela.th}>Ação</th>
            </tr>
          </thead>
          <tbody>
            {pendentes.length === 0 && (
              <tr>
                <td className={tabela.td} colSpan={6}>
                  Nenhum pagamento pendente.
                </td>
              </tr>
            )}
            {pendentes.map((a) => (
              <tr key={a.id} className={tabela.linha}>
                <td className={`${tabela.td} whitespace-nowrap`}>{dataHoraBR(a.inicio)}</td>
                <td className={tabela.td}>{a.cliente}</td>
                <td className={tabela.td}>{a.procedimentos}</td>
                <td className={tabela.td}>
                  <Selo texto={a.status} />
                </td>
                <td className={tabela.td}>{brl(a.valor)}</td>
                <td className={tabela.td}>
                  <BotaoAcao acao={marcarPago.bind(null, a.id)} rotulo="Marcar pago" tom="verde" />
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <h2 className="mb-2 font-serif text-xl">Despesas de {mesExtenso(mes)}</h2>
      <form
        action={adicionarDespesa}
        className={`mb-3 flex flex-wrap items-end gap-3 ${ui.caixa}`}
      >
        <label className={ui.rotulo}>
          Descrição
          <input name="descricao" required className={ui.campo} />
        </label>
        <label className={ui.rotulo}>
          Categoria (opcional)
          <input name="categoria" placeholder="Ex.: Materiais" className={ui.campo} />
        </label>
        <label className={ui.rotulo}>
          Valor (R$)
          <input name="valor" type="number" step="0.01" min="0.01" required className={ui.campo} />
        </label>
        <label className={ui.rotulo}>
          Data
          <input name="data_despesa" type="date" defaultValue={hoje} required className={ui.campo} />
        </label>
        <button type="submit" className={ui.botao}>
          Adicionar despesa
        </button>
      </form>

      <div className={tabela.caixa}>
        <table className="w-full text-sm">
          <thead className={tabela.cabeca}>
            <tr>
              <th className={tabela.th}>Data</th>
              <th className={tabela.th}>Descrição</th>
              <th className={tabela.th}>Categoria</th>
              <th className={tabela.th}>Valor</th>
              <th className={tabela.th}>Ação</th>
            </tr>
          </thead>
          <tbody>
            {despesas.length === 0 && (
              <tr>
                <td className={tabela.td} colSpan={5}>
                  Nenhuma despesa neste mês.
                </td>
              </tr>
            )}
            {despesas.map((d) => (
              <tr key={d.id} className={tabela.linha}>
                <td className={tabela.td}>{dataBR(d.data_despesa)}</td>
                <td className={tabela.td}>{d.descricao}</td>
                <td className={tabela.td}>{d.categoria ?? '—'}</td>
                <td className={tabela.td}>{brl(d.valor)}</td>
                <td className={tabela.td}>
                  <BotaoAcao
                    acao={removerDespesa.bind(null, d.id)}
                    rotulo="Excluir"
                    tom="vermelho"
                    confirmar="Excluir esta despesa?"
                  />
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </>
  );
}

export default function FinanceiroPage({ searchParams }: { searchParams: SP }) {
  return (
    <Suspense fallback={<Carregando />}>
      <Conteudo searchParams={searchParams} />
    </Suspense>
  );
}
