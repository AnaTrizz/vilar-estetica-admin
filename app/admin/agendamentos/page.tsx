import { Suspense } from 'react';
import Link from 'next/link';
import { connection } from 'next/server';
import { verifySession } from '@/app/lib/dal';
import { createClient } from '@/app/lib/supabase-server';
import {
  SELECT_AGENDAMENTO,
  normalizar,
  type LinhaBruta,
} from '@/app/lib/agendamentos';
import { brl, dataHoraBR, ehData, limitesISO, um, whatsapp } from '@/app/lib/formatar';
import { Aviso, BotaoAcao, Carregando, Selo, Titulo, tabela, ui } from '../componentes';
import {
  cancelar,
  confirmar,
  excluir,
  marcarIsento,
  marcarPago,
  marcarPendente,
  marcarRealizado,
} from './actions';

type SP = Promise<Record<string, string | string[] | undefined>>;

const STATUS = ['pendente', 'confirmado', 'realizado', 'cancelado'];
const PAGAMENTOS = ['pendente', 'pago', 'isento'];

async function Conteudo({ searchParams }: { searchParams: SP }) {
  await connection();
  await verifySession();

  const sp = await searchParams;
  const status = um(sp.status) ?? '';
  const pagamento = um(sp.pagamento) ?? '';
  const de = um(sp.de) ?? '';
  const ate = um(sp.ate) ?? '';

  const supabase = await createClient();
  let consulta = supabase.from('agendamentos').select(SELECT_AGENDAMENTO);
  if (STATUS.includes(status)) consulta = consulta.eq('status', status);
  if (PAGAMENTOS.includes(pagamento))
    consulta = consulta.eq('status_pagamento', pagamento);
  if (ehData(de)) consulta = consulta.gte('inicio', limitesISO(de, de).inicio);
  if (ehData(ate)) consulta = consulta.lte('inicio', limitesISO(ate, ate).fim);

  const { data, error } = await consulta
    .order('inicio', { ascending: false })
    .limit(300);

  if (error) {
    return (
      <>
        <Titulo titulo="Agendamentos" />
        <Aviso texto={`Não foi possível carregar os agendamentos: ${error.message}`} />
      </>
    );
  }

  const linhas = ((data ?? []) as unknown as LinhaBruta[]).map(normalizar);
  const total = linhas
    .filter((a) => a.status !== 'cancelado')
    .reduce((t, a) => t + a.valor, 0);

  const atalhos = [
    { rotulo: 'Todos', href: '/admin/agendamentos', ativo: !status && !pagamento },
    {
      rotulo: 'Pagamento pendente',
      href: '/admin/agendamentos?pagamento=pendente',
      ativo: pagamento === 'pendente' && !status,
    },
    {
      rotulo: 'Pagos',
      href: '/admin/agendamentos?pagamento=pago',
      ativo: pagamento === 'pago' && !status,
    },
    {
      rotulo: 'Confirmados',
      href: '/admin/agendamentos?status=confirmado',
      ativo: status === 'confirmado' && !pagamento,
    },
    {
      rotulo: 'Realizados',
      href: '/admin/agendamentos?status=realizado',
      ativo: status === 'realizado' && !pagamento,
    },
    {
      rotulo: 'Cancelados',
      href: '/admin/agendamentos?status=cancelado',
      ativo: status === 'cancelado' && !pagamento,
    },
  ];

  return (
    <>
      <Titulo
        titulo="Agendamentos"
        descricao={`${linhas.length} encontrados · valor somado (sem cancelados): ${brl(total)}`}
      />

      <div className="mb-3 flex flex-wrap gap-2">
        {atalhos.map((a) => (
          <Link
            key={a.rotulo}
            href={a.href}
            className={`rounded-full border px-3 py-1 text-sm transition ${
              a.ativo
                ? 'border-[#2a1a12] bg-[#2a1a12] text-[#f5efe6]'
                : 'border-[#e8ddd0] bg-white text-[#5c4a3a] hover:bg-[#faf6f0]'
            }`}
          >
            {a.rotulo}
          </Link>
        ))}
      </div>

      <form
        action="/admin/agendamentos"
        className={`mb-4 flex flex-wrap items-end gap-3 ${ui.caixa}`}
      >
        <label className={ui.rotulo}>
          Status
          <select name="status" defaultValue={status} className={ui.campo}>
            <option value="">Todos</option>
            {STATUS.map((s) => (
              <option key={s} value={s}>
                {s}
              </option>
            ))}
          </select>
        </label>
        <label className={ui.rotulo}>
          Pagamento
          <select name="pagamento" defaultValue={pagamento} className={ui.campo}>
            <option value="">Todos</option>
            {PAGAMENTOS.map((s) => (
              <option key={s} value={s}>
                {s}
              </option>
            ))}
          </select>
        </label>
        <label className={ui.rotulo}>
          De
          <input type="date" name="de" defaultValue={de} className={ui.campo} />
        </label>
        <label className={ui.rotulo}>
          Até
          <input type="date" name="ate" defaultValue={ate} className={ui.campo} />
        </label>
        <button type="submit" className={ui.botao}>
          Filtrar
        </button>
        <Link href="/admin/agendamentos" className="py-1.5 text-sm text-[#8a7460] underline">
          Limpar
        </Link>
      </form>

      <div className={tabela.caixa}>
        <table className="w-full text-sm">
          <thead className={tabela.cabeca}>
            <tr>
              <th className={tabela.th}>Data e hora</th>
              <th className={tabela.th}>Cliente</th>
              <th className={tabela.th}>Procedimentos</th>
              <th className={tabela.th}>Valor</th>
              <th className={tabela.th}>Status</th>
              <th className={tabela.th}>Pagamento</th>
              <th className={tabela.th}>Ações</th>
            </tr>
          </thead>
          <tbody>
            {linhas.length === 0 && (
              <tr>
                <td className={tabela.td} colSpan={7}>
                  Nenhum agendamento com esses filtros.
                </td>
              </tr>
            )}
            {linhas.map((a) => (
              <tr
                key={a.id}
                className={`${tabela.linha} ${
                  a.status === 'realizado' && a.pagamento === 'pendente'
                    ? 'bg-[#fbf1e1]'
                    : ''
                }`}
              >
                <td className={`${tabela.td} whitespace-nowrap`}>
                  {dataHoraBR(a.inicio)}
                </td>
                <td className={tabela.td}>
                  <div>{a.cliente}</div>
                  {a.telefone && (
                    <a
                      href={whatsapp(a.telefone)}
                      target="_blank"
                      rel="noreferrer"
                      className={`text-xs ${ui.link}`}
                    >
                      {a.telefone}
                    </a>
                  )}
                </td>
                <td className={tabela.td}>{a.procedimentos}</td>
                <td className={`${tabela.td} whitespace-nowrap`}>{brl(a.valor)}</td>
                <td className={tabela.td}>
                  <Selo texto={a.status} />
                </td>
                <td className={tabela.td}>
                  <Selo texto={a.pagamento} />
                </td>
                <td className={tabela.td}>
                  <div className="flex flex-wrap gap-1">
                    {a.status === 'pendente' && (
                      <BotaoAcao
                        acao={confirmar.bind(null, a.id)}
                        rotulo="Confirmar"
                        tom="azul"
                      />
                    )}
                    {(a.status === 'pendente' || a.status === 'confirmado') && (
                      <BotaoAcao
                        acao={marcarRealizado.bind(null, a.id)}
                        rotulo="Marcar realizado"
                        tom="verde"
                      />
                    )}
                    {(a.status === 'pendente' || a.status === 'confirmado') && (
                      <BotaoAcao
                        acao={cancelar.bind(null, a.id)}
                        rotulo="Cancelar"
                        tom="vermelho"
                        confirmar="Cancelar este agendamento? O horário volta a ficar livre."
                      />
                    )}
                    {a.status !== 'cancelado' && a.pagamento !== 'pago' && (
                      <BotaoAcao
                        acao={marcarPago.bind(null, a.id)}
                        rotulo="Pago"
                        tom="verde"
                      />
                    )}
                    {a.status !== 'cancelado' && a.pagamento !== 'isento' && (
                      <BotaoAcao
                        acao={marcarIsento.bind(null, a.id)}
                        rotulo="Isento"
                      />
                    )}
                    {a.status !== 'cancelado' && a.pagamento !== 'pendente' && (
                      <BotaoAcao
                        acao={marcarPendente.bind(null, a.id)}
                        rotulo="Pagamento pendente"
                      />
                    )}
                    <BotaoAcao
                      acao={excluir.bind(null, a.id)}
                      rotulo="Excluir"
                      tom="vermelho"
                      confirmar="Excluir este agendamento definitivamente? Essa ação não pode ser desfeita e ele sai também do financeiro e dos relatórios."
                    />
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </>
  );
}

export default function AgendamentosPage({ searchParams }: { searchParams: SP }) {
  return (
    <Suspense fallback={<Carregando />}>
      <Conteudo searchParams={searchParams} />
    </Suspense>
  );
}