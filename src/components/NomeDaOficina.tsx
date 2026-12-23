import { FormularioOficina } from './FormularioOficina';

/** Primeiro acesso: sem nome gravado, nada é publicado com nome inventado. */
export function NomeDaOficina({ onSave }: { onSave: (nome: string, bairro: string) => Promise<void> }) {
  return (
    <main className="mx-auto w-full max-w-md px-4 py-10">
      <h1 className="text-4xl font-bold">Como se chama a sua oficina?</h1>
      <p className="mb-6 mt-2 text-apoio">
        É o nome que o cliente vai ler no orçamento. Dá para mudar depois em “Minha oficina”.
      </p>
      <FormularioOficina onSave={onSave} rotuloSalvar="Abrir o pátio" />
    </main>
  );
}
