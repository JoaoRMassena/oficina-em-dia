export function ConfiguracaoAusente({ faltando }: { faltando: string[] }) {
  return (
    <main className="mx-auto max-w-xl px-5 py-16">
      <h1 className="text-3xl font-bold">Falta configurar o Firebase</h1>
      <p className="mt-3">
        O Oficina em Dia não sabe em qual projeto entrar. Preencha estas variáveis em <code>.env.local</code> e
        reinicie:
      </p>
      <ul className="mt-4 list-disc pl-5">
        {faltando.map((nome) => (
          <li key={nome}>
            <code>{nome}</code>
          </li>
        ))}
      </ul>
      <p className="mt-4">
        Para trabalhar sem projeto real, use <code>npm run dev:emulador</code>.
      </p>
    </main>
  );
}
