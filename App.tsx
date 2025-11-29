import React, { useState, useEffect, useRef, useCallback } from 'react';
import { VoiceName, GeneratedAudio } from './types';
import { generateSpeech } from './services/geminiService';
import { decode, decodeAudioData } from './utils/audioUtils';
import { VoiceSelector } from './components/VoiceSelector';
import { HistoryItem } from './components/HistoryItem';

const App: React.FC = () => {
  const [inputText, setInputText] = useState('');
  const [selectedVoice, setSelectedVoice] = useState<VoiceName>('Fenrir');
  const [isGenerating, setIsGenerating] = useState(false);
  const [history, setHistory] = useState<GeneratedAudio[]>([]);
  const [currentPlayingId, setCurrentPlayingId] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  // Audio Context and Source Refs
  const audioContextRef = useRef<AudioContext | null>(null);
  const activeSourceRef = useRef<AudioBufferSourceNode | null>(null);

  // Initialize AudioContext
  useEffect(() => {
    const Ctx = window.AudioContext || (window as any).webkitAudioContext;
    audioContextRef.current = new Ctx({ sampleRate: 24000 });
    return () => {
      if (audioContextRef.current && audioContextRef.current.state !== 'closed') {
        audioContextRef.current.close();
      }
    };
  }, []);

  const stopAudio = useCallback(() => {
    if (activeSourceRef.current) {
      try {
        activeSourceRef.current.stop();
      } catch (e) {
        // ignore if already stopped
      }
      activeSourceRef.current = null;
    }
    setCurrentPlayingId(null);
  }, []);

  const playAudio = useCallback(async (item: GeneratedAudio) => {
    if (!audioContextRef.current) return;

    // If clicking the currently playing item, stop it.
    if (currentPlayingId === item.id) {
      stopAudio();
      return;
    }

    // Stop any currently playing audio
    stopAudio();

    if (audioContextRef.current.state === 'suspended') {
      await audioContextRef.current.resume();
    }

    const source = audioContextRef.current.createBufferSource();
    source.buffer = item.audioBuffer;
    source.connect(audioContextRef.current.destination);
    
    source.onended = () => {
      if (activeSourceRef.current === source) {
        setCurrentPlayingId(null);
        activeSourceRef.current = null;
      }
    };

    activeSourceRef.current = source;
    setCurrentPlayingId(item.id);
    source.start();
  }, [currentPlayingId, stopAudio]);

  const handleGenerate = async () => {
    if (!inputText.trim()) return;
    setIsGenerating(true);
    setError(null);
    stopAudio();

    try {
      const base64Audio = await generateSpeech(inputText, selectedVoice);
      
      if (!audioContextRef.current) throw new Error("AudioContext not initialized");

      const rawBytes = decode(base64Audio);
      // Gemini usually returns 24000Hz.
      const audioBuffer = await decodeAudioData(rawBytes, audioContextRef.current, 24000, 1);

      const newItem: GeneratedAudio = {
        id: crypto.randomUUID(),
        text: inputText,
        audioBuffer,
        timestamp: Date.now(),
        voiceName: selectedVoice,
        duration: audioBuffer.duration
      };

      setHistory(prev => [newItem, ...prev]);
      
      // Auto-play the new item
      playAudio(newItem);
      
    } catch (err: any) {
      console.error("Generation failed:", err);
      setError(err.message || "Error al generar el audio");
    } finally {
      setIsGenerating(false);
    }
  };

  const handleDelete = (id: string) => {
    if (currentPlayingId === id) stopAudio();
    setHistory(prev => prev.filter(item => item.id !== id));
  };

  return (
    <div className="max-w-4xl mx-auto p-4 md:p-8 space-y-8">
      
      {/* Header */}
      <div className="text-center space-y-2">
        <div className="flex items-center justify-center gap-3 mb-2">
          <div className="p-3 bg-indigo-600 rounded-xl shadow-lg shadow-indigo-600/20">
            <svg className="w-8 h-8 text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor">
               <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 11a7 7 0 01-7 7m0 0a7 7 0 01-7-7m7 7v4m0 0H8m4 0h4m-4-8a3 3 0 01-3-3V5a3 3 0 116 0v6a3 3 0 01-3 3z" />
            </svg>
          </div>
          <h1 className="text-3xl font-bold bg-clip-text text-transparent bg-gradient-to-r from-indigo-400 to-purple-400">
            La Voz del Anciano
          </h1>
        </div>
        <p className="text-gray-400 max-w-lg mx-auto">
          Crea narraciones con voz de persona mayor utilizando Gemini 2.5 Flash TTS.
          Selecciona "Fenrir" o "Charon" para un tono profundo y sabio.
        </p>
      </div>

      {/* Main Controls */}
      <div className="space-y-6">
        
        {/* Voice Selection */}
        <section>
          <div className="flex items-center justify-between mb-3">
             <label className="text-sm font-medium text-gray-300">Seleccionar Voz</label>
             <span className="text-xs px-2 py-1 bg-indigo-900/50 text-indigo-300 rounded border border-indigo-500/30">
               Recomendado: Fenrir (El Sabio)
             </span>
          </div>
          <VoiceSelector 
            selectedVoice={selectedVoice} 
            onSelect={setSelectedVoice} 
            disabled={isGenerating}
          />
        </section>

        {/* Text Input */}
        <section className="relative">
          <textarea
            value={inputText}
            onChange={(e) => setInputText(e.target.value)}
            disabled={isGenerating}
            placeholder="Escribe tu historia aquí... (ej: 'Hace muchos años, cuando las montañas eran jóvenes y el viento susurraba secretos...')"
            className="w-full h-40 bg-gray-800 border-gray-700 text-gray-100 placeholder-gray-500 rounded-xl p-4 focus:ring-2 focus:ring-indigo-500 focus:border-transparent resize-none transition-shadow duration-200"
          />
          <div className="absolute bottom-3 right-3 text-xs text-gray-500 pointer-events-none">
            {inputText.length} caracteres
          </div>
        </section>

        {/* Action Button */}
        <button
          onClick={handleGenerate}
          disabled={isGenerating || !inputText.trim()}
          className={`
            w-full py-4 px-6 rounded-xl font-bold text-lg shadow-lg transition-all duration-200 flex items-center justify-center gap-2
            ${isGenerating || !inputText.trim() 
              ? 'bg-gray-800 text-gray-500 cursor-not-allowed border border-gray-700' 
              : 'bg-gradient-to-r from-indigo-600 to-purple-600 hover:from-indigo-500 hover:to-purple-500 text-white shadow-indigo-600/20 active:scale-[0.99]'}
          `}
        >
          {isGenerating ? (
            <>
              <svg className="animate-spin h-5 w-5 text-indigo-300" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
              </svg>
              <span>Generando Audio...</span>
            </>
          ) : (
            <>
              <svg className="w-6 h-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M11 5.882V19.24a1.76 1.76 0 01-3.417.592l-2.147-6.15M18 13a3 3 0 100-6M5.436 13.683A4.001 4.001 0 017 6h1.832c4.1 0 7.625-1.234 9.168-3v14c-1.543-1.766-5.067-3-9.168-3H7a3.988 3.988 0 01-1.564-.317z" />
              </svg>
              <span>Generar Narración</span>
            </>
          )}
        </button>

        {error && (
          <div className="p-4 bg-red-900/20 border border-red-500/50 rounded-xl text-red-200 text-sm flex items-center gap-2">
            <svg className="w-5 h-5 shrink-0" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4m0 4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
            </svg>
            {error}
          </div>
        )}
      </div>

      {/* History */}
      {history.length > 0 && (
        <section className="space-y-4 pt-8 border-t border-gray-800">
          <div className="flex items-center justify-between">
            <h2 className="text-xl font-semibold text-gray-200">Clips Generados</h2>
            <button 
              onClick={() => { stopAudio(); setHistory([]); }}
              className="text-xs text-red-400 hover:text-red-300 transition-colors"
            >
              Borrar Todo
            </button>
          </div>
          <div className="grid gap-3">
            {history.map((item) => (
              <HistoryItem
                key={item.id}
                item={item}
                isPlaying={currentPlayingId === item.id}
                onPlay={playAudio}
                onDelete={handleDelete}
              />
            ))}
          </div>
        </section>
      )}
    </div>
  );
};

export default App;