"use client";

import React, { createContext, useContext, useState, useEffect } from "react";
import { audioSynthesizer } from "@/utils/audio";

export interface PlannerBlock {
  id: string;
  time: string; // e.g. "05:30 AM"
  title: string;
  duration: number; // minutes
  active: boolean;
}

export interface Flashcard {
  id: string;
  question: string;
  answer: string;
  easinessFactor: number;
  interval: number; // in days
  nextReviewDate: string; // YYYY-MM-DD
  retentionLevel: "New" | "Medium" | "Excellent";
}

export interface Task {
  id: string;
  text: string;
  category: "School" | "Qur'aan" | "Coding" | "Reading";
  completed: boolean;
  archived: boolean;
  date: string;
}

export interface HabitState {
  akhris: boolean; // Reading
  jimicsi: boolean; // Workout
  quraan: boolean; // Qur'aan
  coding: boolean; // Coding
  buugaag: boolean; // Journaling
}

export interface AppState {
  currentDate: string; // YYYY-MM-DD
  streak: number;
  totalDeepWork: number; // in hours
  habits: Record<string, HabitState>; // keyed by YYYY-MM-DD
  plannerBlocks: PlannerBlock[];
  flashcards: Flashcard[];
  tasks: Task[];
  dailyDeepWorkHistory: Record<string, number>; // keyed by YYYY-MM-DD, values are hours
  geminiApiKey: string;
  targetPhilosophy: string; // Hadafkaygu waa...
  activeTab: "dashboard" | "planner" | "focus" | "habits" | "ai" | "analytics";
  theme: "light" | "dark";
  streakBrokenModalOpen: boolean;
  streakEarnedModalOpen: boolean;
  prevStreak: number;
}

interface AppContextProps extends AppState {
  setTab: (tab: AppState["activeTab"]) => void;
  toggleTheme: () => void;
  toggleHabit: (habitKey: keyof HabitState) => void;
  addTask: (text: string, category: Task["category"]) => void;
  toggleTask: (id: string) => void;
  archiveTask: (id: string) => void;
  deleteTask: (id: string) => void;
  addPlannerBlock: (time: string, duration: number, title: string) => void;
  deletePlannerBlock: (id: string) => void;
  togglePlannerBlockActive: (id: string) => void;
  addDeepWorkMinutes: (minutes: number) => void;
  nextDay: () => void;
  addFlashcard: (question: string, answer: string) => void;
  reviewFlashcard: (id: string, responseQuality: "difficult" | "medium" | "easy") => void;
  deleteFlashcard: (id: string) => void;
  setGeminiApiKey: (key: string) => void;
  setTargetPhilosophy: (target: string) => void;
  closeStreakModal: () => void;
}

const defaultHabitState = (): HabitState => ({
  akhris: false,
  jimicsi: false,
  quraan: false,
  coding: false,
  buugaag: false,
});

const defaultPlannerBlocks: PlannerBlock[] = [
  { id: "1", time: "05:30 AM", title: "Qur'aan Review & Xifdi", duration: 60, active: true },
  { id: "2", time: "08:30 AM", title: "Coding Practice", duration: 120, active: false },
  { id: "3", time: "02:00 PM", title: "Academic Studies", duration: 90, active: false },
  { id: "4", time: "05:00 PM", title: "Jimicsi (Workout)", duration: 60, active: false },
  { id: "5", time: "08:00 PM", title: "Akhris & Active Journaling", duration: 45, active: false },
];

const defaultFlashcards: Flashcard[] = [
  {
    id: "f1",
    question: "Waa maxay Active Recall?",
    answer: "Waa in aad naftaada imtixamto inta aadan akhrin, halkii aad si dadban u akhrin lahayd mar kasta. Tani waxay xoojisaa xusuusta.",
    easinessFactor: 2.5,
    interval: 1,
    nextReviewDate: "2026-06-10",
    retentionLevel: "Excellent",
  },
  {
    id: "f2",
    question: "Waa maxay macnaha 'Xifdi'?",
    answer: "Waa xafididda aayado Qur'aan ah ama xaqiiqooyin cilmiyeed iyadoo la isticmaalayo ku celcelin joogto ah oo xooggan.",
    easinessFactor: 2.5,
    interval: 1,
    nextReviewDate: "2026-06-10",
    retentionLevel: "Excellent",
  },
];

