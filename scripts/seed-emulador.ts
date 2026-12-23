/**
 * Popula os emuladores com atendimentos fictícios. Grava pelos mesmos serviços do app, portanto passa
 * pelas regras do Firestore. A única exceção é envelhecer datas, que as regras não permitem a ninguém.
 * Uso: com `npm run dev:emulador` rodando, `npm run seed`.
 */
import { initializeTestEnvironment } from '@firebase/rules-unit-testing';
import { GoogleAuthProvider, signInWithCredential } from 'firebase/auth';
import { collection, doc, getDoc, getDocs, query, terminate, Timestamp, where } from 'firebase/firestore';
import { EMULADOR } from '../src/lib/firebaseConfig';
import type { DraftBudgetItem, PublicConsulta, ServiceOrder } from '../src/types/workshop';

process.env.VITE_USE_EMULATORS = 'true';
const { auth, db } = await import('../src/lib/firebase');
const oficina = await import('../src/services/workshopService');

const PROJETO = 'demo-oficina';
const OFICINA = 'Auto Centro Bahia';
const CONTA = { sub: 'oficina-demo', email: 'oficina@demo.test', name: 'Marcos da Oficina', email_verified: true };

async function limpar() {
  const alvos = [
    `http://${EMULADOR.host}:${EMULADOR.firestore}/emulator/v1/projects/${PROJETO}/databases/(default)/documents`,
    `http://${EMULADOR.host}:${EMULADOR.auth}/emulator/v1/projects/${PROJETO}/accounts`,
  ];
  for (const url of alvos) {
    const resposta = await fetch(url, { method: 'DELETE' }).catch(() => null);
    if (!resposta?.ok) throw new Error('Emuladores fora do ar. Rode antes: npm run dev:emulador');
  }
}

type Linha = ['PECA' | 'SERVICO', string, number, number];
type Etapa = 'rascunho' | 'aguardando' | 'aprovado' | 'recusado' | 'execucao' | 'pronto' | 'entregue' | 'aditivo';

interface Caso {
  etapa: Etapa;
  cliente: string;
  carro: string;
  placa: string;
  ano: number;
  relato: string;
  diagnostico: string;
  itens: Linha[];
  /** Há quantos dias a proposta foi publicada. */
  idade?: number;
}

