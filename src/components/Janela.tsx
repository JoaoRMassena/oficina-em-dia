import { useEffect, type ReactNode } from 'react';
import { X } from 'lucide-react';

/** Janela modal: no celular ocupa a parte de baixo da tela. */
export function Janela({ titulo, subtitulo, onClose, children }: {
  titulo: string;
  subtitulo?: string;
  onClose: () => void;
  children: ReactNode;
}) {
  useEffect(() => {
    const aoTeclar = (e: KeyboardEvent) => e.key === 'Escape' && onClose();
    window.addEventListener('keydown', aoTeclar);
    return () => window.removeEventListener('keydown', aoTeclar);
  }, [onClose]);

  return (
    <div className="fixed inset-0 z-50 flex items-end justify-center overflow-y-auto bg-tinta/70 sm:items-start sm:p-6">
      <div role="dialog" aria-modal="true" aria-label={titulo} className="max-h-full w-full max-w-2xl overflow-y-auto rounded-t-md bg-superficie sm:my-auto sm:rounded-md">
        <header className="flex items-start justify-between gap-3 bg-petroleo px-5 py-3 text-superficie">
          <div className="min-w-0">
            <h2 className="text-2xl font-bold">{titulo}</h2>
            {subtitulo && <p className="break-words text-sm text-[#c4d8d8]">{subtitulo}</p>}
          </div>
          <button type="button" onClick={onClose} aria-label="Fechar" className="cursor-pointer p-2">
            <X className="h-5 w-5" />
          </button>
        </header>
        {children}
      </div>
    </div>
  );
}
