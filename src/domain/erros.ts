function codigoDe(erro: unknown): string {
  const codigo = (erro as { code?: unknown } | null)?.code;
  return typeof codigo === 'string' ? codigo : 'desconhecido';
}

const FRASES: Record<string, string> = {
  'permission-denied': 'Você não tem permissão para fazer isso. Atualize a página e tente de novo.',
  unavailable: 'Sem conexão com o servidor. Confira a internet e tente de novo.',
  'deadline-exceeded': 'Sem conexão com o servidor. Confira a internet e tente de novo.',
  'not-found': 'Este registro não existe mais. Atualize a página.',
  'resource-exhausted': 'O serviço atingiu o limite de uso de hoje. Tente mais tarde.',
};

export function mensagemDeErro(erro: unknown, gravando: boolean): string {
  return (
    FRASES[codigoDe(erro)] ??
    (gravando ? 'Não foi possível salvar. Tente de novo.' : 'Não foi possível carregar os dados. Atualize a página.')
  );
}

/** Linha para o console: só operação, coleções e código. O token do link é segredo. */
export function registroDeErro(erro: unknown, operacao: string, caminho: string | null): string {
  const onde = caminho
    ? ` em ${caminho.split('/').map((parte, i) => (i % 2 ? '*' : parte)).join('/')}`
    : '';
  return `Firestore ${operacao}${onde}: ${codigoDe(erro)}`;
}
