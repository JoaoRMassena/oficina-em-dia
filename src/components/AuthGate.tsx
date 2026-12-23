import React, { useState } from 'react';
import { AlertTriangle } from 'lucide-react';
import { FichaExemplo } from './entrada/FichaExemplo';
import './entrada/entrada.css';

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
    <main className="parede flex-1">
      <section className="parede-texto">
        <h1 className="text-[2.75rem] font-bold leading-[0.95] sm:text-6xl xl:text-7xl">
          {/* uma oração por linha */}
          <span className="block">O orçamento,</span> <span className="block">o sim do cliente</span>{' '}
          <span className="block">e o andamento</span> <span className="block">em um link só.</span>
        </h1>
        <p className="mt-4 max-w-md text-lg text-apoio">
          Para oficinas mecânicas independentes. Publique o orçamento, mande o link e veja quando pode começar.
        </p>
        <button
          type="button"
          onClick={handleGoogleSignIn}
          disabled={loading}
          className="mt-6 min-h-12 w-full cursor-pointer rounded-md bg-zarcao px-7 text-lg font-semibold text-white hover:bg-zarcao-escuro disabled:opacity-60 sm:w-auto"
        >
          {loading ? 'Conectando...' : 'Entrar com Google'}
        </button>
        <p className="mt-2 text-sm text-apoio">Acesso da oficina. O cliente não precisa de conta.</p>
        {errorMessage && (
          <p role="alert" className="mt-4 flex max-w-md items-start gap-2 rounded-md border border-recusado bg-superficie p-3 text-sm text-recusado">
            <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />
            <span className="min-w-0 break-words">{errorMessage}</span>
          </p>
        )}
      </section>

      <div className="parede-ficha">
        <FichaExemplo />
      </div>

      <div className="parede-barrado" aria-hidden="true" />
      <div className="parede-publicos grid content-start gap-6 sm:grid-cols-2">
        <div>
          <h2 className="text-2xl font-semibold">Para quem conserta</h2>
          <p className="mt-1 text-[#c4d8d8]">O pátio mostra primeiro o carro que está esperando por você.</p>
        </div>
        <div>
          <h2 className="text-2xl font-semibold">Para o dono do carro</h2>
          <p className="mt-1 text-[#c4d8d8]">Valor, prazo e o que será feito, no celular, para aprovar ou recusar.</p>
        </div>
      </div>
    </main>
  );
};
