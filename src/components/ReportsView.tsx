import { useState, useMemo } from 'react';
import { ChevronLeft, Info, Clock, History, Calendar, Brain } from 'lucide-react';
import { ToxicityLevel, type Report } from '../types';
import { MOCK_REPORTS } from '../constants';
import { cn } from '../lib/utils';

interface ReportsViewProps {
  onSelectReport: (r: Report) => void;
}

type TimeMode = 'REALTIME' | 'WEEKLY' | 'MONTHLY';

const TimeSelector = ({ timeMode, setTimeMode }: { timeMode: TimeMode, setTimeMode: (m: TimeMode) => void }) => (
  <div className="bg-white/5 border border-white/10 rounded-2xl p-1 flex gap-1 mb-8">
    {[
      { id: 'REALTIME', label: 'Hoy', icon: Clock },
      { id: 'WEEKLY', label: 'Semana', icon: History },
      { id: 'MONTHLY', label: 'Mes', icon: Calendar },
    ].map((mode) => (
      <button
        key={mode.id}
        onClick={() => setTimeMode(mode.id as TimeMode)}
        className={cn(
          "flex-1 flex items-center justify-center gap-2 py-2.5 rounded-xl transition-all text-[10px] font-black uppercase tracking-wider",
          timeMode === mode.id 
            ? "bg-accent-green text-black shadow-lg" 
            : "text-white/40 hover:text-white hover:bg-white/5"
        )}
      >
        <mode.icon size={14} />
        {mode.label}
      </button>
    ))}
  </div>
);