const CASOS: Caso[] = [
  {
    etapa: 'entregue', cliente: 'Renato Sampaio', carro: 'Ford Ka 1.0', placa: 'PKM6D51', ano: 2019, idade: 12,
    relato: 'Troca de óleo e barulho no escapamento.', diagnostico: 'Abraçadeira do escapamento solta.',
    itens: [['PECA', 'Óleo 5W30 (litro)', 4, 4200], ['PECA', 'Filtro de óleo', 1, 3800], ['SERVICO', 'Troca de óleo e fixação do escapamento', 1, 9000]],
  },
  {
    etapa: 'pronto', cliente: 'Priscila Andrade', carro: 'Honda Fit EX', placa: 'NTA-3190', ano: 2012, idade: 4,
    relato: 'Carro esquentando no trânsito.', diagnostico: 'Válvula termostática travada.',
    itens: [['PECA', 'Válvula termostática', 1, 14500], ['PECA', 'Aditivo de arrefecimento', 2, 3200], ['SERVICO', 'Substituição e sangria do arrefecimento', 1, 18000]],
  },
  {
    etapa: 'execucao', cliente: 'Márcio Figueiredo', carro: 'Toyota Corolla XEi', placa: 'SJT8A44', ano: 2022, idade: 2,
    relato: 'Revisão dos 40 mil.', diagnostico: 'Filtros saturados e velas no fim da vida.',
    itens: [['PECA', 'Jogo de velas de irídio', 1, 36000], ['PECA', 'Filtros de ar, cabine e combustível', 1, 21000], ['SERVICO', 'Revisão dos 40 mil', 1, 45000]],
  },
  {
    etapa: 'aditivo', cliente: 'Sônia Bittencourt', carro: 'Jeep Renegade Longitude 1.8 Flex Automático com teto panorâmico', placa: 'RPE1G63', ano: 2020, idade: 1,
    relato: 'Vazamento embaixo do carro.', diagnostico: 'Ao desmontar, a correia do alternador também está trincada.',
    itens: [['PECA', 'Junta do cárter', 1, 9800], ['SERVICO', 'Troca da junta do cárter', 1, 26000]],
  },
  {
    etapa: 'aprovado', cliente: 'Larissa Nogueira', carro: 'Volkswagen Polo TSI', placa: 'RCZ4B19', ano: 2023, idade: 1,
    relato: 'Luz de freio acesa no painel.', diagnostico: 'Pastilhas dianteiras no limite.',
    itens: [['PECA', 'Jogo de pastilhas dianteiras', 1, 23500], ['SERVICO', 'Troca de pastilhas e limpeza das pinças', 1, 14000]],
  },
  {
    etapa: 'recusado', cliente: 'Edson Ribeiro', carro: 'Hyundai HB20 1.0', placa: 'OUX3F07', ano: 2016, idade: 3,
    relato: 'Embreagem patinando na subida.', diagnostico: 'Disco de embreagem gasto.',
    itens: [['PECA', 'Kit de embreagem', 1, 68000], ['SERVICO', 'Troca de embreagem', 1, 45000]],
  },
  {
    etapa: 'aguardando', cliente: 'Antônio Barreto', carro: 'Fiat Strada Working', placa: 'JQK-4821', ano: 2011, idade: 9,
    relato: 'Suspensão traseira batendo.', diagnostico: 'Amortecedores traseiros sem ação.',
    itens: [['PECA', 'Amortecedor traseiro', 2, 24000], ['SERVICO', 'Troca dos amortecedores traseiros', 1, 16000]],
  },
  {
    etapa: 'aguardando', cliente: 'Juliana Passos', carro: 'Nissan Kicks SV', placa: 'THN5C20', ano: 2021, idade: 6,
    relato: 'Ar-condicionado sem gelar.', diagnostico: 'Vazamento na mangueira de alta.',
    itens: [['PECA', 'Mangueira de alta pressão', 1, 31000], ['SERVICO', 'Troca e recarga de gás', 1, 22000]],
  },
  {
    etapa: 'aguardando', cliente: 'Carlos Eduardo Mendes', carro: 'Chevrolet Onix 1.0 Turbo', placa: 'BRA-2E19', ano: 2021, idade: 2,
    relato: 'Ruído metálico ao frear e batida seca na suspensão dianteira em lombadas.',
    diagnostico: 'Pastilhas dianteiras no limite, amortecedor dianteiro vazando e folga nas buchas da suspensão.',
    itens: [['PECA', 'Jogo de pastilhas de freio dianteiras', 1, 22000], ['PECA', 'Amortecedor dianteiro', 1, 71000], ['PECA', 'Bucha da suspensão dianteira', 2, 11000], ['SERVICO', 'Substituição de pastilhas de freio', 1, 16000], ['SERVICO', 'Troca de amortecedor e buchas', 1, 35500], ['SERVICO', 'Alinhamento e balanceamento', 1, 18000]],
  },
  {
    etapa: 'rascunho', cliente: 'Célia Prates', carro: 'Renault Sandero 1.6', placa: 'PLQ4C82', ano: 2017,
    relato: 'Motor falhando em marcha lenta.', diagnostico: 'Uma bobina de ignição falhando em marcha lenta.',
    itens: [['PECA', 'Bobina de ignição', 1, 19000]],
  },
];

async function ler(order: { id: string; publicToken: string }) {
  const [ficha, consulta] = await Promise.all([
    getDoc(doc(db, 'serviceOrders', order.id)),
    getDoc(doc(db, 'consultas', order.publicToken)),
  ]);
  return {
    order: { id: ficha.id, ...ficha.data() } as ServiceOrder,
    consulta: { token: consulta.id, ...consulta.data() } as PublicConsulta,
  };
}

async function itensDe(orderId: string, uid: string) {
  const resultado = await getDocs(query(collection(db, 'serviceOrders', orderId, 'draftItems'), where('ownerUid', '==', uid)));
  return resultado.docs
    .map((d) => ({ id: d.id, ...d.data() }) as DraftBudgetItem)
    .sort((a, b) => a.sortOrder - b.sortOrder);
}

