export interface Evidence {
  id: string;
  file: File;
  type: 'image' | 'video' | 'audio' | 'document' | 'text';
  url: string; // Object URL for preview
  name: string;
  timestamp: number;
  status: 'pending' | 'analyzing' | 'analyzed' | 'error';
  analysis?: string; // The initial extracted intelligence
  mimeType: string;
}

export interface ChatMessage {
  id: string;
  role: 'user' | 'model';
  text: string;
  timestamp: number;
  isError?: boolean;
}

export interface TimelineEvent {
  time: string;
  event: string;
  confidence: number;
  evidenceId: string;
}
