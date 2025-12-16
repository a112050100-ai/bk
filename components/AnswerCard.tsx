import React from 'react';
import { AnswerResponse } from '../types';

interface AnswerCardProps {
  data: AnswerResponse;
  isSharing?: boolean;
}

const AnswerCard: React.FC<AnswerCardProps> = ({ data, isSharing = false }) => {
  return (
    <div className={`relative bg-black border ${isSharing ? 'border-4 border-black p-12 w-[1080px] h-[1920px]' : 'border-zinc-800 p-8 w-full max-w-sm aspect-[3/5]'} flex flex-col items-center justify-between text-center overflow-hidden shadow-2xl`}>
      
      {/* Decorative corners */}
      <div className="absolute top-4 left-4 w-4 h-4 border-t border-l border-zinc-600"></div>
      <div className="absolute top-4 right-4 w-4 h-4 border-t border-r border-zinc-600"></div>
      <div className="absolute bottom-4 left-4 w-4 h-4 border-b border-l border-zinc-600"></div>
      <div className="absolute bottom-4 right-4 w-4 h-4 border-b border-r border-zinc-600"></div>

      {/* Top Symbolism */}
      <div className="mt-8 opacity-50">
        <svg width="40" height="40" viewBox="0 0 100 100" fill="none" stroke="white" strokeWidth="1">
           <circle cx="50" cy="50" r="40" />
           <path d="M50 10 L50 90 M10 50 L90 50" />
           <circle cx="50" cy="50" r="10" fill="white"/>
        </svg>
      </div>

      {/* Main Content */}
      <div className="flex-1 flex flex-col justify-center items-center z-10 space-y-6">
        <h2 className={`cinzel font-bold text-white uppercase tracking-wider ${isSharing ? 'text-6xl mb-8' : 'text-xl mb-2'}`}>
          The Oracle Speaks
        </h2>
        
        <p className={`font-serif italic leading-loose text-zinc-200 ${isSharing ? 'text-5xl px-12' : 'text-lg'}`}>
          "{data.answer}"
        </p>

        {/* Chinese Summary */}
        <p className={`font-serif text-zinc-400 font-light tracking-widest ${isSharing ? 'text-3xl mt-8' : 'text-sm mt-4'}`} style={{ fontFamily: '"Noto Serif TC", serif' }}>
          {data.chineseSummary}
        </p>

        <div className={`flex space-x-4 ${isSharing ? 'scale-150 mt-24' : 'mt-8'}`}>
          {data.keywords.map((k, i) => (
             <span key={i} className="text-[10px] uppercase tracking-[0.2em] border border-zinc-800 px-3 py-1 rounded-full text-zinc-400">
               {k}
             </span>
          ))}
        </div>
      </div>

      {/* Footer Music Vibe */}
      <div className={`mb-8 w-full border-t border-zinc-900 pt-6 ${isSharing ? 'mb-24 scale-150' : ''}`}>
        <div className="flex flex-col items-center gap-2">
          <span className="text-[9px] uppercase tracking-widest text-zinc-600">Suggested Atmosphere</span>
          
          <a 
            href={`https://open.spotify.com/search/${encodeURIComponent(data.musicVibe)}`}
            target="_blank" 
            rel="noopener noreferrer"
            className="group flex items-center gap-2 text-zinc-400 hover:text-[#1DB954] transition-colors cursor-pointer"
            title="Search on Spotify"
          >
            <svg className="w-3 h-3" fill="currentColor" viewBox="0 0 24 24"><path d="M12 3v10.55c-.59-.34-1.27-.55-2-.55-2.21 0-4 1.79-4 4s1.79 4 4 4 4-1.79 4-4V7h4V3h-6z"/></svg>
            <span className="text-xs font-serif italic group-hover:underline decoration-zinc-600 underline-offset-4">{data.musicVibe}</span>
          </a>
        </div>
      </div>

      {/* Texture overlay for sharing card */}
      <div className="absolute inset-0 opacity-[0.1] pointer-events-none" style={{ 
        backgroundImage: `url("data:image/svg+xml,%3Csvg viewBox='0 0 200 200' xmlns='http://www.w3.org/2000/svg'%3E%3Cfilter id='noiseFilter'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='0.8' numOctaves='3' stitchTiles='stitch'/%3E%3C/filter%3E%3Crect width='100%25' height='100%25' filter='url(%23noiseFilter)'/%3E%3C/svg%3E")`,
      }}></div>
    </div>
  );
};

export default AnswerCard;