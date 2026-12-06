import React, { useState } from "react";
import {
  BookOpen,
  CheckCircle2,
  ChevronRight,
  HelpCircle,
  XCircle,
} from "lucide-react";

interface EducationTopic {
  id: string;
  title: string;
  summary: string;
  redFlags: string[];
  defense: string;
}

const TOPICS: EducationTopic[] = [
  {
    id: "phishing",
    title: "1. How Phishing Works",
    summary:
      "Attackers send urgent messages impersonating banks, couriers, or employers to trick you into opening lookalike websites and entering credentials.",
    redFlags: [
      "Artificial deadlines like 'within 24 hours' or 'account blocked today'",
      "Lookalike domains (e.g., sbi-kyc-update.xyz instead of sbi.co.in)",
      "Generic greetings like 'Dear Customer'",
    ],
    defense: "Never click login links from SMS/emails—open the official app or website directly.",
  },
  {
    id: "upi",
    title: "2. How UPI Scams Operate",
    summary:
      "Scammers send a UPI 'Collect Request' or QR code claiming you will receive a refund or payment once you enter your UPI PIN.",
    redFlags: [
      "Someone asks you to enter your UPI PIN to 'receive' money",
      "QR codes sent over WhatsApp by strangers for OLX/marketplace payments",
    ],
    defense: "Remember the golden rule: You NEVER enter your UPI PIN to receive money.",
  },
  {
    id: "jobs",
    title: "3. Recognizing Fake Job Offers",
    summary:
      "Fraudsters promise ₹3,000–₹8,000/day for simple online tasks, then demand registration fees, security deposits, or prepaid 'task recharges'.",
    redFlags: [
      "Unrealistic daily pay for liking videos or rating products",
      "Requests for upfront registration or training fees",
      "Interviews conducted solely on Telegram or WhatsApp",
    ],
    defense: "Legitimate employers never ask candidates to pay money to get hired.",
  },
  {
    id: "kyc",
    title: "4. How Fake KYC Messages Work",
    summary:
      "Messages claim your bank, SIM card, or wallet KYC has expired and will be blocked tonight unless you click a link or install a screen-sharing app.",
    redFlags: [
      "SMS from personal 10-digit mobile numbers",
      "Requests to install AnyDesk, TeamViewer, or QuickSupport",
    ],
    defense: "Complete KYC only inside your bank's official app or at a physical branch.",
  },
  {
    id: "investment",
    title: "5. Investment & Trading Scams",
    summary:
      "Fake Telegram/WhatsApp 'VIP trading groups' show fabricated screenshots of huge profits and ask victims to deposit money into fake trading APKs.",
    redFlags: [
      "Promises of 'guaranteed 200%–300% returns'",
      "Instructions to download an Android .apk outside Google Play Store",
    ],
    defense: "Verify any investment platform with SEBI registration before investing.",
  },
  {
    id: "urls",
    title: "6. Identifying Suspicious URLs",
    summary:
      "Attackers hide malicious destinations using URL shorteners, raw IP addresses, typosquatting (amaz0n), or extra subdomains.",
    redFlags: [
      "Shortened links (bit.ly, tinyurl) in banking or government messages",
      "Misspelled brand names or unusual TLDs (.xyz, .top, .click)",
    ],
    defense: "Inspect the domain right before the first '/' carefully before clicking.",
  },
  {
    id: "whatsapp",
    title: "7. Staying Safe on WhatsApp",
    summary:
      "Scammers hijack accounts via OTP forwarding or impersonate friends/bosses asking for emergency money transfers.",
    redFlags: [
      "A friend asks for urgent UPI transfer from a 'new number'",
      "Anyone asking for a 6-digit WhatsApp verification code",
    ],
    defense: "Enable Two-Step Verification in WhatsApp Settings and call the person to verify.",
  },
  {
    id: "victim",
    title: "8. What To Do After Becoming a Victim",
    summary:
      "Acting within the first hour ('Golden Hour') significantly helps banks trace and freeze fraudulent transfers.",
    redFlags: [
      "Do not trust anyone online offering paid 'scam recovery services'",
    ],
    defense:
      "In India: Call 1930 immediately, report at cybercrime.gov.in, and notify your bank's fraud helpline.",
  },
];

