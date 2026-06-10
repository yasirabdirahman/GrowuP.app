"use client";

import React, { useState, useEffect, useRef } from "react";
import { useApp } from "@/context/AppContext";
import { Play, Pause, RotateCcw, FastForward, Settings, Check } from "lucide-react";
import { audioSynthesizer } from "@/utils/audio";

type TimerMode = "pomodoro" | "short" | "long";

export const Pomodoro: React.FC = () => {
  const { addDeepWorkMinutes } = useApp();

  const [mode, setMode] = useState<TimerMode>("pomodoro");
  const [isRunning, setIsRunning] = useState(false);
  
  // Custom durations in minutes
  const [pomoDuration, setPomoDuration] = useState(25);
  const [shortDuration, setShortDuration] = useState(5);
  const [longDuration, setLongDuration] = useState(15);
  
  const [timeLeft, setTimeLeft] = useState(25 * 60);
  const [totalDuration, setTotalDuration] = useState(25 * 60); // Total starting seconds of current state
  const [showSettings, setShowSettings] = useState(false);

  const timerRef = useRef<NodeJS.Timeout | null>(null);

  // Sync timeLeft when mode or custom durations change
  useEffect(() => {
    let mins = 25;
    if (mode === "pomodoro") mins = pomoDuration;
    else if (mode === "short") mins = shortDuration;
    else if (mode === "long") mins = longDuration;

    setTimeLeft(mins * 60);
    setTotalDuration(mins * 60);
    setIsRunning(false);
  }, [mode, pomoDuration, shortDuration, longDuration]);

  // Clean timer on unmount
  useEffect(() => {
    return () => {
      if (timerRef.current) clearInterval(timerRef.current);
    };
  }, []);

  // Main countdown logic
  useEffect(() => {
    if (isRunning) {
      timerRef.current = setInterval(() => {
        setTimeLeft((prev) => {
          if (prev <= 1) {
            handleTimerComplete();
            return 0;
          }
          return prev - 1;
        });
      }, 1000);
    } else {
      if (timerRef.current) {
        clearInterval(timerRef.current);
      }
    }

    return () => {
      if (timerRef.current) clearInterval(timerRef.current);
    };
  }, [isRunning]);

  const handleTimerComplete = () => {
    setIsRunning(false);
    if (timerRef.current) clearInterval(timerRef.current);

    // Audio chime
    audioSynthesizer.playSuccess();

    // If it's a focus session, accumulate deep work
    if (mode === "pomodoro") {
      addDeepWorkMinutes(pomoDuration);
      alert(`Masha Allah! Focus session complete. You accumulated ${pomoDuration} minutes (~${(pomoDuration / 60).toFixed(2)} hrs) of deep work.`);
    } else {
      alert("Break complete! Ready to focus again?");
    }

    // Reset back to normal
    resetTimer();
  };

  const startPauseTimer = () => {
    audioSynthesizer.playClick();
    setIsRunning(!isRunning);
  };

  const resetTimer = () => {
    audioSynthesizer.playClick();
    setIsRunning(false);
    let mins = 25;
    if (mode === "pomodoro") mins = pomoDuration;
    else if (mode === "short") mins = shortDuration;
    else if (mode === "long") mins = longDuration;
    setTimeLeft(mins * 60);
    setTotalDuration(mins * 60);
  };

  const handleModeChange = (newMode: TimerMode) => {
    audioSynthesizer.playClick();
    setMode(newMode);
    setShowSettings(false);
  };

  // Skip / Simulate Complete (Testing Helper)
  const simulateComplete = () => {
    audioSynthesizer.playClick();
    handleTimerComplete();
  };

  const fastForward = () => {
    audioSynthesizer.playClick();
    setTimeLeft((prev) => Math.max(0, prev - 60)); // Fast forward 1 minute
  };

  // Formatting seconds into MM:SS
  const formatTime = (secs: number) => {
    const mins = Math.floor(secs / 60);
    const s = secs % 60;
    return `${String(mins).padStart(2, "0")}:${String(s).padStart(2, "0")}`;
  };

  // Circular progress math
  const radius = 80;
  const circumference = 2 * Math.PI * radius;
  const progressPercent = totalDuration > 0 ? (totalDuration - timeLeft) / totalDuration : 0;
  const strokeDashoffset = circumference - progressPercent * circumference;

  const handleSaveSettings = (p: number, s: number, l: number) => {
    audioSynthesizer.playClick();
    setPomoDuration(p);
    setShortDuration(s);
    setLongDuration(l);
    setShowSettings(false);
  };

  return (
    <div className="glass-panel p-6 flex flex-col justify-between h-full relative overflow-hidden focus-glow-indigo">
      {/* Card Header */}
      <div className="flex justify-between items-center mb-4 select-none">
        <h2 className="text-lg font-bold tracking-wide">Focus Clock</h2>
        <button
          onClick={() => setShowSettings(!showSettings)}
          className="p-1.5 bg-white/5 hover:bg-white/10 rounded-lg text-zinc-400 hover:text-white transition-all hover-scale"
          title="Customize Pomodoro Durations"
        >
          <Settings className="w-4 h-4" />
        </button>
      </div>

      {/* Mode Selectors */}
      <div className="flex gap-2 mb-6 bg-black/20 dark:bg-black/35 rounded-xl p-1 border border-white/5 select-none">
        {(["pomodoro", "short", "long"] as const).map((m) => (
          <button
            key={m}
            onClick={() => handleModeChange(m)}
            className={`flex-1 py-1.5 text-xs font-bold rounded-lg uppercase tracking-wider transition-all ${
              mode === m
                ? "bg-gradient-to-r from-indigo-500/20 to-purple-500/20 text-indigo-400 border border-indigo-500/20"
                : "text-zinc-500 hover:text-zinc-300"
            }`}
          >
            {m === "pomodoro" ? "Focus" : m === "short" ? "Short Break" : "Long Break"}
          </button>
        ))}
      </div>

      {showSettings ? (
        <SettingsMenu
          pomo={pomoDuration}
          short={shortDuration}
          long={longDuration}
          onSave={handleSaveSettings}
          onClose={() => setShowSettings(false)}
        />
      ) : (
        <div className="flex flex-col items-center justify-center flex-1 py-2">
          {/* Progress Ring Countdown */}
          <div className="relative flex items-center justify-center select-none">
            <svg className="w-48 h-48 transform -rotate-90">
              {/* Background Ring */}
              <circle
                cx="96"
                cy="96"
                r={radius}
                className="stroke-white/5 dark:stroke-white/5 fill-transparent"
                strokeWidth="10"
              />
              {/* Foreground Ring */}
              <circle
                cx="96"
                cy="96"
                r={radius}
                className="stroke-indigo-500 dark:stroke-indigo-400 fill-transparent transition-all duration-300 ease-out"
                strokeWidth="10"
                strokeDasharray={circumference}
                strokeDashoffset={strokeDashoffset}
                strokeLinecap="round"
              />
            </svg>

            {/* Centered Timer */}
            <div className="absolute text-center">
              <span className="text-3xl font-extrabold tracking-wider tabular-nums text-white">
                {formatTime(timeLeft)}
              </span>
              <p className="text-[10px] uppercase font-bold tracking-widest text-zinc-500 mt-0.5">
                {isRunning ? "Studying..." : "Paused"}
              </p>
            </div>
          </div>

          {/* Audio controls & simulation buttons */}
          <div className="flex items-center gap-4 mt-6">
            <button
              onClick={resetTimer}
              className="p-3 bg-white/5 hover:bg-white/10 rounded-full text-zinc-400 hover:text-white transition-all hover-scale active-shrink border border-white/5"
              title="Reset Timer"
            >
              <RotateCcw className="w-5 h-5" />
            </button>

            <button
              onClick={startPauseTimer}
              className="p-4 bg-gradient-to-r from-indigo-500 to-purple-600 hover:from-indigo-400 hover:to-purple-500 text-white rounded-full transition-all hover-scale active-shrink shadow-lg shadow-indigo-500/20"
              title={isRunning ? "Pause" : "Start"}
            >
              {isRunning ? <Pause className="w-6 h-6 fill-white" /> : <Play className="w-6 h-6 fill-white ml-0.5" />}
            </button>

            <button
              onClick={fastForward}
              disabled={timeLeft === 0}
              className="p-3 bg-white/5 hover:bg-white/10 rounded-full text-zinc-400 hover:text-white disabled:opacity-40 transition-all hover-scale active-shrink border border-white/5"
              title="Fast Forward 1m"
            >
              <FastForward className="w-5 h-5" />
            </button>
          </div>

          {/* Test Simulation Button */}
          {isRunning && (
            <button
              onClick={simulateComplete}
              className="mt-4 px-3 py-1 bg-white/5 hover:bg-white/10 text-[10px] font-bold text-zinc-400 hover:text-white rounded border border-white/5 uppercase tracking-widest transition-all"
            >
              Simulate Session Complete
            </button>
          )}
        </div>
      )}
    </div>
  );
};

