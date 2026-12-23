import React, { Component, type ReactNode } from 'react';
import { RotateCcw } from 'lucide-react';
import { Marca } from './objetos/Marca';

interface Props {
  children: ReactNode;
}

interface State {
  hasError: boolean;
}

export class ErrorBoundary extends Component<Props, State> {
  public state: State = { hasError: false };

  public static getDerivedStateFromError(): State {
    return { hasError: true };
  }

  public render() {
    if (this.state.hasError) {
      return (
        <main className="flex min-h-screen items-center justify-center p-6">
          <div role="alert" className="folha max-w-md px-6 py-8 text-center">
            <Marca className="mx-auto h-14 w-14 opacity-40" />
            <h1 className="mt-4 text-3xl font-bold">Algo falhou nesta tela</h1>
            <p className="mt-2 text-apoio">Nada do que já foi salvo se perde. Recarregue e tente de novo.</p>
            <button type="button" className="botao botao-forte mt-5" onClick={() => window.location.reload()}>
              <RotateCcw className="h-4 w-4" aria-hidden="true" />
              Recarregar página
            </button>
          </div>
        </main>
      );
    }

    return this.props.children;
  }
}
