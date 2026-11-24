import { Suspense } from 'react';
import Link from 'next/link';
import { connection } from 'next/server';
import { verifySession } from '@/app/lib/dal';
import { createClient } from '@/app/lib/supabase-server';
import { resumoPeriodo, serieMensal } from '@/app/lib/financeiro';
import {
  brl,
  dataHoraBR,
  fimDoMes,
  hojeBR,
  inicioDoMes,
  limitesISO,
  mesExtenso,
  primeiro,
} from '@/app/lib/formatar';
import { Barras, Carregando, Cartao, Selo, Titulo, tabela, ui } from './componentes';

type Proximo = {
  id: string;
  inicio: string;
  status: string;
  status_pagamento: string | null;
  valor: number | null;
  clientes: { nome: string } | { nome: string }[] | null;
};

async function Conteudo() {
  await connection();
  const sessao = await verifySession();
  const supabase = await createClient();

  const hoje = hojeBR();
  const limHoje = limitesISO(hoje, hoje);

  const [resumo, serie, hojeRes, proximosRes] = await Promise.all([
    resumoPeriodo(supabase, inicioDoMes(hoje), fimDoMes(hoje)),
    serieMensal(supabase, hoje, 6),
    supabase
      .from('agendamentos')
      .select('id', { count: 'exact', head: true })
      .gte('inicio', limHoje.inicio)
      .lte('inicio', limHoje.fim)
      .neq('status', 'cancelado'),
    supabase
      .from('agendamentos')
      .select('id, inicio, status, status_pagamento, valor, clientes(nome)')
      .in('status', ['pendente', 'confirmado'])
      .gte('inicio', new Date().toISOString())
      .order('inicio', { ascending: true })
      .limit(8),
  ]);

  const proximos = (proximosRes.data ?? []) as unknown as Proximo[];
  const nome = sessao.nome.split(' ')[0];

  return (
    <>
      <Titulo
        titulo={`Olá, ${nome}`}
        descricao={`Resumo de ${mesExtenso(hoje.slice(0, 7))}`}
      />

      <div className="mb-8 grid gap-3 sm:grid-cols-2 xl:grid-cols-3">
        <Cartao
          titulo="Receita do mês"
          valor={brl(resumo.receita)}
          detalhe="Pagamentos já recebidos"
          tom="verde"
          href="/admin/financeiro"
        />
        <Cartao
          titulo="A receber"
          valor={brl(resumo.aReceber)}
          detalhe="Pagamento ainda não recebido"
          tom="ambar"
          href="/admin/agendamentos?pagamento=pendente"
        />
        <Cartao
          titulo="Previsto"
          valor={brl(resumo.previsto)}
          detalhe="Receita mais a receber"
          tom="azul"
        />
        <Cartao
          titulo="Despesas do mês"
          valor={brl(resumo.despesas)}
          tom="vermelho"
          href="/admin/financeiro"
        />
        <Cartao
          titulo="Lucro do mês"
          valor={brl(resumo.lucro)}
          detalhe="Receita menos despesas"
          tom={resumo.lucro >= 0 ? 'verde' : 'vermelho'}
        />
        <Cartao
          titulo="Agendamentos hoje"
          valor={String(hojeRes.count ?? 0)}
          detalhe={`No mês: ${resumo.qtd.realizado} realizados, ${
            resumo.qtd.confirmado + resumo.qtd.pendente
          } em aberto, ${resumo.qtd.cancelado} cancelados`}
          href="/admin/agendamentos"
        />
      </div>

      <h2 className="mb-2 font-serif text-xl">Últimos 6 meses</h2>
      <div className="mb-8">
        <Barras dados={serie} />
      </div>

      <div className="mb-2 flex items-center justify-between">
        <h2 className="font-serif text-xl">Próximos agendamentos</h2>
        <Link href="/admin/agendamentos" className={`text-sm ${ui.link}`}>
          Ver todos
        </Link>
      </div>
      <div className={tabela.caixa}>
        <table className="w-full text-sm">
          <thead className={tabela.cabeca}>
            <tr>
              <th className={tabela.th}>Data e hora</th>
              <th className={tabela.th}>Cliente</th>
              <th className={tabela.th}>Valor</th>
              <th className={tabela.th}>Status</th>
              <th className={tabela.th}>Pagamento</th>
            </tr>
          </thead>
          <tbody>
            {proximos.length === 0 && (
              <tr>
                <td className={tabela.td} colSpan={5}>
                  Nenhum agendamento futuro em aberto.
                </td>
              </tr>
            )}
            {proximos.map((a) => (
              <tr key={a.id} className={tabela.linha}>
                <td className={`${tabela.td} whitespace-nowrap`}>{dataHoraBR(a.inicio)}</td>
                <td className={tabela.td}>{primeiro(a.clientes)?.nome ?? '—'}</td>
                <td className={tabela.td}>{brl(a.valor)}</td>
                <td className={tabela.td}>
                  <Selo texto={a.status} />
                </td>
                <td className={tabela.td}>
                  <Selo texto={a.status_pagamento ?? 'pendente'} />
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </>
  );
}

export default function AdminPage() {
  return (
    <Suspense fallback={<Carregando />}>
      <Conteudo />
    </Suspense>
  );
}
