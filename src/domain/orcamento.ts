import type { ItemKind } from '../types/workshop';

const ORDEM: [ItemKind, string][] = [
  ['SERVICO', 'Serviços'],
  ['PECA', 'Peças'],
];

export function separarItens<T extends { kind: ItemKind; totalCents: number }>(itens: T[]) {
  return ORDEM.map(([tipo, titulo]) => {
    const doTipo = itens.filter((item) => item.kind === tipo);
    return { tipo, titulo, itens: doTipo, totalCents: doTipo.reduce((soma, item) => soma + item.totalCents, 0) };
  }).filter((grupo) => grupo.itens.length > 0);
}
