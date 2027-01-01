"use client";

import { useEffect, useRef, useState } from "react";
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
type GameMode = "tictactoe" | "rps" | "number" | "math";

const MAX_CHAT_MESSAGES = 50;
const ROCK_PAPER_SCISSORS: RpsChoice[] = ["rock", "paper", "scissors"];
const GAME_MODES: GameMode[] = ["tictactoe", "rps", "number", "math"];
const TIC_TAC_TOE_LINES = [
  [0, 1, 2], [3, 4, 5], [6, 7, 8],
  [0, 3, 6], [1, 4, 7], [2, 5, 8],
  [0, 4, 8], [2, 4, 6],
] as const;
const QUICK_QUESTIONS = {
  en: [
    {
      question: "Who is Maruf Sharker Munna?",
      answer: "Maruf Sharker Munna is a Bangladeshi writer, poet, screenwriter, and CSE student majoring in Data Science at the University of Liberal Arts Bangladesh (ULAB). His interests span software, AI, and creative storytelling.",
      followUps: ["What are his skills and experience?", "What projects has he worked on?", "Tell me about his writing and films."],
    },
    {
      question: "What are his skills and experience?",
      answer: "His skills include Python, PHP, JavaScript, HTML, CSS, C, C++, SQL, machine learning, deep learning, NLP, and data analysis. He has built web projects and AI research prototypes, and also works in filmmaking, scriptwriting, and video editing.",
      followUps: ["What projects has he worked on?", "Who is Maruf Sharker Munna?", "Tell me about his writing and films."],
    },
    {
      question: "What projects has he worked on?",
      answer: "His projects include MediXon, a medical-resource sharing web app; The Daily Stellar, an online news portal; and capstone work on AI-based jute plant disease detection and Explainable AI.",
      followUps: ["What are his skills and experience?", "Tell me about his writing and films.", "Who is Maruf Sharker Munna?"],
    },
    {
      question: "Tell me about his writing and films.",
      answer: "His books include Post Office (2024) and Cloud Maiden (2026), with Naked Mind planned for the 2027 Amar Ekushey Book Fair. His screenplays include The Invincible, Aborton, Shadow Play, Rhythm Break, Gamer, and The Elder Daughter. His short films have received festival selections and other recognitions.",
      followUps: ["Who is Maruf Sharker Munna?", "What projects has he worked on?", "What are his skills and experience?"],
    },
  ],
  bn: [
    {
      question: "মারুফ শার্কার মুন্না কে?",
      answer: "মারুফ শার্কার মুন্না বাংলাদেশের একজন লেখক, কবি, চিত্রনাট্যকার এবং ইউনিভার্সিটি অব লিবারেল আর্টস বাংলাদেশে (ULAB) Data Science-এ major-সহ CSE শিক্ষার্থী। প্রযুক্তি, AI ও সৃজনশীল গল্প বলা তার আগ্রহের ক্ষেত্র।",
      followUps: ["তার দক্ষতা ও অভিজ্ঞতা কী?", "তার উল্লেখযোগ্য প্রজেক্ট কোনগুলো?", "তার লেখা ও চলচ্চিত্র সম্পর্কে বলো।"],
    },
    {
      question: "তার দক্ষতা ও অভিজ্ঞতা কী?",
      answer: "তার দক্ষতার মধ্যে Python, PHP, JavaScript, HTML, CSS, C, C++, SQL, machine learning, deep learning, NLP ও data analysis আছে। তিনি web project ও AI research prototype তৈরি করেছেন; filmmaking, scriptwriting ও video editing-ও করেন।",
      followUps: ["তার উল্লেখযোগ্য প্রজেক্ট কোনগুলো?", "মারুফ শার্কার মুন্না কে?", "তার লেখা ও চলচ্চিত্র সম্পর্কে বলো।"],
    },
    {
      question: "তার উল্লেখযোগ্য প্রজেক্ট কোনগুলো?",
      answer: "তার উল্লেখযোগ্য কাজের মধ্যে আছে MediXon—medical-resource sharing web app; The Daily Stellar—online news portal; এবং AI-ভিত্তিক পাটগাছের রোগ শনাক্তকরণ ও Explainable AI নিয়ে capstone কাজ।",
      followUps: ["তার দক্ষতা ও অভিজ্ঞতা কী?", "তার লেখা ও চলচ্চিত্র সম্পর্কে বলো।", "মারুফ শার্কার মুন্না কে?"],
    },
    {
      question: "তার লেখা ও চলচ্চিত্র সম্পর্কে বলো।",
      answer: "তার বইয়ের মধ্যে আছে Post Office (২০২৪) ও Cloud Maiden (২০২৬); Naked Mind ২০২৭ সালের অমর একুশে বইমেলার জন্য পরিকল্পিত। তার screenplay-এর মধ্যে The Invincible, Aborton, Shadow Play, Rhythm Break, Gamer ও The Elder Daughter আছে। তার স্বল্পদৈর্ঘ্য চলচ্চিত্র বিভিন্ন festival selection ও স্বীকৃতি পেয়েছে।",
      followUps: ["মারুফ শার্কার মুন্না কে?", "তার উল্লেখযোগ্য প্রজেক্ট কোনগুলো?", "তার দক্ষতা ও অভিজ্ঞতা কী?"],
    },
  ],
};
const FUN_REPLIES = {
  en: {
    joke: [
      "Why did the developer bring a ladder? To reach the high-level code.",
      "I told a recursion joke. It called itself back.",
      "Maruf's screenplay has so many twists, even the coffee waits for the final cut.",
    ],
    flirt: [
      "Maruf's stories are good, but you're my favorite plot twist.",
      "This chat gets brighter when you show up.",
      "Your curiosity might be this portfolio's best feature.",
    ],
  },
  bn: {
    joke: [
      "প্রোগ্রামার সিঁড়ি নিয়ে গেল কেন? High-level code-এ পৌঁছাতে!",
      "রোবট নাচ শিখছে—bug-ও এখন নাচে!",
      "মারুফের চিত্রনাট্যে এত plot twist যে কফিও final cut-এর অপেক্ষায়!",
    ],
    flirt: [
      "মারুফ গল্প লেখে, কিন্তু তুমি তার সবচেয়ে পছন্দের পাঠক!",
      "তুমি এলে এই chat একটু বেশি উজ্জ্বল লাগে!",
      "তোমার curiosity-টাই এই portfolio-র সেরা feature!",
    ],
  },
};

