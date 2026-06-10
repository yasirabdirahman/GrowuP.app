"use client";

import React from "react";
import { useApp } from "@/context/AppContext";
import { Award, Flame, Brain, Star, Trophy } from "lucide-react";

export const Analytics: React.FC = () => {
  const {
    currentDate,
    streak,
    totalDeepWork,
    habits,
    tasks,
    dailyDeepWorkHistory,
  } = useApp();

  // 1. Calculate Last 7 Days dates & labels relative to simulated currentDate
  const last7DaysData = React.useMemo(() => {
    const data = [];
    const baseDate = new Date(currentDate + "T00:00:00");

    for (let i = 6; i >= 0; i--) {
      const d = new Date(baseDate);
      d.setDate(baseDate.getDate() - i);

      const year = d.getFullYear();
      const month = String(d.getMonth() + 1).padStart(2, "0");
      const day = String(d.getDate()).padStart(2, "0");
      const dateStr = `${year}-${month}-${day}`;

      const label = d.toLocaleDateString("en-US", { weekday: "short" });
      const hours = dailyDeepWorkHistory[dateStr] || 0;

      data.push({ label, hours, dateStr });
    }
    return data;
  }, [currentDate, dailyDeepWorkHistory]);

  // 2. Badges Locking/Unlocking Logic
  const todayHabits = habits[currentDate] || {
    akhris: false,
    jimicsi: false,
    quraan: false,
    coding: false,
    buugaag: false,
  };
  const completedHabitsCount = Object.values(todayHabits).filter(Boolean).length;
  const completedTasksCount = tasks.filter((t) => t.completed).length;

  const badges = [
    {
      id: "consistently_focused",
      title: "Consistently Focused",
      desc: "Maintain a streak of S ≥ 3 days",
      icon: Flame,
      unlocked: streak >= 3,
      glowColor: "from-orange-500 to-red-500",
      activeText: `${streak}/3 Days`,
    },
    {
      id: "deepwork_monk",
      title: "Deepwork Monk",
      desc: "Accumulate W_deep ≥ 8 focus hours",
      icon: Brain,
      unlocked: totalDeepWork >= 8,
      glowColor: "from-indigo-500 to-purple-500",
      activeText: `${totalDeepWork.toFixed(1)}/8.0 Hrs`,
    },
    {
      id: "full_house",
      title: "Full House",
      desc: "Complete all 5 habits in a single day",
      icon: Star,
      unlocked: completedHabitsCount === 5,
      glowColor: "from-teal-400 to-indigo-500",
      activeText: `${completedHabitsCount}/5 Habits`,
    },
    {
      id: "task_overlord",
      title: "Task Overlord",
      desc: "Complete checklist goals ≥ 5 tasks",
      icon: Trophy,
      unlocked: completedTasksCount >= 5,
      glowColor: "from-amber-400 to-orange-500",
      activeText: `${completedTasksCount}/5 Tasks`,
    },
  ] as const;

  // 3. SVG Graph layout settings
  const graphWidth = 320;
  const graphHeight = 160;
  const paddingBottom = 24;
  const paddingTop = 20;
  const maxHours = Math.max(...last7DaysData.map((d) => d.hours), 4); // minimum upper limit of 4 hours

  return (
    <div className="glass-panel p-6 flex flex-col justify-between h-full relative overflow-hidden focus-glow-indigo">
      {/* Header */}
      <div className="select-none mb-4">
        <h2 className="text-lg font-bold tracking-wide flex items-center gap-1.5">
          <Award className="w-5 h-5 text-indigo-400" />
          Study Analytics
        </h2>
        <p className="text-xs text-zinc-500 font-medium">Bilic Focus Charts</p>
      </div>

      <div className="flex flex-col lg:flex-row gap-6 items-center flex-1 justify-center">
        {/* SVG Graph Container */}
        <div className="flex-1 w-full max-w-[340px] flex flex-col items-center">
          <span className="text-[10px] uppercase font-bold tracking-widest text-zinc-500 mb-2 select-none">
            Weekly Focus Hours Distribution
          </span>

          <div className="bg-black/10 dark:bg-black/25 border border-white/5 rounded-2xl p-3 w-full">
            <svg
              viewBox={`0 0 ${graphWidth} ${graphHeight}`}
              className="w-full h-auto overflow-visible"
            >
              {/* Horizontal grid lines */}
              {[0, 0.25, 0.5, 0.75, 1].map((ratio, index) => {
                const y = paddingTop + ratio * (graphHeight - paddingTop - paddingBottom);
                return (
                  <line
                    key={index}
                    x1="20"
                    y1={y}
                    x2={graphWidth - 10}
                    y2={y}
                    className="stroke-white/5 dark:stroke-white/10"
                    strokeDasharray="4 4"
                  />
                );
              })}

              {/* Draw bars */}
              {last7DaysData.map((dayData, index) => {
                const barWidth = 24;
                const gap = (graphWidth - 30 - barWidth * 7) / 6;
                const x = 25 + index * (barWidth + gap);

                // calculate bar height
                const drawableHeight = graphHeight - paddingTop - paddingBottom;
                const ratio = dayData.hours / maxHours;
                const barHeight = Math.max(4, ratio * drawableHeight);
                const y = graphHeight - paddingBottom - barHeight;

                const isCurrent = dayData.dateStr === currentDate;

                return (
                  <g key={dayData.dateStr} className="group cursor-pointer">
                    {/* Hover tooltip background */}
                    <title>{`${dayData.hours.toFixed(2)} hours on ${dayData.label}`}</title>

                    {/* Bar */}
                    <rect
                      x={x}
                      y={y}
                      width={barWidth}
                      height={barHeight}
                      rx="4"
                      className={`transition-all duration-500 ${
                        isCurrent
                          ? "fill-gradient bg-gradient-to-t from-teal-500 to-indigo-500 fill-teal-400"
                          : "fill-indigo-500/30 group-hover:fill-indigo-500/50"
                      }`}
                    />

                    {/* Glowing highlight for active bar */}
                    {isCurrent && (
                      <rect
                        x={x - 2}
                        y={y - 2}
                        width={barWidth + 4}
                        height={barHeight + 4}
                        rx="6"
                        fill="transparent"
                        className="stroke-teal-400/30 stroke-[1.5px] animate-pulse"
                      />
                    )}

                    {/* Hours label above bar */}
                    {dayData.hours > 0 && (
                      <text
                        x={x + barWidth / 2}
                        y={y - 6}
                        textAnchor="middle"
                        className={`text-[9px] font-extrabold fill-zinc-300 tabular-nums ${
                          isCurrent ? "fill-teal-300 font-black" : ""
                        }`}
                      >
                        {dayData.hours.toFixed(1)}h
                      </text>
                    )}

                    {/* Date label below bar */}
                    <text
                      x={x + barWidth / 2}
                      y={graphHeight - 8}
                      textAnchor="middle"
                      className={`text-[9px] font-bold fill-zinc-500 uppercase tracking-wider ${
                        isCurrent ? "fill-teal-400 font-extrabold" : ""
                      }`}
                    >
                      {dayData.label}
                    </text>
                  </g>
                );
              })}
            </svg>
          </div>
        </div>

        {/* Badges Column */}
        <div className="flex-1 w-full flex flex-col gap-3">
          <span className="text-[10px] uppercase font-bold tracking-widest text-zinc-500 mb-0.5 text-center lg:text-left select-none">
            Motivational Badges
          </span>

          <div className="grid grid-cols-2 gap-3">
            {badges.map((badge) => {
              const Icon = badge.icon;
              return (
                <div
                  key={badge.id}
                  className={`p-3 rounded-2xl border flex flex-col items-center text-center justify-between transition-all duration-500 select-none relative ${
                    badge.unlocked
                      ? `bg-gradient-to-b from-white/5 to-white/0 border-white/10 hover-scale shadow-[0_0_15px_rgba(99,102,241,0.1)]`
                      : "bg-white/1 border-white/5 opacity-40"
                  }`}
                  title={`${badge.title}: ${badge.desc}`}
                >
                  <div
                    className={`p-2 rounded-xl mb-2 relative ${
                      badge.unlocked
                        ? `bg-gradient-to-r ${badge.glowColor} text-white shadow-md shadow-indigo-500/10`
                        : "bg-black/20 text-zinc-600"
                    }`}
                  >
                    <Icon className="w-5 h-5" />
                    {/* Ring glow for unlocked */}
                    {badge.unlocked && (
                      <span className="absolute -top-1 -right-1 w-2.5 h-2.5 rounded-full bg-teal-400 border border-black animate-ping" />
                    )}
                  </div>

                  <div className="flex flex-col">
                    <span className="text-[10px] font-extrabold text-white tracking-wide">
                      {badge.title}
                    </span>
                    <span className="text-[8px] font-medium text-zinc-500 mt-0.5 leading-normal max-w-[100px] mx-auto hidden sm:inline">
                      {badge.desc}
                    </span>
                  </div>

                  <span
                    className={`text-[8px] font-extrabold px-1.5 py-0.5 rounded-full mt-2 border uppercase tracking-wider ${
                      badge.unlocked
                        ? "bg-teal-500/10 text-teal-400 border-teal-500/20"
                        : "bg-black/20 text-zinc-500 border-transparent"
                    }`}
                  >
                    {badge.unlocked ? "Earned" : badge.activeText}
                  </span>
                </div>
              );
            })}
          </div>
        </div>
      </div>
    </div>
  );
};
