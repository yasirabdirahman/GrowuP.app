"use client";

import React from "react";
import { useApp } from "@/context/AppContext";
import {
  LayoutDashboard,
  CalendarDays,
  Timer,
  CheckSquare,
  Sparkles,
  BarChart3,
} from "lucide-react";

export const Sidebar: React.FC = () => {
  const { activeTab, setTab } = useApp();

  const menuItems = [
    { id: "dashboard", label: "Dashboard", icon: LayoutDashboard, glow: "focus-glow-indigo" },
    { id: "planner", label: "Planner", icon: CalendarDays, glow: "focus-glow-gold" },
    { id: "focus", label: "Focus Clock", icon: Timer, glow: "focus-glow-indigo" },
    { id: "habits", label: "Habit Tracker", icon: CheckSquare, glow: "focus-glow-teal" },
    { id: "ai", label: "AI Study Coach", icon: Sparkles, glow: "focus-glow-purple" },
    { id: "analytics", label: "Analytics", icon: BarChart3, glow: "focus-glow-indigo" },
  ] as const;

  return (
    <nav className="glass-panel p-4 flex flex-row md:flex-col justify-between md:justify-start gap-2 h-auto md:h-full select-none">
      <div className="hidden md:block px-3 py-2 text-xs font-bold uppercase tracking-wider text-zinc-500 mb-4 select-none">
        Menu
      </div>
      <div className="flex flex-row md:flex-col gap-2 w-full justify-between md:justify-start overflow-x-auto md:overflow-x-visible pb-1 md:pb-0">
        {menuItems.map((item) => {
          const Icon = item.icon;
          const isActive = activeTab === item.id;
          return (
            <button
              key={item.id}
              onClick={() => setTab(item.id)}
              className={`flex items-center gap-3 px-4 py-3 rounded-xl text-sm font-semibold transition-all duration-300 w-full hover-scale active-shrink shrink-0 md:shrink ${item.glow} ${
                isActive
                  ? "bg-white/10 dark:bg-white/10 text-white active border border-white/20"
                  : "text-zinc-400 hover:text-zinc-200 bg-transparent border border-transparent"
              }`}
            >
              <Icon className={`w-5 h-5 ${isActive ? "scale-110" : ""}`} />
              <span className="hidden md:inline">{item.label}</span>
            </button>
          );
        })}
      </div>
    </nav>
  );
};
