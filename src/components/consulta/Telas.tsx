import { AlertCircle, ArrowLeft, Wrench } from 'lucide-react';

export function Carregando() {
  return (
    <div className="min-h-screen bg-slate-50">
      <header className="bg-navy-900 text-white h-14 px-4 flex items-center">
        <div className="max-w-3xl mx-auto w-full flex items-center gap-2 font-semibold">
          <Wrench className="w-4 h-4 text-blue-400" />
          <span>Oficina em Dia</span>
        </div>
      </header>
      <main className="max-w-3xl mx-auto px-4 py-8 space-y-4">
        <div className="h-28 bg-white border border-slate-200 rounded-xl animate-pulse" />
        <div className="h-64 bg-white border border-slate-200 rounded-xl animate-pulse" />
      </main>
    </div>
  );
}

export function Indisponivel({ isWorkshopSignedIn, onBackToWorkshop }: { isWorkshopSignedIn: boolean; onBackToWorkshop: () => void }) {
  return (
    <div className="min-h-screen bg-slate-50 flex flex-col">
      <header className="bg-navy-900 text-white h-14 px-4 flex items-center justify-between">
        <div className="max-w-3xl mx-auto w-full flex items-center justify-between">
          <div className="flex items-center gap-2 font-semibold">
            <Wrench className="w-4 h-4 text-blue-400" />
            <span>Oficina em Dia</span>
          </div>
          {isWorkshopSignedIn && (
            <button
              type="button"
              onClick={onBackToWorkshop}
              className="text-xs text-blue-300 hover:text-white cursor-pointer"
            >
              Voltar ao painel da oficina
            </button>
          )}
        </div>
      </header>
      <main className="flex-1 flex items-center justify-center p-4">
        <div className="max-w-md w-full bg-white border border-slate-200 rounded-xl p-6 text-center">
          <AlertCircle className="w-8 h-8 text-amber-600 mx-auto mb-3" />
          <h1 className="text-lg font-semibold text-navy-900 mb-2">
            Link de consulta indisponível
          </h1>
          <p className="text-sm text-slate-600 leading-relaxed mb-5">
            O endereço pode estar incompleto, ainda não publicado ou revogado pela oficina. Peça um link válido ao atendimento.
          </p>
          {isWorkshopSignedIn && (
            <button
              type="button"
              onClick={onBackToWorkshop}
              className="inline-flex items-center gap-2 px-4 py-2 rounded-lg bg-navy-900 text-white text-sm font-medium cursor-pointer"
            >
              <ArrowLeft className="w-4 h-4" />
              Voltar ao painel da oficina
            </button>
          )}
        </div>
      </main>
    </div>
  );
}
