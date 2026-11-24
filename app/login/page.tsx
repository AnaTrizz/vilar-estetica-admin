'use client';

import { useState, type FormEvent } from 'react';
import { useRouter } from 'next/navigation';
import { supabase } from '@/app/lib/supabase-browser';
import Logo from '@/app/admin/logo';

function mensagemErro(msg: string): string {
  const m = msg.toLowerCase();
  if (m.includes('invalid login credentials')) return 'E-mail ou senha incorretos.';
  if (m.includes('email not confirmed')) return 'Este e-mail ainda não foi confirmado.';
  if (m.includes('failed to fetch'))
    return 'Não foi possível conectar ao servidor. Verifique a internet.';
  return 'Não foi possível entrar. Tente novamente.';
}

const campo =
  'w-full rounded-lg border border-[#d9cdbf] bg-white px-3 py-2 text-[#2a1a12] outline-none transition focus:border-[#b8794f] focus:ring-2 focus:ring-[#b8794f]/30';

export default function LoginPage() {
  const router = useRouter();
  const [email, setEmail] = useState('');
  const [senha, setSenha] = useState('');
  const [mostrar, setMostrar] = useState(false);
  const [erro, setErro] = useState('');
  const [carregando, setCarregando] = useState(false);

  async function entrar(e: FormEvent) {
    e.preventDefault();
    setErro('');
    setCarregando(true);

    try {
      const { data, error } = await supabase.auth.signInWithPassword({
        email,
        password: senha,
      });

      if (error || !data.user) {
        console.error('Erro de login:', error);
        setErro(mensagemErro(error?.message ?? ''));
        setCarregando(false);
        return;
      }

      const { data: admin } = await supabase
        .from('administradores')
        .select('id')
        .eq('auth_user_id', data.user.id)
        .maybeSingle();

      if (!admin) {
        await supabase.auth.signOut();
        setErro('Este usuário não tem acesso ao painel.');
        setCarregando(false);
        return;
      }

      router.push('/admin');
      router.refresh();
    } catch (err) {
      console.error('Erro inesperado no login:', err);
      setErro('Não foi possível entrar. Tente novamente.');
      setCarregando(false);
    }
  }

  return (
    <main className="flex min-h-screen items-center justify-center bg-[#f5efe6] p-4">
      <div className="w-full max-w-sm">
        <div className="mb-8 flex justify-center">
          <Logo />
        </div>

        <form
          onSubmit={entrar}
          className="space-y-4 rounded-2xl border border-[#e8ddd0] bg-white p-8 shadow-sm"
        >
          <div>
            <h1 className="font-serif text-2xl text-[#2a1a12]">Acesso restrito</h1>
            <div className="mt-2 h-0.5 w-10 bg-[#b8794f]" />
            <p className="mt-2 text-sm text-[#8a7460]">Painel da equipe Villar</p>
          </div>

          <label className="block text-sm text-[#5c4a3a]">
            E-mail
            <input
              type="email"
              autoComplete="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              required
              className={`mt-1 ${campo}`}
            />
          </label>

          <label className="block text-sm text-[#5c4a3a]">
            Senha
            <div className="relative mt-1">
              <input
                type={mostrar ? 'text' : 'password'}
                autoComplete="current-password"
                value={senha}
                onChange={(e) => setSenha(e.target.value)}
                required
                className={`${campo} pr-20`}
              />
              <button
                type="button"
                onClick={() => setMostrar(!mostrar)}
                className="absolute inset-y-0 right-3 text-xs text-[#b8794f] hover:text-[#a0663f]"
              >
                {mostrar ? 'Ocultar' : 'Mostrar'}
              </button>
            </div>
          </label>

          {erro && (
            <p className="rounded-lg border border-[#efcfcf] bg-[#fbeeee] p-3 text-sm text-[#8a2f2f]">
              {erro}
            </p>
          )}

          <button
            type="submit"
            disabled={carregando}
            className="w-full rounded-full bg-[#b8794f] py-2.5 text-sm font-medium text-white transition hover:bg-[#a0663f] active:scale-[0.98] disabled:cursor-wait disabled:opacity-60"
          >
            {carregando ? 'Entrando…' : 'Entrar'}
          </button>
        </form>
      </div>
    </main>
  );
}
