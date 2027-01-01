export type SiteLanguage = "en" | "bn";
type Translations = Record<string, unknown>;

const BENGALI_TEXT: Record<string, string> = {
  About: "আমার সম্পর্কে",
  Skills: "দক্ষতা",
  Projects: "প্রকল্প",
  Experience: "অভিজ্ঞতা",
  Education: "শিক্ষা",
  Research: "গবেষণা",
  Certifications: "সনদপত্র",
  Film: "চলচ্চিত্র",
  "Writing & Books": "লেখালেখি ও বই",
  Awards: "পুরস্কার",
  News: "খবর",
  Connect: "যোগাযোগ",
  "Let's talk": "কথা বলুন",
  "Toggle language": "ভাষা পরিবর্তন",
  "Introduction": "পরিচিতি",
  "More": "আরও",
  "About me": "আমার সম্পর্কে",
  "A little context about my work, interests and goals.": "আমার কাজ, আগ্রহ ও লক্ষ্য সম্পর্কে সংক্ষেপে।",
  "Toolkit": "দক্ষতার সরঞ্জাম",
  "Skills & technologies": "দক্ষতা ও প্রযুক্তি",
  "A focused mix of engineering, data science and creative tools.": "ইঞ্জিনিয়ারিং, ডেটা সায়েন্স ও সৃজনশীল কাজের সমন্বয়।",
  "Selected work": "নির্বাচিত কাজ",
  "Featured projects": "বিশেষ প্রকল্প",
  "Practical products and experiments that solve real problems.": "বাস্তব সমস্যার সমাধানে তৈরি পণ্য ও পরীক্ষা-নিরীক্ষা।",
  "Career": "কর্মজীবন",
  "My professional and collaborative work so far.": "এ পর্যন্ত আমার পেশাগত ও সহযোগিতামূলক কাজ।",
  "Academic": "শিক্ষাজীবন",
  "My formal education and major areas of study.": "আমার প্রাতিষ্ঠানিক শিক্ষা ও প্রধান অধ্যয়নের বিষয়।",
  "Research & publications": "গবেষণা ও প্রকাশনা",
  "Selected work in AI, machine learning and trustworthy clinical systems.": "AI, মেশিন লার্নিং ও নির্ভরযোগ্য ক্লিনিক্যাল সিস্টেমে নির্বাচিত কাজ।",
  "Credentials": "যোগ্যতা",
  "Continuous learning across AI, development and professional tools.": "AI, ডেভেলপমেন্ট ও পেশাগত দক্ষতায় ধারাবাহিক শেখা।",
  "Visual storytelling": "দৃশ্যভিত্তিক গল্প বলা",
  "Each film and its festival recognition, listed individually.": "প্রতিটি চলচ্চিত্র ও উৎসবের স্বীকৃতি আলাদাভাবে দেওয়া হয়েছে।",
  "Creative work": "সৃজনশীল কাজ",
  "Screenplays, poetry, narrative concepts and original storytelling.": "চিত্রনাট্য, কবিতা, গল্পের ধারণা ও মৌলিক গল্প বলা।",
  "About the author": "লেখক পরিচিতি",
  "Maruf Sharker Munna — Writer & Screenwriter": "Maruf Sharker Munna — Writer & Screenwriter",
  "Books": "বই",
  "Selected screenplays": "নির্বাচিত চিত্রনাট্য",
  "Free to read": "বিনামূল্যে পড়ুন",
  "Free books": "বিনামূল্যের বই",
  "Recognition": "স্বীকৃতি",
  "Awards & Honours": "পুরস্কার ও সম্মাননা",
  "Festival selections, awards and notable recognition.": "উৎসবে নির্বাচিত হওয়া, পুরস্কার ও উল্লেখযোগ্য স্বীকৃতি।",
  "News corner": "খবরের পাতা",
  "Latest updates": "সাম্প্রতিক আপডেট",
  "A live-style snapshot of news, events and milestones.": "খবর, আয়োজন ও উল্লেখযোগ্য মুহূর্তের সংক্ষিপ্ত চিত্র।",
  "Find me online": "অনলাইনে আমাকে খুঁজুন",
  "Let's connect": "যোগাযোগ করুন",
  "Choose a platform and say hello. I look forward to connecting with you.": "যেকোনো প্ল্যাটফর্মে যোগাযোগ করুন—আপনার সঙ্গে কথা বলতে ভালো লাগবে।",
  "Get in touch": "যোগাযোগ করুন",
  "Let's build something meaningful.": "চলুন অর্থবহ কিছু তৈরি করি।",
  "Have a project, opportunity or idea? I'd be happy to hear from you.": "কোনো প্রকল্প, সুযোগ বা ধারণা আছে? আপনার কথা শুনতে ভালো লাগবে।",
  "Research works": "গবেষণাকর্ম",
  "Present": "বর্তমান",
  "Explore project details": "প্রকল্পের বিস্তারিত দেখুন",
  "View details": "বিস্তারিত দেখুন",
  "Read paper": "গবেষণাপত্র পড়ুন",
  "Official Selection": "আনুষ্ঠানিকভাবে নির্বাচিত",
  "Honorable Mention": "সম্মানজনক উল্লেখ",
  "Nominee": "মনোনীত",
  "Semi-Finalist": "সেমিফাইনালিস্ট",
  "View project details": "প্রকল্পের বিস্তারিত দেখুন",
  "Book": "বই",
  "Read / view": "পড়ুন / দেখুন",
  "Read for free": "বিনামূল্যে পড়ুন",
  "Details": "বিস্তারিত",
  "View recognition": "স্বীকৃতির বিস্তারিত",
  "Read more": "আরও পড়ুন",
  "News feed is ready": "খবরের বিভাগ প্রস্তুত",
  "Add a “News” or “Event” item from Admin → Content to publish it here.": "এখানে প্রকাশ করতে Admin → Content থেকে “News” বা “Event” যোগ করুন।",
  "Social profiles will appear here soon. You can also reach me through the contact form below.": "সামাজিক যোগাযোগের প্রোফাইল শিগগিরই এখানে দেখা যাবে। নিচের ফর্মেও যোগাযোগ করতে পারেন।",
  "Send me a message or reach out directly through email. I usually respond within a few days.": "আমাকে বার্তা পাঠান বা ইমেইল করুন। সাধারণত কয়েক দিনের মধ্যে উত্তর দিই।",
  "Professional experience details are being updated.": "পেশাগত অভিজ্ঞতার তথ্য হালনাগাদ হচ্ছে।",
  "Film projects will appear here as they are added.": "চলচ্চিত্রের প্রকল্প যোগ হলে এখানে দেখা যাবে।",
  "Writing projects will appear here as they are added.": "লেখালেখির প্রকল্প যোগ হলে এখানে দেখা যাবে।",
  "Free books will be available here for anyone who wants to read.": "যারা পড়তে চান, তাঁদের জন্য বিনামূল্যের বই এখানে পাওয়া যাবে।",
  "Awards and honours will appear here.": "পুরস্কার ও সম্মাননা এখানে দেখা যাবে।",
  "Back to portfolio": "পোর্টফোলিওতে ফিরুন",
  "Featured": "বিশেষ",
  "Visit live project": "প্রকল্পটি দেখুন",
  "View source code": "সোর্স কোড দেখুন",
  "Read publication": "প্রকাশনাটি পড়ুন",
  "View credential": "সনদ দেখুন",
  "Open original link": "মূল লিংক খুলুন",
  "Open attached file": "সংযুক্ত ফাইল খুলুন",
  "Back to top": "উপরে ফিরুন",
  "Your name": "আপনার নাম",
  "Your email": "আপনার ইমেইল",
  "Message": "বার্তা",
  "Send": "পাঠান",
  "Message sent.": "বার্তা পাঠানো হয়েছে।",
  "Could not send.": "বার্তা পাঠানো যায়নি।",
  "Let's work together": "চলুন একসঙ্গে কাজ করি",
  "Download CV": "জীবনবৃত্তান্ত ডাউনলোড",
  "Award": "পুরস্কার",
  "Event": "আয়োজন",
  news: "খবর",
  event: "আয়োজন",
  book: "বই",
  free_book: "বিনামূল্যের বই",
  film: "চলচ্চিত্র",
  award: "পুরস্কার",
  certificate: "সনদপত্র",
  document: "নথি",
  "Dhaka, Bangladesh": "ঢাকা, বাংলাদেশ",
  "Previous": "আগেরটি",
  "All items": "সবগুলো",
  "Next": "পরেরটি",
  "Software Engineer": "সফটওয়্যার প্রকৌশলী",
  "Building thoughtful digital products with code, data and design.": "কোড, ডেটা ও ডিজাইনের মাধ্যমে চিন্তাশীল ডিজিটাল পণ্য তৈরি করি।",
  "I am a software and data science enthusiast focused on building useful, human-centered technology.": "আমি সফটওয়্যার ও ডেটা সায়েন্সে আগ্রহী; মানুষের উপকারে আসে এমন প্রযুক্তি তৈরি করাই আমার লক্ষ্য।",
  "CV": "জীবনবৃত্তান্ত",
  "Portfolio detail": "পোর্টফোলিওর বিস্তারিত",
  "Short-story collection": "ছোটগল্পের সংকলন",
  "Poetry collection": "কবিতার সংকলন",
  "Published in 2024": "২০২৪ সালে প্রকাশিত",
  "Published in 2026": "২০২৬ সালে প্রকাশিত",
  "Forthcoming at the 2027 Amar Ekushey Book Fair": "২০২৭ সালের অমর একুশে বইমেলায় প্রকাশিত হবে",
  "Book title": "বইয়ের শিরোনাম",
  "Upcoming": "আসন্ন",
  "Maruf's first book, dedicated to writer Anisul Hoque, whose encouragement helped inspire his writing journey.": "মারুফের প্রথম বইটি লেখক আনিসুল হকের প্রতি উৎসর্গ করা হয়েছে। তাঁর উৎসাহ মারুফের লেখালেখির যাত্রায় অনুপ্রেরণা জুগিয়েছে।",
  "Poems exploring love, separation, social realities, loneliness, and the emotions that often remain unspoken.": "ভালোবাসা, বিচ্ছেদ, সামাজিক বাস্তবতা, নিঃসঙ্গতা ও না-বলা অনুভূতি নিয়ে লেখা কবিতাগুলো।",
  "A forthcoming collection about love, time, identity, and the inner life.": "ভালোবাসা, সময়, পরিচয় ও অন্তর্জীবন নিয়ে আসন্ন কবিতার সংকলন।",
  "Maruf writes poetry, short fiction, drama, and screenplays. His work explores love, separation, memory, loneliness, social realities, and personal struggle through accessible language and visual storytelling.": "মারুফ কবিতা, ছোটগল্প, নাটক ও চিত্রনাট্য লেখেন। সহজ ভাষা ও দৃশ্যধর্মী বর্ণনায় তাঁর লেখায় ভালোবাসা, বিচ্ছেদ, স্মৃতি, নিঃসঙ্গতা, সামাজিক বাস্তবতা ও ব্যক্তিগত সংগ্রাম উঠে আসে।",
  "His interest in books grew through the World Literature Centre reading program during his school years. Receiving a reading-program award and meeting writer Anisul Hoque encouraged him to pursue writing; he dedicated his first short-story collection,": "স্কুলজীবনে বিশ্বসাহিত্য কেন্দ্রের পাঠাভ্যাস কর্মসূচির মাধ্যমে বইয়ের প্রতি তাঁর আগ্রহ তৈরি হয়। পাঠাভ্যাস কর্মসূচিতে পুরস্কার পাওয়া ও লেখক আনিসুল হকের সঙ্গে দেখা করা তাঁকে লেখালেখিতে উৎসাহিত করে; তিনি তাঁর প্রথম ছোটগল্পের সংকলন",
  " to Hoque.": " আনিসুল হককে উৎসর্গ করেন।",
  "Toggle menu": "মেনু খুলুন বা বন্ধ করুন",
  "Skip to content": "মূল কনটেন্টে যান",
  "Toggle theme": "থিম পরিবর্তন",
  Home: "হোম",
};

export function normalizeSiteLanguage(value: string | null | undefined): SiteLanguage {
  return value === "bn" ? "bn" : "en";
}

export function t(language: SiteLanguage, english: string): string {
  return language === "bn" ? BENGALI_TEXT[english] ?? english : english;
}

export function localizeRecord<T extends Record<string, unknown>>(
  record: T,
  language: SiteLanguage
): T {
  if (language === "en") return record;
  const bengaliName = typeof record.full_name === "string" &&
      record.full_name.trim().toLowerCase() === "maruf sharker munna"
    ? { full_name: "Maruf Sharker Munna" }
    : {};
  const translations = record.translations;
  if (typeof translations !== "object" || translations === null || Array.isArray(translations)) {
    return { ...record, ...bengaliName };
  }
  const bengali = (translations as Translations).bn;
  if (typeof bengali !== "object" || bengali === null || Array.isArray(bengali)) {
    return { ...record, ...bengaliName };
  }
  const values = Object.fromEntries(
    Object.entries(bengali as Translations).filter(([, value]) =>
      (typeof value === "string" && value.trim().length > 0) ||
      (Array.isArray(value) && value.length > 0)
    )
  );
  return { ...record, ...(values as Partial<T>), ...bengaliName };
}