export const ReportsView = ({ onSelectReport }: ReportsViewProps) => {
  const [selectedProvince, setSelectedProvince] = useState<string | null>(null);
  const [timeMode, setTimeMode] = useState<TimeMode>('REALTIME');

  const processedReports = useMemo(() => {
    if (timeMode === 'REALTIME') return MOCK_REPORTS;
    
    return MOCK_REPORTS.map(r => {
      const seed = r.id.split('').reduce((acc, char) => acc + char.charCodeAt(0), 0);
      // Weekly: -15 to +15 shift, Monthly: -30 to +30 shift
      const shift = timeMode === 'WEEKLY' ? (seed % 31) - 15 : (seed % 61) - 30;
      const newAqi = Math.max(10, r.aqiScore + shift);
      const peakAqi = Math.round(newAqi * (1.1 + (seed % 10) / 50));
      
      let newLevel = ToxicityLevel.OPTIMAL;
      if (newAqi > 150) newLevel = ToxicityLevel.CRITICAL;
      else if (newAqi > 50) newLevel = ToxicityLevel.MODERATE;

      return {
        ...r,
        aqiScore: newAqi,
        level: newLevel,
        toxicityIndex: Math.min(100, Math.max(0, r.toxicityIndex + (shift / 3))),
        peakAqi,
        trend: shift > 0 ? 'up' : 'down'
      };
    }).filter((_, index) => {
      // Simulate that some reports are only relevant in certain timeframes
      const seed = index * 17;
      return (seed % 100) < 90; // Keep 90% of reports for variety
    });
  }, [timeMode]);

  const provinces = useMemo(() => {
    const uniqueProvinces = Array.from(new Set(processedReports.map(r => r.province)));
    return uniqueProvinces.map(p => ({
      name: p,
      count: processedReports.filter(r => r.province === p).length,
      criticalCount: processedReports.filter(r => r.province === p && r.level === ToxicityLevel.CRITICAL).length,
      moderateCount: processedReports.filter(r => r.province === p && r.level === ToxicityLevel.MODERATE).length,
    }));
  }, [processedReports]);

  const filteredReports = useMemo(() => {
    if (!selectedProvince) return [];
    return processedReports.filter(r => r.province === selectedProvince);
  }, [selectedProvince, processedReports]);

  if (selectedProvince) {
    return (
      <div className="w-full h-full pt-12 pb-32 px-6 overflow-y-auto no-scrollbar">
        <div className="flex items-center gap-4 mb-8">
          <button 
            onClick={() => setSelectedProvince(null)}
            className="w-10 h-10 rounded-full bg-card-bg border border-white/10 flex items-center justify-center"
          >
            <ChevronLeft size={20} />
          </button>
          <div>
            <h1 className="text-3xl font-bold tracking-tight">{selectedProvince}</h1>
            <p className="text-accent-green text-sm font-medium">Historial {timeMode === 'REALTIME' ? 'Actual' : timeMode === 'WEEKLY' ? 'Semanal' : 'Mensual'}</p>
          </div>
        </div>

        <TimeSelector timeMode={timeMode} setTimeMode={setTimeMode} />

        <div className="space-y-4">
          {filteredReports.map((report) => (
            <div 
              key={report.id}
              className={cn(
                "p-5 rounded-3xl bg-card-bg border transition-all",
                report.level === ToxicityLevel.CRITICAL ? "border-accent-red/30" : 
                report.level === ToxicityLevel.MODERATE ? "border-accent-yellow/30" : 
                "border-accent-green/30"
              )}
            >
              <div className="flex justify-between items-start mb-3">
                <div className="flex items-center gap-2">
                  <div className={cn(
                    "w-3 h-3 rounded-full",
                    report.level === ToxicityLevel.CRITICAL ? "bg-accent-red" : 
                    report.level === ToxicityLevel.MODERATE ? "bg-accent-yellow" : 
                    "bg-accent-green"
                  )} />
                  <h3 className="font-bold text-lg">{report.zoneName}</h3>
                </div>
                <div className="flex flex-col items-end gap-1">
                  <span className="text-text-muted text-[10px] font-medium">{timeMode === 'REALTIME' ? report.timestamp : 'Promedio Histórico'}</span>
                  <div className="flex items-center gap-1 px-1.5 py-0.5 rounded bg-accent-green/10 border border-accent-green/20">
                    <Brain size={8} className="text-accent-green" />
                    <span className="text-[7px] font-black text-accent-green uppercase tracking-tighter">AI Predict</span>
                  </div>
                </div>
              </div>
              <p className="text-text-muted text-sm leading-relaxed mb-6">
                {report.description}
              </p>
              <div className="flex justify-between items-center">
                <div className="flex items-center gap-3">
                  <div className="flex flex-col gap-1">
                    <div className="px-3 py-1 rounded-lg bg-white/5 text-[10px] font-mono flex items-center gap-2">
                      AQI: {report.aqiScore}
                      {timeMode !== 'REALTIME' && (
                        <span className={(report as any).trend === 'up' ? "text-red-500" : "text-green-500"}>
                          {(report as any).trend === 'up' ? '↑' : '↓'}
                        </span>
                      )}
                    </div>
                    {timeMode !== 'REALTIME' && (
                      <span className="text-[8px] text-text-muted font-bold uppercase ml-1">Pico: {(report as any).peakAqi}</span>
                    )}
                  </div>
                  <div className="px-3 py-1 rounded-lg bg-white/5 text-[10px] font-mono">
                    TOX: {report.toxicityIndex}%
                  </div>
                </div>
                <button 
                  onClick={() => onSelectReport(report)}
                  className="flex items-center gap-2 px-4 py-2 rounded-xl bg-white/5 hover:bg-white/10 transition-colors text-xs font-bold uppercase tracking-wider"
                >
                  Detalles <Info size={14} />
                </button>
              </div>
            </div>
          ))}
        </div>
      </div>
    );
  }

  return (
    <div className="w-full h-full pt-12 pb-32 px-6 overflow-y-auto no-scrollbar">
      <div className="mb-8">
        <h1 className="text-3xl font-bold tracking-tight">Provincias</h1>
        <p className="text-accent-green text-sm font-medium">Análisis {timeMode === 'REALTIME' ? 'en Tiempo Real' : timeMode === 'WEEKLY' ? 'Semanal' : 'Mensual'}</p>
      </div>

      <TimeSelector timeMode={timeMode} setTimeMode={setTimeMode} />

      <div className="grid gap-4">
        {provinces.map((province) => (
          <button
            key={province.name}
            onClick={() => setSelectedProvince(province.name)}
            className="p-6 rounded-[2.5rem] bg-card-bg border border-white/5 hover:border-accent-green/30 transition-all text-left group"
          >
            <div className="flex justify-between items-start mb-4">
              <h3 className="text-2xl font-bold group-hover:text-accent-green transition-colors">{province.name}</h3>
              <div className="w-10 h-10 rounded-full bg-white/5 flex items-center justify-center group-hover:bg-accent-green group-hover:text-black transition-all">
                <ChevronLeft className="rotate-180" size={20} />
              </div>
            </div>
            
            <div className="flex gap-4">
              <div className="flex flex-col">
                <span className="text-[10px] text-text-muted uppercase font-bold mb-1">Total</span>
                <span className="text-xl font-bold">{province.count}</span>
              </div>
              <div className="w-px h-8 bg-white/10" />
              <div className="flex flex-col">
                <span className="text-[10px] text-text-muted uppercase font-bold mb-1">Críticos</span>
                <span className={cn("text-xl font-bold", province.criticalCount > 0 ? "text-accent-red" : "text-white")}>
                  {province.criticalCount}
                </span>
              </div>
              <div className="w-px h-8 bg-white/10" />
              <div className="flex flex-col">
                <span className="text-[10px] text-text-muted uppercase font-bold mb-1">Moderados</span>
                <span className={cn("text-xl font-bold", province.moderateCount > 0 ? "text-accent-yellow" : "text-white")}>
                  {province.moderateCount}
                </span>
              </div>
            </div>
          </button>
        ))}
      </div>
    </div>
  );
};
