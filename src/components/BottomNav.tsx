import React from 'react';
import { motion } from 'motion/react';
import { 
  Map as MapIcon, 
  Truck, 
  AlertTriangle, 
  Settings,
  MessageSquare
} from 'lucide-react';
import { cn } from '../lib/utils';
import { type View } from '../types';

interface BottomNavProps {
  currentView: View;
  setView: (v: View) => void;
}

export const BottomNav = ({ currentView, setView }: BottomNavProps) => {
  const items = [
    { id: 'map', icon: MapIcon, label: 'MAPA' },
    { id: 'reports', icon: Truck, label: 'REPORTES' },
    { id: 'chat', icon: MessageSquare, label: 'CHAT' },
    { id: 'alerts', icon: AlertTriangle, label: 'ALERTAS' },
    { id: 'profile', icon: Settings, label: 'CONFIG' },
  ];

  return (
    <div className="fixed bottom-6 md:bottom-10 left-1/2 -translate-x-1/2 z-[2000] w-full max-w-md md:max-w-xl px-4">
      <nav className="bg-[#121a12]/95 backdrop-blur-2xl border border-white/10 rounded-[30px] md:rounded-[45px] p-1.5 flex items-center justify-between gap-1 shadow-[0_20px_50px_rgba(0,0,0,0.5)]">
        {items.map((item) => {
          const isActive = currentView === item.id || 
            ((currentView === 'analysis' || currentView === 'medical-centers') && item.id === 'reports');
          return (
            <button
              key={item.id}
              onClick={() => setView(item.id as View)}
              className={cn(
                "relative flex flex-col items-center justify-center flex-1 h-14 md:h-20 rounded-[25px] md:rounded-[40px] transition-all duration-500 ease-out group",
                isActive 
                  ? "bg-accent-green text-black shadow-[0_0_20px_rgba(0,255,102,0.3)]" 
                  : "text-white/60 hover:text-white hover:bg-white/5"
              )}
            >
              <item.icon 
                size={window.innerWidth > 768 ? 26 : 20} 
                strokeWidth={isActive ? 2.5 : 2} 
                className={cn("mb-0.5 md:mb-1 transition-transform duration-300", isActive ? "scale-110" : "group-hover:scale-110")} 
              />
              <span className="text-[8px] md:text-[10px] font-black tracking-[0.1em] md:tracking-[0.15em]">{item.label}</span>
              
              {isActive && (
                <motion.div 
                  layoutId="active-pill"
                  className="absolute inset-0 bg-accent-green rounded-[25px] md:rounded-[40px] -z-10"
                  transition={{ type: 'spring', bounce: 0.2, duration: 0.6 }}
                />
              )}
            </button>
          );
        })}
      </nav>
    </div>
  );
};
