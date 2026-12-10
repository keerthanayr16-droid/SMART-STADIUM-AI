import React from 'react';
import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom';
import { StadiumProvider } from './context/StadiumContext';
import Layout from './components/Layout';
import DashboardPage from './pages/DashboardPage';
import MapPage from './pages/MapPage';
import CrowdPage from './pages/CrowdPage';
import FoodPage from './pages/FoodPage';
import TransportPage from './pages/TransportPage';
import AccessibilityPage from './pages/AccessibilityPage';
import EmergencyPage from './pages/EmergencyPage';
import AssistantPage from './pages/AssistantPage';

export default function App() {
  return (
    <StadiumProvider>
      <BrowserRouter>
        <Layout>
          <Routes>
            <Route path="/" element={<DashboardPage />} />
            <Route path="/map" element={<MapPage />} />
            <Route path="/crowd" element={<CrowdPage />} />
            <Route path="/food" element={<FoodPage />} />
            <Route path="/transport" element={<TransportPage />} />
            <Route path="/accessibility" element={<AccessibilityPage />} />
            <Route path="/emergency" element={<EmergencyPage />} />
            <Route path="/assistant" element={<AssistantPage />} />
            <Route path="*" element={<Navigate to="/" replace />} />
          </Routes>
        </Layout>
      </BrowserRouter>
    </StadiumProvider>
  );
}
