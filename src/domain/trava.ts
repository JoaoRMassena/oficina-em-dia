/** Enquanto uma ação está em andamento, novas chamadas são ignoradas. */
export function criarTrava() {
  let ocupada = false;
  return async function travar<T>(acao: () => Promise<T>): Promise<T | undefined> {
    if (ocupada) return undefined;
    ocupada = true;
    try {
      return await acao();
    } finally {
      ocupada = false;
    }
  };
}
