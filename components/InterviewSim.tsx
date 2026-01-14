import React, { useState, useRef, useEffect } from 'react';
import { generateInterviewQuestion, evaluateInterviewResponse, generateIdealAnswer } from '../services/geminiService';
import { InterviewFeedback, IdealAnswerBlueprint } from '../types';

interface InterviewSimProps {
  initialRole?: string;
}

const InterviewSim: React.FC<InterviewSimProps> = ({ initialRole = '' }) => {
  const [isStarted, setIsStarted] = useState(false);
  const [setup, setSetup] = useState({ role: initialRole, level: 'Mid-Level' });
  const [isRecording, setIsRecording] = useState(false);
  const [currentQuestion, setCurrentQuestion] = useState<{question: string, category: string, suggestedAnswer: string} | null>(null);
  const [blueprint, setBlueprint] = useState<IdealAnswerBlueprint | null>(null);
  const [showBlueprint, setShowBlueprint] = useState(false);
  const [transcript, setTranscript] = useState('');
  const [feedback, setFeedback] = useState<InterviewFeedback | null>(null);
  const [loading, setLoading] = useState(false);
  const [generatingBlueprint, setGeneratingBlueprint] = useState(false);
  
  const videoRef = useRef<HTMLVideoElement>(null);
  const recognitionRef = useRef<any>(null);

  useEffect(() => {
    if (isStarted) {
      startCamera();
      fetchQuestion();
    }
    return () => {
      if (videoRef.current?.srcObject) {
        (videoRef.current.srcObject as MediaStream).getTracks().forEach(track => track.stop());
      }
      if (recognitionRef.current) {
        recognitionRef.current.stop();
      }
    };
  }, [isStarted]);

  const startCamera = async () => {
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ video: true, audio: true });
      if (videoRef.current) {
        videoRef.current.srcObject = stream;
      }
    } catch (err) {
      console.error("Camera access denied", err);
    }
  };

  const fetchQuestion = async () => {
    setLoading(true);
    setShowBlueprint(false);
    setBlueprint(null);
    setFeedback(null);
    setTranscript('');
    try {
      const q = await generateInterviewQuestion(setup.role, setup.level);
      setCurrentQuestion(q);
    } catch (error) {
      console.error("Failed to fetch question", error);
    } finally {
      setLoading(false);
    }
  };

  const handleShowBlueprint = async () => {
    if (!currentQuestion) return;
    if (blueprint) {
      setShowBlueprint(!showBlueprint);
      return;
    }

    setGeneratingBlueprint(true);
    try {
      const b = await generateIdealAnswer(currentQuestion.question, setup.role, setup.level);
      setBlueprint(b);
      setShowBlueprint(true);
    } catch (error) {
      console.error("Blueprint generation failed", error);
    } finally {
      setGeneratingBlueprint(false);
    }
  };

  const initSpeechRecognition = () => {
    const SpeechRecognition = (window as any).SpeechRecognition || (window as any).webkitSpeechRecognition;
    if (SpeechRecognition) {
      const recognition = new SpeechRecognition();
      recognition.continuous = true;
      recognition.interimResults = true;
      recognition.lang = 'en-US';

      recognition.onresult = (event: any) => {
        let interimTranscript = '';
        let finalTranscript = '';
        for (let i = event.resultIndex; i < event.results.length; ++i) {
          if (event.results[i].isFinal) {
            finalTranscript += event.results[i][0].transcript;
          } else {
            interimTranscript += event.results[i][0].transcript;
          }
        }
        setTranscript(prev => (finalTranscript || interimTranscript));
      };

      recognition.onerror = (event: any) => {
        console.error("Speech Recognition Error", event.error);
        setIsRecording(false);
      };

      recognitionRef.current = recognition;
      return recognition;
    }
    return null;
  };

  const toggleRecording = () => {
    if (!isRecording) {
      setTranscript('');
      setFeedback(null);
      const recognition = recognitionRef.current || initSpeechRecognition();
      if (recognition) {
        try {
          recognition.start();
          setIsRecording(true);
        } catch (e) {
          console.error("Recognition start failed", e);
        }
      } else {
        setTranscript("Speech recognition is not supported in this browser. Please type your answer.");
        setIsRecording(true);
        setTimeout(() => setIsRecording(false), 2000);
      }
    } else {
      if (recognitionRef.current) {
        recognitionRef.current.stop();
      }
      setIsRecording(false);
    }
  };

  const handleEvaluate = async () => {
    if (!transcript || !currentQuestion) return;
    setLoading(true);
    try {
      const result = await evaluateInterviewResponse(currentQuestion.question, transcript);
      setFeedback(result);
    } catch (error) {
      console.error("Evaluation failed", error);
    } finally {
      setLoading(false);
    }
  };

  if (!isStarted) {
    return (
      <div className="flex flex-col items-center justify-center py-10 animate-in zoom-in duration-500">
        <div className="glass-card p-10 w-full max-w-xl border-white/5 shadow-2xl">
          <h2 className="text-3xl font-black mb-2 text-center gradient-text">Interview Ready?</h2>
          <p className="text-slate-500 text-center mb-8 text-sm uppercase tracking-widest font-bold">Configure your AI session</p>
          <div className="space-y-6">
            <div>
              <label className="block text-xs font-bold text-slate-500 uppercase mb-2 tracking-widest">Target Role</label>
              <div className="relative">
                <i className="fa-solid fa-briefcase absolute left-4 top-1/2 -translate-y-1/2 text-slate-600"></i>
                <input 
                  type="text" 
                  value={setup.role}
                  onChange={(e) => setSetup({...setup, role: e.target.value})}
                  placeholder="e.g. Senior Software Engineer"
                  className="w-full bg-slate-900/50 border border-white/10 rounded-xl pl-12 pr-4 py-3 outline-none focus:border-indigo-500 transition-all text-sm font-medium"
                />
              </div>
            </div>
            <div>
              <label className="block text-xs font-bold text-slate-500 uppercase mb-2 tracking-widest">Experience Level</label>
              <div className="relative">
                <i className="fa-solid fa-ranking-star absolute left-4 top-1/2 -translate-y-1/2 text-slate-600"></i>
                <select 
                  value={setup.level}
                  onChange={(e) => setSetup({...setup, level: e.target.value})}
                  className="w-full bg-slate-900/50 border border-white/10 rounded-xl pl-12 pr-4 py-3 outline-none focus:border-indigo-500 transition-all text-sm font-medium appearance-none"
                >
                  <option value="Junior">Entry Level / Junior</option>
                  <option value="Mid-Level">Mid-Level</option>
                  <option value="Senior">Senior</option>
                  <option value="Lead">Lead / Management</option>
                </select>
              </div>
            </div>
            <button 
              onClick={() => setIsStarted(true)}
              disabled={!setup.role}
              className="w-full py-5 bg-indigo-600 hover:bg-indigo-500 disabled:opacity-50 disabled:cursor-not-allowed rounded-2xl font-black text-lg shadow-xl shadow-indigo-500/30 transition-all active:scale-95 flex items-center justify-center gap-3 text-white"
            >
              <i className="fa-solid fa-play"></i>
              START AI SESSION
            </button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="grid grid-cols-1 lg:grid-cols-3 gap-8 animate-in slide-in-from-bottom duration-500">
      <div className="lg:col-span-2 space-y-6">
        <div className="relative aspect-video rounded-[2.5rem] overflow-hidden bg-slate-900 border border-white/10 group shadow-2xl">
          <video ref={videoRef} autoPlay muted className="w-full h-full object-cover scale-x-[-1]" />
          <div className="absolute inset-0 bg-gradient-to-t from-black/90 via-transparent to-transparent pointer-events-none"></div>
          
          <div className="absolute top-6 left-6">
            <div className="px-4 py-2 bg-black/40 backdrop-blur-md rounded-full border border-white/10 flex items-center gap-2">
              <div className={`w-2 h-2 rounded-full ${isRecording ? 'bg-red-500 animate-pulse' : 'bg-slate-500'}`}></div>
              <span className="text-[10px] font-black text-white uppercase tracking-widest">
                {isRecording ? 'Recording Live' : 'Camera On'}
              </span>
            </div>
          </div>

          <div className="absolute bottom-8 left-8 right-8 flex items-end justify-between">
            <div className="max-w-[75%]">
              <span className="px-3 py-1 bg-indigo-600/20 text-indigo-400 text-[10px] font-black rounded-lg border border-indigo-500/30 mb-3 inline-block uppercase tracking-widest">
                {currentQuestion?.category || 'Question'}
              </span>
              <h4 className="text-xl md:text-2xl font-black text-white leading-tight drop-shadow-lg">
                {loading ? (
                  <span className="flex items-center gap-2">
                    <i className="fa-solid fa-spinner fa-spin text-indigo-400"></i>
                    Thinking...
                  </span>
                ) : currentQuestion?.question || "Starting interview..."}
              </h4>
            </div>
            <button 
              onClick={toggleRecording}
              className={`recording-ring w-20 h-20 rounded-full flex items-center justify-center transition-all shadow-2xl group ${isRecording ? 'bg-red-500 text-white' : 'bg-white text-slate-900 hover:scale-110 active:scale-90'}`}
            >
              <i className={`fa-solid ${isRecording ? 'fa-stop text-2xl' : 'fa-microphone text-2xl'} relative z-10`}></i>
            </button>
          </div>
        </div>

        <div className="glass-card p-8 border-white/5 shadow-xl relative overflow-hidden">
          <div className="flex justify-between items-center mb-6">
            <h5 className="font-black text-sm uppercase tracking-[0.2em] flex items-center gap-2 text-slate-400">
              <i className="fa-solid fa-comment-dots text-indigo-500"></i>
              Real-time Transcript
            </h5>
            <div className="flex items-center gap-6">
              {currentQuestion && (
                <button 
                  onClick={handleShowBlueprint}
                  disabled={generatingBlueprint}
                  className="text-[10px] font-black text-slate-500 hover:text-indigo-400 uppercase tracking-widest transition-colors flex items-center gap-2 disabled:opacity-50"
                >
                  <i className={`fa-solid ${generatingBlueprint ? 'fa-dna fa-spin' : (showBlueprint ? 'fa-eye-slash' : 'fa-wand-magic-sparkles')} text-indigo-500`}></i>
                  {generatingBlueprint ? 'Building Ideal Logic...' : (showBlueprint ? 'Hide Ideal Blueprint' : 'AI Ideal Suggestions')}
                </button>
              )}
              {transcript && (
                <button 
                  onClick={handleEvaluate} 
                  disabled={loading} 
                  className="px-4 py-2 bg-indigo-600 hover:bg-indigo-500 text-white text-[10px] font-black rounded-lg uppercase tracking-widest transition-all shadow-lg shadow-indigo-500/20 disabled:opacity-50"
                >
                  {loading ? 'Evaluating...' : 'Score Answer'}
                </button>
              )}
            </div>
          </div>
          
          {showBlueprint && blueprint && (
            <div className="mb-6 p-8 bg-gradient-to-br from-indigo-950/40 to-slate-900/60 border border-indigo-500/20 rounded-3xl animate-in slide-in-from-top-4 duration-300">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                <div>
                  <h6 className="text-[10px] font-black text-indigo-400 mb-2 uppercase tracking-[0.2em]">Interviewer Goal</h6>
                  <p className="text-xs text-slate-300 leading-relaxed mb-6 font-medium">"{blueprint.interviewerGoal}"</p>
                  
                  <h6 className="text-[10px] font-black text-purple-400 mb-2 uppercase tracking-[0.2em]">Recommended Framework</h6>
                  <span className="px-3 py-1 bg-purple-500/10 text-purple-400 text-[10px] font-black rounded border border-purple-500/20 uppercase">
                    {blueprint.recommendedFramework} Method
                  </span>
                </div>
                <div>
                  <h6 className="text-[10px] font-black text-emerald-400 mb-4 uppercase tracking-[0.2em]">Critical Victory Points</h6>
                  <ul className="space-y-3">
                    {(blueprint.keyPoints || []).map((pt, i) => (
                      <li key={i} className="text-xs text-slate-400 flex items-start gap-3">
                        <i className="fa-solid fa-check-double text-emerald-500 mt-1 shrink-0"></i>
                        {pt}
                      </li>
                    ))}
                  </ul>
                </div>
              </div>
              <div className="mt-8 pt-8 border-t border-white/5">
                <h6 className="text-[10px] font-black text-slate-500 mb-4 uppercase tracking-[0.2em]">The "Gold Standard" Sample Answer</h6>
                <div className="p-5 bg-black/30 rounded-2xl border border-white/5 italic text-sm text-slate-300 leading-relaxed">
                  "{blueprint.sampleAnswer}"
                </div>
              </div>
            </div>
          )}

          <div className="min-h-[100px] flex items-center">
            <p className={`text-lg font-medium leading-relaxed italic ${!transcript ? 'text-slate-700' : 'text-slate-200'}`}>
              {transcript || "The AI is listening. Speak clearly into your microphone..."}
            </p>
          </div>
        </div>
      </div>

      <div className="space-y-6">
        <div className="glass-card p-8 h-full min-h-[500px] border-white/5 flex flex-col shadow-2xl">
          <h3 className="text-xl font-black mb-8 uppercase tracking-tight flex items-center gap-3">
            <i className="fa-solid fa-brain text-purple-500"></i>
            Intelligence Feedback
          </h3>
          
          {feedback ? (
            <div className="space-y-8 animate-in fade-in slide-in-from-right-8 duration-500 flex-1 overflow-y-auto pr-2 custom-scrollbar pb-6">
              <div className="flex items-center gap-6 p-6 bg-gradient-to-br from-indigo-600/20 to-purple-600/20 rounded-[2rem] border border-white/10 shadow-xl">
                <div className="w-16 h-16 rounded-2xl bg-indigo-600 flex items-center justify-center text-3xl font-black text-white shadow-lg">
                  {feedback.score}
                </div>
                <div>
                  <div className="text-[10px] text-indigo-300 font-black uppercase tracking-[0.3em] mb-1">Performance</div>
                  <div className="text-xs font-bold text-slate-400 uppercase">{feedback.score >= 80 ? 'Exceptional' : feedback.score >= 60 ? 'Competitive' : 'Requires Focus'}</div>
                </div>
              </div>

              <div className="space-y-2">
                <p className="text-[10px] font-black text-slate-500 mb-3 uppercase tracking-[0.3em] pl-1">Executive Summary</p>
                <div className="p-5 bg-white/5 rounded-2xl border border-white/5">
                  <p className="text-sm text-slate-300 leading-relaxed italic">
                    "{feedback.summary}"
                  </p>
                </div>
              </div>

              <div className="grid grid-cols-1 gap-4">
                <div className="p-5 bg-emerald-500/5 border border-emerald-500/20 rounded-2xl">
                  <p className="text-[10px] font-black text-emerald-400 mb-4 uppercase tracking-widest flex items-center gap-2">
                    <i className="fa-solid fa-circle-check"></i> High Impact Points
                  </p>
                  <ul className="space-y-3">
                    {(feedback.strengths || []).map((s, i) => (
                      <li key={i} className="text-xs text-slate-400 flex gap-3 leading-snug">
                        <span className="w-1.5 h-1.5 bg-emerald-500 rounded-full mt-1.5 shrink-0"></span> {s}
                      </li>
                    ))}
                  </ul>
                </div>

                <div className="p-5 bg-amber-500/5 border border-amber-500/20 rounded-2xl">
                  <p className="text-[10px] font-black text-amber-400 mb-4 uppercase tracking-widest flex items-center gap-2">
                    <i className="fa-solid fa-triangle-exclamation"></i> Growth Vectors
                  </p>
                  <ul className="space-y-3">
                    {(feedback.improvements || []).map((s, i) => (
                      <li key={i} className="text-xs text-slate-400 flex gap-3 leading-snug">
                        <span className="w-1.5 h-1.5 bg-amber-500 rounded-full mt-1.5 shrink-0"></span> {s}
                      </li>
                    ))}
                  </ul>
                </div>
              </div>

              <div className="mt-auto pt-6 sticky bottom-0 bg-slate-900/80 backdrop-blur-md -mx-2 px-2">
                <button 
                  onClick={fetchQuestion} 
                  className="w-full py-4 bg-white text-slate-950 font-black text-xs uppercase tracking-widest rounded-2xl hover:bg-indigo-50 transition-all shadow-2xl active:scale-95 flex items-center justify-center gap-2"
                >
                  <i className="fa-solid fa-forward"></i>
                  Next Challenge
                </button>
              </div>
            </div>
          ) : (
            <div className="flex-1 flex flex-col items-center justify-center text-center px-6">
              <div className="w-20 h-20 bg-slate-900 rounded-full flex items-center justify-center mb-6 border border-white/5">
                <i className="fa-solid fa-robot text-slate-700 text-4xl"></i>
              </div>
              <p className="text-slate-500 font-bold uppercase tracking-widest text-xs mb-2">Analyzing Behavioral Signals</p>
              <p className="text-xs text-slate-600 leading-relaxed">
                Respond to the question above to receive deep feedback on your communication style and technical depth.
              </p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default InterviewSim;