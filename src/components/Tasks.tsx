"use client";

import React, { useState } from "react";
import { useApp, Task } from "@/context/AppContext";
import { Plus, Archive, Trash2, CheckCircle2, Circle, Undo2 } from "lucide-react";
import { audioSynthesizer } from "@/utils/audio";

export const Tasks: React.FC = () => {
  const { tasks, addTask, toggleTask, archiveTask, deleteTask } = useApp();

  const [inputText, setInputText] = useState("");
  const [category, setCategory] = useState<Task["category"]>("School");
  const [filter, setFilter] = useState<"active" | "archived">("active");

  const handleAddTask = (e: React.FormEvent) => {
    e.preventDefault();
    if (!inputText.trim()) return;

    addTask(inputText.trim(), category);
    setInputText("");
  };

  // Filter tasks based on status
  const filteredTasks = React.useMemo(() => {
    return tasks.filter((task) => {
      if (filter === "active") {
        return !task.archived;
      } else {
        return task.archived;
      }
    });
  }, [tasks, filter]);

  // Math for stats (Active list only)
  const activeTasks = tasks.filter((t) => !t.archived);
  const completedCount = activeTasks.filter((t) => t.completed).length;
  const totalCount = activeTasks.length;
  const completionPercent = totalCount > 0 ? Math.round((completedCount / totalCount) * 100) : 0;

  // Category Colors
  const getCategoryStyles = (cat: Task["category"]) => {
    switch (cat) {
      case "School":
        return "bg-blue-500/10 text-blue-400 border-blue-500/20";
      case "Qur'aan":
        return "bg-amber-500/10 text-amber-400 border-amber-500/20";
      case "Coding":
        return "bg-teal-500/10 text-teal-400 border-teal-500/20";
      case "Reading":
        return "bg-purple-500/10 text-purple-400 border-purple-500/20";
    }
  };

  return (
    <div className="glass-panel p-6 flex flex-col justify-between h-full relative overflow-hidden focus-glow-indigo min-h-[500px] md:min-h-0">
      {/* Header & Stats */}
      <div className="select-none mb-4">
        <div className="flex justify-between items-center mb-1">
          <h2 className="text-lg font-bold tracking-wide">Daily Goals</h2>
          <span className="text-xs font-bold text-indigo-400">
            {completedCount}/{totalCount} Hadaf
          </span>
        </div>
        <p className="text-xs text-zinc-500 font-medium">Task list & accountability</p>
      </div>

      {/* Progress Bar */}
      <div className="mb-4 select-none">
        <div className="w-full bg-black/20 dark:bg-black/35 rounded-full h-1.5 border border-white/5">
          <div
            className="bg-gradient-to-r from-indigo-500 to-purple-500 h-1.5 rounded-full transition-all duration-500"
            style={{ width: `${completionPercent}%` }}
          />
        </div>
      </div>

      {/* Filter Tabs */}
      <div className="flex gap-2 bg-black/20 dark:bg-black/35 rounded-xl p-1 border border-white/5 mb-4 select-none">
        <button
          onClick={() => {
            audioSynthesizer.playClick();
            setFilter("active");
          }}
          className={`flex-1 py-1.5 text-[10px] font-bold rounded-lg uppercase tracking-wider transition-all ${
            filter === "active"
              ? "bg-white/10 dark:bg-white/10 text-white border border-white/5"
              : "text-zinc-500 hover:text-zinc-300"
          }`}
        >
          Active
        </button>
        <button
          onClick={() => {
            audioSynthesizer.playClick();
            setFilter("archived");
          }}
          className={`flex-1 py-1.5 text-[10px] font-bold rounded-lg uppercase tracking-wider transition-all ${
            filter === "archived"
              ? "bg-white/10 dark:bg-white/10 text-white border border-white/5"
              : "text-zinc-500 hover:text-zinc-300"
          }`}
        >
          Archived
        </button>
      </div>

      {/* Tasks List */}
      <div className="flex-1 overflow-y-auto mb-4 flex flex-col gap-2.5 max-h-[350px] pr-1">
        {filteredTasks.length === 0 ? (
          <div className="text-center py-12 text-xs text-zinc-500 font-medium select-none">
            {filter === "active" ? "No goals for today! Add one below." : "Archive is empty."}
          </div>
        ) : (
          filteredTasks.map((task) => (
            <div
              key={task.id}
              className={`flex items-center justify-between p-3 rounded-xl border transition-all duration-300 ${
                task.completed && filter === "active"
                  ? "bg-white/2 dark:bg-white/2 border-white/5 text-zinc-500"
                  : "bg-white/5 border-white/5 text-zinc-200 hover:text-white"
              }`}
            >
              <div className="flex items-center gap-3 flex-1 min-w-0">
                {/* Checked/Unchecked button */}
                <button
                  onClick={() => toggleTask(task.id)}
                  className="text-zinc-400 hover:text-teal-400 transition-colors shrink-0"
                >
                  {task.completed ? (
                    <CheckCircle2 className="w-5 h-5 text-teal-400 fill-teal-500/10" />
                  ) : (
                    <Circle className="w-5 h-5" />
                  )}
                </button>

                <div className="flex flex-col min-w-0">
                  <span
                    className={`text-xs font-bold leading-normal truncate ${
                      task.completed && filter === "active" ? "line-through text-zinc-500" : ""
                    }`}
                  >
                    {task.text}
                  </span>
                  <span
                    className={`inline-block text-[8px] font-extrabold uppercase tracking-widest px-1.5 py-0.5 rounded border mt-1 w-max ${getCategoryStyles(
                      task.category
                    )}`}
                  >
                    {task.category}
                  </span>
                </div>
              </div>

              {/* Action Buttons */}
              <div className="flex items-center gap-1.5 shrink-0">
                <button
                  onClick={() => archiveTask(task.id)}
                  className="p-1 hover:bg-white/10 rounded-lg text-zinc-400 hover:text-white transition-colors"
                  title={task.archived ? "Unarchive Goal" : "Archive Goal"}
                >
                  {task.archived ? <Undo2 className="w-4 h-4" /> : <Archive className="w-4 h-4" />}
                </button>
                <button
                  onClick={() => deleteTask(task.id)}
                  className="p-1 hover:bg-red-500/10 hover:text-red-400 rounded-lg text-zinc-400 transition-colors"
                  title="Delete Goal"
                >
                  <Trash2 className="w-4 h-4" />
                </button>
              </div>
            </div>
          ))
        )}
      </div>

      {/* Add Task Form */}
      {filter === "active" && (
        <form onSubmit={handleAddTask} className="flex flex-col gap-2 pt-3 border-t border-white/5 select-none shrink-0">
          <input
            type="text"
            placeholder="Add new daily target..."
            value={inputText}
            onChange={(e) => setInputText(e.target.value)}
            className="glass-input text-xs font-semibold"
            required
          />

          <div className="flex gap-2 justify-between items-center">
            {/* Category Selectors */}
            <div className="flex gap-1 overflow-x-auto py-0.5 scrollbar-none flex-1">
              {(["School", "Qur'aan", "Coding", "Reading"] as const).map((cat) => (
                <button
                  key={cat}
                  type="button"
                  onClick={() => {
                    audioSynthesizer.playClick();
                    setCategory(cat);
                  }}
                  className={`px-2 py-1 text-[9px] font-extrabold rounded-lg border uppercase tracking-wider shrink-0 transition-all ${
                    category === cat
                      ? "bg-white/10 dark:bg-white/10 text-white border-white/20"
                      : "bg-transparent border-transparent text-zinc-500 hover:text-zinc-400"
                  }`}
                >
                  {cat}
                </button>
              ))}
            </div>

            <button
              type="submit"
              className="px-3.5 py-1.5 bg-indigo-500 hover:bg-indigo-400 text-white rounded-lg text-xs font-bold flex items-center justify-center gap-1 shadow-lg shadow-indigo-500/20 hover-scale active-shrink shrink-0"
            >
              <Plus className="w-3.5 h-3.5" />
              <span>Add</span>
            </button>
          </div>
        </form>
      )}
    </div>
  );
};
