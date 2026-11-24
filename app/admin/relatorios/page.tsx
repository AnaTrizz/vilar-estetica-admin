import { Suspense } from 'react';
import { connection } from 'next/server';
import { verifySession } from '@/app/lib/dal';
import { createClient } from '@/app/lib/supabase-server';
import { calcular } from '@/app/lib/financeiro';
import {
  SELECT_AGENDAMENTO,
  normalizar,
  type LinhaBruta,
} from '@/app/lib/agendamentos';
import {
  brl,
  dataBR,
  dataHoraBR,
  ehData,
  fimDoMes,
  hojeBR,
  inicioDoMes,
  limitesISO,
  um,
} from '@/app/lib/formatar';
import { Aviso, Carregando, Cartao, Selo, Titulo, tabela, ui } from '../componentes';
import ImprimirButton from './imprimir-button';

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
  const hoje = hojeBR();
  const deParam = um(sp.de) ?? '';
  const ateParam = um(sp.ate) ?? '';
  const de = ehData(deParam) ? deParam : inicioDoMes(hoje);
  const ate = ehData(ateParam) ? ateParam : fimDoMes(hoje);
  const { inicio, fim } = limitesISO(de, ate);

  const supabase = await createClient();
  const [agRes, dpRes] = await Promise.all([
    supabase
      .from('agendamentos')
      .select(SELECT_AGENDAMENTO)
      .gte('inicio', inicio)
      .lte('inicio', fim)
      .order('inicio', { ascending: true }),
    supabase
      .from('despesas')
      .select('id, descricao, categoria, valor, data_despesa')
      .gte('data_despesa', de)
      .lte('data_despesa', ate)
      .order('data_despesa', { ascending: true }),
  ]);

  if (agRes.error || dpRes.error) {
    return (
      <>
        <Titulo titulo="Relatórios" />
        <Aviso
          texto={`Não foi possível gerar o relatório: ${
            agRes.error?.message ?? dpRes.error?.message
          }`}
        />
      </>
    );
  }

  const ags = ((agRes.data ?? []) as unknown as LinhaBruta[]).map(normalizar);
  const desps = (dpRes.data ?? []) as unknown as Despesa[];
  const resumo = calcular(
    ags.map((a) => ({
      inicio: a.inicio,
      status: a.status,
      status_pagamento: a.pagamento,
      valor: a.valor,
    })),
    desps
  );

  const consulta = `de=${de}&ate=${ate}`;

  return (
    <>
      <div className="print:hidden">
        <Titulo titulo="Relatórios" descricao="Escolha o período, confira e exporte.">
          <ImprimirButton />
        </Titulo>

        <form
          action="/admin/relatorios"
          className={`mb-3 flex flex-wrap items-end gap-3 ${ui.caixa}`}
        >
          <label className={ui.rotulo}>
            De
            <input type="date" name="de" defaultValue={de} className={ui.campo} />
          </label>
          <label className={ui.rotulo}>
            Até
            <input type="date" name="ate" defaultValue={ate} className={ui.campo} />
          </label>
          <button type="submit" className={ui.botao}>
            Gerar relatório
          </button>
        </form>

        <div className="mb-6 flex flex-wrap gap-4 text-sm">
          <a
            className={ui.link}
            href={`/admin/relatorios/export?tipo=agendamentos&${consulta}`}
          >
            Baixar agendamentos (CSV)
          </a>
          <a
            className={ui.link}
            href={`/admin/relatorios/export?tipo=despesas&${consulta}`}
          >
            Baixar despesas (CSV)
          </a>
        </div>
      </div>

      <div className="hidden print:mb-4 print:block">
        <h1 className="font-serif text-2xl tracking-widest">VV VILLAR</h1>
        <p className="text-sm">
          Relatório · Período: {dataBR(de)} a {dataBR(ate)}
        </p>
      </div>

      <div className="mb-8 grid gap-3 sm:grid-cols-2 xl:grid-cols-3 print:grid-cols-3">
        <Cartao titulo="Receita" valor={brl(resumo.receita)} tom="verde" detalhe="Pagamentos já recebidos" />
        <Cartao titulo="A receber" valor={brl(resumo.aReceber)} tom="ambar" detalhe="Pagamento ainda não recebido" />
        <Cartao titulo="Previsto" valor={brl(resumo.previsto)} tom="azul" detalhe="Receita mais a receber" />
        <Cartao titulo="Despesas" valor={brl(resumo.despesas)} tom="vermelho" />
        <Cartao
          titulo="Lucro"
          valor={brl(resumo.lucro)}
          tom={resumo.lucro >= 0 ? 'verde' : 'vermelho'}
        />
        <Cartao
          titulo="Agendamentos"
          valor={String(ags.length)}
          detalhe={`${resumo.qtd.realizado} realizados · ${
            resumo.qtd.confirmado + resumo.qtd.pendente
          } em aberto · ${resumo.qtd.cancelado} cancelados`}
        />
      </div>

      <h2 className="mb-2 font-serif text-xl">Agendamentos do período</h2>
      <div className={`${tabela.caixa} mb-8`}>
        <table className="w-full text-sm">
          <thead className={tabela.cabeca}>
            <tr>
              <th className={tabela.th}>Data e hora</th>
              <th className={tabela.th}>Cliente</th>
              <th className={tabela.th}>Procedimentos</th>
              <th className={tabela.th}>Valor</th>
              <th className={tabela.th}>Status</th>
              <th className={tabela.th}>Pagamento</th>
            </tr>
          </thead>
          <tbody>
            {ags.length === 0 && (
              <tr>
                <td className={tabela.td} colSpan={6}>
                  Nenhum agendamento neste período.
                </td>
              </tr>
            )}
            {ags.map((a) => (
              <tr key={a.id} className={tabela.linha}>
                <td className={`${tabela.td} whitespace-nowrap`}>{dataHoraBR(a.inicio)}</td>
                <td className={tabela.td}>{a.cliente}</td>
                <td className={tabela.td}>{a.procedimentos}</td>
                <td className={`${tabela.td} whitespace-nowrap`}>{brl(a.valor)}</td>
                <td className={tabela.td}>
                  <Selo texto={a.status} />
                </td>
                <td className={tabela.td}>
                  <Selo texto={a.pagamento} />
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <h2 className="mb-2 font-serif text-xl">Despesas do período</h2>
      <div className={tabela.caixa}>
        <table className="w-full text-sm">
          <thead className={tabela.cabeca}>
            <tr>
              <th className={tabela.th}>Data</th>
              <th className={tabela.th}>Descrição</th>
              <th className={tabela.th}>Categoria</th>
              <th className={tabela.th}>Valor</th>
            </tr>
          </thead>
          <tbody>
            {desps.length === 0 && (
              <tr>
                <td className={tabela.td} colSpan={4}>
                  Nenhuma despesa neste período.
                </td>
              </tr>
            )}
            {desps.map((d) => (
              <tr key={d.id} className={tabela.linha}>
                <td className={tabela.td}>{dataBR(d.data_despesa)}</td>
                <td className={tabela.td}>{d.descricao}</td>
                <td className={tabela.td}>{d.categoria ?? '—'}</td>
                <td className={tabela.td}>{brl(d.valor)}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </>
  );
}

export default function RelatoriosPage({ searchParams }: { searchParams: SP }) {
  return (
    <Suspense fallback={<Carregando />}>
      <Conteudo searchParams={searchParams} />
    </Suspense>
  );
}
