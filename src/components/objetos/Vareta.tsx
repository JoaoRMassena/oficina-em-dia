import type { CSSProperties, ReactNode } from 'react';
import { ETAPAS, type Etapa } from '../../domain/progresso';

interface VaretaProps {
  etapa: Etapa;
  /** Altura do óleo em % (nivelDaVareta); sem ela, o óleo para na marca da etapa. */
  nivel?: number;
  variante?: 'completa' | 'curta';
  /** Troca o nome da etapa atual por "Recusado". */
  recusado?: boolean;
  /** Variante curta: texto visível abaixo da vareta. */
  legenda?: ReactNode;
  className?: string;
}

export function Vareta({ etapa, nivel = etapa * 20 + 10, variante = 'completa', recusado, legenda, className = '' }: VaretaProps) {
  const curta = variante === 'curta';
  return (
    <div className={`vareta ${curta ? 'vareta--curta' : ''} ${className}`}>
      <div className="vareta-haste" aria-hidden="true">
        <div className="vareta-lamina">
          <div className="vareta-oleo" style={{ '--nivel': `${nivel}%` } as CSSProperties} />
          {ETAPAS.map((nome, i) => (
            <span key={nome} className="vareta-marca" data-banhada={i * 20 + 10 <= nivel} style={{ left: `${i * 20 + 10}%` }} />
          ))}
        </div>
        {/* arame, vedação cônica de borracha e argola de puxar */}
        <svg className="vareta-punho" viewBox="0 0 62 30" fill="currentColor">
          <rect x="0" y="13" width="12" height="4" fill="#859c99" />
          <path d="M10 10L22 7V23L10 20Z" />
          <rect x="22" y="3" width="6" height="24" rx="2" />
          <rect x="28" y="12" width="6" height="6" />
          <path
            d="M33 15C37 15 39 4 49 4C56 4 59 9 59 15C59 21 56 26 49 26C39 26 37 15 33 15Z"
            fill="none"
            stroke="currentColor"
            strokeWidth="5.5"
            strokeLinejoin="round"
          />
        </svg>
      </div>
      <ol className={curta ? 'sr-only' : 'vareta-etapas'} aria-label="Andamento do serviço">
        {ETAPAS.map((nome, i) => (
          <li key={nome} aria-current={i === etapa ? 'step' : undefined}>
            {recusado && i === etapa ? <span className="text-recusado">Recusado</span> : nome}
          </li>
        ))}
      </ol>
      {!curta && (
        <p className="vareta-resumo" aria-hidden="true">
          Etapa {etapa + 1} de {ETAPAS.length}: <strong className={recusado ? 'text-recusado' : ''}>{recusado ? 'Recusado' : ETAPAS[etapa]}</strong>
        </p>
      )}
      {curta && legenda && <div className="mt-1 text-sm leading-tight">{legenda}</div>}
    </div>
  );
}
