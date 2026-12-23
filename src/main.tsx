import { createRoot } from 'react-dom/client';
import { ConfiguracaoAusente } from './components/ConfiguracaoAusente';
import { lerConfiguracao } from './lib/firebaseConfig';
import './index.css';

const root = createRoot(document.getElementById('root')!);
const configuracao = lerConfiguracao(import.meta.env);

if (configuracao.ok === false) {
  root.render(<ConfiguracaoAusente faltando={configuracao.faltando} />);
} else {
  // O app só é carregado com configuração válida: o Firebase inicializa na importação.
  void import('./App.tsx').then(({ default: App }) => root.render(<App />));
}
