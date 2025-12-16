import React, { useState, useRef, useEffect } from 'react';
import { Persona } from '../types';

interface RitualInputProps {
  onCommit: (input: string, persona: Persona) => void;
}

const RitualInput: React.FC<RitualInputProps> = ({ onCommit }) => {
  const [mode, setMode] = useState<'MENTAL' | 'TEXT'>('MENTAL');
  const [inputText, setInputText] = useState('');
  const [persona, setPersona] = useState<Persona>(Persona.MYSTIC);
  const [isHolding, setIsHolding] = useState(false);
  const [progress, setProgress] = useState(0);
  
  const intervalRef = useRef<number | null>(null);

  // Handle Long Press Logic
  const startHolding = () => {
    if (mode !== 'MENTAL') return;
    setIsHolding(true);
  };

  const stopHolding = () => {
    if (mode !== 'MENTAL') return;
    setIsHolding(false);
    setProgress(0);
    if (intervalRef.current) {
      clearInterval(intervalRef.current);
      intervalRef.current = null;
    }
  };

  useEffect(() => {
    if (isHolding) {
      intervalRef.current = window.setInterval(() => {
        setProgress((prev) => {
          if (prev >= 100) {
            if (intervalRef.current) clearInterval(intervalRef.current);
            onCommit("", persona); // Empty string for mental focus
            return 100;
          }
          return prev + 2; // ~2.5 seconds to fill roughly
        });
      }, 50); // 50ms interval
    }
    return () => {
      if (intervalRef.current) clearInterval(intervalRef.current);
    };
  }, [isHolding, onCommit, persona]);

  return (
    <div className="flex flex-col items-center justify-center w-full max-w-md mx-auto h-full px-8 py-12 space-y-12 relative z-10">
      
      {/* Header */}
      <div className="text-center space-y-2 opacity-90">
        <h1 className="text-3xl tracking-[0.2em] cinzel border-b border-white/20 pb-4 inline-block">
          THE ORACLE
        </h1>
        <p className="text-xs text-zinc-400 tracking-widest uppercase">
          {mode === 'MENTAL' ? 'Focus your energy' : 'Inscribe your query'}
        </p>
      </div>

      {/* Main Interaction Area */}
      <div className="flex-1 flex flex-col justify-center items-center w-full min-h-[300px]">
        {mode === 'MENTAL' ? (
          <div 
            className="relative group cursor-pointer select-none touch-none"
            onMouseDown={startHolding}
            onMouseUp={stopHolding}
            onMouseLeave={stopHolding}
            onTouchStart={startHolding}
            onTouchEnd={stopHolding}
          >
            {/* Progress Ring SVG */}
            <svg className="w-64 h-64 transform -rotate-90">
              <circle
                cx="128"
                cy="128"
                r="120"
                stroke="currentColor"
                strokeWidth="1"
                fill="transparent"
                className="text-zinc-800"
              />
              <circle
                cx="128"
                cy="128"
                r="120"
                stroke="currentColor"
                strokeWidth="2"
                fill="transparent"
                strokeDasharray={754}
                strokeDashoffset={754 - (754 * progress) / 100}
                className={`text-white transition-all duration-100 ease-linear ${isHolding ? 'opacity-100' : 'opacity-0'}`}
              />
            </svg>
            
            {/* Center Orb */}
            <div className={`absolute top-1/2 left-1/2 transform -translate-x-1/2 -translate-y-1/2 
              w-40 h-40 rounded-full border border-zinc-700 bg-black flex items-center justify-center
              transition-all duration-1000
              ${isHolding ? 'scale-95 breathing-glow bg-zinc-900' : 'hover:border-zinc-500'}
            `}>
              <span className="cinzel text-sm tracking-widest text-zinc-300">
                {isHolding ? "HOLD" : "TOUCH"}
              </span>
            </div>
          </div>
        ) : (
          <div className="w-full space-y-6 animate-fade-in">
             <textarea
              className="w-full bg-transparent border-b border-zinc-700 text-white p-4 text-lg text-center font-serif focus:outline-none focus:border-white transition-colors resize-none placeholder-zinc-700"
              placeholder="What burdens your mind?"
              rows={3}
              value={inputText}
              onChange={(e) => setInputText(e.target.value)}
            />
            <button
              onClick={() => inputText.trim() && onCommit(inputText, persona)}
              disabled={!inputText.trim()}
              className="w-full py-4 border border-zinc-800 hover:border-white hover:bg-white hover:text-black transition-all duration-500 cinzel tracking-widest text-sm disabled:opacity-50 disabled:hover:bg-transparent disabled:hover:text-white disabled:hover:border-zinc-800"
            >
              REVEAL ANSWER
            </button>
          </div>
        )}
      </div>

      {/* Controls */}
      <div className="w-full space-y-6">
        {/* Persona Selector */}
        <div className="flex justify-center space-x-6">
          {(Object.values(Persona) as Persona[]).map((p) => (
            <button
              key={p}
              onClick={() => setPersona(p)}
              className={`text-xs tracking-widest uppercase transition-colors duration-300 pb-1 border-b ${
                persona === p ? 'text-white border-white' : 'text-zinc-600 border-transparent hover:text-zinc-400'
              }`}
            >
              {p}
            </button>
          ))}
        </div>

        {/* Mode Switcher */}
        <div className="flex justify-center">
          <button
            onClick={() => setMode(mode === 'MENTAL' ? 'TEXT' : 'MENTAL')}
            className="text-[10px] text-zinc-600 hover:text-white transition-colors tracking-[0.3em] uppercase"
          >
            SWITCH TO {mode === 'MENTAL' ? 'TEXT' : 'MENTAL'} MODE
          </button>
        </div>
      </div>
    </div>
  );
};

export default RitualInput;