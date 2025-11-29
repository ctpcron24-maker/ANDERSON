export interface GeneratedAudio {
  id: string;
  text: string;
  audioBuffer: AudioBuffer;
  timestamp: number;
  voiceName: string;
  duration: number;
}

export type VoiceName = 'Fenrir' | 'Charon' | 'Kore' | 'Puck' | 'Zephyr';

export interface VoiceOption {
  name: VoiceName;
  label: string;
  description: string;
}

export const VOICE_OPTIONS: VoiceOption[] = [
  { name: 'Fenrir', label: 'Fenrir (El Sabio)', description: 'Voz profunda, resonante y autoritaria. Tono de anciano.' },
  { name: 'Charon', label: 'Charon (El Abuelo)', description: 'Voz grave, pausada y tranquila.' },
  { name: 'Zephyr', label: 'Zephyr (El Cronista)', description: 'Voz equilibrada y clara.' },
  { name: 'Kore', label: 'Kore (La Abuela)', description: 'Voz suave y reconfortante.' },
  { name: 'Puck', label: 'Puck (El Bufón)', description: 'Voz juguetona y de tono más alto.' },
];