interface QuizQuestion {
  id: number;
  message: string;
  answer: "suspicious" | "safe";
  explanation: string;
}

const QUIZ_QUESTIONS: QuizQuestion[] = [
  {
    id: 1,
    message:
      "SMS: 'Dear Customer, your electricity will be disconnected tonight at 9:30 PM due to unpaid bill. Call officer at +91-98XXXXXX12 immediately.'",
    answer: "suspicious",
    explanation:
      "Suspicious! Fake electricity disconnection notices use tonight's deadline and a personal mobile number to panic victims into paying or installing AnyDesk.",
  },
  {
    id: 2,
    message:
      "Email from noreply@github.com: 'A new SSH key was added to your GitHub account. If this was you, you can safely ignore this email.'",
    answer: "safe",
    explanation:
      "Likely Safe! It comes from the official github.com domain, does not demand urgent payment or OTPs, and simply notifies you of account activity.",
  },
  {
    id: 3,
    message:
      "WhatsApp: 'Hi! I'm buying your sofa on OLX. I sent a ₹8,000 UPI collect request—just enter your UPI PIN to receive the money.'",
    answer: "suspicious",
    explanation:
      "Suspicious! Entering your UPI PIN on a collect request sends money OUT of your account—you never enter a PIN to receive money.",
  },
  {
    id: 4,
    message:
      "SMS: 'Congratulations! Your mobile number won ₹25,00,000 in KBC Lucky Draw. Pay ₹4,500 processing fee via link bit.ly/claim-kbc-demo.'",
    answer: "suspicious",
    explanation:
      "Suspicious! Unexpected lottery wins combined with an upfront 'processing fee' and a shortened URL are classic advance-fee scam indicators.",
  },
];