const defaultTasks: Task[] = [
  { id: "t1", text: "Complete Qur'aan recitation page", category: "Qur'aan", completed: false, archived: false, date: "2026-06-10" },
  { id: "t2", text: "Solve 2 LeetCode problems", category: "Coding", completed: true, archived: false, date: "2026-06-10" },
  { id: "t3", text: "Read 10 pages of Atomic Habits", category: "Reading", completed: false, archived: false, date: "2026-06-10" },
  { id: "t4", text: "Finish Mathematics assignment", category: "School", completed: false, archived: false, date: "2026-06-10" },
];

const AppContext = createContext<AppContextProps | undefined>(undefined);

export const AppProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [currentDate, setCurrentDate] = useState("2026-06-10");
  const [streak, setStreak] = useState(0);
  const [totalDeepWork, setTotalDeepWork] = useState(0);
  const [habits, setHabits] = useState<Record<string, HabitState>>({});
  const [plannerBlocks, setPlannerBlocks] = useState<PlannerBlock[]>(defaultPlannerBlocks);
  const [flashcards, setFlashcards] = useState<Flashcard[]>(defaultFlashcards);
  const [tasks, setTasks] = useState<Task[]>(defaultTasks);
  const [dailyDeepWorkHistory, setDailyDeepWorkHistory] = useState<Record<string, number>>({});
  const [geminiApiKey, setGeminiApiKeyState] = useState("");
  const [targetPhilosophy, setTargetPhilosophyState] = useState("");
  const [activeTab, setActiveTabState] = useState<AppState["activeTab"]>("dashboard");
  const [theme, setTheme] = useState<AppState["theme"]>("dark");

  const [streakBrokenModalOpen, setStreakBrokenModalOpen] = useState(false);
  const [streakEarnedModalOpen, setStreakEarnedModalOpen] = useState(false);
  const [prevStreak, setPrevStreak] = useState(0);

  const [loaded, setLoaded] = useState(false);

  // Load from localStorage
  useEffect(() => {
    if (typeof window !== "undefined") {
      const storedDate = localStorage.getItem("growup_date");
      const storedStreak = localStorage.getItem("growup_streak");
      const storedWork = localStorage.getItem("growup_work");
      const storedHabits = localStorage.getItem("growup_habits");
      const storedPlanner = localStorage.getItem("growup_planner");
      const storedCards = localStorage.getItem("growup_cards");
      const storedTasks = localStorage.getItem("growup_tasks");
      const storedHistory = localStorage.getItem("growup_history");
      const storedKey = localStorage.getItem("growup_key");
      const storedTarget = localStorage.getItem("growup_target");
      const storedTheme = localStorage.getItem("growup_theme");

      if (storedDate) setCurrentDate(storedDate);
      if (storedStreak) setStreak(parseInt(storedStreak, 10));
      if (storedWork) setTotalDeepWork(parseFloat(storedWork));
      if (storedHabits) setHabits(JSON.parse(storedHabits));
      if (storedPlanner) setPlannerBlocks(JSON.parse(storedPlanner));
      if (storedCards) setFlashcards(JSON.parse(storedCards));
      if (storedTasks) setTasks(JSON.parse(storedTasks));
      if (storedHistory) setDailyDeepWorkHistory(JSON.parse(storedHistory));
      if (storedKey) setGeminiApiKeyState(storedKey);
      if (storedTarget) setTargetPhilosophyState(storedTarget);
      if (storedTheme) setTheme(storedTheme as AppState["theme"]);

      setLoaded(true);
    }
  }, []);

  // Save to localStorage
  useEffect(() => {
    if (loaded) {
      localStorage.setItem("growup_date", currentDate);
      localStorage.setItem("growup_streak", streak.toString());
      localStorage.setItem("growup_work", totalDeepWork.toString());
      localStorage.setItem("growup_habits", JSON.stringify(habits));
      localStorage.setItem("growup_planner", JSON.stringify(plannerBlocks));
      localStorage.setItem("growup_cards", JSON.stringify(flashcards));
      localStorage.setItem("growup_tasks", JSON.stringify(tasks));
      localStorage.setItem("growup_history", JSON.stringify(dailyDeepWorkHistory));
      localStorage.setItem("growup_key", geminiApiKey);
      localStorage.setItem("growup_target", targetPhilosophy);
      localStorage.setItem("growup_theme", theme);
    }
  }, [
    currentDate,
    streak,
    totalDeepWork,
    habits,
    plannerBlocks,
    flashcards,
    tasks,
    dailyDeepWorkHistory,
    geminiApiKey,
    targetPhilosophy,
    theme,
    loaded,
  ]);

  // Adjust theme on body element
  useEffect(() => {
    if (typeof window !== "undefined") {
      const root = window.document.documentElement;
      if (theme === "dark") {
        root.classList.add("dark");
      } else {
        root.classList.remove("dark");
      }
    }
  }, [theme]);

  const setTab = (tab: AppState["activeTab"]) => {
    audioSynthesizer.playClick();
    setActiveTabState(tab);
  };

  const toggleTheme = () => {
    audioSynthesizer.playClick();
    setTheme((prev) => (prev === "dark" ? "light" : "dark"));
  };

  const toggleHabit = (habitKey: keyof HabitState) => {
    const todayHabits = habits[currentDate] ? { ...habits[currentDate] } : defaultHabitState();
    const isCompleted = !todayHabits[habitKey];
    todayHabits[habitKey] = isCompleted;

    setHabits((prev) => ({
      ...prev,
      [currentDate]: todayHabits,
    }));

    if (isCompleted) {
      audioSynthesizer.playSuccess();
    } else {
      audioSynthesizer.playClick();
    }
  };

  const addTask = (text: string, category: Task["category"]) => {
    audioSynthesizer.playClick();
    const newTask: Task = {
      id: "t_" + Date.now(),
      text,
      category,
      completed: false,
      archived: false,
      date: currentDate,
    };
    setTasks((prev) => [newTask, ...prev]);
  };

  const toggleTask = (id: string) => {
    const taskIndex = tasks.findIndex((t) => t.id === id);
    if (taskIndex === -1) return;

    const currentTask = tasks[taskIndex];
    const isNowCompleted = !currentTask.completed;

    if (isNowCompleted) {
      audioSynthesizer.playSuccess();
    } else {
      audioSynthesizer.playClick();
    }

    setTasks((prev) =>
      prev.map((t) => (t.id === id ? { ...t, completed: isNowCompleted } : t))
    );
  };

  const archiveTask = (id: string) => {
    audioSynthesizer.playClick();
    setTasks((prev) => prev.map((t) => (t.id === id ? { ...t, archived: !t.archived } : t)));
  };

  const deleteTask = (id: string) => {
    audioSynthesizer.playClick();
    setTasks((prev) => prev.filter((t) => t.id !== id));
  };

  const addPlannerBlock = (time: string, duration: number, title: string) => {
    audioSynthesizer.playClick();
    const newBlock: PlannerBlock = {
      id: "b_" + Date.now(),
      time,
      title,
      duration,
      active: false,
    };
    setPlannerBlocks((prev) => [...prev, newBlock]);
  };

  const deletePlannerBlock = (id: string) => {
    audioSynthesizer.playClick();
    setPlannerBlocks((prev) => prev.filter((b) => b.id !== id));
  };

  const togglePlannerBlockActive = (id: string) => {
    audioSynthesizer.playClick();
    setPlannerBlocks((prev) =>
      prev.map((b) => (b.id === id ? { ...b, active: !b.active } : { ...b, active: false }))
    );
  };

  const addDeepWorkMinutes = (minutes: number) => {
    const hours = minutes / 60;
    setTotalDeepWork((prev) => parseFloat((prev + hours).toFixed(2)));

    // update daily focus history
    const currentHistVal = dailyDeepWorkHistory[currentDate] || 0;
    setDailyDeepWorkHistory((prev) => ({
      ...prev,
      [currentDate]: parseFloat((currentHistVal + hours).toFixed(2)),
    }));

    audioSynthesizer.playSuccess();
  };

  const nextDay = () => {
    // 1. Calculate finished habits for current day d
    const todayHabits = habits[currentDate] || defaultHabitState();
    const completedCount = Object.values(todayHabits).filter(Boolean).length;

    // Save previous values for popup display if needed
    setPrevStreak(streak);

    let nextStreak = streak;

    if (completedCount > 0) {
      nextStreak = streak + 1;
      setStreak(nextStreak);
      audioSynthesizer.playStreak();
      setStreakEarnedModalOpen(true);
    } else {
      nextStreak = 0;
      setStreak(0);
      audioSynthesizer.playFailure();
      setStreakBrokenModalOpen(true);
    }

    // 2. Parse current date string YYYY-MM-DD
    const dateObj = new Date(currentDate + "T00:00:00");
    dateObj.setDate(dateObj.getDate() + 1);

    const year = dateObj.getFullYear();
    const month = String(dateObj.getMonth() + 1).padStart(2, "0");
    const day = String(dateObj.getDate()).padStart(2, "0");
    const nextDateStr = `${year}-${month}-${day}`;

    // 3. Set the date
    setCurrentDate(nextDateStr);

    // Initialize habits for next day if not exists
    if (!habits[nextDateStr]) {
      setHabits((prev) => ({
        ...prev,
        [nextDateStr]: defaultHabitState(),
      }));
    }
  };

  const addFlashcard = (question: string, answer: string) => {
    const newCard: Flashcard = {
      id: "fc_" + Date.now(),
      question,
      answer,
      easinessFactor: 2.5,
      interval: 1,
      nextReviewDate: currentDate,
      retentionLevel: "New",
    };
    setFlashcards((prev) => [newCard, ...prev]);
  };

  const reviewFlashcard = (id: string, responseQuality: "difficult" | "medium" | "easy") => {
    audioSynthesizer.playClick();
    setFlashcards((prev) =>
      prev.map((card) => {
        if (card.id !== id) return card;

        let ef = card.easinessFactor;
        if (responseQuality === "easy") ef = 2.5;
        else if (responseQuality === "medium") ef = 1.8;
        else if (responseQuality === "difficult") ef = 1.3;

        // I_n = I_{n-1} * EF
        const rawInterval = card.interval * ef;
        const nextInterval = Math.max(1, Math.round(rawInterval));

        // Calculate next review date: parse currentDate, add nextInterval days
        const dObj = new Date(currentDate + "T00:00:00");
        dObj.setDate(dObj.getDate() + nextInterval);

        const year = dObj.getFullYear();
        const month = String(dObj.getMonth() + 1).padStart(2, "0");
        const day = String(dObj.getDate()).padStart(2, "0");
        const nextRevDateStr = `${year}-${month}-${day}`;

        let retention: Flashcard["retentionLevel"] = "New";
        if (ef >= 2.2) retention = "Excellent";
        else if (ef >= 1.6) retention = "Medium";

        return {
          ...card,
          easinessFactor: ef,
          interval: nextInterval,
          nextReviewDate: nextRevDateStr,
          retentionLevel: retention,
        };
      })
    );
  };

  const deleteFlashcard = (id: string) => {
    audioSynthesizer.playClick();
    setFlashcards((prev) => prev.filter((fc) => fc.id !== id));
  };

  const setGeminiApiKey = (key: string) => {
    setGeminiApiKeyState(key);
  };

  const setTargetPhilosophy = (target: string) => {
    setTargetPhilosophyState(target);
  };

  const closeStreakModal = () => {
    audioSynthesizer.playClick();
    setStreakBrokenModalOpen(false);
    setStreakEarnedModalOpen(false);
  };

  return (
    <AppContext.Provider
      value={{
        currentDate,
        streak,
        totalDeepWork,
        habits,
        plannerBlocks,
        flashcards,
        tasks,
        dailyDeepWorkHistory,
        geminiApiKey,
        targetPhilosophy,
        activeTab,
        theme,
        streakBrokenModalOpen,
        streakEarnedModalOpen,
        prevStreak,
        setTab,
        toggleTheme,
        toggleHabit,
        addTask,
        toggleTask,
        archiveTask,
        deleteTask,
        addPlannerBlock,
        deletePlannerBlock,
        togglePlannerBlockActive,
        addDeepWorkMinutes,
        nextDay,
        addFlashcard,
        reviewFlashcard,
        deleteFlashcard,
        setGeminiApiKey,
        setTargetPhilosophy,
        closeStreakModal,
      }}
    >
      {children}
    </AppContext.Provider>
  );
};

export const useApp = () => {
  const context = useContext(AppContext);
  if (context === undefined) {
    throw new Error("useApp must be used within an AppProvider");
  }
  return context;
};
