/** A etiqueta com a vareta e o nível de óleo. Mesma geometria de public/favicon.svg. */
export function Marca({ invertida = false, className = 'h-8 w-8' }: { invertida?: boolean; className?: string }) {
  const corpo = invertida ? '#fbfcfb' : '#0e3b40';
  const haste = invertida ? '#0e3b40' : '#fbfcfb';
  return (
    <svg viewBox="0 0 32 32" aria-hidden="true" className={`shrink-0 ${className}`}>
      <path d="M5 1H21L31 11V27Q31 31 27 31H5Q1 31 1 27V5Q1 1 5 1Z" fill={corpo}/>
      <path d="M21 1L31 11H24Q21 11 21 8Z" fill="#8fb0ae"/>
      <g transform="rotate(-45 16 17)">
      <circle cx="16" cy="5.5" r="4.2" fill="none" stroke={haste} strokeWidth="2.8"/>
      <path d="M11.5 11H20.5L18.5 14H13.5Z" fill={haste}/>
      <path d="M14.1 14H17.9V29Q17.9 31 16 31Q14.1 31 14.1 29Z" fill={haste}/>
      <path d="M14.1 21H17.9V29Q17.9 31 16 31Q14.1 31 14.1 29Z" fill="#e8501f"/>
      </g>
    </svg>
  );
}
