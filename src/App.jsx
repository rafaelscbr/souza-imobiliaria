import { BrowserRouter, Routes, Route } from 'react-router-dom';
import { GoalsProvider } from './contexts/GoalsContext';
import { ProductionProvider } from './contexts/ProductionContext';
import { ClientsProvider } from './contexts/ClientsContext';
import { PropertiesProvider } from './contexts/PropertiesContext';
import { ToastProvider } from './components/ui/Toast';
import Layout from './components/layout/Layout';
import Dashboard from './pages/Dashboard';
import DailyLog from './pages/DailyLog';
import WeeklyView from './pages/WeeklyView';
import MonthlyView from './pages/MonthlyView';
import GoalsConfig from './pages/GoalsConfig';
import Reports from './pages/Reports';
import Clients from './pages/Clients';
import Properties from './pages/Properties';
import DashboardClients from './pages/DashboardClients';
import DashboardProperties from './pages/DashboardProperties';

function App() {
  return (
    <BrowserRouter>
      <ToastProvider>
        <GoalsProvider>
          <ProductionProvider>
            <ClientsProvider>
              <PropertiesProvider>
                <Routes>
                  <Route path="/" element={<Layout />}>
                    <Route index element={<Dashboard />} />
                    <Route path="producao" element={<DailyLog />} />
                    <Route path="semanal" element={<WeeklyView />} />
                    <Route path="mensal" element={<MonthlyView />} />
                    <Route path="metas" element={<GoalsConfig />} />
                    <Route path="relatorios" element={<Reports />} />
                    <Route path="clientes" element={<Clients />} />
                    <Route path="clientes/dashboard" element={<DashboardClients />} />
                    <Route path="imoveis" element={<Properties />} />
                    <Route path="imoveis/dashboard" element={<DashboardProperties />} />
                  </Route>
                </Routes>
              </PropertiesProvider>
            </ClientsProvider>
          </ProductionProvider>
        </GoalsProvider>
      </ToastProvider>
    </BrowserRouter>
  );
}

export default App;
