"use client";

import React from "react";
import { useApp, HabitState } from "@/context/AppContext";
import { Check } from "lucide-react";

export const Habits: React.FC = () => {
  const { currentDate, habits, toggleHabit } = useApp();

  // Find habits for current simulated date
  const todayHabits = habits[currentDate] || {
    akhris: false,
    jimicsi: false,
    quraan: false,
    coding: false,
    buugaag: false,
  };

  const habitList = [
    { key: "quraan", label: "Qur'aan Study & Recitation", emoji: "📖", somalish: "Xifdi & Akhris" },
    { key: "coding", label: "Coding Practice", emoji: "💻", somalish: "Farsamada Code-ka" },
    { key: "akhris", label: "Akhris (Reading)", emoji: "📚", somalish: "Buugaag Aqooneed" },
    { key: "jimicsi", label: "Jimicsi (Workout)", emoji: "🏋️‍♂️", somalish: "Daryeelka Jirka" },
    { key: "buugaag", label: "Buugaag & Active Journaling", emoji: "✍️", somalish: "Qoraal Qorsheed" },
  ] as const;

  const completedCount = Object.values(todayHabits).filter(Boolean).length;
  const progressPercent = Math.round((completedCount / 5) * 100);

  return (
    <div className="glass-panel p-6 flex flex-col justify-between h-full relative overflow-hidden focus-glow-teal">
      {/* Header & Stats */}
      <div className="select-none mb-4">
        <div className="flex justify-between items-center mb-1">
          <h2 className="text-lg font-bold tracking-wide">Habit Matrix</h2>
          <span className="text-xs font-bold text-teal-400">
            {completedCount} / 5 Done
          </span>
        </div>
        <p className="text-xs text-zinc-500 font-medium">Daily consistency pillars</p>
      </div>

      {/* Habits List */}
      <div className="flex flex-col gap-3 flex-1 justify-center my-2 select-none">
        {habitList.map((habit) => {
          const isDone = todayHabits[habit.key as keyof HabitState];
          return (
            <div
              key={habit.key}
              onClick={() => toggleHabit(habit.key as keyof HabitState)}
              className={`flex items-center justify-between p-3 rounded-xl border cursor-pointer transition-all duration-300 hover-scale active-shrink ${
                isDone
                  ? "bg-teal-500/10 border-teal-500/35 text-white"
                  : "bg-white/5 border-white/5 text-zinc-400 hover:text-zinc-200"
              }`}
            >
              <div className="flex items-center gap-3">
                <span className="text-lg">{habit.emoji}</span>
                <div className="flex flex-col">
                  <span className="text-xs font-bold">{habit.label}</span>
                  <span className="text-[10px] text-zinc-500 font-medium uppercase tracking-wider mt-0.5">
                    {habit.somalish}
                  </span>
                </div>
              </div>

              {/* Glowing Checkbox */}
              <div
                className={`w-5 h-5 rounded-md border flex items-center justify-center transition-all ${
                  isDone
                    ? "bg-teal-500 border-teal-400 shadow-[0_0_8px_rgba(20,184,166,0.5)]"
                    : "border-zinc-600 bg-black/20"
                }`}
              >
                {isDone && <Check className="w-3.5 h-3.5 text-black stroke-[3px]" />}
              </div>
            </div>
          );
        })}
      </div>

      {/* Progress Bar */}
      <div className="mt-4 select-none">
        <div className="flex justify-between items-center text-[10px] font-bold text-zinc-500 uppercase tracking-widest mb-1.5">
          <span>Daily Completion</span>
          <span>{progressPercent}%</span>
        </div>
        <div className="w-full bg-black/20 dark:bg-black/35 rounded-full h-1.5 border border-white/5">
          <div
            className="bg-gradient-to-r from-teal-500 to-indigo-500 h-1.5 rounded-full transition-all duration-500 shadow-[0_0_8px_rgba(20,184,166,0.3)]"
            style={{ width: `${progressPercent}%` }}
          />
        </div>
      </div>
    </div>
  );
};
