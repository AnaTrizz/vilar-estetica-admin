import type { ReactNode } from 'react';
import Link from 'next/link';
import { brl, nomeMes } from '@/app/lib/formatar';

export { default as BotaoAcao } from './botao-acao';

export const ui = {
  campo:
    'rounded-lg border border-[#d9cdbf] bg-white px-3 py-1.5 text-sm text-[#2a1a12] outline-none transition focus:border-[#b8794f] focus:ring-2 focus:ring-[#b8794f]/30',
  botao:
    'rounded-full bg-[#b8794f] px-5 py-1.5 text-sm font-medium text-white transition hover:bg-[#a0663f] active:scale-95',
  botaoSec:
    'rounded-full border border-[#c9b8a8] bg-white px-4 py-1.5 text-sm text-[#5c4a3a] transition hover:bg-[#f5efe6] active:scale-95',
  caixa: 'rounded-xl border border-[#e8ddd0] bg-white p-4',
  rotulo: 'flex flex-col gap-1 text-sm text-[#5c4a3a]',
  link: 'text-[#b8794f] underline underline-offset-2 hover:text-[#a0663f]',
};

export const tabela = {
  caixa: 'overflow-x-auto rounded-xl border border-[#e8ddd0] bg-white',
  cabeca: 'bg-[#f5efe6] text-left text-xs text-[#8a7460]',
  th: 'px-3 py-2.5 font-medium',
  td: 'px-3 py-2.5 align-top',
  linha: 'border-t border-[#efe7dc] transition hover:bg-[#faf6f0]',
};

export function Titulo({
  titulo,
  descricao,
  children,
}: {
  titulo: string;
  descricao?: string;
  children?: ReactNode;
}) {
  return (
    <div className="mb-7 flex flex-wrap items-end justify-between gap-3 print:mb-3">
      <div>
        <h1 className="font-serif text-3xl tracking-tight text-[#2a1a12]">{titulo}</h1>
        <div className="mt-2 h-0.5 w-10 bg-[#b8794f]" />
        {descricao && <p className="mt-2 text-sm text-[#8a7460]">{descricao}</p>}
      </div>
      {children}
    </div>
  );
}

export function Carregando() {
  return (
    <div className="animate-pulse space-y-4">
      <div className="h-8 w-56 rounded bg-[#e8ddd0]" />
      <div className="grid gap-3 sm:grid-cols-3">
        {[0, 1, 2].map((i) => (
          <div key={i} className="h-24 rounded-xl bg-[#e8ddd0]" />
        ))}
      </div>
      <div className="h-64 rounded-xl bg-[#e8ddd0]" />
    </div>
  );
}

const tonsCartao = {
  neutro: { valor: 'text-[#2a1a12]', barra: 'bg-[#c9b8a8]' },
  verde: { valor: 'text-[#2f5d3a]', barra: 'bg-[#2f5d3a]' },
  ambar: { valor: 'text-[#9a6a1f]', barra: 'bg-[#c98f2b]' },
  azul: { valor: 'text-[#3a566b]', barra: 'bg-[#6f8fa5]' },
  vermelho: { valor: 'text-[#8a2f2f]', barra: 'bg-[#8a2f2f]' },
};

export function Cartao({
  titulo,
  valor,
  detalhe,
  tom = 'neutro',
  href,
}: {
  titulo: string;
  valor: string;
  detalhe?: string;
  tom?: keyof typeof tonsCartao;
  href?: string;
}) {
  const t = tonsCartao[tom];
  const corpo = (
    <div
      className={`relative h-full overflow-hidden rounded-xl border border-[#e8ddd0] bg-white p-4 pl-5 transition ${
        href ? 'hover:-translate-y-0.5 hover:shadow-md' : ''
      }`}
    >
      <span className={`absolute inset-y-0 left-0 w-1 ${t.barra}`} />
      <p className="text-sm text-[#8a7460]">{titulo}</p>
      <p className={`mt-1 font-serif text-2xl ${t.valor}`}>{valor}</p>
      {detalhe && <p className="mt-1 text-xs text-[#8a7460]">{detalhe}</p>}
    </div>
  );
  return href ? (
    <Link href={href} className="block">
      {corpo}
    </Link>
  ) : (
    corpo
  );
}

const selos: Record<string, string> = {
  pendente: 'bg-[#f6ead9] text-[#8a5a1f]',
  confirmado: 'bg-[#e6edf2] text-[#3a566b]',
  realizado: 'bg-[#eef6ee] text-[#2f5d3a]',
  cancelado: 'bg-[#efe9e1] text-[#8a7460]',
  pago: 'bg-[#eef6ee] text-[#2f5d3a]',
  isento: 'bg-[#f0e8f3] text-[#6b4a7a]',
};

export function Selo({ texto }: { texto: string | null }) {
  const t = texto ?? '—';
  return (
    <span
      className={`rounded-full px-2.5 py-0.5 text-xs font-medium ${
        selos[t] ?? 'bg-[#efe9e1] text-[#5c4a3a]'
      }`}
    >
      {t}
    </span>
  );
}

export function Aviso({ texto }: { texto: string }) {
  return (
    <p className="rounded-lg border border-[#efcfcf] bg-[#fbeeee] p-3 text-sm text-[#8a2f2f]">
      {texto}
    </p>
  );
}

export function Barras({
  dados,
}: {
  dados: { mes: string; receita: number; despesas: number }[];
}) {
  const max = Math.max(1, ...dados.flatMap((d) => [d.receita, d.despesas]));
  return (
    <div className="rounded-xl border border-[#e8ddd0] bg-white p-4">
      <div className="mb-3 flex gap-4 text-xs text-[#5c4a3a]">
        <span className="flex items-center gap-1">
          <i className="inline-block h-2 w-2 rounded-sm bg-[#b8794f]" /> Receita
        </span>
        <span className="flex items-center gap-1">
          <i className="inline-block h-2 w-2 rounded-sm bg-[#5c4a3a]" /> Despesas
        </span>
      </div>
      <div className="flex items-end gap-3">
        {dados.map((d) => (
          <div key={d.mes} className="flex flex-1 flex-col items-center gap-1">
            <div className="flex h-40 w-full items-end justify-center gap-1">
              <div
                className="w-1/3 rounded-t bg-[#b8794f] transition-opacity hover:opacity-70"
                style={{ height: `${(d.receita / max) * 100}%` }}
                title={`Receita: ${brl(d.receita)}`}
              />
              <div
                className="w-1/3 rounded-t bg-[#5c4a3a] transition-opacity hover:opacity-70"
                style={{ height: `${(d.despesas / max) * 100}%` }}
                title={`Despesas: ${brl(d.despesas)}`}
              />
            </div>
            <span className="text-xs text-[#8a7460]">{nomeMes(d.mes)}</span>
          </div>
        ))}
      </div>
    </div>
  );
}
