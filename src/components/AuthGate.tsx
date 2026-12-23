import React, { useState } from 'react';
import { ArrowRight } from 'lucide-react';

interface AuthGateProps {
  onSignIn: () => Promise<void>;
}

export const AuthGate: React.FC<AuthGateProps> = ({ onSignIn }) => {
  const [loading, setLoading] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  const handleGoogleSignIn = async () => {
    setLoading(true);
    setErrorMessage(null);
    try {
      await onSignIn();
    } catch (error) {
      const msg = error instanceof Error ? error.message : 'Não foi possível entrar com o Google.';
      if (msg.includes('popup-closed-by-user')) {
        setErrorMessage('A janela de login foi fechada antes da conclusão.');
      } else if (msg.includes('unauthorized-domain')) {
        setErrorMessage(
          'Domínio não autorizado no Firebase Authentication. Adicione este domínio em Authentication > Settings > Authorized domains no Console do Firebase.'
        );
      } else {
        setErrorMessage(msg);
      }
    } finally {
      setLoading(false);
    }
  };

  return (
    <main className="max-w-3xl mx-auto px-4 sm:px-6 lg:px-8 py-12 lg:py-20">
      <div className="w-full">
        {/* Bloco principal */}
        <section className="flex flex-col justify-center">
          <p className="text-xs font-medium text-blue-700 mb-3">
            Painel de atendimento para oficinas independentes de Salvador
          </p>
          <h1 className="text-3xl sm:text-4xl font-bold text-navy-900 tracking-tight text-balance mb-4">
            Orçamento, aprovação do cliente e status do serviço em um único link.
          </h1>
          <p className="text-base text-slate-600 leading-relaxed max-w-2xl mb-8">
            Centralize o diagnóstico, publique versões de orçamento com histórico preservado e compartilhe um endereço individual para o proprietário aprovar ou recusar pelo celular, sem precisar criar conta.
          </p>

          <div className="flex flex-wrap items-center gap-4">
            <button
              type="button"
              onClick={handleGoogleSignIn}
              disabled={loading}
              className="inline-flex items-center justify-center gap-2.5 px-6 py-3 rounded-lg bg-navy-900 hover:bg-navy-800 disabled:opacity-60 text-white text-sm font-medium transition-colors cursor-pointer whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-600"
            >
              <span>{loading ? 'Conectando...' : 'Entrar com Google (Oficina)'}</span>
              <ArrowRight className="w-4 h-4" aria-hidden="true" />
            </button>

          </div>

          {errorMessage && (
            <div className="mt-5 p-4 rounded-lg bg-red-50 border border-red-200 text-sm text-red-800">
              {errorMessage}
            </div>
          )}
        </section>

      </div>
    </main>
  );
};
