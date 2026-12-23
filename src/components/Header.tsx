import React from 'react';
import { LogOut, Wrench } from 'lucide-react';

interface HeaderProps {
  isSignedIn: boolean;
  activeSection: 'atendimentos' | 'oficina';
  onSelectSection: (section: 'atendimentos' | 'oficina') => void;
  onNewOrder: () => void;
  onSignOut: () => void;
  onNavigateHome: () => void;
}

export const Header: React.FC<HeaderProps> = ({
  isSignedIn,
  activeSection,
  onSelectSection,
  onNewOrder,
  onSignOut,
  onNavigateHome,
}) => {
  return (
    <header className="bg-navy-900 text-white border-b border-navy-800">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between gap-8">
        {/* Zona 1: Brand wordmark em 1 linha */}
        <a
          href="/"
          onClick={(e) => {
            e.preventDefault();
            onNavigateHome();
          }}
          className="inline-flex items-center gap-2.5 text-lg font-semibold tracking-tight text-white whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-400 rounded-md"
        >
          <Wrench className="w-5 h-5 text-blue-400 shrink-0" aria-hidden="true" />
          <span>Oficina em Dia</span>
        </a>

        {/* Zona 2: Links textuais concisos */}
        {isSignedIn && (
          <nav className="hidden md:flex items-center gap-6 text-sm font-medium text-slate-300">
            <button
              type="button"
              onClick={() => onSelectSection('atendimentos')}
              className={`py-1 border-b-2 transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                activeSection === 'atendimentos'
                  ? 'border-blue-400 text-white'
                  : 'border-transparent hover:text-white'
              }`}
            >
              Atendimentos
            </button>
            <button
              type="button"
              onClick={() => onSelectSection('oficina')}
              className={`py-1 border-b-2 transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                activeSection === 'oficina'
                  ? 'border-blue-400 text-white'
                  : 'border-transparent hover:text-white'
              }`}
            >
              Minha oficina
            </button>
            <button
              type="button"
              onClick={onSignOut}
              className="inline-flex items-center gap-1.5 py-1 border-b-2 border-transparent text-slate-300 hover:text-white transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              <LogOut className="w-3.5 h-3.5" aria-hidden="true" />
              Sair
            </button>
          </nav>
        )}

        {/* Zona 3: 1 ação principal */}
        <div className="flex items-center gap-3 shrink-0">
          {isSignedIn ? (
            <button
              type="button"
              onClick={onNewOrder}
              className="px-4 py-2 rounded-lg bg-blue-600 hover:bg-blue-500 text-white text-sm font-medium transition-colors whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-400"
            >
              Novo atendimento
            </button>
          ) : (
            <span className="text-xs text-slate-300 whitespace-nowrap shrink-0">
              Salvador · BA
            </span>
          )}
        </div>
      </div>

      {/* Navegação móvel enxuta quando autenticado */}
      {isSignedIn && (
        <div className="md:hidden border-t border-navy-800 px-4 py-2 flex items-center justify-between gap-2 text-xs font-medium text-slate-300 overflow-x-auto">
          <div className="flex items-center gap-4">
            <button
              type="button"
              onClick={() => onSelectSection('atendimentos')}
              className={`py-1 whitespace-nowrap shrink-0 ${
                activeSection === 'atendimentos' ? 'text-white underline underline-offset-4' : ''
              }`}
            >
              Atendimentos
            </button>
            <button
              type="button"
              onClick={() => onSelectSection('oficina')}
              className={`py-1 whitespace-nowrap shrink-0 ${
                activeSection === 'oficina' ? 'text-white underline underline-offset-4' : ''
              }`}
            >
              Minha oficina
            </button>
          </div>
          <button
            type="button"
            onClick={onSignOut}
            className="inline-flex items-center gap-1 py-1 text-slate-300 hover:text-white whitespace-nowrap shrink-0"
          >
            <LogOut className="w-3.5 h-3.5" />
            Sair
          </button>
        </div>
      )}
    </header>
  );
};
