"use client";

import React from "react";
import { useApp } from "@/context/AppContext";
import { Flame, Clock, Sun, Moon, Calendar, ArrowRight } from "lucide-react";

export const Header: React.FC = () => {
  const {
    currentDate,
    streak,
    totalDeepWork,
    theme,
    toggleTheme,
    nextDay,
  } = useApp();

  const formattedDate = React.useMemo(() => {
    try {
      const date = new Date(currentDate + "T00:00:00");
      return date.toLocaleDateString("en-US", {
        weekday: "short",
        month: "short",
        day: "numeric",
        year: "numeric",
      });
    } catch {
      return currentDate;
    }
  }, [currentDate]);

  return (
    <header className="glass-panel px-6 py-4 flex flex-col md:flex-row justify-between items-center gap-4 mb-6 relative overflow-hidden focus-glow-indigo">
      {/* Brand & Tagline */}
      <div className="flex flex-col items-center md:items-start select-none">
        <h1 className="text-2xl font-extrabold tracking-tight bg-gradient-to-r from-teal-400 via-indigo-400 to-purple-400 bg-clip-text text-transparent animate-pulse">
          GrowUp
        </h1>
        <span className="text-xs font-semibold tracking-widest text-teal-400/80 uppercase mt-0.5">
          Bilic & Waxqabad
        </span>
      </div>

      {/* Date & Streak & Metrics */}
      <div className="flex flex-wrap items-center justify-center gap-3 md:gap-5">
        {/* Calendar Day */}
        <div className="flex items-center gap-2 bg-white/5 dark:bg-white/5 border border-white/10 rounded-full px-4 py-1.5 text-sm font-medium">
          <Calendar className="w-4 h-4 text-purple-400" />
          <span>{formattedDate}</span>
        </div>

        {/* Streak Badges */}
        <div className="flex items-center gap-2 bg-gradient-to-r from-orange-500/15 to-red-500/15 border border-orange-500/30 rounded-full px-4 py-1.5 text-sm font-bold text-orange-400">
          <Flame className="w-4 h-4 text-orange-500 fill-orange-500 animate-bounce" />
          <span>{streak} Maalmood</span>
        </div>

        {/* Total Deep Work Hours */}
        <div className="flex items-center gap-2 bg-gradient-to-r from-teal-500/15 to-indigo-500/15 border border-teal-500/30 rounded-full px-4 py-1.5 text-sm font-bold text-teal-400">
          <Clock className="w-4 h-4 text-teal-400" />
          <span>{totalDeepWork.toFixed(2)} Hrs Deep</span>
        </div>
      </div>

      {/* Controllers: Theme, Next Day */}
      <div className="flex items-center gap-3">
        {/* Ambient Switcher */}
        <button
          onClick={toggleTheme}
          className="p-2 bg-white/5 hover:bg-white/10 border border-white/10 rounded-lg hover-scale active-shrink text-zinc-300 hover:text-white"
          title="Toggle Ambient Light/Dark Mode"
        >
          {theme === "dark" ? (
            <Sun className="w-5 h-5 text-amber-400" />
          ) : (
            <Moon className="w-5 h-5 text-indigo-400" />
          )}
        </button>

        {/* Simulated Time-Travel */}
        <button
          onClick={nextDay}
          className="flex items-center gap-2 px-4 py-2 bg-gradient-to-r from-teal-500 to-indigo-600 hover:from-teal-400 hover:to-indigo-500 text-white text-sm font-bold rounded-lg hover-scale active-shrink shadow-lg shadow-teal-500/25"
          title="Simulate Next Day"
        >
          <span>Next Day</span>
          <ArrowRight className="w-4 h-4" />
        </button>
      </div>
    </header>
  );
};
