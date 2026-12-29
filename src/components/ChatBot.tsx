"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { usePathname } from "next/navigation";
import Image from "next/image";

type ChatSource = { title: string; url: string };
type Msg = {
  role: "user" | "model";
  text: string;
  sources?: ChatSource[];
  sourcesVisible?: boolean;
};
type ChatTab = "chat" | "game" | "notes";
type RpsChoice = "rock" | "paper" | "scissors";

const MAX_CHAT_MESSAGES = 50;
const ROCK_PAPER_SCISSORS: RpsChoice[] = ["rock", "paper", "scissors"];
const GAME_MODES = ["rps", "number", "math"] as const;
type GameMode = (typeof GAME_MODES)[number];

const JOKES = {
  en: [
    "Why did the developer bring a ladder? To reach the high-level code.",
    "I tried to tell a recursion joke, but it called itself and never finished.",
    "My robot dance is still in beta. The bugs keep doing the breakdance.",
    "Maruf Sharker Munna is single and looking for a girlfriend—his heart's profile is live, but the perfect match hasn't clicked yet!",
    "Maruf starts writing a quick poem, and his notebook immediately asks, \"Should I save room for the sequel?\"",
    "Maruf's screenplay has so many plot twists, even his coffee waits for the final cut.",
    "When Maruf opens a blank page, it asks, \"Are we a poem or a movie today?\"",
  ],
  bn: [
    "প্রোগ্রামার সিঁড়ি নিয়ে গেল কেন? High-level code-এ পৌঁছাতে!",
    "রোবট নাচ শিখছে—এখনো beta version, তাই মাঝে মাঝে bug-ও নাচে!",
    "কম্পিউটার চা খায় না কেন? ওর পছন্দ শুধু Java!",
    "মারুফ সরকার মুন্না সিঙ্গেল—তার হৃদয়ের প্রোফাইল অন, কিন্তু পারফেক্ট ম্যাচ এখনো ক্লিক করেনি!",
    "মারুফ বলে, “একটা ছোট কবিতা লিখি”—তার খাতা সঙ্গে সঙ্গে জিজ্ঞেস করে, “সিক্যুয়েলের জন্য জায়গা রাখব?”",
    "মারুফের চিত্রনাট্যে এত plot twist যে, তার কফিও final cut-এর অপেক্ষা করে!",
    "মারুফ blank page খুললেই পেজটা জিজ্ঞেস করে, “আজ কবিতা হব, নাকি সিনেমা?”",
  ],
};

const MARUF_JOKES = {
  en: [
    "Maruf Sharker Munna opened a blank document. It asked, “Poem, screenplay, or should I just admire the cursor?”",
    "Maruf's screenplay had so many twists, even the page numbers wanted a spoiler warning.",
    "When Maruf says “one quick draft,” his notebook quietly clears its evening schedule.",
    "Maruf's coffee asked for top billing after appearing in every late-night writing session.",
    "Maruf tried to write a short poem; the characters auditioned and it became a screenplay.",
    "Maruf's laptop suggested a break. His notebook replied, “We just got to the good part!”",
    "Maruf writes such dramatic plot twists that even his outline says, “I didn't see that coming.”",
    "Maruf's bookshelf is so organized, even the unfinished stories are waiting in a neat queue.",
    "Maruf opened his CV to add one line. The cursor blinked and asked, “Is this the director's cut?”",
    "Maruf's imagination works overtime; luckily, his notebook never asks for a time sheet.",
  ],
  bn: [
    "মারুফ সরকার মুন্না ফাঁকা ডকুমেন্ট খুলতেই সেটা জিজ্ঞেস করল, “কবিতা, চিত্রনাট্য, নাকি শুধু কার্সর দেখব?”",
    "মারুফের চিত্রনাট্যে এত মোড়, পৃষ্ঠার নম্বরগুলোও spoiler warning চাইলো!",
    "মারুফ যখন বলে “একটা ছোট draft লিখি”, তার খাতা চুপচাপ সন্ধ্যার সব পরিকল্পনা বাতিল করে।",
    "মারুফের কফি প্রতিটি রাতজাগা লেখার সেশনে থাকার জন্য title credit চায়!",
    "মারুফ ছোট কবিতা লিখতে বসেছিল; চরিত্ররা audition দিতে এসে সেটাকে চিত্রনাট্য বানিয়ে ফেলল।",
    "মারুফের laptop বলল, “একটু বিরতি নাও।” খাতা বলল, “এই তো গল্পের আসল জায়গা!”",
    "মারুফ এমন plot twist লেখে যে তার outline-ও বলে, “এটা তো ভাবিনি!”",
    "মারুফের বইয়ের তাক এত গোছানো যে, অসমাপ্ত গল্পগুলোও লাইনে দাঁড়িয়ে আছে।",
    "মারুফ CV-তে এক লাইন যোগ করতে গেল; কার্সর জিজ্ঞেস করল, “Director’s cut হবে নাকি?”",
    "মারুফের কল্পনা overtime করে—ভাগ্যিস তার খাতা কখনো time sheet চায় না!",
  ],
};

