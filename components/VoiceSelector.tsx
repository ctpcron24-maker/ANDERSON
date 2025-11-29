import React from 'react';
import { VOICE_OPTIONS, VoiceName } from '../types';

interface VoiceSelectorProps {
  selectedVoice: VoiceName;
  onSelect: (voice: VoiceName) => void;
  disabled?: boolean;
}

export const VoiceSelector: React.FC<VoiceSelectorProps> = ({ selectedVoice, onSelect, disabled }) => {
  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
      {VOICE_OPTIONS.map((voice) => (
        <button
          key={voice.name}
          onClick={() => onSelect(voice.name)}
          disabled={disabled}
          className={`
            relative p-4 rounded-xl border text-left transition-all duration-200
            ${selectedVoice === voice.name 
              ? 'bg-indigo-900/40 border-indigo-500 ring-1 ring-indigo-500 shadow-lg shadow-indigo-900/20' 
              : 'bg-gray-800 border-gray-700 hover:border-gray-600 hover:bg-gray-800/80'}
            ${disabled ? 'opacity-50 cursor-not-allowed' : 'cursor-pointer'}
          `}
        >
          <div className="flex items-center justify-between mb-1">
            <span className={`font-semibold ${selectedVoice === voice.name ? 'text-indigo-400' : 'text-gray-200'}`}>
              {voice.label}
            </span>
            {selectedVoice === voice.name && (
              <svg className="w-5 h-5 text-indigo-400" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
              </svg>
            )}
          </div>
          <p className="text-xs text-gray-400">{voice.description}</p>
        </button>
      ))}
    </div>
  );
};