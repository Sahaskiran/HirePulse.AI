import React, { useState } from 'react';
import * as pdfjsLib from 'pdfjs-dist';
import Sidebar from './components/Sidebar';
import DashboardHome from './components/DashboardHome';
import InterviewSim from './components/InterviewSim';
import { performFullAnalysis } from './services/geminiService';
import { AppSection, AnalysisResult } from './types';

pdfjsLib.GlobalWorkerOptions.workerSrc = `https://esm.sh/pdfjs-dist@4.10.38/build/pdf.worker.mjs`;

const App: React.FC = () => {
  const [activeSection, setActiveSection] = useState<AppSection>(AppSection.DASHBOARD);
  const [resumeText, setResumeText] = useState('');
  const [targetRole, setTargetRole] = useState('');
  const [analysisResult, setAnalysisResult] = useState<AnalysisResult | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [isExtracting, setIsExtracting] = useState(false);
  const [isDragging, setIsDragging] = useState(false);
  const [fileName, setFileName] = useState<string | null>(null);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [isSidebarOpen, setIsSidebarOpen] = useState(false);

  const extractTextFromPDF = async (file: File) => {
    setIsExtracting(true);
    setErrorMessage(null);
    try {
      const arrayBuffer = await file.arrayBuffer();
      const pdf = await pdfjsLib.getDocument({ data: arrayBuffer }).promise;
      let fullText = "";
      for (let i = 1; i <= pdf.numPages; i++) {
        const page = await pdf.getPage(i);
        const textContent = await page.getTextContent();
        fullText += textContent.items.map((item: any) => item.str).join(" ") + "\n";
      }
      if (fullText.trim().length < 50) throw new Error("PDF empty or image-based");
      setResumeText(fullText);
    } catch (err: any) {
      setErrorMessage("PDF extraction failed: " + err.message);
    } finally {
      setIsExtracting(false);
    }
  };

  const handleFile = async (file: File) => {
    if (!file) return;
    setFileName(file.name);
    if (file.type === "application/pdf" || file.name.toLowerCase().endsWith(".pdf")) {
      await extractTextFromPDF(file);
    } else {
      const text = await file.text();
      setResumeText(text);
    }
  };

  const handleAnalysis = async () => {
    if (!resumeText || resumeText.length < 50) return;
    setIsLoading(true);
    setErrorMessage(null);
    try {
      const result = await performFullAnalysis(resumeText, targetRole || undefined);
      setAnalysisResult(result);
      if (result.suggestedTargetRole) setTargetRole(result.suggestedTargetRole);
      setActiveSection(AppSection.DASHBOARD);
      setIsSidebarOpen(false); // Close sidebar on mobile after action
    } catch (error: any) {
      setErrorMessage(error.message || "Analysis failed. Please check your resume format.");
    } finally {
      setIsLoading(false);
    }
  };

  const renderContent = () => {
    switch (activeSection) {
      case AppSection.DASHBOARD:
        return <DashboardHome data={analysisResult} onNavigate={setActiveSection} hasExplicitTarget={!!targetRole} />;
      case AppSection.INTERVIEW:
        return <InterviewSim initialRole={targetRole || (analysisResult?.suggestedTargetRole || '')} />;
      case AppSection.ANALYSIS:
        return (
          <div className="max-w-3xl mx-auto space-y-6 md:space-y-8 animate-in slide-in-from-bottom duration-500 pb-20">
            <h2 className="text-3xl md:text-4xl font-black text-center gradient-text uppercase">AI Lightning Engine</h2>
            {errorMessage && (
              <div className="p-6 bg-red-500/10 border border-red-500/20 rounded-2xl text-center">
                <p className="text-red-400 text-sm font-bold mb-4">{errorMessage}</p>
                <button onClick={() => setErrorMessage(null)} className="text-xs uppercase font-black tracking-widest text-slate-400 hover:text-white">Retry Upload</button>
              </div>
            )}
            {!errorMessage && (
              <div className="glass-card p-6 md:p-8 space-y-6 md:space-y-8">
                <div>
                  <label className="block text-xs font-bold text-slate-500 uppercase mb-3 tracking-widest">Target Role (Optional)</label>
                  <input 
                    type="text" value={targetRole} onChange={(e) => setTargetRole(e.target.value)}
                    placeholder="e.g. Senior Software Engineer"
                    className="w-full bg-slate-900/50 border border-white/10 rounded-2xl px-6 py-4 text-white outline-none focus:border-indigo-500 transition-all"
                  />
                  <p className="mt-2 text-[10px] text-slate-500 font-medium">If left blank, our AI will instantly conclude your best-suited role.</p>
                </div>
                <div 
                  onDragOver={(e) => { e.preventDefault(); setIsDragging(true); }}
                  onDragLeave={() => setIsDragging(false)}
                  onDrop={(e) => { e.preventDefault(); setIsDragging(false); if (e.dataTransfer.files[0]) handleFile(e.dataTransfer.files[0]); }}
                  className={`relative cursor-pointer transition-all rounded-3xl border-2 border-dashed p-8 md:p-12 text-center ${isDragging ? 'border-indigo-500 bg-indigo-500/10' : 'border-white/10 bg-slate-900/30'}`}
                >
                  <input type="file" className="absolute inset-0 opacity-0 cursor-pointer" onChange={(e) => e.target.files?.[0] && handleFile(e.target.files[0])} />
                  <i className={`fa-solid ${fileName ? 'fa-file-check text-emerald-400' : 'fa-bolt text-indigo-400'} text-3xl md:text-4xl mb-4`}></i>
                  <h4 className="text-lg md:text-xl font-bold text-white break-all">{fileName || 'Upload Resume'}</h4>
                  <p className="text-slate-500 text-sm">PDF or TXT supported</p>
                  {isExtracting && <p className="text-indigo-400 text-xs font-bold mt-4 animate-pulse">EXTRACTING...</p>}
                </div>
                <button 
                  onClick={handleAnalysis} 
                  disabled={isLoading || isExtracting || resumeText.length < 50} 
                  className="w-full py-4 md:py-5 bg-indigo-600 hover:bg-indigo-500 disabled:opacity-50 rounded-2xl font-black text-lg md:text-xl shadow-2xl flex items-center justify-center gap-3"
                >
                  {isLoading ? <><i className="fa-solid fa-bolt fa-spin"></i> ANALYZING...</> : <><i className="fa-solid fa-bolt"></i> RUN LIGHTNING ANALYSIS</>}
                </button>
              </div>
            )}
          </div>
        );
      case AppSection.JOBS:
        return (
          <div className="space-y-6 md:space-y-8 animate-in fade-in duration-700">
            <h2 className="text-2xl md:text-3xl font-black uppercase tracking-tight gradient-text inline-block">AI Suited Career Path</h2>
            {!analysisResult ? (
              <div className="text-center py-20 opacity-50 flex flex-col items-center gap-6">
                <i className="fa-solid fa-magnifying-glass-chart text-5xl text-slate-800"></i>
                <p className="text-slate-500 font-medium">No analysis detected. Please perform an analysis to see job matches.</p>
                <button onClick={() => setActiveSection(AppSection.ANALYSIS)} className="px-6 py-2 bg-indigo-600 rounded-lg text-xs font-bold">Go to Analysis</button>
              </div>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6 md:gap-8">
                {(analysisResult.jobMatches || []).map((job, i) => (
                  <div key={i} className="glass-card p-6 md:p-8 border border-white/5 hover:border-indigo-500/30 transition-all group">
                    <div className="flex justify-between items-start mb-6">
                      <div className="w-12 h-12 bg-white/5 rounded-xl flex items-center justify-center border border-white/5 group-hover:bg-indigo-600 transition-colors">
                        <i className="fa-solid fa-briefcase text-indigo-400 group-hover:text-white"></i>
                      </div>
                      <span className="px-3 py-1 bg-emerald-500/10 text-emerald-400 text-[10px] font-black rounded-full border border-emerald-500/20 uppercase tracking-widest">
                        {job.matchPercentage}% Score
                      </span>
                    </div>
                    <h4 className="font-black text-xl md:text-2xl mb-1 uppercase tracking-tight text-white">{job.title}</h4>
                    <p className="text-slate-400 text-sm font-bold mb-4">{job.company}</p>
                    <p className="text-xs text-slate-300 italic mb-6 leading-relaxed">"{job.suitabilityReason}"</p>
                    <button className="w-full mt-4 py-3 bg-white/5 hover:bg-white/10 text-slate-300 text-xs font-black rounded-xl border border-white/5 transition-all">
                      VIEW FULL DETAILS
                    </button>
                  </div>
                ))}
              </div>
            )}
          </div>
        );
      default:
        return <DashboardHome data={analysisResult} onNavigate={setActiveSection} hasExplicitTarget={!!targetRole} />;
    }
  };

  return (
    <div className="min-h-screen flex flex-col md:flex-row bg-[#030712] text-slate-200">
      {/* Mobile Top Header */}
      <header className="md:hidden flex items-center justify-between p-4 sticky top-0 z-[60] bg-slate-950/80 backdrop-blur-lg border-b border-white/10">
        <div className="flex items-center gap-2">
          <div className="w-8 h-8 bg-indigo-600 rounded-lg flex items-center justify-center">
            <i className="fa-solid fa-bolt text-white text-sm"></i>
          </div>
          <h1 className="text-lg font-bold">HirePulse<span className="text-indigo-500">.AI</span></h1>
        </div>
        <button 
          onClick={() => setIsSidebarOpen(true)}
          className="w-10 h-10 flex items-center justify-center rounded-lg bg-white/5 border border-white/10"
        >
          <i className="fa-solid fa-bars text-slate-300"></i>
        </button>
      </header>

      {/* Sidebar - Mobile Responsive Wrapper */}
      <Sidebar 
        activeSection={activeSection} 
        setActiveSection={(s) => {
          setActiveSection(s);
          setIsSidebarOpen(false);
        }} 
        isOpen={isSidebarOpen}
        onClose={() => setIsSidebarOpen(false)}
      />
      
      {/* Main Content Area */}
      <main className="flex-1 md:ml-64 p-4 md:p-8 relative">
        <div className="max-w-6xl mx-auto">{renderContent()}</div>
      </main>
    </div>
  );
};

export default App;