// Settings Menu Subcomponent
interface SettingsMenuProps {
  pomo: number;
  short: number;
  long: number;
  onSave: (p: number, s: number, l: number) => void;
  onClose: () => void;
}

const SettingsMenu: React.FC<SettingsMenuProps> = ({ pomo, short, long, onSave, onClose }) => {
  const [pVal, setPVal] = useState(pomo);
  const [sVal, setSVal] = useState(short);
  const [lVal, setLVal] = useState(long);

  return (
    <div className="flex flex-col flex-1 justify-center py-2 select-none">
      <h3 className="text-sm font-bold text-zinc-300 mb-4 text-center">Timer Intervals (Min)</h3>
      <div className="flex flex-col gap-3 mb-6">
        <div className="flex justify-between items-center gap-4">
          <span className="text-xs font-semibold text-zinc-400">Focus Duration</span>
          <input
            type="number"
            value={pVal}
            onChange={(e) => setPVal(Math.max(1, parseInt(e.target.value) || 1))}
            className="w-16 text-center text-sm font-bold bg-white/5 border border-white/10 rounded p-1"
          />
        </div>
        <div className="flex justify-between items-center gap-4">
          <span className="text-xs font-semibold text-zinc-400">Short Break</span>
          <input
            type="number"
            value={sVal}
            onChange={(e) => setSVal(Math.max(1, parseInt(e.target.value) || 1))}
            className="w-16 text-center text-sm font-bold bg-white/5 border border-white/10 rounded p-1"
          />
        </div>
        <div className="flex justify-between items-center gap-4">
          <span className="text-xs font-semibold text-zinc-400">Long Break</span>
          <input
            type="number"
            value={lVal}
            onChange={(e) => setLVal(Math.max(1, parseInt(e.target.value) || 1))}
            className="w-16 text-center text-sm font-bold bg-white/5 border border-white/10 rounded p-1"
          />
        </div>
      </div>
      <div className="flex gap-2">
        <button
          onClick={onClose}
          className="flex-1 py-2 bg-white/5 hover:bg-white/10 text-xs font-bold rounded-lg border border-white/5"
        >
          Cancel
        </button>
        <button
          onClick={() => onSave(pVal, sVal, lVal)}
          className="flex-1 py-2 bg-indigo-500 hover:bg-indigo-400 text-white text-xs font-bold rounded-lg flex items-center justify-center gap-1.5"
        >
          <Check className="w-3.5 h-3.5" />
          <span>Save</span>
        </button>
      </div>
    </div>
  );
};
