import React, { useState, useCallback } from 'react';
import { Layout, FilePlus, AlertTriangle } from 'lucide-react';
import EvidenceCard from './components/EvidenceCard';
import ChatInterface from './components/ChatInterface';
import Timeline from './components/Timeline';
import { Evidence } from './types';
import { analyzeEvidence } from './services/geminiService';

const App: React.FC = () => {
  const [evidenceList, setEvidenceList] = useState<Evidence[]>([]);
  const [selectedEvidence, setSelectedEvidence] = useState<Evidence | null>(null);

  const handleFileUpload = useCallback(async (event: React.ChangeEvent<HTMLInputElement>) => {
    const files = event.target.files;
    if (!files) return;

    const newEvidenceItems: Evidence[] = Array.from(files).map((file) => {
      // Simple type inference
      let type: Evidence['type'] = 'document';
      if (file.type.startsWith('image/')) type = 'image';
      else if (file.type.startsWith('video/')) type = 'video';
      else if (file.type.startsWith('audio/')) type = 'audio';
      else if (file.type.startsWith('text/')) type = 'text';

      return {
        id: `EV-${Math.random().toString(36).substr(2, 6).toUpperCase()}`,
        file,
        type,
        url: URL.createObjectURL(file),
        name: file.name,
        timestamp: Date.now(),
        status: 'pending',
        mimeType: file.type
      };
    });

    setEvidenceList(prev => [...prev, ...newEvidenceItems]);

    // Trigger analysis for each new item
    newEvidenceItems.forEach(async (item) => {
      setEvidenceList(prev => prev.map(e => e.id === item.id ? { ...e, status: 'analyzing' } : e));
      
      try {
        const analysis = await analyzeEvidence(item);
        setEvidenceList(prev => prev.map(e => 
          e.id === item.id ? { ...e, status: 'analyzed', analysis } : e
        ));
      } catch (err) {
        setEvidenceList(prev => prev.map(e => 
          e.id === item.id ? { ...e, status: 'error', analysis: 'Analysis Failed' } : e
        ));
      }
    });
  }, []);

  return (
    <div className="flex h-screen w-screen bg-slate-950 text-slate-200 font-sans overflow-hidden">
      
      {/* LEFT PANEL: EVIDENCE DASHBOARD */}
      <div className="w-1/2 flex flex-col border-r border-slate-800">
        
        {/* Header */}
        <div className="h-16 border-b border-slate-800 flex items-center justify-between px-6 bg-slate-900">
          <div className="flex items-center gap-3">
            <div className="w-8 h-8 bg-cyan-500 rounded flex items-center justify-center text-slate-900 font-bold tracking-tighter shadow-[0_0_15px_rgba(6,182,212,0.5)]">
              M
            </div>
            <div>
              <h1 className="font-bold tracking-wide text-lg text-slate-100">MIIA</h1>
              <p className="text-[10px] text-cyan-500 font-mono tracking-widest uppercase">Multimodal Intelligence Agent</p>
            </div>
          </div>
          
          <label className="flex items-center gap-2 px-4 py-2 bg-slate-800 hover:bg-slate-700 border border-slate-600 rounded cursor-pointer transition-all group">
            <FilePlus size={16} className="text-cyan-400 group-hover:text-cyan-300" />
            <span className="text-xs font-semibold text-slate-300 group-hover:text-white">UPLOAD EVIDENCE</span>
            <input type="file" multiple className="hidden" onChange={handleFileUpload} />
          </label>
        </div>

        {/* Dashboard Content */}
        <div className="flex-1 overflow-y-auto p-6 space-y-6">
          
          {/* Stats / Overview */}
          <div className="grid grid-cols-3 gap-4 mb-8">
            <div className="bg-slate-900/50 p-4 rounded border border-slate-800">
              <span className="text-slate-500 text-[10px] uppercase font-mono">Total Evidence</span>
              <p className="text-2xl font-bold text-slate-200">{evidenceList.length}</p>
            </div>
            <div className="bg-slate-900/50 p-4 rounded border border-slate-800">
              <span className="text-slate-500 text-[10px] uppercase font-mono">Analyzed</span>
              <p className="text-2xl font-bold text-cyan-400">{evidenceList.filter(e => e.status === 'analyzed').length}</p>
            </div>
            <div className="bg-slate-900/50 p-4 rounded border border-slate-800">
              <span className="text-slate-500 text-[10px] uppercase font-mono">Pending</span>
              <p className="text-2xl font-bold text-amber-400">{evidenceList.filter(e => e.status === 'analyzing' || e.status === 'pending').length}</p>
            </div>
          </div>

          {/* Timeline View */}
          <Timeline />

          {/* Evidence Grid */}
          <div>
            <h3 className="text-slate-400 text-xs font-mono uppercase tracking-widest mb-4 flex items-center justify-between">
              <span>Evidence Repository</span>
              <Layout size={14} />
            </h3>
            
            {evidenceList.length === 0 ? (
              <div className="border-2 border-dashed border-slate-800 rounded-lg h-40 flex flex-col items-center justify-center text-slate-600">
                <FilePlus size={32} className="mb-2 opacity-50" />
                <p className="text-sm">No evidence loaded.</p>
                <p className="text-xs">Upload files to begin investigation.</p>
              </div>
            ) : (
              <div className="grid grid-cols-2 lg:grid-cols-3 gap-3">
                {evidenceList.map(ev => (
                  <EvidenceCard 
                    key={ev.id} 
                    evidence={ev} 
                    onClick={setSelectedEvidence} 
                  />
                ))}
              </div>
            )}
          </div>
          
          {/* Selected Evidence Detail View */}
          {selectedEvidence && (
            <div className="mt-6 border-t border-slate-800 pt-6">
               <h3 className="text-cyan-400 text-xs font-mono uppercase tracking-widest mb-4">
                Evidence Analysis: {selectedEvidence.id}
               </h3>
               <div className="bg-slate-900 p-4 rounded border border-slate-700 text-sm font-mono text-slate-300 leading-relaxed whitespace-pre-wrap">
                  {selectedEvidence.status === 'analyzing' ? (
                    <div className="flex items-center gap-2 text-amber-400">
                      <span className="animate-spin">⟳</span> Processing neural analysis...
                    </div>
                  ) : (
                    selectedEvidence.analysis || "No analysis data available."
                  )}
               </div>
            </div>
          )}

        </div>
      </div>

      {/* RIGHT PANEL: CHAT / REPORT */}
      <div className="w-1/2 h-full">
        <ChatInterface evidence={evidenceList} />
      </div>
    </div>
  );
};

export default App;
