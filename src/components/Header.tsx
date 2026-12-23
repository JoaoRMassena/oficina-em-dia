import React from 'react';
import { LogOut } from 'lucide-react';
import { Marca } from './objetos/Marca';

interface HeaderProps {
  isSignedIn: boolean;
  activeSection: 'atendimentos' | 'oficina';
  onSelectSection: (section: 'atendimentos' | 'oficina') => void;
  onNewOrder: () => void;
  onSignOut: () => void;
  onNavigateHome: () => void;
}

const SECOES = [
  { id: 'atendimentos', nome: 'Atendimentos' },
  { id: 'oficina', nome: 'Minha oficina' },
] as const;

export const Header: React.FC<HeaderProps> = ({
  isSignedIn,
  activeSection,
  onSelectSection,
  onNewOrder,
  onSignOut,
  onNavigateHome,
}) => {
  return (
    <header className={isSignedIn ? 'bg-petroleo text-superficie' : 'bg-chapa text-tinta'}>
      <div className="mx-auto flex max-w-6xl flex-wrap items-center gap-x-3 px-4 md:gap-x-8 sm:px-6">
        <a
          href="/"
          onClick={(e) => {
            e.preventDefault();
            onNavigateHome();
          }}
          className="inline-flex min-h-16 items-center gap-2 whitespace-nowrap font-display text-xl sm:text-2xl font-bold"
        >
          <Marca invertida={isSignedIn} />
          Oficina em Dia
        </a>

        {isSignedIn && (
          <>
            {/* no celular a navegação desce para a segunda linha */}
            <nav className="order-last flex w-full items-stretch gap-5 border-t border-petroleo-claro md:order-none md:w-auto md:self-stretch md:border-0">
              {SECOES.map((secao) => (
                <button
                  key={secao.id}
                  type="button"
                  aria-current={activeSection === secao.id ? 'page' : undefined}
                  onClick={() => onSelectSection(secao.id)}
                  className="min-h-11 cursor-pointer whitespace-nowrap border-y-[3px] border-transparent font-medium text-[#c4d8d8] hover:text-white aria-[current=page]:border-b-superficie aria-[current=page]:text-white"
                >
                  {secao.nome}
                </button>
              ))}
              <button
                type="button"
                onClick={onSignOut}
                className="ml-auto inline-flex min-h-11 cursor-pointer items-center gap-1.5 whitespace-nowrap font-medium text-[#c4d8d8] hover:text-white"
              >
                <LogOut className="h-4 w-4" aria-hidden="true" />
                Sair
              </button>
            </nav>

            <button
              type="button"
              onClick={onNewOrder}
              className="ml-auto min-h-10 cursor-pointer whitespace-nowrap rounded-md bg-zarcao px-3 text-sm font-semibold sm:px-4 sm:text-base text-white hover:bg-zarcao-escuro"
            >
              Novo atendimento
            </button>
          </>
        )}
      </div>
    </header>
  );
};
