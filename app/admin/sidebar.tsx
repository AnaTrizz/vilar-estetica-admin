'use client';

import { useState, type ReactNode } from 'react';
import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import { supabase } from '@/app/lib/supabase-browser';
import Logo from './logo';

function Icone({ children }: { children: ReactNode }) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.7"
      strokeLinecap="round"
      strokeLinejoin="round"
      className="h-4 w-4 shrink-0"
    >
      {children}
    </svg>
  );
}

const itens = [
  {
    href: '/admin',
    rotulo: 'Dashboard',
    icone: (
      <Icone>
        <rect x="3" y="3" width="7" height="7" rx="1.5" />
        <rect x="14" y="3" width="7" height="7" rx="1.5" />
        <rect x="3" y="14" width="7" height="7" rx="1.5" />
        <rect x="14" y="14" width="7" height="7" rx="1.5" />
      </Icone>
    ),
  },
  {
    href: '/admin/agendamentos',
    rotulo: 'Agendamentos',
    icone: (
      <Icone>
        <rect x="3" y="5" width="18" height="16" rx="2" />
        <path d="M3 10h18M8 3v4M16 3v4" />
      </Icone>
    ),
  },
  {
    href: '/admin/clientes',
    rotulo: 'Clientes',
    icone: (
      <Icone>
        <circle cx="9" cy="8" r="3.5" />
        <path d="M2.5 20c.6-3.5 3.3-5.5 6.5-5.5s5.9 2 6.5 5.5" />
        <path d="M16 4.8a3.5 3.5 0 0 1 0 6.4M18 14.8c1.9.7 3.2 2.5 3.5 5.2" />
      </Icone>
    ),
  },
  {
    href: '/admin/financeiro',
    rotulo: 'Financeiro',
    icone: (
      <Icone>
        <circle cx="12" cy="12" r="9" />
        <path d="M14.5 9.2c-.5-.8-1.4-1.2-2.5-1.2-1.5 0-2.5.8-2.5 1.9 0 2.7 5.2 1.3 5.2 4 0 1.1-1.1 2-2.7 2-1.2 0-2.2-.5-2.7-1.4M12 6.5V8m0 8v1.5" />
      </Icone>
    ),
  },
  {
    href: '/admin/relatorios',
    rotulo: 'Relatórios',
    icone: (
      <Icone>
        <path d="M6 3h8l4 4v14H6z" />
        <path d="M14 3v4h4M9 12h6M9 16h6" />
      </Icone>
    ),
  },
];

export default function Sidebar() {
  const pathname = usePathname();
  const router = useRouter();
  const [aberto, setAberto] = useState(false);

  async function sair() {
    await supabase.auth.signOut();
    router.push('/login');
    router.refresh();
  }

  return (
    <aside className="bg-[#2a1a12] text-[#f5efe6] md:sticky md:top-0 md:flex md:h-screen md:w-60 md:shrink-0 md:flex-col print:hidden">
      <div className="flex items-center justify-between px-5 py-4 md:block md:px-6 md:py-8">
        <Logo claro />
        <button
          type="button"
          onClick={() => setAberto(!aberto)}
          aria-label="Abrir ou fechar o menu"
          className="text-2xl md:hidden"
        >
          {aberto ? '✕' : '☰'}
        </button>
      </div>

      <div
        className={`${aberto ? 'flex' : 'hidden'} flex-col gap-1 px-3 pb-4 md:flex md:flex-1`}
      >
        <nav className="flex flex-col gap-1">
          {itens.map((item) => {
            const ativo =
              item.href === '/admin'
                ? pathname === '/admin'
                : pathname.startsWith(item.href);
            return (
              <Link
                key={item.href}
                href={item.href}
                onClick={() => setAberto(false)}
                className={`flex items-center gap-3 rounded-lg border-l-2 px-3 py-2 text-sm transition ${
                  ativo
                    ? 'border-[#b8794f] bg-white/10 font-medium text-white'
                    : 'border-transparent text-[#c9b8a8] hover:bg-white/5 hover:text-white'
                }`}
              >
                {item.icone}
                {item.rotulo}
              </Link>
            );
          })}
        </nav>

        <button
          type="button"
          onClick={sair}
          className="mt-4 flex items-center gap-3 rounded-lg px-3 py-2 text-left text-sm text-[#c9b8a8] transition hover:bg-white/5 hover:text-white md:mt-auto"
        >
          <Icone>
            <path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4M16 17l5-5-5-5M21 12H9" />
          </Icone>
          Sair
        </button>
      </div>
    </aside>
  );
}
