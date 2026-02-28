import React from 'react';
import { motion } from 'motion/react';
import { ChevronLeft, Phone, MapPin, Hospital, Stethoscope, Info } from 'lucide-react';
import { type Report, type MedicalCenter } from '../types';
import { MOCK_MEDICAL_CENTERS } from '../constants';
import { cn } from '../lib/utils';

interface MedicalCentersViewProps {
  report: Report;
  onBack: () => void;
}

export const MedicalCentersView = ({ report, onBack }: MedicalCentersViewProps) => {
  // Filter medical centers that serve this zone or province
  const nearbyCenters = MOCK_MEDICAL_CENTERS.filter(center => 
    center.zones.includes(report.zoneName) || 
    center.zones.includes(report.province) ||
    center.zones.includes('Cercado') // Default for many centers
  );

  return (
    <motion.div 
      initial={{ x: '100%' }}
      animate={{ x: 0 }}
      exit={{ x: '100%' }}
      transition={{ type: 'spring', damping: 25, stiffness: 200 }}
      className="fixed inset-0 bg-app-bg z-[70] overflow-y-auto no-scrollbar pb-32"
    >
      {/* Header */}
      <div className="sticky top-0 p-6 glass-panel flex items-center gap-4 z-10">
        <button onClick={onBack} className="w-10 h-10 rounded-full bg-white/5 flex items-center justify-center">
          <ChevronLeft size={24} />
        </button>
        <div>
          <h2 className="text-xl font-bold tracking-tight">Centros Médicos</h2>
          <p className="text-[10px] text-accent-green font-bold uppercase tracking-widest">Zona: {report.zoneName}</p>
        </div>
      </div>

      <div className="px-6 pt-6">
        {/* Info Box */}
        <div className="p-6 rounded-[2.5rem] bg-accent-green/10 border border-accent-green/20 mb-8">
          <div className="flex items-center gap-3 mb-3">
            <Info className="text-accent-green" size={20} />
            <h3 className="font-bold text-accent-green uppercase tracking-wider text-xs">Información Preventiva</h3>
          </div>
          <p className="text-xs leading-relaxed text-white/80">
            Esta sección permite identificar los centros de salud preparados para atender afecciones respiratorias derivadas de la toxicidad en <span className="font-bold">{report.zoneName}</span>. Se ha notificado a estos centros sobre los niveles actuales para que mantengan stock de medicamentos específicos.
          </p>
        </div>

        <h3 className="text-sm font-bold uppercase tracking-[0.2em] text-text-muted mb-6 px-2">Centros Disponibles ({nearbyCenters.length})</h3>

        <div className="space-y-4">
          {nearbyCenters.map((center) => (
            <div 
              key={center.id}
              className="p-6 rounded-[2.5rem] bg-card-bg border border-white/5 hover:border-accent-green/30 transition-all"
            >
              <div className="flex justify-between items-start mb-4">
                <div className="flex items-center gap-3">
                  <div className="w-12 h-12 rounded-2xl bg-white/5 flex items-center justify-center text-accent-green">
                    <Hospital size={24} />
                  </div>
                  <div>
                    <h4 className="font-bold text-lg leading-tight">{center.name}</h4>
                    <span className="text-[10px] text-text-muted font-bold uppercase tracking-widest">{center.type}</span>
                  </div>
                </div>
                <div className="px-3 py-1 rounded-lg bg-accent-green/20 text-accent-green text-[10px] font-bold">ACTIVO</div>
              </div>

              <div className="space-y-3 mb-6">
                <div className="flex items-center gap-3 text-text-muted">
                  <MapPin size={16} className="shrink-0" />
                  <span className="text-xs">{center.address}</span>
                </div>
                <div className="flex items-center gap-3 text-text-muted">
                  <Phone size={16} className="shrink-0" />
                  <span className="text-xs">{center.phone}</span>
                </div>
              </div>

              <div className="mb-6">
                <p className="text-[10px] text-text-muted uppercase font-bold mb-2 tracking-widest">Especialidades Clave</p>
                <div className="flex flex-wrap gap-2">
                  {center.specialties.map((spec, i) => (
                    <div key={i} className="px-3 py-1 rounded-full bg-white/5 border border-white/10 text-[10px] font-medium">
                      {spec}
                    </div>
                  ))}
                </div>
              </div>

              <button className="w-full py-4 rounded-2xl bg-accent-green text-black font-black uppercase tracking-widest text-[10px] flex items-center justify-center gap-2 shadow-[0_10px_20px_rgba(0,255,102,0.15)]">
                <Stethoscope size={16} /> Notificar Emergencia
              </button>
            </div>
          ))}
        </div>
      </div>
    </motion.div>
  );
};
