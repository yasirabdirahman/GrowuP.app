"use client";

import React, { useState } from "react";
import { useApp } from "@/context/AppContext";
import { Plus, Trash2, Calendar, Clock, Sparkles } from "lucide-react";
import { audioSynthesizer } from "@/utils/audio";

export const Planner: React.FC = () => {
  const { plannerBlocks, addPlannerBlock, deletePlannerBlock, togglePlannerBlockActive } = useApp();

  const [showAddForm, setShowAddForm] = useState(false);
  const [newTitle, setNewTitle] = useState("");
  const [newTime, setNewTime] = useState("");
  const [newDuration, setNewDuration] = useState(60);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newTitle || !newTime) return;
    
    // Convert e.g. "08:30" (24h) to "08:30 AM/PM" if needed, or keep input formatting
    // Let's format time input to 12h format for standard layout
    let displayTime = newTime;
    try {
      const [hours, minutes] = newTime.split(":");
      const h = parseInt(hours, 10);
      const ampm = h >= 12 ? "PM" : "AM";
      const h12 = h % 12 || 12;
      displayTime = `${String(h12).padStart(2, "0")}:${minutes} ${ampm}`;
    } catch {
      // Fallback to raw input
    }

    addPlannerBlock(displayTime, newDuration, newTitle);
    setNewTitle("");
    setNewTime("");
    setNewDuration(60);
    setShowAddForm(false);
  };

  return (
    <div className="glass-panel p-6 flex flex-col justify-between h-full relative overflow-hidden focus-glow-gold">
      {/* Header */}
      <div className="flex justify-between items-center mb-4 select-none">
        <div>
          <h2 className="text-lg font-bold tracking-wide">Daily Jadwal</h2>
          <p className="text-xs text-zinc-500 font-medium">Smart block planner</p>
        </div>
        <button
          onClick={() => {
            audioSynthesizer.playClick();
            setShowAddForm(!showAddForm);
          }}
          className="p-1.5 bg-white/5 hover:bg-white/10 rounded-lg text-zinc-400 hover:text-white transition-all hover-scale"
          title="Add Custom Schedule Block"
        >
          <Plus className="w-4 h-4" />
        </button>
      </div>

      {showAddForm ? (
        <form onSubmit={handleSubmit} className="flex flex-col gap-3 justify-center flex-1 my-2">
          <h3 className="text-xs font-bold text-zinc-300 uppercase tracking-widest text-center mb-1">
            New Timetable Block
          </h3>
          <div className="flex flex-col gap-2">
            <input
              type="text"
              placeholder="Subject or Activity Name (e.g. Physics)"
              value={newTitle}
              onChange={(e) => setNewTitle(e.target.value)}
              className="glass-input text-xs font-semibold"
              required
            />
            <div className="flex gap-2">
              <input
                type="time"
                value={newTime}
                onChange={(e) => setNewTime(e.target.value)}
                className="glass-input text-xs font-semibold flex-1"
                required
              />
              <input
                type="number"
                placeholder="Duration (min)"
                value={newDuration}
                onChange={(e) => setNewDuration(Math.max(5, parseInt(e.target.value) || 5))}
                className="glass-input text-xs font-semibold w-24 text-center"
                required
              />
            </div>
          </div>
          <div className="flex gap-2 mt-2">
            <button
              type="button"
              onClick={() => {
                audioSynthesizer.playClick();
                setShowAddForm(false);
              }}
              className="flex-1 py-2 bg-white/5 hover:bg-white/10 text-xs font-bold rounded-lg border border-white/5"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="flex-1 py-2 bg-amber-500 hover:bg-amber-400 text-black text-xs font-bold rounded-lg"
            >
              Add Block
            </button>
          </div>
        </form>
      ) : (
        <div className="flex flex-col gap-2.5 flex-1 overflow-y-auto max-h-[280px] my-2 pr-1">
          {plannerBlocks.length === 0 ? (
            <div className="text-center py-8 text-xs text-zinc-500 font-medium select-none">
              No schedule blocks created. Click + to add.
            </div>
          ) : (
            plannerBlocks.map((block) => (
              <div
                key={block.id}
                onClick={() => togglePlannerBlockActive(block.id)}
                className={`flex items-center justify-between p-3 rounded-xl border cursor-pointer transition-all duration-300 hover-scale ${
                  block.active
                    ? "bg-amber-500/10 border-amber-500/35 active-pulse text-white"
                    : "bg-white/5 border-white/5 text-zinc-400 hover:text-zinc-200"
                }`}
              >
                <div className="flex items-center gap-3">
                  <div
                    className={`p-2 rounded-lg ${
                      block.active ? "bg-amber-500/20 text-amber-400" : "bg-black/20 text-zinc-500"
                    }`}
                  >
                    <Calendar className="w-4 h-4" />
                  </div>
                  <div className="flex flex-col">
                    <span className="text-xs font-bold">{block.title}</span>
                    <div className="flex items-center gap-2 text-[10px] text-zinc-500 font-semibold mt-0.5">
                      <span>{block.time}</span>
                      <span>•</span>
                      <span className="flex items-center gap-1">
                        <Clock className="w-3 h-3" />
                        {block.duration} min
                      </span>
                    </div>
                  </div>
                </div>

                <div className="flex items-center gap-2">
                  {block.active && (
                    <span className="flex items-center gap-1 text-[9px] font-bold text-amber-400 uppercase tracking-widest bg-amber-500/10 border border-amber-500/25 px-1.5 py-0.5 rounded-full select-none">
                      <Sparkles className="w-2.5 h-2.5 animate-spin" />
                      Active
                    </span>
                  )}
                  <button
                    onClick={(e) => {
                      e.stopPropagation();
                      audioSynthesizer.playClick();
                      deletePlannerBlock(block.id);
                    }}
                    className="p-1 hover:bg-red-500/10 hover:text-red-400 rounded-lg text-zinc-500 transition-colors"
                    title="Delete Block"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>
            ))
          )}
        </div>
      )}
    </div>
  );
};
