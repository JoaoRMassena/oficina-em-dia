/**
 * A vareta vista de frente: a argola de puxar forma um O, a haste curta leva a marca e a ponta guarda o óleo.
 * Mesma geometria de public/favicon.svg. `invertida` é para fundo petróleo.
 */
export function Marca({ invertida = false, className = 'h-8 w-8' }: { invertida?: boolean; className?: string }) {
  const metal = invertida ? '#fbfcfb' : '#0e3b40';
  return (
    <svg viewBox="0 0 32 32" aria-hidden="true" className={`shrink-0 ${className}`}>
      <circle cx="16" cy="9" r="6.5" fill="none" stroke={metal} strokeWidth="5" />
      <rect x="8" y="16" width="16" height="3.5" rx="1" fill={metal} />
      <path d="M11.5 19.5H20.5V22H11.5Z" fill={metal} />
      <path d="M11.5 23.5H20.5V28Q20.5 32 16 32Q11.5 32 11.5 28Z" fill="#e8501f" />
    </svg>
  );
}
