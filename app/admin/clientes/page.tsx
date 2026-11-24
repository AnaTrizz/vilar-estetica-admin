import { Suspense } from 'react';
import { connection } from 'next/server';
import { verifySession } from '@/app/lib/dal';
import { createClient } from '@/app/lib/supabase-server';
import { dataBR, um, whatsapp } from '@/app/lib/formatar';
import { Aviso, Carregando, Titulo, tabela, ui } from '../componentes';

type SP = Promise<Record<string, string | string[] | undefined>>;
type Cliente = {
  id: string;
  nome: string;
  telefone: string;
  email: string | null;
  criado_em: string | null;
};

async function Conteudo({ searchParams }: { searchParams: SP }) {
  await connection();
  await verifySession();

  const sp = await searchParams;
  const q = (um(sp.q) ?? '').replace(/[%,()]/g, '').trim();

  const supabase = await createClient();
  let consulta = supabase
    .from('clientes')
    .select('id, nome, telefone, email, criado_em');
  if (q) consulta = consulta.ilike('nome', `%${q}%`);
  const { data, error } = await consulta.order('nome').limit(300);

  if (error) {
    return <Aviso texto={`Não foi possível carregar os clientes: ${error.message}`} />;
  }
  const clientes = (data ?? []) as unknown as Cliente[];

  return (
    <>
      <Titulo titulo="Clientes" descricao={`${clientes.length} encontrados`}>
        <form action="/admin/clientes" className="flex items-center gap-2 text-sm">
          <input
            name="q"
            defaultValue={q}
            placeholder="Buscar por nome"
            className={ui.campo}
          />
          <button type="submit" className={ui.botao}>
            Buscar
          </button>
        </form>
      </Titulo>

      <div className={tabela.caixa}>
        <table className="w-full text-sm">
          <thead className={tabela.cabeca}>
            <tr>
              <th className={tabela.th}>Nome</th>
              <th className={tabela.th}>Telefone</th>
              <th className={tabela.th}>E-mail</th>
              <th className={tabela.th}>Cadastro</th>
            </tr>
          </thead>
          <tbody>
            {clientes.length === 0 && (
              <tr>
                <td className={tabela.td} colSpan={4}>
                  Nenhum cliente encontrado.
                </td>
              </tr>
            )}
            {clientes.map((c) => (
              <tr key={c.id} className={tabela.linha}>
                <td className={tabela.td}>{c.nome}</td>
                <td className={tabela.td}>
                  <a
                    href={whatsapp(c.telefone)}
                    target="_blank"
                    rel="noreferrer"
                    className={ui.link}
                  >
                    {c.telefone}
                  </a>
                </td>
                <td className={tabela.td}>{c.email ?? '—'}</td>
                <td className={tabela.td}>{c.criado_em ? dataBR(c.criado_em) : '—'}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </>
  );
}

export default function ClientesPage({ searchParams }: { searchParams: SP }) {
  return (
    <Suspense fallback={<Carregando />}>
      <Conteudo searchParams={searchParams} />
    </Suspense>
  );
}
