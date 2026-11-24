'use client';

import { useFormStatus } from 'react-dom';

const tons = {
  verde: 'border-[#2f5d3a] text-[#2f5d3a] hover:bg-[#eef6ee]',
  azul: 'border-[#3a566b] text-[#3a566b] hover:bg-[#e6edf2]',
  vermelho: 'border-[#8a2f2f] text-[#8a2f2f] hover:bg-[#fbeeee]',
  neutro: 'border-[#c9b8a8] text-[#5c4a3a] hover:bg-[#f5efe6]',
};

type Tom = keyof typeof tons;

function Botao({ rotulo, tom }: { rotulo: string; tom: Tom }) {
  const { pending } = useFormStatus();
  return (
    <button
      type="submit"
      disabled={pending}
      className={`rounded-full border px-3 py-1 text-xs transition active:scale-95 disabled:cursor-wait disabled:opacity-50 ${tons[tom]}`}
    >
      {pending ? 'Aguarde…' : rotulo}
    </button>
  );
}

export default function BotaoAcao({
  acao,
  rotulo,
  tom = 'neutro',
  confirmar,
}: {
  acao: () => Promise<void>;
  rotulo: string;
  tom?: Tom;
  confirmar?: string;
}) {
  return (
    <form
      action={acao}
      onSubmit={(e) => {
        if (confirmar && !window.confirm(confirmar)) e.preventDefault();
      }}
    >
      <Botao rotulo={rotulo} tom={tom} />
    </form>
  );
}
