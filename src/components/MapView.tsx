import { useState, useMemo, useEffect, Fragment } from 'react';
import { MapContainer, TileLayer, Circle, Marker, Popup, useMap } from 'react-leaflet';
import { motion, AnimatePresence } from 'motion/react';
import { Search, Bell, User, Activity, Clock, Calendar, History, Brain } from 'lucide-react';
import L from 'leaflet';
import { ToxicityLevel, type Report } from '../types';
import { MOCK_REPORTS } from '../constants';
import { cn } from '../lib/utils';
import { MapControls } from './MapControls';

interface MapViewProps {
  onSelectReport: (r: Report) => void;
}

type TimeMode = 'REALTIME' | 'WEEKLY' | 'MONTHLY';

const MapInstanceGetter = ({ setMap }: { setMap: (map: L.Map) => void }) => {
  const map = useMap();
  useEffect(() => {
    setMap(map);
  }, [map, setMap]);
  return null;
};

export const MapView = ({ onSelectReport }: MapViewProps) => {
  const center: [number, number] = [-17.3895, -66.1568]; // Cochabamba, Bolivia
  const [map, setMap] = useState<L.Map | null>(null);
  const [filter, setFilter] = useState<'ALL' | ToxicityLevel>('ALL');
  const [showFilterMenu, setShowFilterMenu] = useState(false);
  const [timeMode, setTimeMode] = useState<TimeMode>('REALTIME');

  const handleZoomIn = () => map?.zoomIn();
  const handleZoomOut = () => map?.zoomOut();
  const handleRecenter = () => map?.setView(center, 13);

  const filteredReports = useMemo(() => {
    let base = filter === 'ALL' ? MOCK_REPORTS : MOCK_REPORTS.filter(r => r.level === filter);
    
    if (timeMode !== 'REALTIME') {
      return base.map(r => {
        const seed = r.id.split('').reduce((acc, char) => acc + char.charCodeAt(0), 0);
        
        // Dynamic position shift: simulate that sensors or hotspots were in slightly different places
        // Shift by ~0.005 to 0.01 degrees (roughly 500m to 1km)
        const latShift = timeMode === 'WEEKLY' ? (seed % 10 - 5) / 1000 : (seed % 20 - 10) / 1000;
        const lngShift = timeMode === 'WEEKLY' ? (seed % 12 - 6) / 1000 : (seed % 24 - 12) / 1000;

        // Weekly: -15 to +15 shift, Monthly: -30 to +30 shift
        const shift = timeMode === 'WEEKLY' ? (seed % 31) - 15 : (seed % 61) - 30;
        const newAqi = Math.max(10, r.aqiScore + shift);
        const peakAqi = Math.round(newAqi * (1.1 + (seed % 10) / 50)); 
        
        let newLevel = ToxicityLevel.OPTIMAL;
        if (newAqi > 150) newLevel = ToxicityLevel.CRITICAL;
        else if (newAqi > 50) newLevel = ToxicityLevel.MODERATE;

        return {
          ...r,
          coords: {
            lat: r.coords.lat + latShift,
            lng: r.coords.lng + lngShift
          },
          aqiScore: newAqi,
          level: newLevel,
          toxicityIndex: Math.min(100, Math.max(0, r.toxicityIndex + (shift / 3))),
          peakAqi,
          trend: shift > 0 ? 'up' : 'down'
        };
      }).filter((_, index) => {
        // Simulate that some zones are "new" or "disappeared" in history
        // Keep about 85% of zones to show a slight difference in density
        const seed = index * 13;
        return (seed % 100) < 85;
      });
    }
    return base;
  }, [filter, timeMode]);

  return (
    <div className="relative w-full h-full bg-[#1a1c1a] overflow-hidden">
      <MapContainer 
        center={center} 
        zoom={13} 
        style={{ height: '100%', width: '100%' }}
        zoomControl={false}
      >
        <MapInstanceGetter setMap={setMap} />
        <TileLayer
          url="https://{s}.basemaps.cartocdn.com/dark_all/{z}/{x}/{y}{r}.png"
          attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors &copy; <a href="https://carto.com/attributions">CARTO</a>'
        />
        
        {filteredReports.map((report) => (
          <Fragment key={report.id}>
            <Circle 
              center={[report.coords.lat, report.coords.lng]}
              radius={report.level === ToxicityLevel.CRITICAL ? 400 : 200}
              pathOptions={{
                fillColor: report.level === ToxicityLevel.CRITICAL ? '#ff4444' : 
                          report.level === ToxicityLevel.MODERATE ? '#ffcc00' : '#00ff66',
                color: 'transparent',
                fillOpacity: timeMode === 'REALTIME' ? 0.35 : 0.2
              }}
            />
            <Marker position={[report.coords.lat, report.coords.lng]}>
              <Popup className="custom-popup">
                <div className="p-2 text-black min-w-[150px]">
                  <div className="flex items-center justify-between mb-1">
                    <div className="flex items-center gap-2">
                      <div className={cn(
                        "w-2 h-2 rounded-full",
                        report.level === ToxicityLevel.CRITICAL ? "bg-red-500" : 
                        report.level === ToxicityLevel.MODERATE ? "bg-yellow-500" : "bg-green-500"
                      )} />
                      <h3 className="font-bold text-sm">{report.zoneName}</h3>
                    </div>
                    <div className="flex items-center gap-1 px-1 py-0.5 rounded bg-green-50 border border-green-100">
                      <Brain size={8} className="text-green-600" />
                      <span className="text-[6px] font-black text-green-600 uppercase">AI Predict</span>
                    </div>
                  </div>
                  <p className="text-[9px] text-zinc-500 font-bold uppercase mb-1">{report.province}</p>
                  
                  <div className="bg-zinc-100 rounded-lg p-1.5 mb-2 border border-zinc-200">
                    <div className="flex justify-between items-center mb-0.5">
                      <div className="flex items-center gap-1">
                        <span className="text-[8px] font-bold text-zinc-400 uppercase">Promedio {timeMode === 'REALTIME' ? 'Hoy' : timeMode === 'WEEKLY' ? 'Semanal' : 'Mensual'}</span>
                        {timeMode !== 'REALTIME' && (
                          <div className={cn(
                            "flex items-center",
                            (report as any).trend === 'up' ? "text-red-500" : "text-green-500"
                          )}>
                            {(report as any).trend === 'up' ? <History size={8} className="rotate-180" /> : <History size={8} />}
                          </div>
                        )}
                      </div>
                      <span className="text-[10px] font-black">AQI {report.aqiScore}</span>
                    </div>
                    <div className="w-full h-1 bg-zinc-200 rounded-full overflow-hidden mb-1">
                      <div 
                        className={cn(
                          "h-full rounded-full transition-all duration-1000",
                          report.aqiScore > 150 ? "bg-red-500" : report.aqiScore > 50 ? "bg-yellow-500" : "bg-green-500"
                        )}
                        style={{ width: `${Math.min(100, (report.aqiScore / 300) * 100)}%` }}
                      />
                    </div>
                    {timeMode !== 'REALTIME' && (
                      <div className="flex justify-between items-center text-[7px] font-bold text-zinc-400 uppercase">
                        <span>Pico Registrado</span>
                        <span className="text-zinc-600">AQI {(report as any).peakAqi}</span>
                      </div>
                    )}
                  </div>

                  <p className="text-[10px] mb-2 leading-tight opacity-70 italic">"{report.description}"</p>
                  <button 
                    onClick={() => onSelectReport(report)}
                    className="w-full py-1.5 bg-black text-white text-[9px] rounded-lg font-bold uppercase tracking-wider hover:bg-zinc-800 transition-colors"
                  >
                    Ver Análisis Completo
                  </button>
                </div>
              </Popup>
            </Marker>
          </Fragment>
        ))}
      </MapContainer>

      {/* Time Range Selector */}
      <div className="absolute top-24 left-4 md:left-8 z-[1000] flex flex-col gap-2">
        <div className="bg-card-bg/80 backdrop-blur-xl border border-white/10 rounded-2xl p-1 flex flex-col md:flex-row gap-1 shadow-2xl">
          {[
            { id: 'REALTIME', label: 'Tiempo Real', icon: Clock },
            { id: 'WEEKLY', label: 'Semanal', icon: History },
            { id: 'MONTHLY', label: 'Mensual', icon: Calendar },
          ].map((mode) => (
            <button
              key={mode.id}
              onClick={() => setTimeMode(mode.id as TimeMode)}
              className={cn(
                "flex items-center gap-2 px-3 py-2 rounded-xl transition-all text-[10px] font-black uppercase tracking-wider",
                timeMode === mode.id 
                  ? "bg-accent-green text-black shadow-[0_0_15px_rgba(0,255,102,0.3)]" 
                  : "text-white/40 hover:text-white hover:bg-white/5"
              )}
            >
              <mode.icon size={14} />
              <span className={cn(timeMode === mode.id ? "block" : "hidden md:block")}>{mode.label}</span>
            </button>
          ))}
        </div>
      </div>

      {/* Filter Menu Overlay */}
      <AnimatePresence>
        {showFilterMenu && (
          <motion.div 
            initial={{ opacity: 0, x: 20 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: 20 }}
            className="absolute right-20 md:right-28 top-1/2 -translate-y-1/2 z-[1001] bg-card-bg/95 backdrop-blur-xl border border-white/10 rounded-3xl p-4 shadow-2xl min-w-[180px]"
          >
            <h4 className="text-[10px] font-black tracking-widest text-text-muted uppercase mb-4 px-2">Filtrar Niveles</h4>
            <div className="flex flex-col gap-2">
              {[
                { id: 'ALL', label: 'Todos', color: 'bg-white' },
                { id: ToxicityLevel.CRITICAL, label: 'Críticos (Rojo)', color: 'bg-accent-red' },
                { id: ToxicityLevel.MODERATE, label: 'Moderados (Amarillo)', color: 'bg-accent-yellow' },
                { id: ToxicityLevel.OPTIMAL, label: 'Óptimos (Verde)', color: 'bg-accent-green' },
              ].map((opt) => (
                <button
                  key={opt.id}
                  onClick={() => {
                    setFilter(opt.id as any);
                    setShowFilterMenu(false);
                  }}
                  className={cn(
                    "flex items-center gap-3 px-4 py-3 rounded-2xl transition-all text-left text-xs font-bold",
                    filter === opt.id ? "bg-white/10 text-white" : "text-text-muted hover:bg-white/5"
                  )}
                >
                  <div className={cn("w-2.5 h-2.5 rounded-full", opt.color)} />
                  {opt.label}
                </button>
              ))}
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Header */}
      <div className="absolute top-0 left-0 right-0 p-4 md:p-8 flex justify-between items-start z-[1000] pointer-events-none">
        <div className="flex items-center gap-3 pointer-events-auto">
          <div className="w-10 h-10 md:w-14 md:h-14 rounded-xl md:rounded-2xl bg-accent-green/20 flex items-center justify-center border border-accent-green/30">
            <Activity className="text-accent-green" size={window.innerWidth > 768 ? 28 : 22} />
          </div>
          <div>
            <h1 className="text-lg md:text-2xl font-bold tracking-tight">EcoTox Cochabamba</h1>
            <p className="text-[9px] md:text-[11px] text-text-muted font-bold uppercase tracking-[0.2em]">Monitoreo Ambiental Bolivia</p>
          </div>
        </div>
        <div className="flex gap-2 pointer-events-auto">
          <button className="w-10 h-10 md:w-12 md:h-12 rounded-full bg-card-bg border border-white/10 flex items-center justify-center text-white">
            <Bell size={20} />
          </button>
          <button className="w-10 h-10 md:w-12 md:h-12 rounded-full bg-card-bg border border-white/10 flex items-center justify-center text-white">
            <User size={20} />
          </button>
        </div>
      </div>

      {/* Map Controls */}
      <MapControls 
        onZoomIn={handleZoomIn} 
        onZoomOut={handleZoomOut} 
        onRecenter={handleRecenter} 
        onToggleFilter={() => setShowFilterMenu(!showFilterMenu)}
      />

      {/* Search Bar */}
      <div className="absolute bottom-28 md:bottom-36 left-4 right-4 md:left-1/2 md:-translate-x-1/2 md:w-full md:max-w-lg z-[1000]">
        <div className="relative">
          <Search className="absolute left-4 top-1/2 -translate-y-1/2 text-text-muted" size={20} />
          <input 
            type="text" 
            placeholder="Buscar zonas en Cochabamba..."
            className="w-full h-12 md:h-14 bg-card-bg/90 backdrop-blur-md rounded-2xl pl-12 pr-4 border border-white/10 focus:outline-none focus:border-accent-green/50 transition-colors text-sm"
          />
        </div>
      </div>
    </div>
  );
};