async function criar(caso: Caso, uid: string) {
  const id = await oficina.createServiceOrder(
    uid,
    OFICINA,
    {
      clientName: caso.cliente, clientContact: '(71) 90000-0000', vehicleModel: caso.carro,
      vehiclePlate: caso.placa, vehicleYear: caso.ano, reportedIssue: caso.relato, diagnosis: caso.diagnostico,
    },
    caso.itens.map(([kind, description, quantity, unitPriceCents]) => ({ kind, description, quantity, unitPriceCents }))
  );
  const ficha = await getDoc(doc(db, 'serviceOrders', id));
  const order = { id, ...ficha.data() } as ServiceOrder;
  if (caso.etapa === 'rascunho') return order;

  const publicar = async (consulta: PublicConsulta | null, atual: ServiceOrder) =>
    oficina.publishBudgetVersion({
      order: atual, consulta, items: await itensDe(id, uid), notes: '',
      diagnosis: caso.diagnostico, workshopName: OFICINA,
    });
  await publicar(null, order);
  if (caso.etapa === 'aguardando') return order;

  await oficina.submitClientDecision({
    token: order.publicToken, currentVersion: 1,
    decision: caso.etapa === 'recusado' ? 'RECUSADO' : 'APROVADO',
    reason: 'Vou deixar para o mês que vem.',
  });
  if (caso.etapa === 'aprovado' || caso.etapa === 'recusado') return order;

  const avancar = async (
    nextStatus: 'EM_EXECUCAO' | 'PRONTO_ENTREGA' | 'ENTREGUE'
  ) => oficina.advanceOrderStatus({
    ...(await ler(order)), nextStatus,
    deliveryRecipient: caso.cliente, deliveryRole: 'PROPRIETARIO', operatorName: CONTA.name,
  });
  await avancar('EM_EXECUCAO');
  if (caso.etapa === 'aditivo') {
    await oficina.addDraftItem(id, uid, { kind: 'PECA', description: 'Correia do alternador', quantity: 1, unitPriceCents: 12500 }, 2);
    const atual = await ler(order);
    await publicar(atual.consulta, atual.order);
  }
  if (caso.etapa === 'pronto' || caso.etapa === 'entregue') await avancar('PRONTO_ENTREGA');
  if (caso.etapa === 'entregue') await avancar('ENTREGUE');
  return order;
}

/** Move todas as datas do atendimento para o passado (única escrita sem regras). */
async function envelhecer(publicados: { order: ServiceOrder; idade: number }[]) {
  const ambiente = await initializeTestEnvironment({
    projectId: PROJETO,
    firestore: { host: EMULADOR.host, port: EMULADOR.firestore },
  });
  await ambiente.withSecurityRulesDisabled(async (contexto) => {
    const admin = contexto.firestore();
    const { collection: colecao, doc: documento, getDoc, getDocs: listar, updateDoc } = await import('firebase/firestore');
    for (const { order, idade } of publicados) {
      const data = Timestamp.fromMillis(Date.now() - idade * 86_400_000);
      await updateDoc(documento(admin, 'serviceOrders', order.id), { createdAt: data, updatedAt: data });
      const base = documento(admin, 'consultas', order.publicToken);
      await updateDoc(base, { createdAt: data, updatedAt: data });
      if ((await getDoc(base)).data()?.decidedAt) await updateDoc(base, { decidedAt: data });
      for (const nome of ['versions', 'decisions', 'timeline']) {
        const filhos = await listar(colecao(base, nome));
        // mantém a ordem em que tudo aconteceu, um minuto entre um registro e outro
        const emOrdem = filhos.docs.sort(
          (a, b) =>
            a.data().createdAt.toMillis() - b.data().createdAt.toMillis() ||
            Number(b.data().type === 'ATENDIMENTO_CRIADO') - Number(a.data().type === 'ATENDIMENTO_CRIADO'),
        );
        for (const [i, filho] of emOrdem.entries()) {
          const quando = nome === 'versions' ? data : Timestamp.fromMillis(data.toMillis() + i * 60_000);
          await updateDoc(filho.ref, { createdAt: quando });
        }
      }
    }
  });
  await ambiente.cleanup();
}

await limpar();
const credencial = GoogleAuthProvider.credential(JSON.stringify(CONTA));
const { user } = await signInWithCredential(auth, credencial);
await oficina.saveWorkshopProfile(user.uid, OFICINA, 'Pernambués, Salvador');

const publicados: { order: ServiceOrder; idade: number }[] = [];
for (const caso of CASOS) {
  const order = await criar(caso, user.uid);
  if (caso.idade) publicados.push({ order, idade: caso.idade });
  console.log(`${caso.etapa.padEnd(11)} ${caso.placa.padEnd(9)} /consulta/${order.publicToken}`);
}
await envelhecer(publicados);
await terminate(db);
console.log(`\nPronto. No popup do emulador, entre com ${CONTA.email}.`);
process.exit(0);
