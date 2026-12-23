import { useEffect, useState } from 'react';

/** Relógio da tela: propostas vencem com a página aberta. */
export function useAgora(intervaloMs = 15_000): Date {
  const [agora, setAgora] = useState(() => new Date());
  useEffect(() => {
    const id = window.setInterval(() => setAgora(new Date()), intervaloMs);
    return () => window.clearInterval(id);
  }, [intervaloMs]);
  return agora;
}
