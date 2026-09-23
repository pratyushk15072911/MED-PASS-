import React, { useState, useEffect, useRef } from 'react';
import { Volume2, VolumeX, ArrowRight, ShieldCheck, Activity } from 'lucide-react';
import { playIntroCinematicSound } from '../../utils/audioUtils';
import { MedPassLogo } from '../brand/MedPassLogo';

interface EntryAnimationOverlayProps {
  onComplete: () => void;
  autoPlay?: boolean;
}

export const EntryAnimationOverlay: React.FC<EntryAnimationOverlayProps> = ({
  onComplete,
}) => {
  const [progress, setProgress] = useState<number>(0);
  const [isMuted, setIsMuted] = useState<boolean>(false);
  const [isFadingOut, setIsFadingOut] = useState<boolean>(false);
  const [showContent, setShowContent] = useState<boolean>(false);

  const audioPlayedRef = useRef<boolean>(false);
  const startTimeRef = useRef<number>(Date.now());
  const TOTAL_DURATION_MS = 4000; // 4.0s snappy, clean intro

  const handleEnterWorkspace = () => {
    setIsFadingOut(true);
    setTimeout(() => {
      onComplete();
    }, 400);
  };

  useEffect(() => {
    startTimeRef.current = Date.now();

    // Trigger subtle, warm crystalline chime
    const soundTimeout = setTimeout(() => {
      if (!isMuted && !audioPlayedRef.current) {
        audioPlayedRef.current = true;
        playIntroCinematicSound('chime');
      }
    }, 300);

    // Fade in text and controls smoothly
    const contentTimer = setTimeout(() => {
      setShowContent(true);
    }, 450);

    // Progress driver
    const timer = setInterval(() => {
      const elapsed = Date.now() - startTimeRef.current;
      const pct = Math.min(100, (elapsed / TOTAL_DURATION_MS) * 100);
      setProgress(pct);

      if (elapsed >= TOTAL_DURATION_MS) {
        clearInterval(timer);
        setIsFadingOut(true);
        setTimeout(() => {
          onComplete();
        }, 450);
      }
    }, 30);

    return () => {
      clearInterval(timer);
      clearTimeout(soundTimeout);
      clearTimeout(contentTimer);
    };
  }, [isMuted, onComplete]);

  // Repeated clinical Lead II ECG path helper
  // Base cycle width = 400, height = 140, baseline = 70
  // P wave: 60 -> 100
  // QRS complex: 140 -> 204 (R peak at y=8, S plunge at y=105)
  // T wave: 204 -> 276
  const renderEcgSegments = (count: number) => {
    let strokePath = 'M 0 70';
    let areaPath = 'M 0 70';

    for (let i = 0; i < count; i++) {
      const xOffset = i * 400;
      const segment = `
        L ${xOffset + 60} 70
        Q ${xOffset + 80} 54 ${xOffset + 100} 70
        L ${xOffset + 140} 70
        L ${xOffset + 152} 84
        L ${xOffset + 168} 8
        L ${xOffset + 184} 108
        L ${xOffset + 204} 70
        Q ${xOffset + 240} 40 ${xOffset + 276} 70
        L ${xOffset + 400} 70
      `;
      strokePath += segment;
      areaPath += segment;
    }

    const totalWidth = count * 400;
    areaPath += ` L ${totalWidth} 140 L 0 140 Z`;

    return { strokePath, areaPath, totalWidth };
  };

  const { strokePath, areaPath, totalWidth } = renderEcgSegments(8); // 8 cycles = 3200px width

  return (
    <div
      onClick={handleEnterWorkspace}
      className={`fixed inset-0 z-50 flex flex-col items-center justify-center overflow-hidden select-none cursor-pointer transition-opacity duration-500 ${
        isFadingOut ? 'opacity-0 scale-102 pointer-events-none' : 'opacity-100 scale-100'
      }`}
      style={{
        background: 'radial-gradient(circle at 50% 48%, #ffffff 0%, #f7faf9 55%, #edf4f2 100%)',
      }}
    >
      {/* ========================================================= */}
      {/* PROMINENT BACKGROUND ECG TELEMETRY & AMBIENT GLOW */}
      {/* ========================================================= */}
      <div className="absolute inset-0 pointer-events-none overflow-hidden">
        
        {/* Soft Ambient Light Pools in corners */}
        <div
          className="absolute -top-24 -left-24 w-[520px] h-[520px] rounded-full blur-3xl animate-ambient-1"
          style={{
            background: 'radial-gradient(circle, rgba(0, 168, 125, 0.16) 0%, rgba(0, 79, 69, 0.04) 60%, transparent 80%)',
          }}
        />

        <div
          className="absolute -bottom-28 -right-28 w-[580px] h-[580px] rounded-full blur-3xl animate-ambient-2"
          style={{
            background: 'radial-gradient(circle, rgba(14, 165, 233, 0.12) 0%, rgba(0, 79, 69, 0.08) 50%, transparent 80%)',
          }}
        />

        {/* Subtle, fine medical oscilloscope grid watermark behind ECG */}
        <div
          className="absolute inset-0 opacity-15"
          style={{
            backgroundImage: `
              linear-gradient(to right, rgba(0, 168, 125, 0.25) 1px, transparent 1px),
              linear-gradient(to bottom, rgba(0, 168, 125, 0.25) 1px, transparent 1px)
            `,
            backgroundSize: '40px 40px',
            maskImage: 'radial-gradient(ellipse at 50% 50%, black 40%, transparent 80%)',
            WebkitMaskImage: 'radial-gradient(ellipse at 50% 50%, black 40%, transparent 80%)',
          }}
        />

        {/* Central Breathing Ambient Halo */}
        <div
          className="absolute w-[460px] h-[460px] rounded-full blur-2xl animate-subtle-breath"
          style={{
            background: 'radial-gradient(circle, rgba(0, 168, 125, 0.25) 0%, rgba(0, 79, 69, 0.06) 50%, transparent 75%)',
            left: '50%',
            top: '48%',
          }}
        />

        {/* PROMINENT FLOWING ECG BAND (Full-screen width, centered across viewport) */}
        <div className="absolute inset-x-0 top-1/2 -translate-y-1/2 h-44 overflow-hidden flex items-center pointer-events-none">
          
          {/* Subtle Lead II Telemetry Header above the wave */}
          <div className="absolute top-2 left-8 z-10 hidden sm:flex items-center gap-2 px-3 py-1 rounded-full bg-white/70 backdrop-blur-xs border border-[#00A87D]/20 text-[10px] font-mono text-[#004F45] tracking-wider shadow-2xs">
            <span className="w-1.5 h-1.5 rounded-full bg-[#00A87D] animate-ping" />
            <span className="font-bold">ECG LEAD II</span>
            <span className="text-slate-300">|</span>
            <span>72 BPM</span>
            <span className="text-slate-300">|</span>
            <span>25 mm/s • 10 mm/mV</span>
          </div>

          {/* Infinite Seamless ECG Wave Container */}
          <div className="relative w-[3200px] h-full flex items-center animate-ecg-flow">
            <svg
              viewBox={`0 0 ${totalWidth} 140`}
              className="w-[3200px] h-40 shrink-0 overflow-visible"
              fill="none"
              preserveAspectRatio="none"
            >
              <defs>
                {/* Neon Emerald to Teal Wave Gradient */}
                <linearGradient id="ecgLineGrad" x1="0%" y1="0%" x2="100%" y2="0%">
                  <stop offset="0%" stopColor="#00A87D" />
                  <stop offset="25%" stopColor="#10B981" />
                  <stop offset="50%" stopColor="#004F45" />
                  <stop offset="75%" stopColor="#00A87D" />
                  <stop offset="100%" stopColor="#10B981" />
                </linearGradient>

                {/* Oscilloscope Translucent Area Glow */}
                <linearGradient id="ecgAreaGrad" x1="0%" y1="0%" x2="0%" y2="100%">
                  <stop offset="0%" stopColor="#10B981" stopOpacity="0.22" />
                  <stop offset="50%" stopColor="#00A87D" stopOpacity="0.08" />
                  <stop offset="100%" stopColor="#004F45" stopOpacity="0.00" />
                </linearGradient>

                {/* High-Luminance ECG Glow Filter */}
                <filter id="ecgNeonGlow" x="-10%" y="-40%" width="120%" height="180%">
                  <feGaussianBlur stdDeviation="3.5" result="blur1" />
                  <feGaussianBlur stdDeviation="8" result="blur2" />
                  <feMerge>
                    <feMergeNode in="blur2" />
                    <feMergeNode in="blur1" />
                    <feMergeNode in="SourceGraphic" />
                  </feMerge>
                </filter>
              </defs>

              {/* Translucent Oscilloscope Area Fill */}
              <path
                d={areaPath}
                fill="url(#ecgAreaGrad)"
                className="opacity-70"
              />

              {/* Glowing Background Bleed Line (Thick soft blur) */}
              <path
                d={strokePath}
                stroke="#10B981"
                strokeWidth="6"
                strokeLinecap="round"
                strokeLinejoin="round"
                opacity="0.3"
                filter="url(#ecgNeonGlow)"
              />

              {/* Primary Crisp Neon ECG Trace */}
              <path
                d={strokePath}
                stroke="url(#ecgLineGrad)"
                strokeWidth="2.8"
                strokeLinecap="round"
                strokeLinejoin="round"
                filter="url(#ecgNeonGlow)"
                className="animate-pulse-lead"
              />
            </svg>
          </div>
        </div>

        {/* SECONDARY SUBTLE PLETH / ARTERIAL PULSE TRACE (Lower third, slower motion) */}
        <div className="absolute inset-x-0 bottom-12 h-20 overflow-hidden flex items-center opacity-35 pointer-events-none">
          <div className="relative w-[3200px] h-full flex items-center animate-ecg-flow-reverse">
            <svg
              viewBox={`0 0 ${totalWidth} 140`}
              className="w-[3200px] h-20 shrink-0 overflow-visible"
              fill="none"
              preserveAspectRatio="none"
            >
              <path
                d={strokePath}
                stroke="#004F45"
                strokeWidth="1.5"
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeDasharray="6 3"
              />
            </svg>
          </div>
        </div>
      </div>

      {/* Top Floating Controls */}
      <div
        className="absolute top-6 right-6 z-30 flex items-center gap-3"
        onClick={(e) => e.stopPropagation()}
      >
        <button
          onClick={() => setIsMuted(!isMuted)}
          className="p-2.5 rounded-full bg-white/85 hover:bg-white text-slate-600 hover:text-slate-900 border border-slate-200/80 shadow-xs backdrop-blur-md transition-all active:scale-95"
          title={isMuted ? 'Unmute Audio' : 'Mute Audio'}
          aria-label="Toggle Audio"
        >
          {isMuted ? <VolumeX className="w-4 h-4 text-slate-400" /> : <Volume2 className="w-4 h-4 text-[#004F45]" />}
        </button>

        <button
          onClick={handleEnterWorkspace}
          className="flex items-center gap-1.5 px-4 py-2 rounded-full bg-white/90 hover:bg-white text-xs font-semibold text-slate-700 hover:text-slate-900 border border-slate-200/80 shadow-xs backdrop-blur-md transition-all hover:shadow-sm active:scale-95 group"
        >
          <span>Skip</span>
          <ArrowRight className="w-3.5 h-3.5 text-slate-400 group-hover:text-slate-700 group-hover:translate-x-0.5 transition-transform" />
        </button>
      </div>

      {/* Main Hero Container */}
      <div className="relative z-20 flex flex-col items-center justify-center max-w-4xl w-full px-6 text-center">
        
        {/* HERO LOGO: Clean, crisp, with subtle translucent aura so the ECG glows through */}
        <div className="relative p-6 sm:p-8 rounded-3xl bg-white/60 backdrop-blur-xs border border-white/60 shadow-xs transform transition-all duration-700 ease-out scale-100 hover:scale-[1.01]">
          <MedPassLogo
            size="hero"
            glow={false}
            className="justify-center"
          />
        </div>

        {/* Minimal, Tasteful Status & Entry CTA */}
        <div
          className={`mt-8 flex flex-col items-center gap-5 transition-all duration-700 ease-out ${
            showContent ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-3'
          }`}
        >
          {/* Refined Medical Architecture Badge with Live Vital Pulse */}
          <div className="inline-flex items-center gap-2.5 px-4 py-1.5 rounded-full bg-white/95 border border-slate-200/90 shadow-2xs text-xs font-medium text-slate-600 backdrop-blur-md">
            <Activity className="w-3.5 h-3.5 text-[#00A87D] animate-pulse" />
            <span className="font-semibold text-[#004F45]">Active Telemetry Link</span>
            <span className="text-slate-300">•</span>
            <span>Zero-Residual RAM</span>
            <span className="text-slate-300">•</span>
            <span className="inline-flex items-center gap-1 text-[#004F45] font-semibold">
              <ShieldCheck className="w-3.5 h-3.5 text-[#00A87D]" />
              ECC-256
            </span>
          </div>

          {/* Clean "Enter Workspace" Button */}
          <button
            onClick={(e) => {
              e.stopPropagation();
              handleEnterWorkspace();
            }}
            className="mt-1 flex items-center gap-2.5 px-7 py-3 rounded-full bg-[#004F45] hover:bg-[#003831] text-white text-sm font-semibold tracking-wide shadow-md hover:shadow-lg transition-all hover:scale-102 active:scale-98 group"
          >
            <span>Enter Clinical Reader</span>
            <ArrowRight className="w-4 h-4 text-emerald-300 group-hover:translate-x-1 transition-transform" />
          </button>
        </div>
      </div>

      {/* Hairline Bottom Progress Bar */}
      <div className="absolute bottom-0 inset-x-0 h-1 bg-slate-200/50 z-30">
        <div
          className="h-full bg-gradient-to-r from-[#00A87D] to-[#004F45] transition-all duration-75 ease-out"
          style={{ width: `${progress}%` }}
        />
      </div>
    </div>
  );
};
