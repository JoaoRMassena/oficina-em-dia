import React, { useEffect, useMemo, useState } from 'react';
import { onAuthStateChanged, signInWithPopup, signOut, type User } from 'firebase/auth';
import { auth, googleProvider } from './lib/firebase';
import {
  createServiceOrder,
  saveWorkshopProfile,
  subscribeWorkshopOrders,
  subscribeWorkshopProfile,
} from './services/workshopService';
import type {
  MergedWorkshopOrder,
  PublicConsulta,
  ServiceOrder,
  WorkshopProfile,
} from './types/workshop';
import { ErrorBoundary } from './components/ErrorBoundary';
import { Header } from './components/Header';
import { estadoDoPerfil } from './domain/perfil';
import { NomeDaOficina } from './components/NomeDaOficina';
import { AuthGate } from './components/AuthGate';
import { OrderListDashboard } from './components/OrderListDashboard';
import { NewOrderModal } from './components/NewOrderModal';
import { WorkshopOrderDetail } from './components/WorkshopOrderDetail';
import { ClientConsultaView } from './components/ClientConsultaView';
import { WorkshopSettingsModal } from './components/WorkshopSettingsModal';

function extractConsultaToken(pathname: string): string | null {
  const match = pathname.match(/^\/consulta\/([^/]+)\/?$/);
  return match ? decodeURIComponent(match[1]) : null;
}

const PROTOTYPE_SALVADOR_SAMPLE = {
  clientName: 'Carlos Eduardo Mendes',
  clientContact: '(71) 99123-4567',
  vehicleModel: 'Chevrolet Onix 1.0 Turbo Flex',
  vehiclePlate: 'BRA-2E19',
  vehicleYear: 2021,
  reportedIssue:
    'Ruído metálico ao frear e batida seca na suspensão dianteira ao passar em lombadas.',
  diagnosis:
    'Pastilhas dianteiras no limite, amortecedor dianteiro com vazamento e folga nas duas buchas da suspensão; recomendado alinhamento e balanceamento após a montagem.',
  items: [
    {
      kind: 'PECA' as const,
      description: 'Jogo de pastilhas de freio dianteiras',
      quantity: 1,
      unitPriceCents: 22000,
    },
    {
      kind: 'PECA' as const,
      description: 'Amortecedor dianteiro',
      quantity: 1,
      unitPriceCents: 71000,
    },
    {
      kind: 'PECA' as const,
      description: 'Bucha da suspensão dianteira',
      quantity: 2,
      unitPriceCents: 11000,
    },
    {
      kind: 'SERVICO' as const,
      description: 'Substituição de pastilhas de freio',
      quantity: 1,
      unitPriceCents: 16000,
    },
    {
      kind: 'SERVICO' as const,
      description: 'Troca de amortecedor e buchas',
      quantity: 1,
      unitPriceCents: 35500,
    },
    {
      kind: 'SERVICO' as const,
      description: 'Alinhamento e balanceamento',
      quantity: 1,
      unitPriceCents: 18000,
    },
  ],
};

function Carregando() {
  return (
    <main role="status" className="mx-auto w-full max-w-6xl px-4 py-12 sm:px-6">
      <span className="sr-only">Carregando</span>
      <div className="h-3 max-w-md rounded-full bg-linha motion-safe:animate-pulse" />
    </main>
  );
}

