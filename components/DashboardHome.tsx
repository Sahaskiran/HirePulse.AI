import React from 'react';
import { 
  Radar, RadarChart, PolarGrid, PolarAngleAxis, PolarRadiusAxis, ResponsiveContainer,
  Tooltip 
} from 'recharts';
import { AnalysisResult, AppSection, JobMatch } from '../types';

interface DashboardHomeProps {
  data: AnalysisResult | null;
  onNavigate: (sectionId: AppSection) => void;
  hasExplicitTarget: boolean;
}

const DashboardHome: React.FC<DashboardHomeProps> = ({ data, onNavigate, hasExplicitTarget }) => {
  if (!data) {
    return (
      <div className="flex flex-col items-center justify-center min-h-[60vh] text-center animate-in fade-in duration-700 px-4">
        <div className="w-20 h-20 md:w-24 md:h-24 bg-indigo-500/10 rounded-full flex items-center justify-center mb-6 border border-indigo-500/20 shadow-2xl shadow-indigo-500/10">
          <i className="fa-solid fa-chart-line text-indigo-400 text-3xl md:text-4xl"></i>
        </div>
        <h2 className="text-2xl md:text-3xl font-black mb-4 uppercase tracking-tighter">Profile Intelligence Offline</h2>
        <p className="text-slate-400 max-w-md mb-8 font-medium text-sm md:text-base">Please perform a high-fidelity resume analysis to generate your dynamic career scorecard.</p>
        <button 
          onClick={() => onNavigate(AppSection.ANALYSIS)}
          className="px-8 md:px-10 py-3 md:py-4 bg-indigo-600 hover:bg-indigo-500 rounded-2xl font-black transition-all shadow-xl shadow-indigo-500/30 uppercase tracking-widest text-xs md:text-sm"
        >
          Generate Profile
        </button>
      </div>
    );
  }

  const displayMatches: JobMatch[] = (data.jobMatches || []).slice(0, 3);

  return (
    <div className="space-y-6 md:space-y-8 animate-in fade-in duration-700">
      <header className="flex flex-col md:flex-row justify-between items-start md:items-end gap-4 md:gap-0">
        <div>
          <h2 className="text-3xl md:text-4xl font-black mb-2 uppercase tracking-tighter gradient-text">Talent Intelligence</h2>
          <p className="text-slate-400 font-medium text-sm md:text-base">Career Recommendations identified.</p>
        </div>
        <div className="text-left md:text-right w-full md:w-auto">
          <p className="text-[10px] text-slate-500 font-black uppercase tracking-[0.3em] mb-1">Composite ATS Score</p>
          <div className="flex items-center gap-4">
            <span className="text-4xl md:text-5xl font-black text-indigo-400 drop-shadow-[0_0_15px_rgba(99,102,241,0.3)]">{data.ats?.overallScore || 0}%</span>
            <div className={`w-3 h-10 md:h-12 rounded-full flex-shrink-0 ${(data.ats?.overallScore || 0) > 70 ? 'bg-emerald-500' : 'bg-amber-500'}`}></div>
          </div>
        </div>
      </header>

      {/* Primary Highlight: Main Target Role */}
      <div className="glass-card p-1 pb-1 overflow-hidden border-indigo-500/30 bg-gradient-to-r from-indigo-500/10 to-purple-500/10">
        <div className="bg-slate-950/80 backdrop-blur-md p-6 md:p-8 rounded-[0.9rem] flex flex-col md:flex-row items-center gap-6 md:gap-8">
          <div className="w-16 h-16 md:w-20 md:h-20 bg-indigo-600 rounded-2xl flex items-center justify-center shadow-xl shadow-indigo-500/40 shrink-0">
            <i className="fa-solid fa-crown text-white text-2xl md:text-3xl"></i>
          </div>
          <div className="flex-1 text-center md:text-left">
            <p className="text-[10px] font-black text-indigo-400 uppercase tracking-[0.4em] mb-2">
              Primary Recommended Role
            </p>
            <h3 className="text-2xl md:text-3xl font-black mb-2">{data.suggestedTargetRole}</h3>
            <div className="p-4 bg-white/5 rounded-xl border border-white/5 inline-block w-full">
              <p className="text-xs text-slate-300 italic leading-relaxed">
                <i className="fa-solid fa-quote-left text-indigo-500 mr-2"></i>
                {data.insights}
              </p>
            </div>
          </div>
          <div className="flex flex-col items-center gap-4 shrink-0 w-full md:w-auto">
            <button 
              onClick={() => onNavigate(AppSection.INTERVIEW)}
              className="w-full md:w-auto px-6 py-3 bg-indigo-600 text-white rounded-xl text-xs font-black uppercase tracking-widest hover:bg-indigo-50 transition-all shadow-lg flex items-center justify-center gap-2"
            >
              <i className="fa-solid fa-microphone"></i>
              Interview Practice
            </button>
          </div>
        </div>
      </div>

      {/* 3 Suited Job Recommendations */}
      <div className="space-y-4">
        <h3 className="text-xl font-black flex items-center gap-3 uppercase tracking-tight">
          <i className="fa-solid fa-list-check text-emerald-400"></i>
          Top Career Paths
        </h3>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4 md:gap-6">
          {displayMatches.map((job, i) => (
            <div key={i} className="glass-card p-6 border-white/5 hover:border-indigo-500/30 transition-all group relative overflow-hidden">
              <div className="absolute top-0 right-0 p-3">
                <span className="text-[10px] font-black px-2 py-1 bg-emerald-500/10 text-emerald-400 rounded-md border border-emerald-500/20">
                  {job.matchPercentage}%
                </span>
              </div>
              <div className="w-10 h-10 bg-white/5 rounded-lg flex items-center justify-center mb-4 group-hover:bg-indigo-600/20 transition-colors">
                <i className={`fa-solid ${i === 0 ? 'fa-bullseye' : i === 1 ? 'fa-arrow-trend-up' : 'fa-shuffle'} text-indigo-400`}></i>
              </div>
              <h4 className="font-black text-lg mb-1 leading-tight text-white group-hover:text-indigo-300 transition-colors">{job.title}</h4>
              <p className="text-[10px] font-bold text-slate-500 uppercase tracking-widest mb-3">{job.company || 'Market Standard'}</p>
              <p className="text-xs text-slate-400 leading-relaxed italic mb-4">
                "{job.suitabilityReason}"
              </p>
              <div className="pt-4 border-t border-white/5 flex flex-wrap gap-2">
                {job.missingSkills.slice(0, 2).map((skill, skIdx) => (
                  <span key={skIdx} className="text-[9px] font-bold text-red-400/70 uppercase">
                    Missing: {skill}
                  </span>
                ))}
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Resume Correction & Competency Analysis */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 md:gap-8">
        <div className="lg:col-span-2 glass-card p-6 md:p-8 border-amber-500/20 bg-amber-500/[0.02]">
          <h3 className="text-lg md:text-xl font-black mb-6 md:mb-8 flex items-center gap-3 uppercase tracking-tight">
            <i className="fa-solid fa-wand-magic-sparkles text-amber-400"></i>
            Top Resume Corrections
          </h3>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 md:gap-6">
            {(data.resumeCorrections || []).slice(0, 4).map((correction, idx) => (
              <div key={idx} className="p-4 md:p-5 rounded-2xl bg-slate-900/50 border border-white/5 space-y-3">
                <div className="flex justify-between items-start">
                  <span className="text-[9px] font-black bg-white/5 px-2 py-1 rounded text-slate-400 uppercase tracking-widest">{correction.section}</span>
                  <span className={`text-[9px] font-black px-2 py-1 rounded uppercase tracking-widest ${
                    correction.impact === 'High' ? 'bg-red-500/10 text-red-400' : 'bg-amber-500/10 text-amber-400'
                  }`}>
                    {correction.impact}
                  </span>
                </div>
                <p className="text-xs text-white font-medium">{correction.suggestion}</p>
              </div>
            ))}
          </div>
        </div>

        <div className="glass-card p-6 md:p-8 flex flex-col items-center">
          <h3 className="text-lg md:text-xl font-black mb-6 w-full text-left uppercase tracking-tight">
            <i className="fa-solid fa-radar text-purple-500 mr-3"></i>
            Competency Map
          </h3>
          <div className="h-[250px] md:h-[280px] w-full">
            <ResponsiveContainer width="100%" height="100%">
              <RadarChart cx="50%" cy="50%" outerRadius="80%" data={data.skillGaps || []}>
                <PolarGrid stroke="#334155" />
                <PolarAngleAxis dataKey="skill" tick={{ fill: '#94a3b8', fontSize: 9, fontWeight: 700 }} />
                <Radar name="Current" dataKey="current" stroke="#6366f1" fill="#6366f1" fillOpacity={0.6} />
                <Radar name="Market" dataKey="required" stroke="#a855f7" fill="#a855f7" fillOpacity={0.2} />
              </RadarChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>
    </div>
  );
};

export default DashboardHome;