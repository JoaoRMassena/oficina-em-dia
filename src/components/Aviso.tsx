import type { ReactNode } from 'react';
import { AlertTriangle, Check, Info, X } from 'lucide-react';

const TONS = {
  neutro: ['border-petroleo text-tinta', Info],
  aprovado: ['border-aprovado text-aprovado', Check],
  aguardando: ['border-aguardando text-aguardando', AlertTriangle],
  recusado: ['border-recusado text-recusado', X],
} as const;

/** Sinal sempre com ícone e texto, nunca só cor. */
export function Aviso({ tom = 'neutro', children, className = '', papel }: {
  tom?: keyof typeof TONS;
  children: ReactNode;
  className?: string;
  papel?: 'alert' | 'status';
}) {
  const [cores, Icone] = TONS[tom];
  return (
    <div role={papel} className={`flex items-start gap-2.5 rounded-md border-[1.5px] bg-superficie p-3 ${cores} ${className}`}>
      <Icone className="mt-0.5 h-5 w-5 shrink-0" aria-hidden="true" />
      <div className="min-w-0 break-words font-medium">{children}</div>
    </div>
  );
}
