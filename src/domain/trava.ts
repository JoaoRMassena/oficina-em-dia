/** Enquanto uma ação está em andamento, repetições dela são ignoradas; outras ações seguem. */
export function criarTrava() {
  const ocupadas = new Set<string>();
  return async function travar<T>(chave: string, acao: () => Promise<T>): Promise<T | undefined> {
    if (ocupadas.has(chave)) return undefined;
    ocupadas.add(chave);
    try {
      return await acao();
    } finally {
      ocupadas.delete(chave);
    }
  };
}
