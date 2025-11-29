import React from 'react';
import { GeneratedAudio } from '../types';
import { audioBufferToWav } from '../utils/audioUtils';

interface HistoryItemProps {
  item: GeneratedAudio;
  isPlaying: boolean;
  onPlay: (item: GeneratedAudio) => void;
  onDelete: (id: string) => void;
}

export const HistoryItem: React.FC<HistoryItemProps> = ({ item, isPlaying, onPlay, onDelete }) => {
  
  const handleDownload = (e: React.MouseEvent) => {
    e.stopPropagation();
    const blob = audioBufferToWav(item.audioBuffer);
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `narrador-${item.id.slice(0, 8)}.wav`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  };

  return (
    <div className={`
      group relative p-4 rounded-lg border transition-all duration-200
      ${isPlaying ? 'bg-indigo-900/20 border-indigo-500/50' : 'bg-gray-800/50 border-gray-700 hover:border-gray-600'}
    `}>
      <div className="flex items-start justify-between gap-4">
        <div className="flex-1 min-w-0">
          <div className="flex items-center gap-2 mb-2">
            <span className="inline-flex items-center px-2 py-0.5 rounded text-xs font-medium bg-gray-700 text-gray-300">
              {item.voiceName}
            </span>
            <span className="text-xs text-gray-500">
              {new Date(item.timestamp).toLocaleTimeString()}
            </span>
          </div>
          <p className="text-sm text-gray-300 line-clamp-2">{item.text}</p>
        </div>
        
        <div className="flex items-center gap-2 shrink-0">
          <button
            onClick={() => onPlay(item)}
            className={`
              w-10 h-10 flex items-center justify-center rounded-full transition-colors
              ${isPlaying 
                ? 'bg-indigo-500 text-white shadow-lg shadow-indigo-500/30' 
                : 'bg-gray-700 text-gray-300 hover:bg-gray-600'}
            `}
          >
            {isPlaying ? (
              <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M10 9v6m4-6v6m7-3a9 9 0 11-18 0 9 9 0 0118 0z" />
              </svg>
            ) : (
               <svg className="w-5 h-5 ml-0.5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M14.752 11.168l-3.197-2.132A1 1 0 0010 9.87v4.263a1 1 0 001.555.832l3.197-2.132a1 1 0 000-1.664z" />
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
              </svg>
            )}
          </button>
          
          <div className="flex flex-col gap-1">
             <button
              onClick={handleDownload}
              className="p-1.5 text-gray-400 hover:text-indigo-400 transition-colors"
              title="Descargar WAV"
            >
              <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-4l-4 4m0 0l-4-4m4 4V4" />
              </svg>
            </button>
            <button
              onClick={(e) => { e.stopPropagation(); onDelete(item.id); }}
              className="p-1.5 text-gray-400 hover:text-red-400 transition-colors"
              title="Eliminar"
            >
              <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
              </svg>
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};