export const AwarenessPage: React.FC = () => {
  const [selectedTopic, setSelectedTopic] = useState<EducationTopic>(TOPICS[0]);
  const [quizIndex, setQuizIndex] = useState(0);
  const [selectedAnswer, setSelectedAnswer] = useState<"suspicious" | "safe" | null>(
    null
  );
  const [score, setScore] = useState(0);
  const [quizDone, setQuizDone] = useState(false);

  const currentQ = QUIZ_QUESTIONS[quizIndex];

  const handleAnswer = (choice: "suspicious" | "safe") => {
    if (selectedAnswer) return;
    setSelectedAnswer(choice);
    if (choice === currentQ.answer) {
      setScore((s) => s + 1);
    }
  };

  const handleNextQuestion = () => {
    if (quizIndex + 1 < QUIZ_QUESTIONS.length) {
      setQuizIndex((i) => i + 1);
      setSelectedAnswer(null);
    } else {
      setQuizDone(true);
    }
  };

  const resetQuiz = () => {
    setQuizIndex(0);
    setSelectedAnswer(null);
    setScore(0);
    setQuizDone(false);
  };

  return (
    <div className="space-y-10 pb-12">
      <div>
        <h1 className="text-2xl font-bold text-white">Awareness Center</h1>
        <p className="text-sm text-slate-400 mt-1">
          Learn how digital scams operate and test your detection skills.
        </p>
      </div>

      {/* 8 Interactive Educational Topics */}
      <div className="grid lg:grid-cols-12 gap-5">
        <div className="lg:col-span-5 space-y-2">
          {TOPICS.map((topic) => {
            const active = topic.id === selectedTopic.id;
            return (
              <button
                key={topic.id}
                onClick={() => setSelectedTopic(topic)}
                className={`w-full flex items-center justify-between px-4 py-3 rounded-xl text-left text-sm font-medium transition-colors ${
                  active
                    ? "bg-blue-500/15 text-blue-300 border border-blue-500/35"
                    : "glass-card text-slate-300 hover:bg-navy-800/70"
                }`}
              >
                <span>{topic.title}</span>
                <ChevronRight className="w-4 h-4 flex-shrink-0" />
              </button>
            );
          })}
        </div>

        <div className="lg:col-span-7 glass-card rounded-2xl p-6 space-y-4">
          <div className="flex items-center gap-2 text-blue-400 text-xs font-semibold uppercase tracking-wider">
            <BookOpen className="w-4 h-4" />
            Cyber Safety Guide
          </div>
          <h2 className="text-xl font-bold text-white">{selectedTopic.title}</h2>
          <p className="text-sm text-slate-300 leading-relaxed">
            {selectedTopic.summary}
          </p>

          <div className="bg-navy-950/70 rounded-xl p-4 border border-slate-800 space-y-2">
            <div className="text-xs font-semibold text-amber-300">
              Common Red Flags
            </div>
            <ul className="space-y-1.5 text-sm text-slate-300 list-disc list-inside">
              {selectedTopic.redFlags.map((rf, i) => (
                <li key={i}>{rf}</li>
              ))}
            </ul>
          </div>

          <div className="bg-emerald-500/10 border border-emerald-500/25 rounded-xl p-4">
            <div className="text-xs font-semibold text-emerald-300 mb-1">
              How to Stay Safe
            </div>
            <p className="text-sm text-slate-200">{selectedTopic.defense}</p>
          </div>
        </div>
      </div>

      {/* Mini Quiz */}
      <section className="glass-card rounded-3xl p-6 sm:p-8 space-y-5">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <HelpCircle className="w-5 h-5 text-violet-400" />
            <h2 className="text-lg font-bold text-white">
              Test Your Scam Detection Skills
            </h2>
          </div>
          {!quizDone && (
            <span className="text-xs text-slate-400">
              Question {quizIndex + 1} of {QUIZ_QUESTIONS.length}
            </span>
          )}
        </div>

        {quizDone ? (
          <div className="space-y-4 py-2">
            <p className="text-base font-semibold text-white">
              You scored {score} out of {QUIZ_QUESTIONS.length}!
            </p>
            <p className="text-sm text-slate-300">
              Spotting urgency, UPI PIN traps, and lookalike links early is the
              best defense against digital fraud.
            </p>
            <button
              onClick={resetQuiz}
              className="px-4 py-2 rounded-xl bg-blue-600 hover:bg-blue-500 text-white text-sm font-medium"
            >
              Retake Quiz
            </button>
          </div>
        ) : (
          <div className="space-y-4">
            <div className="bg-navy-950/80 border border-slate-800 rounded-2xl p-4 text-sm text-slate-200 leading-relaxed">
              {currentQ.message}
            </div>

            <div className="flex flex-wrap gap-3">
              <button
                onClick={() => handleAnswer("suspicious")}
                disabled={selectedAnswer !== null}
                className={`px-5 py-2.5 rounded-xl text-sm font-semibold border transition-colors ${
                  selectedAnswer === "suspicious"
                    ? "bg-red-500/20 border-red-500/50 text-red-200"
                    : "bg-navy-900 border-slate-700 hover:border-red-500/40 text-slate-200"
                }`}
              >
                Suspicious / Scam
              </button>
              <button
                onClick={() => handleAnswer("safe")}
                disabled={selectedAnswer !== null}
                className={`px-5 py-2.5 rounded-xl text-sm font-semibold border transition-colors ${
                  selectedAnswer === "safe"
                    ? "bg-emerald-500/20 border-emerald-500/50 text-emerald-200"
                    : "bg-navy-900 border-slate-700 hover:border-emerald-500/40 text-slate-200"
                }`}
              >
                Likely Safe
              </button>
            </div>

            {selectedAnswer && (
              <div
                className={`rounded-2xl p-4 border text-sm space-y-2 ${
                  selectedAnswer === currentQ.answer
                    ? "bg-emerald-500/10 border-emerald-500/30 text-emerald-200"
                    : "bg-amber-500/10 border-amber-500/30 text-amber-200"
                }`}
              >
                <div className="flex items-center gap-2 font-semibold">
                  {selectedAnswer === currentQ.answer ? (
                    <>
                      <CheckCircle2 className="w-4 h-4" /> Correct!
                    </>
                  ) : (
                    <>
                      <XCircle className="w-4 h-4" /> Not quite—here's why:
                    </>
                  )}
                </div>
                <p className="text-slate-200">{currentQ.explanation}</p>
                <button
                  onClick={handleNextQuestion}
                  className="mt-2 px-4 py-1.5 rounded-lg bg-navy-900 border border-slate-700 text-xs font-semibold text-white hover:bg-slate-800"
                >
                  {quizIndex + 1 < QUIZ_QUESTIONS.length
                    ? "Next Question"
                    : "See Results"}
                </button>
              </div>
            )}
          </div>
        )}
      </section>
    </div>
  );
};