function AppShell() {
  const [pathname, setPathname] = useState<string>(() => window.location.pathname);
  const [user, setUser] = useState<User | null>(null);
  const [authReady, setAuthReady] = useState(false);

  const [profile, setProfile] = useState<WorkshopProfile | null | undefined>(undefined);
  const [orders, setOrders] = useState<ServiceOrder[]>([]);
  const [consultasMap, setConsultasMap] = useState<Record<string, PublicConsulta>>({});
  const [ordersLoading, setOrdersLoading] = useState(false);

  const [selectedOrderId, setSelectedOrderId] = useState<string | null>(null);
  const [showNewOrderModal, setShowNewOrderModal] = useState(false);
  const [showSettingsModal, setShowSettingsModal] = useState(false);

  useEffect(() => {
    const handlePopState = () => {
      setPathname(window.location.pathname);
    };
    window.addEventListener('popstate', handlePopState);
    return () => window.removeEventListener('popstate', handlePopState);
  }, []);

  useEffect(() => {
    const unsub = onAuthStateChanged(auth, (currentUser) => {
      setUser(currentUser);
      setAuthReady(true);
      if (!currentUser) {
        setProfile(undefined);
        setOrders([]);
        setConsultasMap({});
        setSelectedOrderId(null);
      }
    });
    return () => unsub();
  }, []);

  useEffect(() => {
    if (!authReady || !user) return;
    setOrdersLoading(true);
    const unsubProfile = subscribeWorkshopProfile(user.uid, setProfile);
    const unsubOrders = subscribeWorkshopOrders(
      user.uid,
      (list) => {
        setOrders(list);
        setOrdersLoading(false);
      },
      (map) => {
        setConsultasMap(map);
      }
    );
    return () => {
      unsubProfile();
      unsubOrders();
    };
  }, [authReady, user]);

  const navigateTo = (nextPath: string) => {
    if (window.location.pathname !== nextPath) {
      window.history.pushState({}, '', nextPath);
      setPathname(nextPath);
    }
  };

  const mergedOrders: MergedWorkshopOrder[] = useMemo(() => {
    return orders.map((order) => {
      const consulta = consultasMap[order.publicToken] ?? null;
      return {
        order,
        consulta,
        liveStatus: consulta ? consulta.status : order.status,
        liveVersion: consulta ? consulta.currentVersion : order.currentVersion,
      };
    });
  }, [orders, consultasMap]);

  const selectedMerged = useMemo(
    () => mergedOrders.find((m) => m.order.id === selectedOrderId) ?? null,
    [mergedOrders, selectedOrderId]
  );

  const perfil = estadoDoPerfil(profile);
  const workshopName = profile?.workshopName ?? '';
  const workshopNeighborhood = profile?.neighborhood ?? '';
  const consultaToken = extractConsultaToken(pathname);

  // Rota pública do cliente: /consulta/<token> (funciona sem login)
  if (consultaToken !== null) {
    return (
      <ClientConsultaView
        token={consultaToken}
        isWorkshopSignedIn={Boolean(user)}
        onBackToWorkshop={() => navigateTo('/')}
      />
    );
  }

  const handleSignIn = async () => {
    await signInWithPopup(auth, googleProvider);
  };

  const handleSignOut = async () => {
    await signOut(auth);
  };

  const handleCreateSampleOrder = async () => {
    if (!user) return;
    const sample = PROTOTYPE_SALVADOR_SAMPLE;
    const orderId = await createServiceOrder(
      user.uid,
      workshopName,
      {
        clientName: sample.clientName,
        clientContact: sample.clientContact,
        vehicleModel: sample.vehicleModel,
        vehiclePlate: sample.vehiclePlate,
        vehicleYear: sample.vehicleYear,
        reportedIssue: sample.reportedIssue,
        diagnosis: sample.diagnosis,
      },
      sample.items
    );
    setSelectedOrderId(orderId);
  };

  return (
    <div className="flex min-h-screen flex-col">
      <Header
        isSignedIn={Boolean(user) && perfil === 'pronto'}
        activeSection={showSettingsModal ? 'oficina' : 'atendimentos'}
        onSelectSection={(sec) => {
          if (sec === 'atendimentos') {
            setShowSettingsModal(false);
          } else if (sec === 'oficina') {
            setShowSettingsModal(true);
          }
        }}
        onNewOrder={() => setShowNewOrderModal(true)}
        onSignOut={handleSignOut}
        onNavigateHome={() => {
          setSelectedOrderId(null);
          navigateTo('/');
        }}
      />

      {!authReady ? (
        <Carregando />
      ) : !user ? (
        <AuthGate onSignIn={handleSignIn} />
      ) : perfil === 'carregando' ? (
        <Carregando />
      ) : perfil === 'sem-nome' ? (
        <NomeDaOficina onSave={(nome, bairro) => saveWorkshopProfile(user.uid, nome, bairro)} />
      ) : selectedMerged ? (
        <WorkshopOrderDetail
          order={selectedMerged.order}
          consulta={selectedMerged.consulta}
          workshopName={workshopName}
          operatorName={user.displayName || user.email || 'Oficina autenticada'}
          onBack={() => setSelectedOrderId(null)}
          onOpenClientRoute={(tok) => navigateTo(`/consulta/${encodeURIComponent(tok)}`)}
        />
      ) : (
        <OrderListDashboard
          orders={mergedOrders}
          loading={ordersLoading}
          workshopName={workshopName}
          userEmail={user.email ?? 'Oficina autenticada'}
          onSelectOrder={setSelectedOrderId}
          onNewOrder={() => setShowNewOrderModal(true)}
          onCreateSampleOrder={handleCreateSampleOrder}
        />
      )}

      {showNewOrderModal && user && (
        <NewOrderModal
          workshopName={workshopName}
          onClose={() => setShowNewOrderModal(false)}
          onCreate={async (input) => {
            const newId = await createServiceOrder(user.uid, workshopName, input);
            setSelectedOrderId(newId);
          }}
        />
      )}

      {showSettingsModal && user && (
        <WorkshopSettingsModal
          initialName={workshopName}
          initialNeighborhood={workshopNeighborhood}
          onClose={() => setShowSettingsModal(false)}
          onSave={async (name, neighborhood) => {
            await saveWorkshopProfile(user.uid, name, neighborhood);
          }}
        />
      )}

    </div>
  );
}

export default function App() {
  return (
    <ErrorBoundary>
      <AppShell />
    </ErrorBoundary>
  );
}
