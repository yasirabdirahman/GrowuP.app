"use client";

import React, { useState, useEffect, useRef } from "react";
import { useApp, Flashcard } from "@/context/AppContext";
import { Sparkles, Send, Key, Target, Check, RefreshCw, AlertCircle, HelpCircle, Eye, EyeOff, BrainCircuit, Trash2 } from "lucide-react";
import { audioSynthesizer } from "@/utils/audio";

interface ChatMessage {
  sender: "user" | "coach";
  text: string;
}

export const AiCoach: React.FC = () => {
  const {
    currentDate,
    flashcards,
    geminiApiKey,
    targetPhilosophy,
    addFlashcard,
    reviewFlashcard,
    deleteFlashcard,
    setGeminiApiKey,
    setTargetPhilosophy,
  } = useApp();

  // Chat tab & Spaced Repetition tab state
  const [activeSubTab, setActiveSubTab] = useState<"chat" | "cards">("chat");

  // Chat States
  const [messages, setMessages] = useState<ChatMessage[]>([
    {
      sender: "coach",
      text: "Asc! Waxaan ahay macalinkaaga GrowUp. Waxaan kugu caawin karaa barashada maadooyinka, xifdiga Qur'aanka, active recall, iyo maareynta waqtiga. Maxaynu baranaa maanta? (Baro wax cusub si aan kuugu abuuro Flashcards!).",
    },
  ]);
  const [inputText, setInputText] = useState("");
  const [isTyping, setIsTyping] = useState(false);
  const [showSettings, setShowSettings] = useState(false);

  // Settings states
  const [tempKey, setTempKey] = useState(geminiApiKey);
  const [tempTarget, setTempTarget] = useState(targetPhilosophy);

  // Flashcards States
  const [selectedCategory, setSelectedCategory] = useState<"all" | "due" | "new" | "medium" | "excellent">("due");
  const [flippedCardId, setFlippedCardId] = useState<string | null>(null);

  const messagesEndRef = useRef<HTMLDivElement>(null);

  // Auto-scroll chat
  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages]);

  // Sync settings inputs when loaded from context
  useEffect(() => {
    setTempKey(geminiApiKey);
    setTempTarget(targetPhilosophy);
  }, [geminiApiKey, targetPhilosophy]);

  // Spaced Repetition Filtering
  const filteredCards = React.useMemo(() => {
    return flashcards.filter((card) => {
      if (selectedCategory === "all") return true;
      if (selectedCategory === "new") return card.retentionLevel === "New";
      if (selectedCategory === "medium") return card.retentionLevel === "Medium";
      if (selectedCategory === "excellent") return card.retentionLevel === "Excellent";
      if (selectedCategory === "due") {
        // Due if nextReviewDate <= currentDate
        return card.nextReviewDate <= currentDate;
      }
      return true;
    });
  }, [flashcards, selectedCategory, currentDate]);

  const handleSaveSettings = (e: React.FormEvent) => {
    e.preventDefault();
    audioSynthesizer.playClick();
    setGeminiApiKey(tempKey);
    setTargetPhilosophy(tempTarget);
    setShowSettings(false);
  };

  // Chat Send Logic
  const handleSendMessage = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!inputText.trim()) return;

    audioSynthesizer.playClick();
    const userMsg = inputText.trim();
    setMessages((prev) => [...prev, { sender: "user", text: userMsg }]);
    setInputText("");
    setIsTyping(true);

    try {
      if (geminiApiKey) {
        // Live Gemini API call
        await handleGeminiApiCall(userMsg);
      } else {
        // Local Somalish simulation
        setTimeout(() => {
          handleSimulatedResponse(userMsg);
        }, 1500);
      }
    } catch (err) {
      console.error(err);
      setIsTyping(false);
      setMessages((prev) => [
        ...prev,
        {
          sender: "coach",
          text: "Waan ka xumahay, cilad ayaa dhacday markii aan la xiriirayay maskaxda AI. Fadlan hubi API key-gaaga ama iskuday mar kale.",
        },
      ]);
    }
  };

  // Call Live Gemini API
  const handleGeminiApiCall = async (userPrompt: string) => {
    try {
      const systemInstruction = `You are an encouraging, Somalish-speaking academic mentor and productivity coach for a student using the GrowUp app.
Your tone is highly motivational, using terms like "Masha Allah", "Aad u fiican", "Waxqabad", "Bilic".
Help the student with study planning, active recall, memorization (Xifdi), and explaining complex academic or coding subjects.
Student's ultimate target (Hadaf): "${targetPhilosophy || "Not set yet"}".
Simulated Current Date: "${currentDate}".

CRITICAL INSTRUCTION: Whenever you explain a core concept, fact, or definition, you MUST automatically append a flashcard format at the very end of your response so the system can parse it and add it to the student's deck.
Format exactly:
[CARD: Question | Answer]
Example:
[CARD: Waa maxay Active Recall? | Waa farsamo firfircoon oo naftaada lagu imtixaanayo halkii laga akhrin lahaa qoraal.]
Ensure the question and answer are short, clear, and relevant. Only generate 1 card per response.`;

      // Next.js client-side Gemini fetch
      const response = await fetch(
        `https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash:generateContent?key=${geminiApiKey}`,
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify({
            contents: [
              {
                role: "user",
                parts: [
                  { text: `${systemInstruction}\n\nStudent message: ${userPrompt}` }
                ],
              },
            ],
          }),
        }
      );

      if (!response.ok) {
        throw new Error("Failed to contact Gemini endpoint");
      }

      const data = await response.json();
      const rawText = data?.candidates?.[0]?.content?.parts?.[0]?.text || "Muu jirin jawaab faahfaahsan.";
      
      processCoachResponse(rawText);
    } catch (err) {
      console.warn("Gemini call failed, falling back to simulated response.", err);
      handleSimulatedResponse(userPrompt);
    }
  };

  // Local Simulated Somalish Study Coach Responses
  const handleSimulatedResponse = (userMsg: string) => {
    setIsTyping(false);
    const msg = userMsg.toLowerCase();
    let responseText = "";
    let question = "";
    let answer = "";

    if (msg.includes("hello") || msg.includes("asc") || msg.includes("hi") || msg.includes("baro")) {
      responseText = `Asc! Aad baan ugu faraxsanahay in aan kula shaqeeyo maanta. Hadafkaagu waa: "${targetPhilosophy || "Inaad noqoto arday guulaysta"}". Aynu wax wada akhrino ama aan kuu sharxo mawduuc adag!`;
      question = "Waa maxay ujeedada GrowUp?";
      answer = "In ay isku xirto bilicda naqshada (Bilic) iyo waxqabadka sare (Waxqabad) si ardaydu u helaan dhiirigelin.";
    } else if (msg.includes("qur") || msg.includes("xifdi") || msg.includes("diin")) {
      responseText = `Masha Allah! Barashada Qur'aanka iyo Xifdigu waa iftiinka noloshaada. Talo: Markaad xifdinayso aayad cusub, ku celceli 5 jeer adoo eegaya, ka dibna 10 jeer adoo xafidaya (Active Recall).`;
      question = "Waa maxay habka ugu fiican ee loo xafido aayad cusub?";
      answer = "Ku celcelinta firfircoon ee maskaxda (Active Recall) adoo buugga xiraya oo ku soo saaraya cod dheer.";
    } else if (msg.includes("code") || msg.includes("react") || msg.includes("html") || msg.includes("next") || msg.includes("js")) {
      responseText = `Aad u fiican! Farsamada coding-ka waxay u baahan tahay xirfad iyo tababar maalinle ah. Hubi inaad samayso 'Coding Practice' habit-ka maanta. Haddii aad Next.js baranayso, xusuusnow in Server Components ay ku shaqeeyaan server-ka, Client Components-na browser-ka.`;
      question = "Maxay ku kala duwan yihiin Next.js Server & Client Components?";
      answer = "Server Components waxay ku render-garoobaan server-ka (e.g. database access), Client Components-na browser-ka (e.g. interactive hooks).";
    } else if (msg.includes("active recall") || msg.includes("recall") || msg.includes("xusuus")) {
      responseText = `Active Recall waa furaha xusuusta fog. Halkii aad marar badan akhrin lahayd isla bogga, isweydii su'aalo oo naftaada ka jawaab adoon eegin buugga.`;
      question = "Waa maxay Active Recall su'aal ahaan?";
      answer = "Waa farsamada wax-barasho ee ku salaysan in maskaxda lagu qasbo inay macluumaadka si firfircoon u soo saarto halkii ay si dadban u akhrin lahayd.";
    } else {
      responseText = `Masha Allah! Aad u fiican. Qoraalkan waa mid xiiso leh. Aynu u samayno flashcard si aad hadhow ugu celceliso:`;
      question = `Waa maxay nuxurka: "${userMsg.slice(0, 30)}..."?`;
      answer = "Waa mawduuc muhiim u ah aqoontaada oo u baahan ku celcelin joogto ah si aad u xafido.";
    }

    const fullResponse = `${responseText}\n\n[CARD: ${question} | ${answer}]`;
    processCoachResponse(fullResponse);
  };

  // Common parsing and card creation logic
  const processCoachResponse = (text: string) => {
    setIsTyping(false);
    
    // Parse Card
    const cardRegex = /\[CARD:\s*([^|]+)\s*\|\s*([^\]]+)\]/i;
    const match = text.match(cardRegex);

    let cleanText = text;
    if (match) {
      const question = match[1].trim();
      const answer = match[2].trim();
      
      // Remove the card block from visible chat
      cleanText = text.replace(cardRegex, "").trim();

      // Add to context flashcards
      addFlashcard(question, answer);
      
      // Notification sound
      audioSynthesizer.playSuccess();
      
      // Inject alert message in chat bubbles
      setMessages((prev) => [
        ...prev,
        { sender: "coach", text: cleanText },
        { sender: "coach", text: `💡 Flashcard cusub ayaa lagu daray sanduuqaaga! ("${question}")` },
      ]);
    } else {
      setMessages((prev) => [...prev, { sender: "coach", text: cleanText }]);
    }
  };

  // Spaced Repetition action
  const handleRateCard = (cardId: string, quality: "difficult" | "medium" | "easy") => {
    reviewFlashcard(cardId, quality);
    setFlippedCardId(null);
  };

  return (
    <div className="glass-panel p-6 flex flex-col justify-between h-full relative overflow-hidden focus-glow-purple">
      {/* Header & Sub-Tabs */}
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-3 mb-4 select-none">
        <div>
          <h2 className="text-lg font-bold tracking-wide flex items-center gap-1.5">
            <BrainCircuit className="w-5 h-5 text-purple-400" />
            AI Coach & Recall
          </h2>
          <p className="text-xs text-zinc-500 font-medium">Bilic Cognitive Engine</p>
        </div>

        <div className="flex gap-1.5 bg-black/20 dark:bg-black/35 rounded-lg p-0.5 border border-white/5 w-full sm:w-auto">
          <button
            onClick={() => {
              audioSynthesizer.playClick();
              setActiveSubTab("chat");
            }}
            className={`flex-1 sm:flex-initial px-3 py-1 text-xs font-bold rounded uppercase tracking-wider transition-all ${
              activeSubTab === "chat" ? "bg-purple-500/20 text-purple-400 border border-purple-500/20" : "text-zinc-500"
            }`}
          >
            Chat
          </button>
          <button
            onClick={() => {
              audioSynthesizer.playClick();
              setActiveSubTab("cards");
            }}
            className={`flex-1 sm:flex-initial px-3 py-1 text-xs font-bold rounded uppercase tracking-wider transition-all flex items-center justify-center gap-1 ${
              activeSubTab === "cards" ? "bg-purple-500/20 text-purple-400 border border-purple-500/20" : "text-zinc-500"
            }`}
          >
            Cards
            {flashcards.filter((c) => c.nextReviewDate <= currentDate).length > 0 && (
              <span className="w-2 h-2 rounded-full bg-purple-500 animate-ping" />
            )}
          </button>
        </div>

        <button
          onClick={() => {
            audioSynthesizer.playClick();
            setShowSettings(!showSettings);
          }}
          className="p-1.5 bg-white/5 hover:bg-white/10 rounded-lg text-zinc-400 hover:text-white transition-all hover-scale self-end sm:self-auto"
          title="Configure API key & target"
        >
          <Target className="w-4 h-4 text-purple-400" />
        </button>
      </div>

      {showSettings ? (
        <form onSubmit={handleSaveSettings} className="flex flex-col gap-4 justify-center flex-1 my-2 select-none">
          <h3 className="text-xs font-bold text-purple-400 uppercase tracking-widest text-center">
            Coach Settings
          </h3>
          <div className="flex flex-col gap-3">
            <div className="flex flex-col gap-1">
              <label className="text-[10px] uppercase font-bold text-zinc-500 tracking-wider">
                Gemini API Key
              </label>
              <div className="relative flex items-center">
                <input
                  type="password"
                  placeholder="Paste gemini API key (Optional)..."
                  value={tempKey}
                  onChange={(e) => setTempKey(e.target.value)}
                  className="glass-input text-xs font-semibold w-full pr-10"
                />
                <Key className="w-4 h-4 text-zinc-500 absolute right-3 pointer-events-none" />
              </div>
              <p className="text-[9px] text-zinc-500 leading-normal">
                If omitted, the coach runs in realistic client-side simulated mode.
              </p>
            </div>
            <div className="flex flex-col gap-1">
              <label className="text-[10px] uppercase font-bold text-zinc-500 tracking-wider">
                Hadafkaygu waa... (My target is...)
              </label>
              <textarea
                placeholder="E.g. In aan dhibco sare ka keeno Physics oo aan Qur'aanka xafido..."
                value={tempTarget}
                onChange={(e) => setTempTarget(e.target.value)}
                className="glass-input text-xs font-semibold h-16 resize-none"
              />
            </div>
          </div>
          <div className="flex gap-2">
            <button
              type="button"
              onClick={() => {
                audioSynthesizer.playClick();
                setShowSettings(false);
              }}
              className="flex-1 py-2 bg-white/5 hover:bg-white/10 text-xs font-bold rounded-lg border border-white/5"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="flex-1 py-2 bg-purple-500 hover:bg-purple-400 text-white text-xs font-bold rounded-lg flex items-center justify-center gap-1"
            >
              <Check className="w-3.5 h-3.5" />
              <span>Save</span>
            </button>
          </div>
        </form>
      ) : activeSubTab === "chat" ? (
        // Chat Section
        <div className="flex flex-col flex-1 justify-between h-[300px]">
          {/* Messages */}
          <div className="flex-1 overflow-y-auto mb-3 pr-1 flex flex-col gap-2.5">
            {messages.map((m, index) => (
              <div
                key={index}
                className={`max-w-[85%] rounded-2xl px-3.5 py-2 text-xs leading-relaxed ${
                  m.sender === "user"
                    ? "bg-purple-500/20 text-purple-200 border border-purple-500/20 self-end rounded-tr-none"
                    : "bg-white/5 border border-white/5 text-zinc-300 self-start rounded-tl-none"
                }`}
              >
                {m.text}
              </div>
            ))}
            {isTyping && (
              <div className="bg-white/5 border border-white/5 text-zinc-500 self-start rounded-2xl rounded-tl-none px-3.5 py-2 text-xs flex items-center gap-1 animate-pulse">
                <span>Macalinku waa fekerayaa</span>
                <span className="animate-bounce">.</span>
                <span className="animate-bounce [animation-delay:0.2s]">.</span>
                <span className="animate-bounce [animation-delay:0.4s]">.</span>
              </div>
            )}
            <div ref={messagesEndRef} />
          </div>

          {/* Form */}
          <form onSubmit={handleSendMessage} className="flex gap-2">
            <input
              type="text"
              placeholder="Ask the coach or explain a topic..."
              value={inputText}
              onChange={(e) => setInputText(e.target.value)}
              className="glass-input text-xs font-semibold flex-1"
              required
            />
            <button
              type="submit"
              disabled={isTyping}
              className="p-2.5 bg-purple-500 hover:bg-purple-400 text-white rounded-lg disabled:opacity-40 transition-all hover-scale active-shrink flex items-center justify-center shadow-lg shadow-purple-500/20"
            >
              <Send className="w-4 h-4" />
            </button>
          </form>
        </div>
      ) : (
        // Spaced Repetition Cards Section
        <div className="flex flex-col flex-1 justify-between h-[300px]">
          {/* Categories Selector */}
          <div className="flex gap-1 overflow-x-auto pb-1 mb-2.5 select-none shrink-0 scrollbar-none">
            {([
              { id: "due", label: "Due" },
              { id: "all", label: "All" },
              { id: "new", label: "New" },
              { id: "medium", label: "Med" },
              { id: "excellent", label: "Exc" },
            ] as const).map((cat) => (
              <button
                key={cat.id}
                onClick={() => {
                  audioSynthesizer.playClick();
                  setSelectedCategory(cat.id);
                  setFlippedCardId(null);
                }}
                className={`px-2.5 py-1 text-[10px] font-bold rounded-lg border uppercase tracking-wider shrink-0 transition-all ${
                  selectedCategory === cat.id
                    ? "bg-purple-500/20 text-purple-400 border-purple-500/20"
                    : "bg-white/5 border-transparent text-zinc-500 hover:text-zinc-400"
                }`}
              >
                {cat.label}
              </button>
            ))}
          </div>

          {/* Card Reader viewport */}
          <div className="flex-1 overflow-y-auto mb-2 pr-1 flex flex-col gap-2.5 justify-center items-center">
            {filteredCards.length === 0 ? (
              <div className="text-center py-8 text-xs text-zinc-500 font-medium select-none flex flex-col items-center gap-1.5">
                <AlertCircle className="w-6 h-6 text-zinc-600" />
                <span>No flashcards found in this category.</span>
              </div>
            ) : (
              <div className="w-full max-w-[280px]">
                {/* Visual Card Swiper */}
                {filteredCards.map((card, i) => {
                  // Only show the first card in the deck for focused review, or display scrolling cards
                  // Showing 1 card at a time is standard for spaced-repetition card readers!
                  if (i > 0) return null;

                  const isFlipped = flippedCardId === card.id;

                  return (
                    <div key={card.id} className="flex flex-col gap-3">
                      {/* Card Flip Container */}
                      <div
                        onClick={() => {
                          audioSynthesizer.playClick();
                          setFlippedCardId(isFlipped ? null : card.id);
                        }}
                        className={`w-full min-h-[140px] p-4 rounded-2xl border cursor-pointer flex flex-col justify-between transition-all duration-500 shadow-md ${
                          isFlipped
                            ? "bg-purple-500/10 border-purple-500/40 shadow-purple-500/10"
                            : "bg-white/5 border-white/5 hover:border-purple-500/20"
                        }`}
                      >
                        {/* Level badge */}
                        <div className="flex justify-between items-center select-none">
                          <span className="text-[9px] uppercase font-bold tracking-widest text-zinc-500">
                            Card Reader
                          </span>
                          <span
                            className={`text-[8px] uppercase font-extrabold tracking-widest px-2 py-0.5 rounded-full ${
                              card.retentionLevel === "Excellent"
                                ? "bg-teal-500/10 text-teal-400 border border-teal-500/20"
                                : card.retentionLevel === "Medium"
                                ? "bg-amber-500/10 text-amber-400 border border-amber-500/20"
                                : "bg-purple-500/10 text-purple-400 border border-purple-500/20"
                            }`}
                          >
                            {card.retentionLevel}
                          </span>
                        </div>

                        {/* Content text */}
                        <div className="my-4 text-center">
                          <p className="text-xs font-bold leading-relaxed text-white">
                            {isFlipped ? card.answer : card.question}
                          </p>
                        </div>

                        {/* Card footer advice */}
                        <div className="flex justify-between items-center text-[9px] text-zinc-500 font-bold select-none">
                          <span>Review: {card.nextReviewDate}</span>
                          <span className="flex items-center gap-1 text-purple-400">
                            {isFlipped ? <EyeOff className="w-3 h-3" /> : <Eye className="w-3 h-3" />}
                            {isFlipped ? "Show Q" : "Reveal Answer"}
                          </span>
                        </div>
                      </div>

                      {/* Score Actions (shown when flipped) */}
                      {isFlipped && (
                        <div className="flex gap-1.5 select-none">
                          <button
                            onClick={() => handleRateCard(card.id, "difficult")}
                            className="flex-1 py-1.5 bg-red-500/10 hover:bg-red-500/20 text-red-400 text-[10px] font-bold rounded-lg border border-red-500/25 transition-all"
                            title="Difficult: Reset recall interval"
                          >
                            Difficult
                          </button>
                          <button
                            onClick={() => handleRateCard(card.id, "medium")}
                            className="flex-1 py-1.5 bg-amber-500/10 hover:bg-amber-500/20 text-amber-400 text-[10px] font-bold rounded-lg border border-amber-500/25 transition-all"
                            title="Good: Moderate recall increment"
                          >
                            Good
                          </button>
                          <button
                            onClick={() => handleRateCard(card.id, "easy")}
                            className="flex-1 py-1.5 bg-teal-500/10 hover:bg-teal-500/20 text-teal-400 text-[10px] font-bold rounded-lg border border-teal-500/25 transition-all"
                            title="Easy: Max retention interval increment"
                          >
                            Excellent
                          </button>
                        </div>
                      )}

                      {/* Delete card */}
                      <button
                        onClick={() => deleteFlashcard(card.id)}
                        className="self-center flex items-center gap-1 text-[9px] text-red-500/60 hover:text-red-400 font-bold py-1 px-2 hover:bg-red-500/10 rounded-lg transition-all"
                        title="Delete flashcard"
                      >
                        <Trash2 className="w-3 h-3" />
                        <span>Delete Card</span>
                      </button>
                    </div>
                  );
                })}
              </div>
            )}
          </div>

          {/* Cards count tracker */}
          <div className="text-[9px] text-zinc-500 font-bold uppercase tracking-wider text-center select-none shrink-0 pt-1.5 border-t border-white/5">
            Total Deck: {flashcards.length} Cards • Due Today:{" "}
            {flashcards.filter((c) => c.nextReviewDate <= currentDate).length}
          </div>
        </div>
      )}
    </div>
  );
};
