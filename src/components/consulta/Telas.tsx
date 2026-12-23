import { Marca } from '../objetos/Marca';
import { Moldura, type Volta } from './Moldura';

export function Carregando({ volta }: { volta: Volta }) {
  return (
    <Moldura volta={volta}>
      <div role="status">
        <p className="text-apoio">Abrindo o seu orçamento...</p>
        <div className="mt-3 h-3 rounded-full bg-linha motion-safe:animate-pulse" />
      </div>
    </Moldura>
  );
}

export function SemConexao({ volta, onRetry }: { volta: Volta; onRetry: () => void }) {
  return (
    <Moldura volta={volta}>
      <div className="folha px-5 py-8 text-center" role="alert">
        <Marca className="mx-auto h-16 w-16 opacity-40" />
        <h1 className="mt-4 text-3xl font-bold">Sem conexão com o servidor</h1>
        <p className="mx-auto mt-2 max-w-sm text-apoio">
          Não deu para carregar o orçamento agora. Confira a internet e tente de novo. Não precisa pedir outro link.
        </p>
        <button type="button" className="botao botao-acao mt-5" onClick={onRetry}>
          Tentar de novo
        </button>
      </div>
    </Moldura>
  );
}

export function Indisponivel({ volta }: { volta: Volta }) {
  return (
    <Moldura volta={volta}>
      <div className="folha px-5 py-8 text-center">
        <Marca className="mx-auto h-16 w-16 opacity-40" />
        <h1 className="mt-4 text-3xl font-bold">Este link não abre nenhum orçamento</h1>
        <p className="mx-auto mt-2 max-w-sm text-apoio">
          O endereço pode estar incompleto, ainda não publicado ou ter sido cancelado pela oficina. Peça um link novo a
          quem está cuidando do seu carro.
        </p>
        {volta.isWorkshopSignedIn && (
          <button type="button" className="botao mt-5" onClick={volta.onBackToWorkshop}>
            Voltar ao painel da oficina
          </button>
        )}
      </div>
    </Moldura>
  );
}