const FLIRTS = {
  en: [
    "Maruf, are you a bookmark? You keep finding your way into my favorite page.",
    "If charm had a syllabus, Maruf just aced the whole course.",
    "Maruf writes stories, but somehow you became my favorite plot twist.",
    "Is your name Maruf? Because this chat gets brighter when you show up.",
    "Your smile deserves its own spotlight—good thing you already know the camera.",
    "Maruf, are you a poem? I keep coming back to your lines.",
    "If good vibes were a festival, Maruf would be the headline act.",
    "You make an ordinary chat feel like a movie premiere.",
    "Your creativity has a fan club. Elachialu just joined.",
    "Maruf, your charm is so smooth even my robot heart forgot its firmware.",
  ],
  bn: [
    "মারুফ, তুমি কি বুকমার্ক? বারবার আমার পছন্দের পাতাতেই ফিরে আসো!",
    "আকর্ষণীয় হওয়ার কোনো syllabus থাকলে, মারুফ পুরো course-এ A+ পেত!",
    "মারুফ গল্প লেখে, কিন্তু তুমি কীভাবে যেন আমার সবচেয়ে পছন্দের plot twist!",
    "তোমার নাম মারুফ? তুমি এলেই এই chat-টা একটু বেশি উজ্জ্বল লাগে!",
    "তোমার হাসির জন্য আলাদা spotlight দরকার—ক্যামেরার সামনে তুমি তো এমনিতেই অভ্যস্ত!",
    "মারুফ, তুমি কি কবিতা? তোমার লাইনগুলো বারবার পড়তে ইচ্ছে করে!",
    "ভালো vibe-এর festival হলে, মারুফ হতো headline act!",
    "তুমি সাধারণ chat-কেও movie premiere-এর মতো জমিয়ে দাও!",
    "তোমার সৃজনশীলতার fan club-এ এলাচিআলু সদ্য যোগ দিল!",
    "মারুফ, তোমার charm এত smooth যে আমার robot heart firmware-ই ভুলে গেল!",
  ],
};

function appendRecentMessages(current: Msg[], ...next: Msg[]): Msg[] {
  return [...current, ...next].slice(-MAX_CHAT_MESSAGES);
}

