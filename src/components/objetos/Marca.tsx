/** A etiqueta com o nível de óleo e as marcas da vareta. Mesma geometria de public/favicon.svg. */
export function Marca({ invertida = false, className = 'h-8 w-8' }: { invertida?: boolean; className?: string }) {
  const corpo = invertida ? '#fbfcfb' : '#0e3b40';
  const marcas = invertida ? '#0e3b40' : '#fbfcfb';
  return (
    <svg viewBox="0 0 32 32" aria-hidden="true" className={`shrink-0 ${className}`}>
      <path d="M5 1H21L31 11V27Q31 31 27 31H5Q1 31 1 27V5Q1 1 5 1Z" fill={corpo} />
      <path d="M1 19Q8 16.5 16 19T31 19V27Q31 31 27 31H5Q1 31 1 27Z" fill="#e8501f" />
      {/* sobre o óleo, a marca é sempre clara */}
      <path d="M7 7H15M7 13H12M7 19H15" stroke={marcas} strokeWidth="2.6" />
      <path d="M7 25H12" stroke="#fbfcfb" strokeWidth="2.6" />
      <path d="M21 1L31 11H24Q21 11 21 8Z" fill="#8fb0ae" />
    </svg>
  );
}
