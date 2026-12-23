export interface PlacaLida {
  formato: 'mercosul' | 'antiga' | 'livre';
  texto: string;
}

export function lerPlaca(entrada: string): PlacaLida {
  const texto = entrada.trim().toUpperCase();

  const mercosul = /^([A-Z]{3})-?(\d[A-Z]\d{2})$/.exec(texto);
  if (mercosul) return { formato: 'mercosul', texto: mercosul[1] + mercosul[2] };

  const antiga = /^([A-Z]{3})-?(\d{4})$/.exec(texto);
  if (antiga) return { formato: 'antiga', texto: `${antiga[1]}-${antiga[2]}` };

  return { formato: 'livre', texto };
}
