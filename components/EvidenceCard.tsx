import React from 'react';
import { Evidence } from '../types';
import { FileText, Image as ImageIcon, Video, Music, Loader2, AlertCircle, CheckCircle2 } from 'lucide-react';

interface EvidenceCardProps {
  evidence: Evidence;
  onClick: (evidence: Evidence) => void;
}

const EvidenceCard: React.FC<EvidenceCardProps> = ({ evidence, onClick }) => {
  const getIcon = () => {
    switch (evidence.type) {
      case 'image': return <ImageIcon size={20} />;
      case 'video': return <Video size={20} />;
      case 'audio': return <Music size={20} />;
      default: return <FileText size={20} />;
    }
  };

  const getStatusColor = () => {
    switch (evidence.status) {
      case 'analyzing': return 'text-amber-400 border-amber-400/30 bg-amber-400/10';
      case 'analyzed': return 'text-cyan-400 border-cyan-400/30 bg-cyan-400/10';
      case 'error': return 'text-red-400 border-red-400/30 bg-red-400/10';
      default: return 'text-slate-400 border-slate-700 bg-slate-800/50';
    }
  };

  return (
    <div 
      onClick={() => onClick(evidence)}
      className={`relative group cursor-pointer border rounded-md p-3 transition-all duration-200 hover:bg-slate-800 ${getStatusColor()} border-opacity-50 hover:border-opacity-100`}
    >
      <div className="flex items-start justify-between mb-2">
        <div className="flex items-center gap-2 overflow-hidden">
          <span className="shrink-0">{getIcon()}</span>
          <span className="font-mono text-xs truncate max-w-[120px]" title={evidence.name}>
            {evidence.name}
          </span>
        </div>
        <span className="font-mono text-[10px] opacity-70">
          ID: {evidence.id}
        </span>
      </div>

      {evidence.type === 'image' && (
        <div className="h-24 w-full bg-slate-900 rounded mb-2 overflow-hidden relative">
          <img 
            src={evidence.url} 
            alt={evidence.name} 
            className="w-full h-full object-cover opacity-70 group-hover:opacity-100 transition-opacity"
          />
        </div>
      )}
      
      {(evidence.type === 'video' || evidence.type === 'audio') && (
         <div className="h-24 w-full bg-slate-900 rounded mb-2 flex items-center justify-center relative">
            {evidence.type === 'video' ? <Video size={32} className="opacity-50"/> : <Music size={32} className="opacity-50"/>}
         </div>
      )}

      <div className="flex items-center justify-between mt-2">
        <div className="flex items-center gap-1.5">
          {evidence.status === 'analyzing' && <Loader2 size={12} className="animate-spin" />}
          {evidence.status === 'analyzed' && <CheckCircle2 size={12} />}
          {evidence.status === 'error' && <AlertCircle size={12} />}
          <span className="text-[10px] uppercase font-bold tracking-wider">
            {evidence.status}
          </span>
        </div>
        <span className="text-[10px] text-slate-500">
          {new Date(evidence.timestamp).toLocaleTimeString([], {hour: '2-digit', minute:'2-digit'})}
        </span>
      </div>
    </div>
  );
};

export default EvidenceCard;
