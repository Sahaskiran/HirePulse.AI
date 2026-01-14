import React from 'react';
import { AppSection } from '../types';

interface SidebarProps {
  activeSection: AppSection;
  setActiveSection: (section: AppSection) => void;
  isOpen?: boolean;
  onClose?: () => void;
}

const Sidebar: React.FC<SidebarProps> = ({ activeSection, setActiveSection, isOpen = false, onClose }) => {
  const menuItems = [
    { id: AppSection.DASHBOARD, icon: 'fa-chart-pie', label: 'Dashboard' },
    { id: AppSection.ANALYSIS, icon: 'fa-file-lines', label: 'ATS Analysis' },
    { id: AppSection.JOBS, icon: 'fa-briefcase', label: 'Job Matching' },
    { id: AppSection.INTERVIEW, icon: 'fa-microphone', label: 'Mock Interview' },
  ];

  return (
    <>
      {/* Mobile Backdrop */}
      {isOpen && (
        <div 
          className="md:hidden fixed inset-0 bg-black/60 backdrop-blur-sm z-[70] transition-opacity duration-300"
          onClick={onClose}
        />
      )}

      <aside className={`w-64 h-full md:h-screen fixed left-0 top-0 bg-slate-950/95 md:bg-slate-950/50 backdrop-blur-xl border-r border-white/10 flex flex-col z-[80] transition-transform duration-300 ease-in-out ${
        isOpen ? 'translate-x-0' : '-translate-x-full md:translate-x-0'
      }`}>
        <div className="p-8 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 bg-indigo-600 rounded-xl flex items-center justify-center shadow-lg shadow-indigo-500/20">
              <i className="fa-solid fa-bolt text-white text-xl"></i>
            </div>
            <h1 className="text-xl font-bold tracking-tight">HirePulse<span className="text-indigo-500">.AI</span></h1>
          </div>
          {onClose && (
            <button onClick={onClose} className="md:hidden text-slate-500 hover:text-white">
              <i className="fa-solid fa-xmark text-xl"></i>
            </button>
          )}
        </div>

        <nav className="flex-1 px-4 space-y-2">
          {menuItems.map((item) => (
            <button
              key={item.id}
              onClick={() => setActiveSection(item.id)}
              className={`w-full flex items-center gap-4 px-4 py-3 rounded-xl transition-all duration-300 ${
                activeSection === item.id 
                ? 'bg-indigo-600/10 text-indigo-400 border border-indigo-500/20' 
                : 'text-slate-400 hover:bg-white/5 hover:text-white'
              }`}
            >
              <i className={`fa-solid ${item.icon} w-5`}></i>
              <span className="font-medium">{item.label}</span>
            </button>
          ))}
        </nav>

        <div className="p-6 mt-auto">
          <div className="p-4 rounded-xl bg-white/5 border border-white/5 text-center">
            <p className="text-[10px] font-black text-slate-500 uppercase tracking-widest">Sahas Kiran Edition</p>
          </div>
        </div>
      </aside>
    </>
  );
};

export default Sidebar;