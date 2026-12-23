import { lerPlaca } from '../../domain/placa';

const LARGURAS = { p: 'w-[6.5rem]', m: 'w-40', g: 'w-56' } as const;
const LETRAS = { fontFamily: 'var(--font-display)', fontWeight: 700 } as const;

export function Placa({ placa, tamanho = 'm', className = '' }: { placa: string; tamanho?: keyof typeof LARGURAS; className?: string }) {
  const { formato, texto } = lerPlaca(placa);
  const antiga = formato === 'antiga';

  return (
    <svg viewBox="0 0 400 134" role="img" aria-label={`Placa ${texto}`} className={`block shrink-0 ${LARGURAS[tamanho]} ${className}`}>
      <rect x="4" y="4" width="392" height="126" rx="16" fill={antiga ? '#d5dcda' : '#fbfcfb'} stroke="#0b2a2e" strokeWidth="7" />
      {formato === 'mercosul' && (
        <g>
          <path d="M8 44V20Q8 8 20 8H380Q392 8 392 20V44Z" fill="#0e3b40" />
          <text x="200" y="36" textAnchor="middle" fill="#fbfcfb" fontSize="31" letterSpacing="6" style={LETRAS}>BRASIL</text>
          {/* emblema do Mercosul e bandeira, em uma cor; no tamanho pequeno viram ruído */}
          {tamanho !== 'p' && <g fill="#fbfcfb">
            <path d="M22 31Q48 8 74 24" fill="none" stroke="#fbfcfb" strokeWidth="3" />
            <circle cx="36" cy="34" r="3" /><circle cx="49" cy="27" r="3" /><circle cx="62" cy="33" r="3" /><circle cx="50" cy="39" r="2.5" />
            <rect x="328" y="14" width="46" height="25" rx="2" />
            <path d="M333 26.5L351 17L369 26.5L351 36Z" fill="#0e3b40" />
            <circle cx="351" cy="26.5" r="5" />
          </g>}
        </g>
      )}
      {antiga && (
        <g>
          <rect x="17" y="17" width="366" height="100" rx="8" fill="none" stroke="#4a6266" strokeWidth="3" />
          <rect x="132" y="11" width="136" height="20" rx="4" fill="#b9c4c2" stroke="#4a6266" strokeWidth="3" />
          <circle cx="148" cy="21" r="4" fill="#0b2a2e" /><circle cx="252" cy="21" r="4" fill="#0b2a2e" />
        </g>
      )}
      {formato === 'livre' && <rect x="17" y="17" width="366" height="100" rx="8" fill="none" stroke="#4a6266" strokeWidth="3" />}
      <text
        x="200"
        y={formato === 'livre' ? 98 : 113}
        textAnchor="middle"
        fill="#0b2a2e"
        fontSize={formato === 'mercosul' ? 92 : 88}
        {...(formato !== 'livre'
          ? { textLength: antiga ? 316 : 336, lengthAdjust: 'spacing' as const }
          : texto.length > 7
            ? { textLength: 340, lengthAdjust: 'spacingAndGlyphs' as const }
            : {})}
        style={LETRAS}
      >
        {texto}
      </text>
    </svg>
  );
}