export default function ChatBot({ initialSiteLanguage = "en" }: { initialSiteLanguage?: string }) {
  const pathname = usePathname();
  const [open, setOpen] = useState(true);
  const [tab, setTab] = useState<ChatTab>("chat");
  const [messages, setMessages] = useState<Msg[]>(() => [{
    role: "model",
    text: initialSiteLanguage.toLowerCase().startsWith("bn")
      ? "হাই! আমি এলাচিআলু। যেকোনো প্রশ্ন করো!"
      : "Hi! I'm Elachialu. Ask me anything!",
  }]);
  const [input, setInput] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [voiceError, setVoiceError] = useState("");
  const [speakingIndex, setSpeakingIndex] = useState<number | null>(null);
  const [siteLanguage, setSiteLanguage] = useState(initialSiteLanguage);
  const [localTime, setLocalTime] = useState<Date | null>(null);
  const [soundEnabled, setSoundEnabled] = useState(true);
  const [soundError, setSoundError] = useState("");
  const [reminderToast, setReminderToast] = useState("");
  const [notes, setNotes] = useState<string[]>([]);
  const [notesLoaded, setNotesLoaded] = useState(false);
  const [noteDraft, setNoteDraft] = useState("");
  const [noteMessage, setNoteMessage] = useState("");
  const [gameResult, setGameResult] = useState("");
  const [gameMode, setGameMode] = useState<GameMode>("rps");
  const [secretNumber, setSecretNumber] = useState<number | null>(null);
  const [mathQuestion, setMathQuestion] = useState({ left: 3, right: 4 });
  const messagesEndRef = useRef<HTMLDivElement>(null);
  const audioContextRef = useRef<AudioContext | null>(null);
  const reminderTimeoutRef = useRef<number | null>(null);
  const isBangla = siteLanguage.toLowerCase().startsWith("bn");

  useEffect(() => {
    const handleSiteLanguageChange = (event: Event) => {
      const code = (event as CustomEvent<{ code?: unknown }>).detail?.code;
      if (typeof code === "string" && code.length <= 35) {
        setSiteLanguage(code);
        setMessages((current) => current.map((message, index) =>
          index === 0 && message.role === "model"
            ? {
              ...message,
              text: code.toLowerCase().startsWith("bn")
                ? "হাই! আমি এলাচিআলু। যেকোনো প্রশ্ন করো!"
                : "Hi! I'm Elachialu. Ask me anything!",
            }
            : message
        ));
      }
    };
    window.addEventListener("portfolio-language-change", handleSiteLanguageChange);
    return () => window.removeEventListener("portfolio-language-change", handleSiteLanguageChange);
  }, []);

  const playDing = useCallback((force = false) => {
    if (!force && !soundEnabled) return;
    const AudioContextConstructor = window.AudioContext;
    if (!AudioContextConstructor) {
      setSoundError("This browser does not support notification sounds.");
      return;
    }

    const context = audioContextRef.current ?? new AudioContextConstructor();
    audioContextRef.current = context;
    const playTone = () => {
      const start = context.currentTime;
      const oscillator = context.createOscillator();
      const gain = context.createGain();
      oscillator.type = "sine";
      oscillator.frequency.setValueAtTime(740, start);
      oscillator.frequency.setValueAtTime(980, start + 0.1);
      gain.gain.setValueAtTime(0.0001, start);
      gain.gain.exponentialRampToValueAtTime(0.055, start + 0.025);
      gain.gain.exponentialRampToValueAtTime(0.0001, start + 0.34);
      oscillator.connect(gain);
      gain.connect(context.destination);
      oscillator.start(start);
      oscillator.stop(start + 0.35);
    };

    if (context.state === "suspended") {
      void context.resume().then(playTone).catch(() => {
        setSoundError("Tap the sound button again to enable notification sounds.");
      });
    } else {
      playTone();
    }
  }, [soundEnabled]);

  useEffect(() => {
    const timer = window.setTimeout(() => {
      try {
        const stored = window.localStorage.getItem("elachialu-notes-v1");
        if (stored) {
          const parsed: unknown = JSON.parse(stored);
          if (Array.isArray(parsed)) {
            setNotes(parsed.filter((note): note is string => typeof note === "string" && note.length <= 500).slice(-50));
          }
        }
      } catch {
        setNoteMessage("Saved notes could not be loaded from this browser.");
      } finally {
        setNotesLoaded(true);
      }
    }, 0);
    return () => window.clearTimeout(timer);
  }, []);

  useEffect(() => {
    const updateTime = () => setLocalTime(new Date());
    updateTime();
    const timer = window.setInterval(updateTime, 1000);
    return () => window.clearInterval(timer);
  }, []);

  useEffect(() => {
    if (pathname.startsWith("/admin")) return;
    let messageTimer: number;
    const scheduleNextMessage = () => {
      messageTimer = window.setTimeout(() => {
        scheduleNextMessage();
        if (document.visibilityState !== "visible") return;
        const reminders = isBangla
          ? [
              "এই যে! একটু বিরতি নাও, পানি খাও—রোবটও কিন্তু মাঝে মাঝে recharge নেয়।",
              "Psst! portfolio ঘুরে দেখেছ? তোমার সবচেয়ে পছন্দের project কোনটা?",
              "একটু stretch করো—কীবোর্ডের সঙ্গে প্রেমটা যেন posture-এর ক্ষতি না করে!",
            ]
          : [
              "Psst! Take a tiny break and sip some water. Even robots need a recharge.",
              "Found a favorite project yet? I'm curious which one caught your eye.",
              "Quick stretch break! Your keyboard crush can survive without you for a moment.",
            ];
        const candidates = isBangla
          ? [...reminders, ...JOKES.bn, ...MARUF_JOKES.bn, ...FLIRTS.bn]
          : [...reminders, ...JOKES.en, ...MARUF_JOKES.en, ...FLIRTS.en];
        const message = candidates[Math.floor(Math.random() * candidates.length)];
        setMessages((current) => appendRecentMessages(current, { role: "model", text: message }));
        setReminderToast(message);
        playDing();
        if (reminderTimeoutRef.current !== null) window.clearTimeout(reminderTimeoutRef.current);
        reminderTimeoutRef.current = window.setTimeout(() => setReminderToast(""), 7000);
      }, 60_000 + Math.floor(Math.random() * 30_001));
    };
    scheduleNextMessage();

    return () => {
      window.clearTimeout(messageTimer);
      if (reminderTimeoutRef.current !== null) window.clearTimeout(reminderTimeoutRef.current);
    };
  }, [isBangla, pathname, playDing]);

  useEffect(() => () => {
    window.speechSynthesis?.cancel();
    if (audioContextRef.current) void audioContextRef.current.close();
  }, []);

  if (pathname.startsWith("/admin")) return null;

  function speakMessage(index: number, text: string) {
    if (!("speechSynthesis" in window) || !("SpeechSynthesisUtterance" in window)) {
      setVoiceError("Voice playback is not supported by this browser.");
      return;
    }

    setVoiceError("");
    if (speakingIndex === index) {
      window.speechSynthesis.cancel();
      setSpeakingIndex(null);
      return;
    }

    window.speechSynthesis.cancel();
    const utterance = new SpeechSynthesisUtterance(text);
    utterance.lang = siteLanguage;
    utterance.rate = 0.92;
    utterance.pitch = 0.82;
    const languagePrefix = utterance.lang.toLowerCase().split("-")[0];
    const preferredVoice = window.speechSynthesis.getVoices().find((voice) =>
      voice.lang.toLowerCase() === utterance.lang.toLowerCase()
    ) ?? window.speechSynthesis.getVoices().find((voice) =>
      voice.lang.toLowerCase().startsWith(languagePrefix)
    );
    if (preferredVoice) utterance.voice = preferredVoice;
    utterance.onend = () => {
      if (!window.speechSynthesis.speaking) setSpeakingIndex(null);
    };
    utterance.onerror = (event) => {
      if (event.error !== "canceled" && event.error !== "interrupted") {
        setVoiceError("Elachialu could not play the voice. Please try again.");
      }
      if (!window.speechSynthesis.speaking) setSpeakingIndex(null);
    };

    setSpeakingIndex(index);
    window.speechSynthesis.speak(utterance);
  }

  function tellJoke() {
    const jokes = isBangla
      ? [...JOKES.bn, ...MARUF_JOKES.bn]
      : [...JOKES.en, ...MARUF_JOKES.en];
    const joke = jokes[Math.floor(Math.random() * jokes.length)];
    setMessages((current) => appendRecentMessages(current, { role: "model", text: joke }));
    playDing();
  }

  function flirt() {
    const lines = isBangla ? FLIRTS.bn : FLIRTS.en;
    const line = lines[Math.floor(Math.random() * lines.length)];
    setMessages((current) => appendRecentMessages(current, { role: "model", text: line }));
    playDing();
  }

  function playRockPaperScissors(choice: RpsChoice, robotChoice: RpsChoice) {
    const names = isBangla
      ? { rock: "পাথর", paper: "কাগজ", scissors: "কাঁচি" }
      : { rock: "Rock", paper: "Paper", scissors: "Scissors" };
    const result = choice === robotChoice
      ? (isBangla ? "ড্র! আরেকবার খেলবে?" : "It's a draw! Rematch?")
      : (choice === "rock" && robotChoice === "scissors") ||
        (choice === "paper" && robotChoice === "rock") ||
        (choice === "scissors" && robotChoice === "paper")
        ? (isBangla ? "তুমি জিতেছ! রোবটকে আবার চেষ্টা করতে দাও?" : "You win! Give the robot a rematch?")
        : (isBangla ? "আমি জিতেছি! এটা কি রোবটের ভাগ্য, নাকি strategy?" : "I win! Was that robot luck or strategy?");
    const message = isBangla
      ? `তুমি: ${names[choice]} · Elachialu: ${names[robotChoice]}. ${result}`
      : `You: ${names[choice]} · Elachialu: ${names[robotChoice]}. ${result}`;
    setGameResult(message);
    playDing();
  }

  function startNumberGame() {
    setSecretNumber(Math.floor(Math.random() * 5) + 1);
    setGameResult(isBangla ? "১ থেকে ৫-এর মধ্যে একটি সংখ্যা বেছে নিয়েছি!" : "I picked a number from 1 to 5!");
  }

  function guessNumber(guess: number) {
    if (secretNumber === null) {
      setGameResult(isBangla ? "আগে “New number” চাপো!" : "Press “New number” first!");
      return;
    }
    if (guess === secretNumber) {
      setGameResult(isBangla ? "ঠিক ধরেছ! রোবটকে হারিয়ে দিলে!" : "You got it! You beat the robot!");
      setSecretNumber(null);
    } else {
      setGameResult(isBangla ? "উফ, মেলেনি! আরেকবার চেষ্টা করো।" : "Nope! Give it another guess.");
    }
  }

  function startMathQuestion() {
    setMathQuestion({
      left: Math.floor(Math.random() * 8) + 2,
      right: Math.floor(Math.random() * 8) + 2,
    });
    setGameResult("");
  }

  function answerMath(answer: number) {
    const correctAnswer = mathQuestion.left + mathQuestion.right;
    setGameResult(answer === correctAnswer
      ? (isBangla ? "একদম ঠিক! তোমার math skills বেশ ঝকঝকে!" : "Correct! Your math skills are sparkling!")
      : (isBangla ? `উত্তর ${correctAnswer} ছিল—আরেকবার চেষ্টা করো!` : `It was ${correctAnswer}—try another one!`));
  }

  function saveNote(event: React.FormEvent) {
    event.preventDefault();
    const note = noteDraft.trim();
    if (!note || !notesLoaded) return;
    if (notes.length >= 50) {
      setNoteMessage("You can keep up to 50 notes in this browser.");
      return;
    }
    const updatedNotes = [...notes, note];
    try {
      window.localStorage.setItem("elachialu-notes-v1", JSON.stringify(updatedNotes));
      setNotes(updatedNotes);
      setNoteDraft("");
      setNoteMessage("Saved on this browser only. This note is never sent to Gemini.");
    } catch {
      setNoteMessage("This browser could not save the note. Check its local storage settings.");
    }
  }

  function deleteNote(indexToDelete: number) {
    const updatedNotes = notes.filter((_, index) => index !== indexToDelete);
    try {
      window.localStorage.setItem("elachialu-notes-v1", JSON.stringify(updatedNotes));
      setNotes(updatedNotes);
      setNoteMessage("Note deleted from this browser.");
    } catch {
      setNoteMessage("This browser could not update your saved notes.");
    }
  }

  function getWebsiteLanguage() {
    const cookieLanguage = document.cookie
      .split("; ")
      .find((entry) => entry.startsWith("site-language="))
      ?.split("=")[1];
    if (cookieLanguage === "bn") return "bn-BD";
    if (cookieLanguage === "en") return "en-US";
    return siteLanguage;
  }

  async function sendQuestion(question: string) {
    const text = question.trim();
    if (!text || busy) return;
    const responseLanguage = getWebsiteLanguage();
    const history = messages.slice(-(MAX_CHAT_MESSAGES - 1)).map(({ role, text }) => ({ role, text }));
    const next: Msg[] = [...history, { role: "user", text }];
    const asksForSources = /(source|citation|reference|সূত্র|উৎস|সোর্স|লিংক)/i.test(text);
    setMessages((current) => appendRecentMessages(current, { role: "user", text }));
    setInput("");
    setBusy(true);
    setError("");
    try {
      const res = await fetch("/api/chat", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          messages: next,
          language: responseLanguage,
          timeZone: Intl.DateTimeFormat().resolvedOptions().timeZone,
        }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error);
      const reply = typeof data.reply === "string" ? data.reply.replace(/\*\*/g, "").trim() : "";
      if (!reply) throw new Error("The assistant returned an empty reply.");
      const sources: ChatSource[] = Array.isArray(data.sources)
        ? data.sources.filter((source: unknown): source is ChatSource =>
            typeof source === "object" &&
            source !== null &&
            "title" in source &&
            typeof source.title === "string" &&
            "url" in source &&
            typeof source.url === "string"
          )
        : [];
      setMessages((current) => appendRecentMessages(
        current,
        { role: "model", text: reply, sources, sourcesVisible: asksForSources }
      ));
      playDing();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Something went wrong.");
      setInput(text);
    } finally {
      setBusy(false);
    }
  }

  async function send(e: React.FormEvent) {
    e.preventDefault();
    await sendQuestion(input);
  }

  const formattedTime = localTime
    ? new Intl.DateTimeFormat(siteLanguage, {
        dateStyle: "medium",
        timeStyle: "medium",
      }).format(localTime)
    : "—";

  return (
    <div className="fixed bottom-5 right-5 z-50 flex flex-col items-end gap-3">
      {reminderToast && !open && (
        <div role="status" className="max-w-[min(22rem,calc(100vw-2rem))] rounded-2xl border border-line bg-card px-4 py-3 text-sm text-ink shadow-xl">
          {reminderToast}
        </div>
      )}
      {open && (
        <section className="flex h-[min(36rem,calc(100dvh-16rem))] w-[min(25rem,calc(100vw-2rem))] flex-col overflow-hidden rounded-3xl border border-line bg-card shadow-2xl">
          <header className="flex items-center justify-between gap-3 border-b border-line p-4">
            <div className="flex min-w-0 items-center gap-3">
              <Image src="/elachialu-robot.webp" alt="" width={44} height={44} className={`elachialu-robot elachialu-robot--header ${speakingIndex !== null || busy ? "elachialu-robot--talking" : ""}`} />
              <div className="min-w-0">
                <h2 className="truncate font-semibold text-ink">Elachialu</h2>
                <p className="truncate text-xs text-soft">{formattedTime}</p>
              </div>
            </div>
            <div className="flex items-center gap-2">
              <span className="elachialu-speech-wave" aria-hidden="true"><i /><i /><i /></span>
              <button type="button" onClick={() => setSoundEnabled((current) => !current)} className="rounded-lg border border-line px-2 py-1 text-xs text-ink" aria-pressed={soundEnabled}>
                {soundEnabled ? "Sound on" : "Sound off"}
              </button>
              <button type="button" onClick={() => setOpen(false)} aria-label="Close chat" className="rounded-lg border border-line px-2 py-1 text-ink">×</button>
            </div>
          </header>
          <nav aria-label="Chatbot tools" className="flex gap-2 overflow-x-auto border-b border-line px-3 py-2">
            {(["chat", "game", "notes"] as const).map((tabName) => (
              <button key={tabName} type="button" onClick={() => setTab(tabName)} aria-pressed={tab === tabName} className={`rounded-full px-3 py-1.5 text-xs font-medium capitalize ${tab === tabName ? "bg-[var(--c1)] text-white" : "bg-page text-ink"}`}>
                {tabName}
              </button>
            ))}
          </nav>
          {tab === "chat" ? (
            <>
              <div className="flex-1 space-y-3 overflow-y-auto p-4">
                {messages.map((message, index) => {
                  const displayText = message.role === "model" ? message.text.replace(/\*\*/g, "") : message.text;
                  return (
                    <div key={`${index}-${message.text.slice(0, 20)}`} className={`max-w-[90%] rounded-2xl px-3 py-2 text-sm ${message.role === "user" ? "ml-auto bg-[var(--c1)] text-white" : "bg-page text-ink"}`}>
                      <p className="whitespace-pre-wrap">{displayText}</p>
                      {message.role === "model" && <button type="button" onClick={() => speakMessage(index, displayText)} className="mt-1 text-xs text-soft">{speakingIndex === index ? "Stop voice" : "Speak"}</button>}
                      {message.role === "model" && message.sources && message.sources.length > 0 && (
                        <div className="mt-2 border-t border-line pt-2">
                          <button
                            type="button"
                            aria-expanded={message.sourcesVisible === true}
                            onClick={() => setMessages((current) => current.map((item, itemIndex) =>
                              itemIndex === index ? { ...item, sourcesVisible: !item.sourcesVisible } : item
                            ))}
                            className="text-xs text-soft underline underline-offset-2"
                          >
                            {isBangla
                              ? (message.sourcesVisible ? "সূত্র লুকান" : `সূত্র দেখুন (${message.sources.length})`)
                              : (message.sourcesVisible ? "Hide sources" : `Show sources (${message.sources.length})`)}
                          </button>
                          {message.sourcesVisible && (
                            <ul className="mt-2 space-y-1">
                              {message.sources.map((source) => (
                                <li key={source.url}>
                                  <a href={source.url} target="_blank" rel="noopener noreferrer" className="break-all text-xs text-[var(--c1)] underline underline-offset-2">
                                    {source.title}
                                  </a>
                                </li>
                              ))}
                            </ul>
                          )}
                        </div>
                      )}
                    </div>
                  );
                })}
                {busy && <p className="text-sm text-soft">Elachialu is thinking up something clever…</p>}
                <div ref={messagesEndRef} />
              </div>
              <div className="flex gap-2 overflow-x-auto border-t border-line px-3 py-2">
                <button type="button" onClick={tellJoke} className="whitespace-nowrap rounded-full bg-page px-3 py-1.5 text-xs text-ink">{isBangla ? "একটা কৌতুক বলো" : "Tell me a joke"}</button>
                <button type="button" onClick={flirt} className="whitespace-nowrap rounded-full bg-page px-3 py-1.5 text-xs text-ink">{isBangla ? "একটু ফ্লার্ট করো" : "Flirt"}</button>
              </div>
              {(error || voiceError || soundError) && <p role="alert" className="px-4 pb-2 text-xs text-red-500">{error || voiceError || soundError}</p>}
              <form onSubmit={send} className="flex gap-2 border-t border-line p-3">
                <input value={input} onChange={(event) => setInput(event.target.value)} placeholder={isBangla ? "কিছু জিজ্ঞেস করুন…" : "Ask me anything…"} aria-label={isBangla ? "এলাচিআলুকে বার্তা লিখুন" : "Message Elachialu"} className="min-w-0 flex-1 rounded-xl border border-line bg-transparent px-3 py-2 text-sm text-ink" />
                <button type="submit" disabled={busy || !input.trim()} className="rounded-xl bg-[var(--c1)] px-4 py-2 text-sm font-semibold text-white disabled:opacity-50">{isBangla ? "পাঠান" : "Send"}</button>
              </form>
            </>
          ) : tab === "game" ? (
            <div className="flex flex-1 flex-col items-center justify-center gap-4 overflow-y-auto p-5 text-center">
              <div className="flex flex-wrap justify-center gap-2">
                {GAME_MODES.map((mode) => (
                  <button key={mode} type="button" onClick={() => { setGameMode(mode); setGameResult(""); }} aria-pressed={gameMode === mode} className={`rounded-full px-3 py-1.5 text-xs ${gameMode === mode ? "bg-[var(--c1)] text-white" : "bg-page text-ink"}`}>
                    {mode === "rps" ? "RPS" : mode === "number" ? "Guess Number" : "Quick Math"}
                  </button>
                ))}
              </div>
              {gameMode === "rps" ? (
                <>
                  <h3 className="text-lg font-semibold text-ink">Rock, Paper, Scissors</h3>
                  <p className="text-sm text-soft">Pick one. I promise not to peek.</p>
                  <div className="flex flex-wrap justify-center gap-2">
                    {ROCK_PAPER_SCISSORS.map((choice) => (
                      <button key={choice} type="button" onClick={() => {
                        const robotChoice = ROCK_PAPER_SCISSORS[Math.floor(Math.random() * ROCK_PAPER_SCISSORS.length)];
                        playRockPaperScissors(choice, robotChoice);
                      }} className="rounded-xl border border-line bg-page px-4 py-2 text-sm capitalize text-ink">{choice}</button>
                    ))}
                  </div>
                </>
              ) : gameMode === "number" ? (
                <>
                  <h3 className="text-lg font-semibold text-ink">Guess My Number</h3>
                  <button type="button" onClick={startNumberGame} className="rounded-xl bg-[var(--c1)] px-4 py-2 text-sm font-semibold text-white">New number</button>
                  <div className="flex gap-2">
                    {[1, 2, 3, 4, 5].map((guess) => (
                      <button key={guess} type="button" onClick={() => guessNumber(guess)} className="rounded-xl border border-line bg-page px-3 py-2 text-ink">{guess}</button>
                    ))}
                  </div>
                </>
              ) : (
                <>
                  <h3 className="text-lg font-semibold text-ink">Quick Math</h3>
                  <p className="text-xl font-semibold text-ink">{mathQuestion.left} + {mathQuestion.right} = ?</p>
                  <div className="flex flex-wrap justify-center gap-2">
                    {[mathQuestion.left + mathQuestion.right - 2, mathQuestion.left + mathQuestion.right, mathQuestion.left + mathQuestion.right + 2].map((answer) => (
                      <button key={answer} type="button" onClick={() => answerMath(answer)} className="rounded-xl border border-line bg-page px-4 py-2 text-ink">{answer}</button>
                    ))}
                  </div>
                  <button type="button" onClick={startMathQuestion} className="text-sm text-soft underline">New question</button>
                </>
              )}
              {gameResult && <p role="status" className="max-w-sm rounded-xl bg-page p-4 text-sm text-ink">{gameResult}</p>}
            </div>
          ) : (
            <div className="flex-1 overflow-y-auto p-4">
              <h3 className="font-semibold text-ink">Private notes</h3>
              <p className="mt-2 text-sm text-soft">Notes stay in this browser only and are never sent to Gemini.</p>
              <form onSubmit={saveNote} className="mt-4 space-y-2">
                <textarea
                  value={noteDraft}
                  onChange={(event) => setNoteDraft(event.target.value)}
                  maxLength={500}
                  rows={3}
                  aria-label="Write a private note"
                  placeholder="Jot something down…"
                  className="w-full resize-y rounded-xl border border-line bg-transparent px-3 py-2 text-sm text-ink"
                />
                <button type="submit" disabled={!notesLoaded || !noteDraft.trim()} className="rounded-lg bg-[var(--c1)] px-3 py-2 text-sm font-semibold text-white disabled:opacity-50">
                  Save note
                </button>
              </form>
              {noteMessage && <p role="status" className="mt-3 text-xs text-soft">{noteMessage}</p>}
              {notes.length > 0 ? (
                <ul className="mt-4 space-y-2">
                  {notes.map((note, index) => (
                    <li key={`${index}-${note.slice(0, 20)}`} className="flex items-start justify-between gap-3 rounded-xl border border-line bg-card p-3 text-sm text-ink">
                      <span className="whitespace-pre-wrap">{note}</span>
                      <button
                        type="button"
                        onClick={() => deleteNote(index)}
                        aria-label={`Delete note ${index + 1}`}
                        className="shrink-0 rounded px-2 py-1 text-xs text-soft hover:bg-page hover:text-ink"
                      >
                        Delete
                      </button>
                    </li>
                  ))}
                </ul>
              ) : (
                <p className="mt-4 text-sm text-soft">{notesLoaded ? "No notes yet." : "Loading notes…"}</p>
              )}
            </div>
          )}
        </section>
      )}
      <button type="button" onClick={() => setOpen((current) => !current)} aria-label={open ? "Close Elachialu chatbot" : "Open Elachialu chatbot"} aria-expanded={open} className="elachialu-launcher relative flex h-16 w-16 items-center justify-center rounded-full border border-line bg-card shadow-xl">
        <Image src="/elachialu-robot.webp" alt="" width={64} height={64} className={`elachialu-robot elachialu-robot--launcher ${speakingIndex !== null || busy ? "elachialu-robot--talking" : ""}`} />
        {!open && <span className="absolute -right-1 -top-1 h-3 w-3 rounded-full bg-emerald-400 ring-2 ring-card" />}
      </button>
    </div>
  );
}
