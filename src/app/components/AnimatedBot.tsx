import React from 'react';

export function AnimatedBot() {
  return (
    <div className="relative w-40 h-40 flex items-center justify-center">
      <style>
        {`
          @keyframes gradient-rotate {
            0% { background-position: 0% 50%; }
            50% { background-position: 100% 50%; }
            100% { background-position: 0% 50%; }
          }
          @keyframes blink {
            0%, 90%, 100% { transform: scaleY(1); }
            95% { transform: scaleY(0.1); }
          }
          @keyframes float {
            0%, 100% { transform: translateY(0px); }
            50% { transform: translateY(-10px); }
          }
          @keyframes glow-pulse {
            0%, 100% { opacity: 0.5; transform: scale(1); }
            50% { opacity: 0.8; transform: scale(1.05); }
          }
        `}
      </style>
      
      {/* Outer Glow Ring */}
      <div className="absolute inset-0 rounded-full blur-2xl bg-gradient-to-r from-blue-400 via-purple-500 to-pink-500 opacity-40 animate-[glow-pulse_3s_ease-in-out_infinite]"></div>
      
      {/* Main Body Orb */}
      <div 
        className="w-28 h-28 rounded-full relative shadow-[inset_-6px_-6px_20px_rgba(0,0,0,0.1),inset_6px_6px_20px_rgba(255,255,255,0.6),0_10px_40px_rgba(0,0,0,0.1)] flex items-center justify-center gap-4 z-10"
        style={{
          background: 'linear-gradient(-45deg, #3b82f6, #8b5cf6, #ec4899, #3b82f6)',
          backgroundSize: '400% 400%',
          animation: 'gradient-rotate 6s ease infinite, float 6s ease-in-out infinite'
        }}
      >
        {/* Reflection Highlight */}
        <div className="absolute top-4 right-5 w-6 h-3 bg-white/40 blur-[2px] rounded-full rotate-[-20deg]"></div>
        
        {/* Eyes */}
        <div 
          className="w-3.5 h-8 bg-white rounded-full shadow-[0_0_10px_rgba(255,255,255,0.8)]"
          style={{ animation: 'blink 4s infinite' }}
        ></div>
        <div 
          className="w-3.5 h-8 bg-white rounded-full shadow-[0_0_10px_rgba(255,255,255,0.8)]"
          style={{ animation: 'blink 4s infinite 0.1s' }} // Slight delay for second eye? No, usually blink together. Maybe slight offset for "life". Actually usually blink together.
        ></div>
      </div>
      
      {/* Shadow below */}
      <div className="absolute -bottom-2 w-16 h-4 bg-black/10 blur-lg rounded-[100%] animate-[pulse_6s_ease-in-out_infinite]"></div>
    </div>
  );
}
