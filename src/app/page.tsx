"use client";

import React, { useState, useEffect } from "react";
import { useApp } from "@/context/AppContext";
import { Header } from "@/components/Header";
import { Sidebar } from "@/components/Sidebar";
import { Pomodoro } from "@/components/Pomodoro";
import { Habits } from "@/components/Habits";
import { Planner } from "@/components/Planner";
import { AiCoach } from "@/components/AiCoach";
import { Tasks } from "@/components/Tasks";
import { Analytics } from "@/components/Analytics";
import { AlertTriangle, Sparkles, X } from "lucide-react";

export default function Home() {
  const {
    activeTab,
    streakBrokenModalOpen,
    streakEarnedModalOpen,
    closeStreakModal,
    streak,
    prevStreak,
  } = useApp();

  const [mounted, setMounted] = useState(false);

  // Hydration safety check
  useEffect(() => {
    setMounted(true);
  }, []);

  if (!mounted) {
    return (
      <div className="min-h-screen bg-zinc-950 flex flex-col items-center justify-center text-zinc-400">
        <div className="w-10 h-10 border-4 border-teal-500 border-t-transparent rounded-full animate-spin mb-4" />
        <span className="text-xs uppercase tracking-widest font-extrabold text-teal-400/80">
          GrowUp Loading...
        </span>
      </div>
    );
  }

  // Render centered grid view depending on current active tab
  const renderCenterContent = () => {
    switch (activeTab) {
      case "dashboard":
        return (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-5 h-full">
            <div className="h-[400px] md:h-auto min-h-[350px]">
              <Pomodoro />
            </div>
            <div className="h-[400px] md:h-auto min-h-[350px]">
              <Habits />
            </div>
            <div className="h-[400px] md:h-auto min-h-[350px]">
              <Planner />
            </div>
            <div className="h-[400px] md:h-auto min-h-[350px]">
              <AiCoach />
            </div>
          </div>
        );
      case "planner":
        return (
          <div className="h-full min-h-[500px]">
            <Planner />
          </div>
        );
      case "focus":
        return (
          <div className="h-full min-h-[500px] max-w-xl mx-auto w-full">
            <Pomodoro />
          </div>
        );
      case "habits":
        return (
          <div className="h-full min-h-[500px] max-w-xl mx-auto w-full">
            <Habits />
          </div>
        );
      case "ai":
        return (
          <div className="h-full min-h-[500px]">
            <AiCoach />
          </div>
        );
      case "analytics":
        return (
          <div className="h-full min-h-[500px]">
            <Analytics />
          </div>
        );
      default:
        return null;
    }
  };

  return (
    <main className="min-h-screen p-4 md:p-6 max-w-[1400px] mx-auto w-full flex flex-col justify-between relative z-10 font-outfit">
      
      {/* Background Animated Light Orbs */}
      <div className="ambient-bg">
        <div className="orb orb-1" />
        <div className="orb orb-2" />
        <div className="orb orb-3" />
      </div>

      {/* Top Header Bar */}
      <Header />

      {/* Main Grid: Left Navigation, Center Main Panel, Right Task Panel */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-stretch flex-1">
        {/* Left Sidebar Menu (2 Columns on desktop) */}
        <div className="lg:col-span-2 sidebar-wrapper">
          <Sidebar />
        </div>

        {/* Center Sub-engines (7 Columns on desktop) */}
        <div className="lg:col-span-7 flex flex-col justify-stretch">
          {renderCenterContent()}
        </div>

        {/* Right Tall persistent Task Manager (3 Columns on desktop) */}
        <div className="lg:col-span-3 right-panel-wrapper">
          <Tasks />
        </div>
      </div>

      {/* Footer Branding */}
      <footer className="mt-8 text-center text-[10px] font-bold text-zinc-600 uppercase tracking-widest select-none">
        GrowUp Premium Student Companion • Version 2.1 • Tactile Frost UI
      </footer>

      {/* --- MODALS OVERLAYS --- */}

      {/* 1. STREAK BROKEN MODAL */}
      {streakBrokenModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-md select-none animate-fadeIn">
          <div className="glass-panel p-6 max-w-sm w-full border border-red-500/30 shadow-lg shadow-red-500/5 text-center flex flex-col items-center gap-4">
            <div className="p-3 bg-red-500/10 text-red-500 rounded-full animate-bounce">
              <AlertTriangle className="w-8 h-8" />
            </div>
            <h3 className="text-lg font-extrabold text-red-400 uppercase tracking-wider">
              Streak-gii Waa Go'ay!
            </h3>
            <p className="text-xs text-zinc-300 leading-relaxed">
              Waxaad jabisay streak-gii joogteynta ee aad lahayd. Maadaama aadan wax habit ah dhamaystirin shalay, streak-gaagii wuxuu ku noqday <strong className="text-red-400 font-bold">0</strong>.
              Joogteyntu waa furaha guusha!
            </p>
            <button
              onClick={closeStreakModal}
              className="mt-2 w-full py-2.5 bg-gradient-to-r from-red-600 to-orange-600 hover:from-red-500 hover:to-orange-500 text-white font-bold text-xs uppercase tracking-widest rounded-xl transition-all hover-scale active-shrink shadow-lg shadow-red-600/25"
            >
              Gartay, Sii wad
            </button>
          </div>
        </div>
      )}

      {/* 2. STREAK EARNED CONGRATS MODAL */}
      {streakEarnedModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-md select-none animate-fadeIn">
          <div className="glass-panel p-6 max-w-sm w-full border border-teal-500/30 shadow-lg shadow-teal-500/5 text-center flex flex-col items-center gap-4">
            <div className="p-3 bg-teal-500/10 text-teal-400 rounded-full animate-bounce">
              <Sparkles className="w-8 h-8" />
            </div>
            <h3 className="text-lg font-extrabold text-teal-400 uppercase tracking-wider">
              Hambalyo! Streak-gaaga wuu kordhay!
            </h3>
            <p className="text-xs text-zinc-300 leading-relaxed font-medium">
              Masha Allah! Waxaad maanta dhamaystirtay habits muhiim ah. Streak-gaagu wuxuu u kordhay:
            </p>
            <div className="text-4xl font-black text-teal-400 tracking-wider flex items-center gap-2 mt-1 select-none">
              <span className="text-zinc-500 line-through text-2xl">{prevStreak}</span>
              <span>➔</span>
              <span>{streak} 🔥</span>
            </div>
            <p className="text-[10px] text-teal-400 font-bold uppercase tracking-widest mt-1">
              Sii wad shaqada wanaagsan!
            </p>
            <button
              onClick={closeStreakModal}
              className="mt-2 w-full py-2.5 bg-gradient-to-r from-teal-500 to-indigo-600 hover:from-teal-400 hover:to-indigo-500 text-white font-bold text-xs uppercase tracking-widest rounded-xl transition-all hover-scale active-shrink shadow-lg shadow-teal-500/25"
            >
              Gartay, Sii wad
            </button>
          </div>
        </div>
      )}
    </main>
  );
}
