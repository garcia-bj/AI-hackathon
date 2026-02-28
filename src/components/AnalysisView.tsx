import { useEffect, useState } from 'react';
import { motion } from 'motion/react';
import { ChevronLeft, Share2, Download, Activity, AlertTriangle, ShieldCheck, Brain, TrendingUp, HeartPulse, ShieldAlert, Loader2, Wind, Zap, Skull } from 'lucide-react';
import { MapContainer, TileLayer, Circle } from 'react-leaflet';
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts';
import { ToxicityLevel, type Report } from '../types';
import { cn } from '../lib/utils';
import { getPredictiveAnalysis, type PredictionResult } from '../services/aiService';

interface AnalysisViewProps {
  report: Report;
  onBack: () => void;
  onViewMedicalCenters: () => void;
}

export const AnalysisView = ({ report, onBack, onViewMedicalCenters }: AnalysisViewProps) => {
  const [aiData, setAiData] = useState<PredictionResult | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchAiAnalysis = async () => {
      setLoading(true);
      const data = await getPredictiveAnalysis(report);
      setAiData(data);
      setLoading(false);
    };
    fetchAiAnalysis();
  }, [report]);

  return (
    <motion.div
      initial={{ x: '100%' }}
      animate={{ x: 0 }}
      exit={{ x: '100%' }}
      transition={{ type: 'spring', damping: 25, stiffness: 200 }}
      className="fixed inset-0 bg-app-bg z-[60] overflow-y-auto no-scrollbar pb-24"
    >
      {/* Header */}
      <div className="sticky top-0 p-6 glass-panel flex justify-between items-center z-10">
        <button onClick={onBack} className="w-10 h-10 rounded-full bg-white/5 flex items-center justify-center">
          <ChevronLeft size={24} />
        </button>
        <div className="text-center">
          <h2 className="text-sm font-bold uppercase tracking-widest">Reporte de Análisis</h2>
          <p className="text-[10px] text-text-muted font-mono">REF: {report.id}</p>
        </div>
        <div className="flex gap-2">
          <button className="w-10 h-10 rounded-full bg-white/5 flex items-center justify-center">
            <Share2 size={20} />
          </button>
          <button className="w-10 h-10 rounded-full bg-accent-green text-black flex items-center justify-center">
            <Download size={20} />
          </button>
        </div>
      </div>

      <div className="px-6 pt-6">
        {/* AI PREDICTIVE INSIGHTS SECTION */}
        <div className="mb-10">
          <div className="flex items-center gap-3 mb-6">
            <div className="w-10 h-10 rounded-xl bg-accent-green/20 flex items-center justify-center border border-accent-green/30 shadow-[0_0_20px_rgba(0,255,102,0.15)]">
              <Brain className="text-accent-green" size={22} />
            </div>
            <div>
              <h2 className="text-sm font-bold uppercase tracking-[0.2em] text-accent-green">Análisis Predictivo IA</h2>
              <p className="text-[9px] text-text-muted font-bold uppercase tracking-widest">Basado en tendencias de la semana</p>
            </div>
          </div>

          {loading ? (
            <div className="p-12 rounded-[2.5rem] bg-card-bg border border-white/5 flex flex-col items-center justify-center gap-4">
              <Loader2 className="text-accent-green animate-spin" size={32} />
              <p className="text-xs font-bold text-text-muted uppercase tracking-widest">Generando predicciones de salud...</p>
            </div>
          ) : aiData && (
            <div className="space-y-6">
              {/* Forecast Chart */}
              <div className="p-6 rounded-[2.5rem] bg-card-bg border border-white/5">
                <div className="flex justify-between items-center mb-6">
                  <div className="flex items-center gap-2">
                    <TrendingUp className="text-accent-green" size={16} />
                    <h4 className="text-xs font-bold uppercase tracking-widest">Pronóstico AQI (72h)</h4>
                  </div>
                  <span className="px-2 py-1 rounded bg-accent-green/10 text-[8px] font-black text-accent-green uppercase">Simulación IA</span>
                </div>
                <div className="h-48 w-full">
                  <ResponsiveContainer width="100%" height="100%">
                    <LineChart data={aiData.forecast72h}>
                      <CartesianGrid strokeDasharray="3 3" stroke="#ffffff05" vertical={false} />
                      <XAxis
                        dataKey="time"
                        stroke="#ffffff40"
                        fontSize={10}
                        tickLine={false}
                        axisLine={false}
                      />
                      <YAxis
                        stroke="#ffffff40"
                        fontSize={10}
                        tickLine={false}
                        axisLine={false}
                        domain={['auto', 'auto']}
                      />
                      <Tooltip
                        contentStyle={{ backgroundColor: '#151619', border: '1px solid rgba(255,255,255,0.1)', borderRadius: '12px' }}
                        itemStyle={{ color: '#00ff66', fontSize: '12px', fontWeight: 'bold' }}
                      />
                      <Line
                        type="monotone"
                        dataKey="aqi"
                        stroke="#00ff66"
                        strokeWidth={3}
                        dot={{ fill: '#00ff66', strokeWidth: 2, r: 4 }}
                        activeDot={{ r: 6, strokeWidth: 0 }}
                      />
                    </LineChart>
                  </ResponsiveContainer>
                </div>
              </div>

              {/* AI Narrative */}
              <div className="p-6 rounded-[2.5rem] bg-accent-green/5 border border-accent-green/20">
                <p className="text-sm leading-relaxed text-white/90 italic">
                  "{aiData.aiAnalysis}"
                </p>
              </div>

              {/* Health Risks & Prevention */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="p-6 rounded-[2.5rem] bg-accent-red/5 border border-accent-red/20">
                  <div className="flex items-center gap-2 mb-4">
                    <HeartPulse className="text-accent-red" size={18} />
                    <h4 className="text-[10px] font-black uppercase tracking-widest text-accent-red">Riesgos de Salud</h4>
                  </div>
                  <ul className="space-y-2">
                    {aiData.healthRisks.map((risk, i) => (
                      <li key={i} className="text-xs text-white/70 flex items-start gap-2">
                        <span className="w-1 h-1 rounded-full bg-accent-red mt-1.5 shrink-0" />
                        {risk}
                      </li>
                    ))}
                  </ul>
                </div>
                <div className="p-6 rounded-[2.5rem] bg-accent-green/5 border border-accent-green/20">
                  <div className="flex items-center gap-2 mb-4">
                    <ShieldAlert className="text-accent-green" size={18} />
                    <h4 className="text-[10px] font-black uppercase tracking-widest text-accent-green">Medidas Preventivas</h4>
                  </div>
                  <ul className="space-y-2">
                    {aiData.preventiveMeasures.map((measure, i) => (
                      <li key={i} className="text-xs text-white/70 flex items-start gap-2">
                        <span className="w-1 h-1 rounded-full bg-accent-green mt-1.5 shrink-0" />
                        {measure}
                      </li>
                    ))}
                  </ul>
                </div>
              </div>
            </div>
          )}
        </div>

        {/* Resumen Section */}
        <div className="p-6 rounded-[2.5rem] bg-card-bg border border-white/5 mb-8">
          <div className="flex items-center gap-2 mb-3">
            <Activity className="text-accent-green" size={18} />
            <h2 className="text-sm font-bold uppercase tracking-[0.2em] text-accent-green">Resumen Semanal</h2>
          </div>
          <p className="text-sm leading-relaxed text-white/90">
            {report.toxicGases && report.toxicGases.length > 0 ? (
              <>
                Durante esta semana, se detectó liberación de{' '}
                {report.toxicGases.map((g, i) => (
                  <span key={i}>
                    <span className="text-accent-red font-bold">{g.label}</span>
                    {i < report.toxicGases!.length - 1 ? ' y ' : ''}
                  </span>
                ))}{' '}
                en la zona de <span className="font-bold">{report.zoneName}</span>.
                La fuente identificada corresponde a {report.toxicGases[0].source.split('.')[0]}.
                La tendencia de toxicidad muestra un incremento del{' '}
                <span className="text-accent-red font-bold">{report.toxicityTrend}%</span>.
                Se requiere atención inmediata y coordinación con autoridades ambientales.
              </>
            ) : (
              <>
                Durante el transcurso de esta semana, se diagnosticaron niveles elevados de{' '}
                <span className="text-accent-red font-bold">NO₂</span> y{' '}
                <span className="text-accent-yellow font-bold">PM2.5</span> en la zona de{' '}
                <span className="font-bold">{report.zoneName}</span>. La tendencia indica un incremento del{' '}
                {report.toxicityTrend}% en la toxicidad ambiental, principalmente debido a emisiones industriales
                y tráfico vehicular pesado. Se recomienda precaución extrema a residentes con condiciones
                respiratorias preexistentes.
              </>
            )}
          </p>
        </div>

        {/* Mini Map */}
        <div className="w-full h-48 rounded-3xl overflow-hidden mb-8 border border-white/5 relative">
          <MapContainer
            center={[report.coords.lat, report.coords.lng]}
            zoom={15}
            style={{ height: '100%', width: '100%' }}
            zoomControl={false}
            dragging={false}
            scrollWheelZoom={false}
          >
            <TileLayer
              url="https://{s}.basemaps.cartocdn.com/dark_all/{z}/{x}/{y}{r}.png"
            />
            <Circle
              center={[report.coords.lat, report.coords.lng]}
              radius={200}
              pathOptions={{
                fillColor: report.level === ToxicityLevel.CRITICAL ? '#ff4444' :
                  report.level === ToxicityLevel.MODERATE ? '#ffcc00' : '#00ff66',
                color: 'transparent',
                fillOpacity: 0.4
              }}
            />
          </MapContainer>
          <div className="absolute inset-0 bg-gradient-to-t from-app-bg to-transparent pointer-events-none" />
        </div>

        {/* Status Header */}
        <div className="mb-8">
          <div className="flex items-center gap-2 mb-2">
            <div className={cn(
              "w-2 h-2 rounded-full",
              report.level === ToxicityLevel.CRITICAL ? "bg-accent-red" :
                report.level === ToxicityLevel.MODERATE ? "bg-accent-yellow" : "bg-accent-green"
            )} />
            <span className={cn(
              "text-[10px] font-bold uppercase tracking-[0.3em]",
              report.level === ToxicityLevel.CRITICAL ? "text-accent-red" :
                report.level === ToxicityLevel.MODERATE ? "text-accent-yellow" : "text-accent-green"
            )}>Estado: {report.level === ToxicityLevel.CRITICAL ? 'Alerta Crítica' : report.level}</span>
          </div>
          <h1 className="text-4xl font-bold tracking-tight mb-4">{report.zoneName}</h1>
          <div className="flex gap-3">
            <div className="px-3 py-1.5 rounded-lg bg-accent-green/10 border border-accent-green/20 text-[10px] font-mono text-accent-green">
              COORD: {report.coords.lat}° N, {report.coords.lng}° W
            </div>
            <div className="px-3 py-1.5 rounded-lg bg-accent-red/10 border border-accent-red/20 text-[10px] font-mono text-accent-red">
              NIVEL PELIGRO: {report.hazardLevel}
            </div>
          </div>
        </div>

        {/* Main Stats */}
        <div className="grid grid-cols-2 gap-4 mb-4">
          <div className="p-5 rounded-3xl bg-card-bg border border-white/5">
            <p className="text-text-muted text-[10px] font-bold uppercase tracking-wider mb-3">Índice de Toxicidad</p>
            <div className="flex items-baseline gap-2 mb-4">
              <span className="text-3xl font-bold">{report.toxicityIndex}</span>
              <span className="text-accent-green text-xs font-bold">+{report.toxicityTrend}%</span>
            </div>
            <div className="h-1.5 w-full bg-white/5 rounded-full overflow-hidden">
              <div className="h-full bg-accent-green" style={{ width: `${report.toxicityIndex}%` }} />
            </div>
          </div>
          <div className="p-5 rounded-3xl bg-card-bg border border-white/5">
            <p className="text-text-muted text-[10px] font-bold uppercase tracking-wider mb-3">Puntuación AQI</p>
            <div className="flex items-baseline gap-2 mb-4">
              <span className="text-3xl font-bold">{report.aqiScore}</span>
              <span className="text-accent-green text-xs font-bold">+{report.aqiTrend}%</span>
            </div>
            <div className="h-1.5 w-full bg-white/5 rounded-full overflow-hidden">
              <div className={cn("h-full", report.aqiScore > 200 ? "bg-accent-red" : "bg-accent-yellow")} style={{ width: '75%' }} />
            </div>
          </div>
        </div>

        <div className="p-5 rounded-3xl bg-card-bg border border-white/5 mb-10">
          <p className="text-text-muted text-[10px] font-bold uppercase tracking-wider mb-2">Nivel de Riesgo</p>
          <h3 className={cn(
            "text-2xl font-bold mb-1 uppercase tracking-tight",
            report.riskLevel === 'EXTREMO' ? "text-accent-red" : "text-accent-yellow"
          )}>{report.riskLevel}</h3>
          <p className="text-text-muted text-[10px] font-bold uppercase tracking-widest">
            {report.riskLevel === 'EXTREMO' ? 'Evacuación Recomendada' : 'Precaución Requerida'}
          </p>
        </div>

        {/* Detection Analysis */}
        <div className="mb-10">
          <div className="flex items-center gap-2 mb-6">
            <Activity className="text-accent-green" size={18} />
            <h2 className="text-sm font-bold uppercase tracking-[0.2em] text-accent-green">Análisis de Detección</h2>
          </div>

          <div className="space-y-4">
            {report.toxicGases && report.toxicGases.length > 0 ? (
              report.toxicGases.map((gas, i) => {
                const isLethal = gas.alertLevel === 'lethal';
                const isDanger = gas.alertLevel === 'danger';

                const borderColor = isLethal ? 'border-accent-red/40' : isDanger ? 'border-orange-500/40' : 'border-accent-yellow/40';
                const textColor = isLethal ? 'text-accent-red' : isDanger ? 'text-orange-400' : 'text-accent-yellow';
                const bgColor = isLethal ? 'bg-accent-red/10' : isDanger ? 'bg-orange-500/10' : 'bg-accent-yellow/10';
                const barColor = isLethal ? '#ff4444' : isDanger ? '#f97316' : '#ffcc00';
                const badgeBg = isLethal ? 'bg-accent-red text-white' : isDanger ? 'bg-orange-500 text-white' : 'bg-accent-yellow text-black';
                const alertLabel = isLethal ? '⚠ LETAL' : isDanger ? '⚡ PELIGRO' : '⚠ ALERTA';

                const GasIcon = gas.type === 'HCN_H2S' ? Skull : gas.type === 'Cl2_Cloraminas' ? Zap : Wind;

                // Threshold max ppm per type for the fill bar
                const maxPpm = isLethal ? 50 : isDanger ? 20 : 5;
                const fillPct = Math.min(100, (gas.ppmValue / maxPpm) * 100);

                // Simulated bar chart heights
                const bars = [0.3, 0.5, 0.75, 0.9, 1].map(m =>
                  Math.round(m * Math.min(100, (gas.ppmValue / maxPpm) * 100))
                );

                return (
                  <div key={i} className={`p-5 rounded-3xl bg-card-bg border ${borderColor}`}>
                    {/* Gas Header */}
                    <div className="flex items-start justify-between mb-4">
                      <div className="flex items-center gap-3">
                        <div className={`w-10 h-10 rounded-xl ${bgColor} border ${borderColor} flex items-center justify-center shrink-0`}>
                          <GasIcon className={textColor} size={20} />
                        </div>
                        <div>
                          <h4 className={`font-bold text-base leading-tight ${textColor}`}>{gas.label}</h4>
                          <span className={`inline-block mt-1 px-2 py-0.5 rounded-full text-[9px] font-black tracking-widest font-mono ${badgeBg}`}>
                            {gas.formula}
                          </span>
                        </div>
                      </div>
                      <span className={`px-2 py-1 rounded-lg text-[9px] font-black uppercase tracking-widest ${bgColor} ${textColor} border ${borderColor} shrink-0`}>
                        {alertLabel}
                      </span>
                    </div>

                    {/* Source */}
                    <p className="text-text-muted text-xs leading-relaxed mb-5 italic border-l-2 pl-3" style={{ borderColor: barColor }}>
                      {gas.source}
                    </p>

                    {/* PPM Bar + Chart */}
                    <div className="flex items-end justify-between">
                      <div className="flex gap-1 items-end h-10">
                        {bars.map((h, bi) => (
                          <div
                            key={bi}
                            className="w-1.5 rounded-full transition-all"
                            style={{ height: `${Math.max(8, h)}%`, backgroundColor: barColor, opacity: 0.6 + bi * 0.1 }}
                          />
                        ))}
                      </div>
                      <div className="text-right">
                        <span className={`font-mono text-sm font-bold ${textColor}`}>{gas.ppmValue} ppm</span>
                        <div className="mt-2 h-1.5 w-28 bg-white/5 rounded-full overflow-hidden">
                          <div
                            className="h-full rounded-full"
                            style={{ width: `${fillPct}%`, backgroundColor: barColor }}
                          />
                        </div>
                        <span className={`block text-[9px] font-black uppercase tracking-widest mt-1 ${textColor}`}>[{alertLabel.split(' ')[1]}]</span>
                      </div>
                    </div>
                  </div>
                );
              })
            ) : (
              // Fallback: NO2 y PM2.5 si la zona no tiene gases específicos
              <>
                <div className="p-5 rounded-3xl bg-card-bg border border-accent-green/20">
                  <h4 className="font-bold text-lg mb-2">Dióxido de Nitrógeno (NO₂)</h4>
                  <p className="text-text-muted text-xs leading-relaxed mb-6">
                    La concentración excede los umbrales de seguridad. Detectada alta escorrentía industrial en sectores del norte.
                  </p>
                  <div className="flex items-end justify-between">
                    <div className="flex gap-1 items-end h-10">
                      {[30, 50, 80, 100, 60].map((h, i) => (
                        <div key={i} className="w-1.5 bg-accent-green rounded-full" style={{ height: `${h}%` }} />
                      ))}
                    </div>
                    <div className="text-right">
                      <span className="text-accent-green font-mono text-xs font-bold">{report.no2Value} ppm</span>
                      <span className="block text-[10px] font-bold text-accent-green uppercase tracking-widest mt-1">[CRÍTICO]</span>
                    </div>
                  </div>
                </div>
                <div className="p-5 rounded-3xl bg-card-bg border border-accent-yellow/20">
                  <h4 className="font-bold text-lg mb-2">Material Particulado (PM2.5)</h4>
                  <p className="text-text-muted text-xs leading-relaxed mb-6">
                    Las concentraciones de partículas finas están elevadas. La exposición prolongada causa problemas respiratorios.
                  </p>
                  <div className="flex items-end justify-between">
                    <div className="flex gap-1 items-end h-10">
                      {[20, 40, 30, 60, 45].map((h, i) => (
                        <div key={i} className="w-1.5 bg-accent-yellow rounded-full" style={{ height: `${h}%` }} />
                      ))}
                    </div>
                    <div className="text-right">
                      <span className="text-accent-yellow font-mono text-xs font-bold">{report.pm25Value} μg/m³</span>
                      <span className="block text-[10px] font-bold text-accent-yellow uppercase tracking-widest mt-1">[PELIGRO]</span>
                    </div>
                  </div>
                </div>
              </>
            )}
          </div>
        </div>

        {/* Medical Advisory */}
        <div className="p-6 rounded-[2.5rem] bg-card-bg border border-white/5 mb-10">
          <div className="flex items-center gap-3 mb-6">
            <div className="w-10 h-10 rounded-xl bg-accent-red/20 flex items-center justify-center border border-accent-red/30">
              <AlertTriangle className="text-accent-red" size={20} />
            </div>
            <h2 className="text-sm font-bold uppercase tracking-[0.2em]">Aviso Médico</h2>
          </div>

          <div className="space-y-6">
            <div className="flex gap-4">
              <ShieldCheck className="text-accent-green shrink-0" size={24} />
              <div>
                <h5 className="font-bold mb-1">Efectos a Corto Plazo</h5>
                <p className="text-text-muted text-xs leading-relaxed">
                  Irritación de ojos, nariz y garganta. Mareos y tos dentro de los 15 minutos de exposición.
                </p>
              </div>
            </div>
            <div className="flex gap-4">
              <AlertTriangle className="text-accent-red shrink-0" size={24} />
              <div>
                <h5 className="font-bold mb-1">Riesgos a Largo Plazo</h5>
                <p className="text-text-muted text-xs leading-relaxed">
                  Enfermedad respiratoria crónica, estrés cardiovascular y daño permanente al tejido pulmonar.
                </p>
              </div>
            </div>
          </div>

          <button
            onClick={onViewMedicalCenters}
            className="w-full py-4 mt-8 rounded-2xl border border-accent-green/30 text-accent-green text-xs font-bold uppercase tracking-widest hover:bg-accent-green/5 transition-colors"
          >
            Ver Centros Médicos en esta Zona
          </button>
        </div>
      </div>
    </motion.div>
  );
};