function appendRecentMessages(current: Msg[], ...next: Msg[]): Msg[] {
  return [...current, ...next].slice(-MAX_CHAT_MESSAGES);
}

function getTicTacToeWinner(board: Array<"X" | "O" | null>): "X" | "O" | null {
  for (const [first, second, third] of TIC_TAC_TOE_LINES) {
    if (board[first] && board[first] === board[second] && board[first] === board[third]) {
      return board[first];
    }
  }
  return null;
}

function randomIndex(length: number): number {
  return Math.floor(Math.random() * length);
}

export default function ChatBot({ initialSiteLanguage = "en" }: { initialSiteLanguage?: string }) {
  const pathname = usePathname();
  const [open, setOpen] = useState(false);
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
  const [siteLanguage, setSiteLanguage] = useState(initialSiteLanguage);
  const [reminderToast, setReminderToast] = useState("");
  const [funToast, setFunToast] = useState("");
  const [suggestedQuestions, setSuggestedQuestions] = useState<string[]>([]);
  const [notes, setNotes] = useState<string[]>([]);
  const [notesLoaded, setNotesLoaded] = useState(false);
  const [noteDraft, setNoteDraft] = useState("");
  const [noteMessage, setNoteMessage] = useState("");
  const [gameResult, setGameResult] = useState("");
  const [gameMode, setGameMode] = useState<GameMode>("tictactoe");
  const [secretNumber, setSecretNumber] = useState<number | null>(null);
  const [mathQuestion, setMathQuestion] = useState({ left: 3, right: 4 });
  const [ticTacToeBoard, setTicTacToeBoard] = useState<Array<"X" | "O" | null>>(
    () => Array(9).fill(null)
  );
  const messagesEndRef = useRef<HTMLDivElement>(null);
  const reminderTimeoutRef = useRef<number | null>(null);
  const funToastTimeoutRef = useRef<number | null>(null);
  const isBangla = siteLanguage.toLowerCase().startsWith("bn");

  useEffect(() => {
    const handleSiteLanguageChange = (event: Event) => {
      const code = (event as CustomEvent<{ code?: unknown }>).detail?.code;
      if (typeof code !== "string" || code.length > 35) return;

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
    };

    window.addEventListener("portfolio-language-change", handleSiteLanguageChange);
    return () => window.removeEventListener("portfolio-language-change", handleSiteLanguageChange);
  }, []);

  useEffect(() => {
    let loadedNotes: string[] = [];
    let loadError = "";
    try {
      const stored = window.localStorage.getItem("elachialu-notes-v1");
      if (stored) {
        const parsed: unknown = JSON.parse(stored);
        if (Array.isArray(parsed)) {
          loadedNotes = parsed
            .filter((note): note is string => typeof note === "string" && note.length <= 500)
            .slice(-50);
        }
      }
    } catch {
      loadError = "Saved notes could not be loaded from this browser.";
    }

    const timer = window.setTimeout(() => {
      setNotes(loadedNotes);
      setNoteMessage(loadError);
      setNotesLoaded(true);
    }, 0);
    return () => window.clearTimeout(timer);
  }, []);

  useEffect(() => {
    if (pathname.startsWith("/admin") || open) return;

    let messageTimer: number;
    const scheduleNextMessage = () => {
      messageTimer = window.setTimeout(() => {
        scheduleNextMessage();
        if (document.visibilityState !== "visible") return;

        const reminders = isBangla
          ? [
              "একটু বিরতি নাও, পানি খাও—রোবটও মাঝে মাঝে recharge নেয়।",
              "পোর্টফোলিও ঘুরে দেখেছ? তোমার পছন্দের project কোনটি?",
              "একটু stretch করো—ভালো posture-ও জরুরি!",
              FUN_REPLIES.bn.joke[Math.floor(Math.random() * FUN_REPLIES.bn.joke.length)],
              FUN_REPLIES.bn.flirt[Math.floor(Math.random() * FUN_REPLIES.bn.flirt.length)],
            ]
          : [
              "Take a tiny break and sip some water. Even robots need a recharge.",
              "Found a favorite project yet? I'm curious which one caught your eye.",
              "Quick stretch break! Good posture matters too.",
              FUN_REPLIES.en.joke[Math.floor(Math.random() * FUN_REPLIES.en.joke.length)],
              FUN_REPLIES.en.flirt[Math.floor(Math.random() * FUN_REPLIES.en.flirt.length)],
            ];
        const message = reminders[Math.floor(Math.random() * reminders.length)];

        setReminderToast(message);
        try {
          const audioContext = new AudioContext();
          const oscillator = audioContext.createOscillator();
          const gain = audioContext.createGain();
          oscillator.frequency.value = 880;
          oscillator.type = "sine";
          gain.gain.setValueAtTime(0.035, audioContext.currentTime);
          gain.gain.exponentialRampToValueAtTime(0.001, audioContext.currentTime + 0.16);
          oscillator.connect(gain);
          gain.connect(audioContext.destination);
          oscillator.start();
          oscillator.stop(audioContext.currentTime + 0.16);
          window.setTimeout(() => void audioContext.close(), 250);
        } catch {
          // Browsers may block notification audio until the visitor has interacted.
        }
        if (reminderTimeoutRef.current !== null) window.clearTimeout(reminderTimeoutRef.current);
        reminderTimeoutRef.current = window.setTimeout(() => setReminderToast(""), 7000);
      }, 30_000);
    };

    scheduleNextMessage();
    return () => {
      window.clearTimeout(messageTimer);
      if (reminderTimeoutRef.current !== null) window.clearTimeout(reminderTimeoutRef.current);
    };
  }, [isBangla, open, pathname]);

  useEffect(() => {
    if (open) messagesEndRef.current?.scrollIntoView({ behavior: "smooth", block: "end" });
  }, [messages, busy, open]);

  if (pathname.startsWith("/admin")) return null;

  function getWebsiteLanguage() {
    const cookieLanguage = document.cookie
      .split("; ")
      .find((entry) => entry.startsWith("site-language="))
      ?.split("=")[1];
    if (cookieLanguage === "bn") return "bn-BD";
    if (cookieLanguage === "en") return "en-US";
    return siteLanguage;
  }

  function showFunReply(kind: "joke" | "flirt") {
    const replies = FUN_REPLIES[isBangla ? "bn" : "en"][kind];
    setFunToast(replies[Math.floor(Math.random() * replies.length)]);
    if (funToastTimeoutRef.current !== null) window.clearTimeout(funToastTimeoutRef.current);
    funToastTimeoutRef.current = window.setTimeout(() => setFunToast(""), 5000);
  }

  function playRockPaperScissors(choice: RpsChoice) {
    const robotChoice = ROCK_PAPER_SCISSORS[randomIndex(ROCK_PAPER_SCISSORS.length)];
    const names = isBangla
      ? { rock: "পাথর", paper: "কাগজ", scissors: "কাঁচি" }
      : { rock: "Rock", paper: "Paper", scissors: "Scissors" };
    const won =
      (choice === "rock" && robotChoice === "scissors") ||
      (choice === "paper" && robotChoice === "rock") ||
      (choice === "scissors" && robotChoice === "paper");
    const result = choice === robotChoice
      ? (isBangla ? "ড্র! আবার খেলবে?" : "It's a draw! Rematch?")
      : won
        ? (isBangla ? "তুমি জিতেছ!" : "You win!")
        : (isBangla ? "এবার আমি জিতেছি!" : "I win this round!");
    setGameResult(
      `${isBangla ? "তুমি" : "You"}: ${names[choice]} · Elachialu: ${names[robotChoice]}. ${result}`
    );
  }

  function startNumberGame() {
    setSecretNumber(randomIndex(5) + 1);
    setGameResult(isBangla ? "১ থেকে ৫-এর মধ্যে একটি সংখ্যা বেছে নিয়েছি!" : "I picked a number from 1 to 5!");
  }

  function guessNumber(guess: number) {
    if (secretNumber === null) {
      setGameResult(isBangla ? "আগে New number চাপো!" : "Press New number first!");
      return;
    }
    if (guess === secretNumber) {
      setGameResult(isBangla ? "ঠিক ধরেছ!" : "You got it!");
      setSecretNumber(null);
    } else {
      setGameResult(isBangla ? "মেলেনি—আবার চেষ্টা করো!" : "Not quite—try again!");
    }
  }

  function startMathQuestion() {
    setMathQuestion({
      left: randomIndex(8) + 2,
      right: randomIndex(8) + 2,
    });
    setGameResult("");
  }

  function answerMath(answer: number) {
    const correctAnswer = mathQuestion.left + mathQuestion.right;
    setGameResult(answer === correctAnswer
      ? (isBangla ? "একদম ঠিক!" : "Correct!")
      : (isBangla ? `উত্তর ${correctAnswer} ছিল—আবার চেষ্টা করো!` : `It was ${correctAnswer}—try again!`));
  }

  function playTicTacToe(index: number) {
    if (ticTacToeBoard[index] || getTicTacToeWinner(ticTacToeBoard) || ticTacToeBoard.every(Boolean)) return;

    const playerBoard = [...ticTacToeBoard];
    playerBoard[index] = "X";
    if (getTicTacToeWinner(playerBoard)) {
      setTicTacToeBoard(playerBoard);
      setGameResult(isBangla ? "দারুণ! তুমি জিতেছ!" : "Brilliant! You win!");
      return;
    }
    if (playerBoard.every(Boolean)) {
      setTicTacToeBoard(playerBoard);
      setGameResult(isBangla ? "ড্র! আরেকবার খেলবে?" : "It's a draw! Play again?");
      return;
    }

    const available = playerBoard.flatMap((cell, cellIndex) => cell ? [] : [cellIndex]);
    const findWinningMove = (mark: "X" | "O") => available.find((move) => {
      const candidate = [...playerBoard];
      candidate[move] = mark;
      return getTicTacToeWinner(candidate) === mark;
    });
    const robotMove = findWinningMove("O") ?? findWinningMove("X") ?? available[randomIndex(available.length)];
    const nextBoard = [...playerBoard];
    nextBoard[robotMove] = "O";
    setTicTacToeBoard(nextBoard);

    const winner = getTicTacToeWinner(nextBoard);
    setGameResult(winner
      ? (isBangla ? "এলাচিআলু এই রাউন্ডে জিতেছে!" : "Elachialu wins this round!")
      : nextBoard.every(Boolean)
        ? (isBangla ? "ড্র! আরেকবার খেলবে?" : "It's a draw! Play again?")
        : (isBangla ? "তোমার পালা — তুমি X" : "Your turn — you are X"));
  }

  function resetTicTacToe() {
    setTicTacToeBoard(Array(9).fill(null));
    setGameResult(isBangla ? "তোমার পালা — তুমি X" : "Your turn — you are X");
  }

  function saveNote(event: React.FormEvent) {
    event.preventDefault();
    const note = noteDraft.trim();
    if (!note || !notesLoaded) return;
    if (notes.length >= 50) {
      setNoteMessage(isBangla ? "সর্বোচ্চ ৫০টি note রাখা যাবে।" : "You can keep up to 50 notes.");
      return;
    }

    const updatedNotes = [...notes, note];
    try {
      window.localStorage.setItem("elachialu-notes-v1", JSON.stringify(updatedNotes));
      setNotes(updatedNotes);
      setNoteDraft("");
      setNoteMessage(isBangla ? "এই browser-এ note সংরক্ষিত হয়েছে।" : "Note saved in this browser.");
    } catch {
      setNoteMessage(isBangla ? "Note সংরক্ষণ করা যায়নি।" : "This browser could not save the note.");
    }
  }

  function deleteNote(indexToDelete: number) {
    const updatedNotes = notes.filter((_, index) => index !== indexToDelete);
    try {
      window.localStorage.setItem("elachialu-notes-v1", JSON.stringify(updatedNotes));
      setNotes(updatedNotes);
      setNoteMessage(isBangla ? "Note মুছে ফেলা হয়েছে।" : "Note deleted.");
    } catch {
      setNoteMessage(isBangla ? "Note আপডেট করা যায়নি।" : "This browser could not update the note.");
    }
  }

  async function sendQuestion(question: string) {
    const text = question.trim();
    if (!text || busy) return;

    const history = messages.slice(-(MAX_CHAT_MESSAGES - 1)).map(({ role, text }) => ({ role, text }));
    const asksForSources = /(source|citation|reference|সূত্র|উৎস|সোর্স|লিংক)/i.test(text);
    setMessages((current) => appendRecentMessages(current, { role: "user", text }));
    setInput("");
    setBusy(true);
    setError("");

    try {
      const response = await fetch("/api/chat", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          messages: [...history, { role: "user", text }],
          language: getWebsiteLanguage(),
          timeZone: Intl.DateTimeFormat().resolvedOptions().timeZone,
        }),
      });
      const data = await response.json();
      if (!response.ok) throw new Error(data.error);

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
    } catch (sendError) {
      setError(sendError instanceof Error ? sendError.message : "Something went wrong.");
      setInput(text);
    } finally {
      setBusy(false);
    }
  }

  function sendPresetQuestion(question: string, answer: string, followUps: string[] = []) {
    if (busy) return;
    setMessages((current) => appendRecentMessages(
      current,
      { role: "user", text: question },
      { role: "model", text: answer }
    ));
    setInput("");
    setError("");
    setSuggestedQuestions(followUps);
  }

  async function send(event: React.FormEvent) {
    event.preventDefault();
    await sendQuestion(input);
  }

  return (
    <div className="fixed bottom-4 right-4 z-50 flex flex-col items-end gap-3 sm:bottom-5 sm:right-5">
      {reminderToast && !open && (
        <div role="status" className="elachialu-toast relative mr-2 flex max-w-[min(14rem,calc(100vw-2rem))] items-start gap-2 rounded-2xl border border-line bg-card px-3 py-2.5 text-xs leading-5 text-ink shadow-xl">
          <span className="min-w-0 flex-1 line-clamp-2">{reminderToast}</span>
          <button type="button" onClick={() => setReminderToast("")} aria-label="Dismiss message" className="shrink-0 rounded px-1 text-soft hover:bg-page">×</button>
        </div>
      )}
      {funToast && open && (
        <div role="status" className="elachialu-toast relative mr-2 flex max-w-[min(16rem,calc(100vw-2rem))] items-start gap-2 rounded-2xl border border-line bg-card px-3 py-2.5 text-xs leading-5 text-ink shadow-xl">
          <span className="min-w-0 flex-1">{funToast}</span>
          <button type="button" onClick={() => setFunToast("")} aria-label="Dismiss message" className="shrink-0 rounded px-1 text-soft hover:bg-page">×</button>
        </div>
      )}
      {open && (
        <section
          role="dialog"
          aria-labelledby="elachialu-title"
          className="flex h-[min(31rem,calc(100dvh-6.5rem))] w-[min(22rem,calc(100vw-1.5rem))] flex-col overflow-hidden rounded-[1.5rem] border border-line bg-card shadow-2xl"
        >
          <header className="flex items-center justify-between gap-3 border-b border-line bg-page/70 px-4 py-3">
            <div className="min-w-0">
              <p className="text-[0.62rem] font-semibold uppercase tracking-[0.16em] text-[var(--c1)]">
                {isBangla ? "পোর্টফোলিও সহকারী" : "Portfolio assistant"}
              </p>
              <h2 id="elachialu-title" className="truncate text-base font-semibold text-ink">Elachialu</h2>
            </div>
            <button
              type="button"
              onClick={() => setOpen(false)}
              aria-label={isBangla ? "চ্যাট বন্ধ করুন" : "Close chat"}
              className="grid h-8 w-8 shrink-0 place-items-center rounded-full border border-line text-lg leading-none text-soft transition hover:bg-card hover:text-ink"
            >
              ×
            </button>
          </header>
          <nav aria-label={isBangla ? "সহকারীর বিভাগ" : "Assistant sections"} className="grid grid-cols-3 gap-1 border-b border-line px-3 py-2">
            {(["chat", "game", "notes"] as const).map((nextTab) => (
              <button
                key={nextTab}
                type="button"
                aria-pressed={tab === nextTab}
                onClick={() => setTab(nextTab)}
                className={`rounded-lg px-2 py-1.5 text-xs font-medium transition ${
                  tab === nextTab ? "bg-[var(--c1)] text-white" : "text-soft hover:bg-page hover:text-ink"
                }`}
              >
                {nextTab === "chat"
                  ? (isBangla ? "চ্যাট" : "Chat")
                  : nextTab === "game"
                    ? (isBangla ? "গেম" : "Games")
                    : (isBangla ? "নোট" : "Notes")}
              </button>
            ))}
          </nav>
          {tab === "chat" ? (
            <>
              <div role="log" aria-live="polite" className="min-h-0 flex-1 space-y-2.5 overflow-y-auto p-3.5">
                {messages.map((message, index) => {
                  const displayText = message.role === "model" ? message.text.replace(/\*\*/g, "") : message.text;
                  return (
                    <div
                      key={`${index}-${message.text.slice(0, 20)}`}
                      className={`max-w-[88%] rounded-2xl px-3 py-2 text-sm leading-5 ${
                        message.role === "user"
                          ? "ml-auto rounded-br-md bg-[var(--c1)] text-white"
                          : "rounded-bl-md bg-page text-ink"
                      }`}
                    >
                      <p className="whitespace-pre-wrap">{displayText}</p>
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
                {messages.length === 1 && !busy && (
                  <div className="space-y-1.5 pt-1">
                    <p className="px-1 text-[0.65rem] font-semibold uppercase tracking-[0.14em] text-soft">
                      {isBangla ? "মারুফ সম্পর্কে জিজ্ঞেস করুন" : "Ask about Maruf"}
                    </p>
                    <div className="grid gap-1.5">
                      {QUICK_QUESTIONS[isBangla ? "bn" : "en"].map(({ question, answer, followUps }) => (
                        <button
                          key={question}
                          type="button"
                          disabled={busy}
                          onClick={() => sendPresetQuestion(question, answer, followUps)}
                          className="rounded-xl border border-line bg-card px-3 py-2 text-left text-xs leading-4 text-ink transition hover:border-[var(--c1)] hover:bg-page disabled:opacity-50"
                        >
                          {question}
                        </button>
                      ))}
                    </div>
                  </div>
                )}
                {busy && (
                  <p role="status" className="px-1 text-xs text-soft">
                    {isBangla ? "এলাচিআলু ভাবছে…" : "Elachialu is thinking…"}
                  </p>
                )}
                {suggestedQuestions.length > 0 && (
                  <div className="space-y-1.5 pt-1">
                    <p className="px-1 text-[0.65rem] font-semibold uppercase tracking-[0.14em] text-soft">
                      {isBangla ? "আরও জানতে চাও?" : "Want to know more?"}
                    </p>
                    <div className="grid gap-1.5">
                      {suggestedQuestions.map((question) => (
                        <button
                          key={question}
                          type="button"
                          onClick={() => {
                            const preset = QUICK_QUESTIONS[isBangla ? "bn" : "en"].find((item) => item.question === question);
                            if (preset) sendPresetQuestion(preset.question, preset.answer, preset.followUps);
                          }}
                          className="rounded-xl border border-line bg-card px-3 py-2 text-left text-xs leading-4 text-ink transition hover:border-[var(--c1)] hover:bg-page"
                        >
                          {question}
                        </button>
                      ))}
                    </div>
                  </div>
                )}
                <div ref={messagesEndRef} />
              </div>
              {error && <p role="alert" className="px-3 pb-2 text-xs text-red-500">{error}</p>}
              <div className="flex gap-2 border-t border-line px-3 py-2">
                <button type="button" onClick={() => showFunReply("joke")} className="rounded-full bg-page px-3 py-1.5 text-xs text-ink transition hover:text-[var(--c1)]">
                  Joke
                </button>
                <button type="button" onClick={() => showFunReply("flirt")} className="rounded-full bg-page px-3 py-1.5 text-xs text-ink transition hover:text-[var(--c1)]">
                  Flirt
                </button>
              </div>
              <form onSubmit={send} className="flex gap-2 border-t border-line p-3">
                <input
                  value={input}
                  onChange={(event) => setInput(event.target.value)}
                  placeholder={isBangla ? "কিছু জিজ্ঞেস করুন…" : "Ask me anything…"}
                  aria-label={isBangla ? "এলাচিআলুকে বার্তা লিখুন" : "Message Elachialu"}
                  className="min-w-0 flex-1 rounded-xl border border-line bg-page px-3 py-2.5 text-sm text-ink outline-none transition placeholder:text-soft focus:border-[var(--c1)]"
                />
                <button
                  type="submit"
                  disabled={busy || !input.trim()}
                  className="rounded-xl bg-[var(--c1)] px-3.5 py-2.5 text-sm font-semibold text-white transition hover:brightness-110 disabled:opacity-50"
                >
                  {isBangla ? "পাঠান" : "Send"}
                </button>
              </form>
            </>
          ) : tab === "game" ? (
            <div className="min-h-0 flex-1 space-y-3 overflow-y-auto p-3.5">
              <div className="rounded-2xl border border-line bg-page/70 p-3">
                <div className="mb-2 flex items-center justify-between">
                  <p className="text-[0.65rem] font-semibold uppercase tracking-[0.14em] text-soft">
                    {isBangla ? "একটা গেম বেছে নাও" : "Pick a mini game"}
                  </p>
                  <span aria-hidden="true" className="text-base">🎮</span>
                </div>
                <div className="grid grid-cols-2 gap-1.5">
                  {GAME_MODES.map((mode) => {
                    const labels = isBangla
                      ? { tictactoe: "টিক-ট্যাক-টো", rps: "পাথর-কাগজ-কাঁচি", number: "সংখ্যা ধরো", math: "দ্রুত অঙ্ক" }
                      : { tictactoe: "Tic-tac-toe", rps: "Rock · Paper · Scissors", number: "Guess the number", math: "Quick math" };
                    return (
                      <button
                        key={mode}
                        type="button"
                        onClick={() => {
                          setGameMode(mode);
                          setGameResult("");
                          if (mode === "tictactoe") resetTicTacToe();
                          if (mode === "number") startNumberGame();
                          if (mode === "math") startMathQuestion();
                        }}
                        className={`min-h-9 rounded-xl border px-2 text-[0.68rem] font-medium transition ${
                          gameMode === mode
                            ? "border-[var(--c1)] bg-[var(--c1)]/10 text-ink"
                            : "border-line bg-card text-soft hover:border-[var(--c1)] hover:text-ink"
                        }`}
                      >
                        {labels[mode]}
                      </button>
                    );
                  })}
                </div>
              </div>
              {gameMode === "tictactoe" ? (
                <div className="rounded-2xl border border-line bg-gradient-to-br from-[var(--c1)]/10 via-card to-page p-3">
                  <div className="mb-3 flex items-center justify-between">
                    <div>
                      <p className="text-sm font-semibold text-ink">{isBangla ? "তুমি বনাম এলাচিআলু" : "You vs Elachialu"}</p>
                      <p className="text-[0.65rem] text-soft">{isBangla ? "তুমি X · এলাচিআলু O" : "You are X · Elachialu is O"}</p>
                    </div>
                    <button type="button" onClick={resetTicTacToe} className="rounded-lg border border-line bg-card px-2.5 py-1.5 text-xs font-medium text-ink transition hover:border-[var(--c1)]">
                      {isBangla ? "আবার শুরু" : "Restart"}
                    </button>
                  </div>
                  <div role="group" aria-label={isBangla ? "টিক-ট্যাক-টো বোর্ড" : "Tic-tac-toe board"} className="mx-auto grid max-w-[13rem] grid-cols-3 gap-2">
                    {ticTacToeBoard.map((mark, index) => (
                      <button
                        key={index}
                        type="button"
                        aria-label={isBangla ? `${index + 1} নম্বর ঘর ${mark ? `(${mark})` : "খালি"}` : `Cell ${index + 1}${mark ? `, ${mark}` : ", empty"}`}
                        disabled={Boolean(mark) || Boolean(getTicTacToeWinner(ticTacToeBoard)) || ticTacToeBoard.every(Boolean)}
                        onClick={() => playTicTacToe(index)}
                        className={`grid aspect-square place-items-center rounded-xl border text-2xl font-bold shadow-sm transition hover:-translate-y-0.5 hover:border-[var(--c1)] hover:bg-card disabled:cursor-default disabled:hover:translate-y-0 ${
                          mark === "X"
                            ? "border-sky-400/40 bg-sky-400/10 text-sky-500"
                            : mark === "O"
                              ? "border-rose-400/40 bg-rose-400/10 text-rose-500"
                              : "border-line bg-card/80 text-soft"
                        }`}
                      >
                        {mark}
                      </button>
                    ))}
                  </div>
                  <p aria-live="polite" className="mt-3 min-h-5 text-center text-xs font-medium text-ink">
                    {gameResult || (isBangla ? "তোমার পালা — তুমি X" : "Your turn — you are X")}
                  </p>
                </div>
              ) : gameMode === "rps" ? (
                <div className="rounded-2xl border border-line bg-page/60 p-3 text-center">
                  <p className="text-sm font-semibold text-ink">{isBangla ? "তুমি কোনটা নেবে?" : "Make your move"}</p>
                  <div className="mt-3 flex justify-center gap-2">
                    {ROCK_PAPER_SCISSORS.map((choice) => (
                      <button key={choice} type="button" onClick={() => playRockPaperScissors(choice)} className="grid h-12 w-12 place-items-center rounded-xl border border-line bg-card text-xl transition hover:-translate-y-0.5 hover:border-[var(--c1)]">
                        {choice === "rock" ? "✊" : choice === "paper" ? "✋" : "✌️"}
                      </button>
                    ))}
                  </div>
                  <p aria-live="polite" className="mt-3 min-h-5 text-xs text-ink">{gameResult || (isBangla ? "একটা বেছে নিয়ে খেলো!" : "Pick one to play!")}</p>
                </div>
              ) : gameMode === "number" ? (
                <div className="rounded-2xl border border-line bg-page/60 p-3 text-center">
                  <p className="text-sm font-semibold text-ink">{isBangla ? "১–৫-এর মধ্যে সংখ্যাটি ধরো" : "Guess my number (1–5)"}</p>
                  <div className="mt-3 flex justify-center gap-2">
                    {[1, 2, 3, 4, 5].map((number) => (
                      <button key={number} type="button" onClick={() => guessNumber(number)} className="h-9 w-9 rounded-lg border border-line bg-card text-sm font-semibold text-ink transition hover:border-[var(--c1)]">{number}</button>
                    ))}
                  </div>
                  <p aria-live="polite" className="mt-3 min-h-5 text-xs text-ink">{gameResult}</p>
                  <button type="button" onClick={startNumberGame} className="text-xs font-medium text-[var(--c1)] underline underline-offset-2">{isBangla ? "নতুন সংখ্যা" : "New number"}</button>
                </div>
              ) : (
                <div className="rounded-2xl border border-line bg-page/60 p-3 text-center">
                  <p className="text-sm font-semibold text-ink">{isBangla ? "উত্তর কত?" : "What is the answer?"}</p>
                  <p className="my-3 text-2xl font-bold tracking-wide text-[var(--c1)]">{mathQuestion.left} + {mathQuestion.right} = ?</p>
                  <div className="flex justify-center gap-2">
                    {[mathQuestion.left + mathQuestion.right - 1, mathQuestion.left + mathQuestion.right, mathQuestion.left + mathQuestion.right + 1].map((answer) => (
                      <button key={answer} type="button" onClick={() => answerMath(answer)} className="h-9 min-w-9 rounded-lg border border-line bg-card px-2 text-sm font-semibold text-ink transition hover:border-[var(--c1)]">{answer}</button>
                    ))}
                  </div>
                  <p aria-live="polite" className="mt-3 min-h-5 text-xs text-ink">{gameResult}</p>
                  <button type="button" onClick={startMathQuestion} className="text-xs font-medium text-[var(--c1)] underline underline-offset-2">{isBangla ? "নতুন অঙ্ক" : "New question"}</button>
                </div>
              )}
            </div>
          ) : (
            <div className="min-h-0 flex-1 space-y-3 overflow-y-auto p-3.5">
              <div>
                <p className="text-sm font-semibold text-ink">{isBangla ? "তোমার ছোট নোট" : "Your quick notes"}</p>
                <p className="mt-0.5 text-[0.68rem] text-soft">{isBangla ? "নোট শুধু এই browser-এ সংরক্ষিত থাকবে।" : "Notes are saved only in this browser."}</p>
              </div>
              <form onSubmit={saveNote} className="space-y-2">
                <textarea
                  value={noteDraft}
                  onChange={(event) => setNoteDraft(event.target.value)}
                  maxLength={500}
                  rows={2}
                  placeholder={isBangla ? "একটি note লিখো…" : "Write a quick note…"}
                  aria-label={isBangla ? "নোট লিখুন" : "Write a note"}
                  className="w-full resize-none rounded-xl border border-line bg-page px-3 py-2.5 text-sm text-ink outline-none placeholder:text-soft focus:border-[var(--c1)]"
                />
                <div className="flex items-center justify-between gap-2">
                  <span className="text-[0.65rem] text-soft">{noteDraft.length}/500</span>
                  <button type="submit" disabled={!notesLoaded || !noteDraft.trim() || notes.length >= 50} className="rounded-lg bg-[var(--c1)] px-3 py-1.5 text-xs font-semibold text-white transition hover:brightness-110 disabled:opacity-50">
                    {isBangla ? "নোট রাখো" : "Save note"}
                  </button>
                </div>
              </form>
              {noteMessage && <p role="status" className="text-xs text-soft">{noteMessage}</p>}
              <ul className="space-y-2">
                {notes.length === 0 ? (
                  <li className="rounded-xl border border-dashed border-line px-3 py-4 text-center text-xs text-soft">
                    {isBangla ? "এখনো কোনো note নেই।" : "No notes yet."}
                  </li>
                ) : notes.map((note, index) => (
                  <li key={`${index}-${note.slice(0, 18)}`} className="flex items-start gap-2 rounded-xl border border-line bg-page/70 p-2.5">
                    <p className="min-w-0 flex-1 whitespace-pre-wrap break-words text-xs leading-5 text-ink">{note}</p>
                    <button type="button" onClick={() => deleteNote(index)} aria-label={isBangla ? "নোট মুছুন" : "Delete note"} className="rounded-md px-1.5 text-sm text-soft transition hover:bg-card hover:text-red-500">×</button>
                  </li>
                ))}
              </ul>
            </div>
          )}
        </section>
      )}
      <button
        type="button"
        onClick={() => {
          setReminderToast("");
          setOpen((current) => !current);
        }}
        aria-label={open ? "Close Elachialu chatbot" : "Open Elachialu chatbot"}
        aria-expanded={open}
        className="elachialu-launcher relative flex h-16 w-16 items-center justify-center rounded-full border border-line bg-card shadow-xl"
      >
        <Image src="/elachialu-robot.webp" alt="" width={64} height={64} className="elachialu-robot elachialu-robot--launcher" />
        {!open && <span className="absolute -right-1 -top-1 h-3 w-3 rounded-full bg-emerald-400 ring-2 ring-card" />}
      </button>
    </div>
  );
}
