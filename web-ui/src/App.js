import React, { useState, useEffect } from 'react';
import { Routes, Route } from 'react-router-dom';
import { Sidebar } from './components/layout/Sidebar';
import { Header } from './components/layout/Header';
import { ProviderDashboard } from './pages/ProviderDashboard';
import { ConfigurationWizard } from './pages/ConfigurationWizard';
import { RealTimeTesting } from './pages/RealTimeTesting';
import { ModelSelection } from './pages/ModelSelection';
import { SecurityDashboard } from './pages/SecurityDashboard';
import { CompetitionSetup } from './pages/CompetitionSetup';
import { MonitoringDashboard } from './pages/MonitoringDashboard';
import { WebSocketProvider } from './contexts/WebSocketContext';
import { ThemeProvider } from './contexts/ThemeContext';
import './App.css';

function App() {
  const [isSidebarOpen, setIsSidebarOpen] = useState(true);
  const [currentPath, setCurrentPath] = useState('/providers');

  useEffect(() => {
    const handleResize = () => {
      if (window.innerWidth < 768) {
        setIsSidebarOpen(false);
      } else {
        setIsSidebarOpen(true);
      }
    };

    handleResize();
    window.addEventListener('resize', handleResize);
    return () => window.removeEventListener('resize', handleResize);
  }, []);

  return (
    <ThemeProvider>
      <WebSocketProvider>
        <div className="app-container">
          <Header 
            onMenuClick={() => setIsSidebarOpen(!isSidebarOpen)}
            currentPath={currentPath}
          />
          <div className="main-content">
            <Sidebar 
              isOpen={isSidebarOpen}
              onClose={() => setIsSidebarOpen(false)}
              currentPath={currentPath}
              onPathChange={setCurrentPath}
            />
            <div className="content-area">
              <Routes>
                <Route path="/" element={<ProviderDashboard />} />
                <Route path="/providers" element={<ProviderDashboard />} />
                <Route path="/wizard" element={<ConfigurationWizard />} />
                <Route path="/testing" element={<RealTimeTesting />} />
                <Route path="/models" element={<ModelSelection />} />
                <Route path="/security" element={<SecurityDashboard />} />
                <Route path="/competition" element={<CompetitionSetup />} />
                <Route path="/monitoring" element={<MonitoringDashboard />} />
              </Routes>
            </div>
          </div>
        </div>
      </WebSocketProvider>
    </ThemeProvider>
  );
}

export default App;