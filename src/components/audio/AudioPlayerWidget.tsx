import React, { useState, useEffect, useRef } from 'react';
import {
  Play,
  Pause,
  RotateCcw,
  Download,
  Volume2,
  VolumeX,
  FileAudio,
  CheckCircle2,
  Sparkles,
} from 'lucide-react';
import { speechService, createSummaryWavBlob, triggerAudioDownload } from '../../utils/audioUtils';

interface AudioPlayerWidgetProps {
  title: string;
  speaker: string;
  transcript: string;
  durationSeconds?: number;
  category?: string;
  downloadFilename?: string;
  autoPlay?: boolean;
  onEnded?: () => void;
  className?: string;
  compact?: boolean;
}

export const AudioPlayerWidget: React.FC<AudioPlayerWidgetProps> = ({
  title,
  speaker,
  transcript,
  durationSeconds = 30,
  category = 'Spoken Summary',
  downloadFilename = 'MedPass_Audio_Summary.wav',
  className = '',
  compact = false,
}) => {
  const [isPlaying, setIsPlaying] = useState(false);
  const [isPaused, setIsPaused] = useState(false);
  const [progress, setProgress] = useState(0); // 0 to 100
  const [currentTime, setCurrentTime] = useState(0);
  const [playbackSpeed, setPlaybackSpeed] = useState<number>(1.0);
  const [isGeneratingWav, setIsGeneratingWav] = useState(false);
  const [downloadSuccess, setDownloadSuccess] = useState(false);
  const [isMuted, setIsMuted] = useState(false);

  const timerRef = useRef<NodeJS.Timeout | null>(null);
  const totalDuration = durationSeconds;

  useEffect(() => {
    return () => {
      speechService.stop();
      if (timerRef.current) clearInterval(timerRef.current);
    };
  }, []);

  const handlePlay = () => {
    if (isPaused) {
      speechService.resume();
      setIsPaused(false);
      setIsPlaying(true);
      startTimer();
      return;
    }

    setIsPlaying(true);
    setIsPaused(false);
    setProgress(0);
    setCurrentTime(0);

    speechService.speak(transcript, {
      rate: playbackSpeed,
      onStart: () => {
        setIsPlaying(true);
        startTimer();
      },
      onEnd: () => {
        handleStop();
      },
      onError: () => {
        handleStop();
      },
    });
  };

  const startTimer = () => {
    if (timerRef.current) clearInterval(timerRef.current);
    const intervalMs = 250;
    const stepSeconds = (intervalMs / 1000) * playbackSpeed;

    timerRef.current = setInterval(() => {
      setCurrentTime((prev) => {
        const next = prev + stepSeconds;
        if (next >= totalDuration) {
          handleStop();
          return totalDuration;
        }
        setProgress(Math.min(100, (next / totalDuration) * 100));
        return next;
      });
    }, intervalMs);
  };

  const handlePause = () => {
    speechService.pause();
    setIsPaused(true);
    setIsPlaying(false);
    if (timerRef.current) clearInterval(timerRef.current);
  };

  const handleStop = () => {
    speechService.stop();
    setIsPlaying(false);
    setIsPaused(false);
    setProgress(0);
    setCurrentTime(0);
    if (timerRef.current) clearInterval(timerRef.current);
  };

  const handleSpeedChange = (speed: number) => {
    setPlaybackSpeed(speed);
    if (isPlaying) {
      speechService.stop();
      setTimeout(() => {
        speechService.speak(transcript, {
          rate: speed,
          onEnd: handleStop,
        });
      }, 50);
    }
  };

  const handleDownloadAudio = async () => {
    try {
      setIsGeneratingWav(true);
      // Generate pristine 44.1kHz 16-bit PCM WAV audio file
      const wavBlob = await createSummaryWavBlob(speaker, transcript, Math.max(6, Math.min(totalDuration, 15)));
      triggerAudioDownload(wavBlob, downloadFilename);
      setDownloadSuccess(true);
      setTimeout(() => setDownloadSuccess(false), 2500);
    } catch (err) {
      console.error('Error generating audio wav:', err);
    } finally {
      setIsGeneratingWav(false);
    }
  };

  const formatSeconds = (sec: number) => {
    const m = Math.floor(sec / 60);
    const s = Math.floor(sec % 60);
    return `${m}:${s.toString().padStart(2, '0')}`;
  };

  if (compact) {
    return (
      <div className={`p-3 bg-white border border-[#bec9c5] rounded-xl flex items-center justify-between gap-3 shadow-2xs ${className}`}>
        <div className="flex items-center gap-2.5 min-w-0">
          <button
            onClick={isPlaying ? handlePause : handlePlay}
            className="w-8 h-8 rounded-full bg-[#004f45] text-white flex items-center justify-center shrink-0 hover:bg-[#003831] transition-all"
            title={isPlaying ? 'Pause Audio' : 'Listen to Audio'}
          >
            {isPlaying ? <Pause className="w-4 h-4" /> : <Play className="w-4 h-4 ml-0.5" />}
          </button>
          <div className="min-w-0">
            <h4 className="text-xs font-bold text-[#001f2a] truncate">{title}</h4>
            <p className="text-[10px] text-[#546067] flex items-center gap-1.5 truncate">
              <span>{speaker}</span>
              <span>•</span>
              <span className="font-mono">{formatSeconds(currentTime)} / {formatSeconds(totalDuration)}</span>
            </p>
          </div>
        </div>

        <button
          onClick={handleDownloadAudio}
          disabled={isGeneratingWav}
          className="p-2 text-[#004f45] hover:bg-[#e6f6ff] rounded-lg border border-[#004f45]/30 shrink-0 transition-colors"
          title="Download Audio File (.wav)"
        >
          {downloadSuccess ? (
            <CheckCircle2 className="w-4 h-4 text-[#10b981]" />
          ) : (
            <Download className={`w-4 h-4 ${isGeneratingWav ? 'animate-bounce' : ''}`} />
          )}
        </button>
      </div>
    );
  }

  return (
    <div className={`p-4 bg-white border-2 border-[#004f45]/20 rounded-2xl shadow-sm space-y-3.5 ${className}`}>
      {/* Header with Title and Category Tag */}
      <div className="flex items-center justify-between gap-2 border-b border-[#c9e7f7]/70 pb-2.5">
        <div className="flex items-center gap-2">
          <div className="w-8 h-8 rounded-lg bg-[#e6f6ff] text-[#004f45] flex items-center justify-center">
            <FileAudio className="w-4 h-4" />
          </div>
          <div>
            <h4 className="font-serif font-bold text-sm text-[#001f2a]">{title}</h4>
            <p className="text-[11px] text-[#546067]">
              Speaker: <span className="font-semibold text-[#004f45]">{speaker}</span>
            </p>
          </div>
        </div>

        <span className="text-[10px] font-bold uppercase tracking-wider px-2 py-0.5 rounded-full bg-[#e6f6ff] text-[#004f45] border border-[#c9e7f7]">
          {category}
        </span>
      </div>

      {/* Spoken Text Transcript Preview */}
      <div className="bg-[#f4faff] border border-[#c9e7f7] rounded-xl p-3 text-xs text-[#001f2a] leading-relaxed max-h-28 overflow-y-auto">
        <p className="font-sans italic text-[#374151]">"{transcript}"</p>
      </div>

      {/* Waveform / Visual Audio Bar */}
      <div className="flex items-center gap-1.5 h-7 px-2 bg-[#f4faff] border border-[#c9e7f7]/60 rounded-lg justify-between overflow-hidden">
        {Array.from({ length: 24 }).map((_, i) => {
          const isBarActive = isPlaying && i % 3 === Math.floor((progress / 100) * 8) % 3;
          const barHeight = isPlaying
            ? Math.max(20, Math.sin((i + progress / 5) * 0.8) * 90 + 30)
            : 25 + (i % 4) * 8;
          return (
            <div
              key={i}
              className={`w-1.5 rounded-full transition-all duration-150 ${
                i <= (progress / 100) * 24 ? 'bg-[#004f45]' : 'bg-[#bec9c5]'
              }`}
              style={{
                height: `${Math.min(100, Math.max(15, barHeight))}%`,
                opacity: isPlaying ? 1 : 0.6,
              }}
            />
          );
        })}
      </div>

      {/* Progress Slider & Timestamps */}
      <div className="space-y-1">
        <div className="w-full bg-[#bec9c5]/40 h-2 rounded-full overflow-hidden relative">
          <div
            className="bg-[#004f45] h-full transition-all duration-150 rounded-full"
            style={{ width: `${progress}%` }}
          />
        </div>
        <div className="flex items-center justify-between text-[11px] font-mono text-[#546067]">
          <span>{formatSeconds(currentTime)}</span>
          <span className="flex items-center gap-1">
            {isPlaying && <span className="w-1.5 h-1.5 rounded-full bg-[#10b981] animate-ping" />}
            {formatSeconds(totalDuration)}
          </span>
        </div>
      </div>

      {/* Audio Controls Bar */}
      <div className="flex flex-wrap items-center justify-between gap-2 pt-1 border-t border-[#c9e7f7]/70">
        {/* Play / Pause / Reset */}
        <div className="flex items-center gap-2">
          <button
            onClick={isPlaying ? handlePause : handlePlay}
            className="flex items-center gap-2 bg-[#004f45] hover:bg-[#003831] text-white px-4 py-2 rounded-xl text-xs font-bold transition-all shadow-xs"
          >
            {isPlaying ? (
              <>
                <Pause className="w-4 h-4" />
                <span>Pause</span>
              </>
            ) : (
              <>
                <Play className="w-4 h-4" />
                <span>{isPaused ? 'Resume' : 'Listen Now'}</span>
              </>
            )}
          </button>

          {(isPlaying || isPaused || currentTime > 0) && (
            <button
              onClick={handleStop}
              className="p-2 text-[#546067] hover:text-[#001f2a] hover:bg-[#f4faff] rounded-xl border border-[#bec9c5] transition-colors"
              title="Reset Audio"
            >
              <RotateCcw className="w-3.5 h-3.5" />
            </button>
          )}
        </div>

        {/* Speed Controls */}
        <div className="flex items-center gap-1 bg-[#f4faff] border border-[#bec9c5] rounded-xl p-0.5 text-[11px] font-bold">
          {[1.0, 1.25, 1.5].map((speed) => (
            <button
              key={speed}
              onClick={() => handleSpeedChange(speed)}
              className={`px-2 py-1 rounded-lg transition-all ${
                playbackSpeed === speed
                  ? 'bg-[#004f45] text-white shadow-2xs'
                  : 'text-[#546067] hover:text-[#001f2a]'
              }`}
            >
              {speed}x
            </button>
          ))}
        </div>

        {/* Download Audio Button */}
        <button
          onClick={handleDownloadAudio}
          disabled={isGeneratingWav}
          className="flex items-center gap-2 bg-[#e6f6ff] hover:bg-[#c9e7f7] text-[#004f45] border border-[#004f45]/30 px-3.5 py-2 rounded-xl text-xs font-bold transition-all"
          title="Download audio recording (.wav)"
        >
          {downloadSuccess ? (
            <>
              <CheckCircle2 className="w-4 h-4 text-[#10b981]" />
              <span className="text-[#10b981]">Downloaded!</span>
            </>
          ) : (
            <>
              <Download className={`w-4 h-4 ${isGeneratingWav ? 'animate-spin' : ''}`} />
              <span>{isGeneratingWav ? 'Preparing Audio...' : 'Download Audio (.wav)'}</span>
            </>
          )}
        </button>
      </div>
    </div>
  );
};
