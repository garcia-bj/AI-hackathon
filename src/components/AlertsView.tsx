import React from 'react';
import { AlertTriangle, ShieldCheck } from 'lucide-react';
import { ToxicityLevel, type Report } from '../types';
import { MOCK_REPORTS } from '../constants';
import { cn } from '../lib/utils';

interface AlertsViewProps {
  onSelectReport: (r: Report) => void;
}

export const AlertsView = ({ onSelectReport }: AlertsViewProps) => {
  const alerts = MOCK_REPORTS.filter(r => r.level === ToxicityLevel.CRITICAL || r.level === ToxicityLevel.MODERATE);

  return (
    <div className="w-full h-full pt-12 pb-32 px-6 overflow-y-auto no-scrollbar">
      <div className="mb-8">
        <h1 className="text-3xl font-bold tracking-tight">Alertas Activas</h1>
        <p className="text-accent-red text-sm font-medium">Zonas que requieren atención inmediata</p>
      </div>

      <div className="space-y-4">
        {alerts.length > 0 ? (
          alerts.map((report) => (
            <div 
              key={report.id}
              className={cn(
                "p-6 rounded-[2.5rem] bg-card-bg border transition-all relative overflow-hidden",
                report.level === ToxicityLevel.CRITICAL ? "border-accent-red/40" : "border-accent-yellow/40"
              )}
            >
              {/* Status Badge */}
              <div className={cn(
                "absolute top-0 right-0 px-6 py-2 rounded-bl-3xl text-[10px] font-black tracking-widest uppercase",
                report.level === ToxicityLevel.CRITICAL ? "bg-accent-red text-white" : "bg-accent-yellow text-black"
              )}>
                {report.level === ToxicityLevel.CRITICAL ? 'URGENTE' : 'PRECAUCIÓN'}
              </div>

              <div className="flex items-center gap-3 mb-4">
                <div className={cn(
                  "w-12 h-12 rounded-2xl flex items-center justify-center",
                  report.level === ToxicityLevel.CRITICAL ? "bg-accent-red/20 text-accent-red" : "bg-accent-yellow/20 text-accent-yellow"
                )}>
                  <AlertTriangle size={24} />
                </div>
                <div>
                  <h3 className="font-bold text-xl">{report.zoneName}</h3>
                  <p className="text-text-muted text-[10px] font-mono uppercase tracking-widest">{report.province} • {report.timestamp}</p>
                </div>
              </div>

              <p className="text-text-muted text-sm leading-relaxed mb-6">
                {report.description}
              </p>

              <div className="flex items-center justify-between">
                <div className="flex items-center gap-4">
                  <div>
                    <p className="text-[10px] text-text-muted uppercase font-bold mb-1">Toxicidad</p>
                    <p className={cn(
                      "text-xl font-bold",
                      report.level === ToxicityLevel.CRITICAL ? "text-accent-red" : "text-accent-yellow"
                    )}>{report.toxicityIndex}%</p>
                  </div>
                  <div className="w-px h-8 bg-white/10" />
                  <div>
                    <p className="text-[10px] text-text-muted uppercase font-bold mb-1">Índice AQI</p>
                    <p className="text-xl font-bold">{report.aqiScore}</p>
                  </div>
                </div>
                <button 
                  onClick={() => onSelectReport(report)}
                  className={cn(
                    "px-6 py-3 rounded-2xl text-xs font-black uppercase tracking-widest transition-all",
                    report.level === ToxicityLevel.CRITICAL 
                      ? "bg-accent-red text-white shadow-[0_10px_20px_rgba(255,68,68,0.2)]" 
                      : "bg-accent-yellow text-black shadow-[0_10px_20px_rgba(255,204,0,0.2)]"
                  )}
                >
                  Analizar
                </button>
              </div>
            </div>
          ))
        ) : (
          <div className="flex flex-col items-center justify-center py-20 text-center">
            <ShieldCheck size={64} className="text-accent-green mb-4 opacity-20" />
            <h3 className="text-xl font-bold">Todo bajo control</h3>
            <p className="text-text-muted text-sm max-w-xs">No hay alertas críticas ni precauciones activas en Cochabamba en este momento.</p>
          </div>
        )}
      </div>
    </div>
  );
};
