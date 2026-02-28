import React, { useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import { User } from 'lucide-react';
import L from 'leaflet';

import { type Report, type View } from './types';
import { BottomNav } from './components/BottomNav';
import { MapView } from './components/MapView';
import { ReportsView } from './components/ReportsView';
import { AlertsView } from './components/AlertsView';
import { AnalysisView } from './components/AnalysisView';
import { MedicalCentersView } from './components/MedicalCentersView';
import { ChatView } from './components/ChatView';

// Fix Leaflet marker icon issue
// @ts-ignore
delete L.Icon.Default.prototype._getIconUrl;
L.Icon.Default.mergeOptions({
  iconRetinaUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.7.1/images/marker-icon-2x.png',
  iconUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.7.1/images/marker-icon.png',
  shadowUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.7.1/images/marker-shadow.png',
});

export default function App() {
  const [view, setView] = useState<View>('map');
  const [selectedReport, setSelectedReport] = useState<Report | null>(null);

  const handleSelectReport = (report: Report) => {
    setSelectedReport(report);
    setView('analysis');
  };

  const handleBackFromAnalysis = () => {
    setSelectedReport(null);
    setView('reports');
  };

  return (
    <div className="relative w-full h-screen bg-app-bg text-white overflow-hidden">
      <main className="w-full h-full">
        <AnimatePresence mode="wait">
          {view === 'map' && (
            <motion.div 
              key="map"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="w-full h-full"
            >
              <MapView onSelectReport={handleSelectReport} />
            </motion.div>
          )}
          {view === 'reports' && (
            <motion.div 
              key="reports"
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -20 }}
              className="w-full h-full"
            >
              <ReportsView onSelectReport={handleSelectReport} />
            </motion.div>
          )}
          {view === 'alerts' && (
            <motion.div 
              key="alerts"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="w-full h-full"
            >
              <AlertsView onSelectReport={handleSelectReport} />
            </motion.div>
          )}
          {view === 'profile' && (
            <motion.div 
              key="profile"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="w-full h-full flex flex-col items-center justify-center p-6"
            >
              <div className="w-24 h-24 rounded-full bg-accent-green/20 border-2 border-accent-green flex items-center justify-center mb-6">
                <User size={48} className="text-accent-green" />
              </div>
              <h2 className="text-2xl font-bold mb-1">Oficial Ambiental</h2>
              <p className="text-text-muted text-sm mb-8">ID: EO-9928-ALPHA</p>
              <button className="w-full max-w-xs py-4 rounded-2xl bg-white/5 border border-white/10 font-bold uppercase tracking-widest text-xs">
                Configuración de Cuenta
              </button>
            </motion.div>
          )}
          {view === 'chat' && (
            <motion.div 
              key="chat"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="w-full h-full"
            >
              <ChatView />
            </motion.div>
          )}
        </AnimatePresence>

        <AnimatePresence>
          {view === 'analysis' && selectedReport && (
            <AnalysisView 
              report={selectedReport} 
              onBack={handleBackFromAnalysis} 
              onViewMedicalCenters={() => setView('medical-centers')}
            />
          )}
          {view === 'medical-centers' && selectedReport && (
            <MedicalCentersView 
              report={selectedReport} 
              onBack={() => setView('analysis')} 
            />
          )}
        </AnimatePresence>
      </main>

      <BottomNav currentView={(view === 'analysis' || view === 'medical-centers') ? 'reports' : view} setView={setView} />
    </div>
  );
}
