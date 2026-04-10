import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { AppProvider, useApp } from './stores/AppContext';
import { OnboardingPage } from './components/pages/OnboardingPage';
import { SimulationPage } from './components/pages/SimulationPage';
import { SettingsPage } from './components/pages/SettingsPage';

function AppRoutes() {
  const { profile } = useApp();
  
  return (
    <Routes>
      <Route path="/" element={profile ? <Navigate to="/simulation" /> : <OnboardingPage />} />
      <Route path="/simulation" element={profile ? <SimulationPage /> : <Navigate to="/" />} />
      <Route path="/settings" element={profile ? <SettingsPage /> : <Navigate to="/" />} />
    </Routes>
  );
}

function App() {
  return (
    <BrowserRouter>
      <AppProvider>
        <AppRoutes />
      </AppProvider>
    </BrowserRouter>
  );
}

export default App;