import React, { useState, useEffect } from 'react';
import { 
  Trophy, Flame, Clock, Award, RotateCcw, HelpCircle, 
  Settings, Volume2, VolumeX, Shield, Play, UserCheck, Users, RefreshCw, Sparkles, CheckCircle2, XCircle
} from 'lucide-react';

const QUESTIONS_DB = [
  { id: 1, cat: 'mundial_euro', q: "Ποια χώρα κατέκτησε το Παγκόσμιο Κύπελλο (Mundial) του 2022 στο Κατάρ;", opts: ["Γαλλία", "Αργεντινή", "Βραζιλία", "Κροατία"], ans: 1, diff: "Εύκολη" },
  { id: 2, cat: 'mundial_euro', q: "Ποιος παίκτης αναδείχθηκε πρώτος σκόρερ στο Euro 2020 (που έγινε το 2021);", opts: ["Κριστιάνο Ρονάλντο", "Χάρι Κέιν", "Πατρίκ Σικ", "Ρομέλου Λουκάκου"], ans: 0, diff: "Μέτρια" },
  { id: 3, cat: 'mundial_euro', q: "Ποια εθνική ομάδα έκανε το απόλυτο σοκ κερδίζοντας το Euro 2004 στην Πορτογαλία;", opts: ["Τσεχία", "Ελλάδα", "Πορτογαλία", "Δανία"], ans: 1, diff: "Εύκολη" },
  { id: 4, cat: 'mundial_euro', q: "Ποιος σκόραρε το περίφημο 'Χέρι του Θεού' στο Mundial του 1986;", opts: ["Πελέ", "Ντιέγκο Μαραντόνα", "Ζίκο", "Μισέλ Πλατινί"], ans: 1, diff: "Εύκολη" },
  { id: 5, cat: 'mundial_euro', q: "Ποια χώρα φιλοξένησε το πρώτο Παγκόσμιο Κύπελλο ποδοσφαίρου το 1930;", opts: ["Ιταλία", "Ουρουγουάη", "Βραζιλία", "Γαλλία"], ans: 1, diff: "Δύσκολη" }
];

export default function BalaTriviaApp() {
  const [screen, setScreen] = useState('home');
  const [gameMode, setGameMode] = useState('classic');
  const [selectedCat, setSelectedCat] = useState('mix');
  const [soundEnabled, setSoundEnabled] = useState(true);

  const [currentQIndex, setCurrentQIndex] = useState(0);
  const [score, setScore] = useState(0);
  const [streak, setStreak] = useState(0);
  const [lives, setLives] = useState(1);
  const [timeLeft, setTimeLeft] = useState(15);
  const [selectedOption, setSelectedOption] = useState(null);
  const [isAnswered, setIsAnswered] = useState(false);
  const [activeSessionQuestions, setActiveSessionQuestions] = useState([]);
  const [gameHistory, setGameHistory] = useState([]);

  const [pvpNames, setPvpNames] = useState({ p1: 'Παίκτης 1', p2: 'Παίκτης 2' });
  const [pvpTurn, setPvpTurn] = useState(1);
  const [pvpScores, setPvpScores] = useState({ p1: 0, p2: 0 });

  const [lifelines, setLifelines] = useState({ fifty: true, var: true, time: true });
  const [hiddenOptions, setHiddenOptions] = useState([]);
  const [seasonDaysLeft, setSeasonDaysLeft] = useState(14);

  useEffect(() => {
    const now = new Date();
    const dayOfYear = Math.floor((now - new Date(now.getFullYear(), 0, 0)) / (1000 * 60 * 60 * 24));
    setSeasonDaysLeft(20 - (dayOfYear % 20));
  }, []);

  useEffect(() => {
    if (screen !== 'game' || isAnswered) return;
    if (timeLeft <= 0) {
      handleAnswer(-1);
      return;
    }
    const timer = setTimeout(() => setTimeLeft(t => t - 1), 1000);
    return () => clearTimeout(timer);
  }, [timeLeft, screen, isAnswered]);

  const startCategoryGame = (cat) => {
    setSelectedCat(cat);
    let pool = [...QUESTIONS_DB];
    if (cat !== 'mix') {
      pool = pool.filter(q => q.cat === cat);
    }
    pool.sort(() => Math.random() - 0.5);
    setActiveSessionQuestions(pool.slice(0, 10));
    setCurrentQIndex(0);
    setScore(0);
    setStreak(0);
    setLives(gameMode === 'survival' ? 1 : 3);
    setGameHistory([]);
    setLifelines({ fifty: true, var: true, time: true });
    setHiddenOptions([]);
    setPvpScores({ p1: 0, p2: 0 });
    setPvpTurn(1);
    setScreen('game');
    nextQuestionSetup(pool.slice(0, 10), 0);
  };

  const nextQuestionSetup = (questionsList, index) => {
    if (index >= questionsList.length) {
      setScreen('results');
      return;
    }
    setTimeLeft(15);
    setSelectedOption(null);
    setIsAnswered(false);
    setHiddenOptions([]);
  };

  const handleAnswer = (optIndex) => {
    if (isAnswered) return;
    setIsAnswered(true);
    setSelectedOption(optIndex);

    const currentQ = activeSessionQuestions[currentQIndex];
    const isCorrect = optIndex === currentQ.ans;

    let newStreak = streak;
    let earnedPoints = 0;

    if (isCorrect) {
      newStreak++;
      setStreak(newStreak);
      earnedPoints = 100 + (newStreak * 25) + (timeLeft * 5);
      
      if (gameMode === 'pvp') {
        if (pvpTurn === 1) setPvpScores(s => ({ ...s, p1: s.p1 + earnedPoints }));
        else setPvpScores(s => ({ ...s, p2: s.p2 + earnedPoints }));
      } else {
        setScore(s => s + earnedPoints);
      }
    } else {
      newStreak = 0;
      setStreak(0);
      if (gameMode === 'survival') {
        setLives(l => l - 1);
      }
    }

    setGameHistory(prev => [...prev, { q: currentQ.q, correct: isCorrect, userAns: optIndex, trueAns: currentQ.ans, opts: currentQ.opts }]);

    setTimeout(() => {
      if (gameMode === 'survival' && !isCorrect && lives <= 1) {
        setScreen('results');
        return;
      }

      if (gameMode === 'pvp') {
        if (pvpTurn === 1) {
          setPvpTurn(2);
          nextQuestionSetup(activeSessionQuestions, currentQIndex);
        } else {
          setPvpTurn(1);
          const nextIdx = currentQIndex + 1;
          setCurrentQIndex(nextIdx);
          nextQuestionSetup(activeSessionQuestions, nextIdx);
        }
      } else {
        const nextIdx = currentQIndex + 1;
        if (nextIdx >= activeSessionQuestions.length) {
          setScreen('results');
        } else {
          setCurrentQIndex(nextIdx);
          nextQuestionSetup(activeSessionQuestions, nextIdx);
        }
      }
    }, 1500);
  };

  return (
    <div className="min-h-screen bg-slate-950 text-white font-sans flex flex-col items-center justify-between p-4 selection:bg-emerald-500 selection:text-white">
      <header className="w-full max-w-md flex justify-between items-center py-3 border-b border-slate-800">
        <div className="flex items-center gap-2 cursor-pointer" onClick={() => setScreen('home')}>
          <div className="bg-emerald-500 text-slate-950 p-2 rounded-xl font-black text-xl tracking-wider shadow-lg shadow-emerald-500/30">⚽</div>
          <div>
            <h1 className="font-black text-lg tracking-wide uppercase bg-gradient-to-r from-emerald-400 to-cyan-400 bg-clip-text text-transparent">Bala & Trivia</h1>
            <p className="text-[10px] text-slate-400 font-medium">FOOTBALL QUIZ EDITION</p>
          </div>
        </div>
      </header>

      <main className="w-full max-w-md my-auto py-6">
        {screen === 'home' && (
          <div className="space-y-6 text-center animate-fade-in">
            <div className="bg-gradient-to-b from-slate-900 to-slate-900/50 border border-slate-800 p-6 rounded-3xl shadow-xl relative overflow-hidden">
              <span className="inline-block px-3 py-1 bg-emerald-500/20 text-emerald-400 text-xs font-bold rounded-full mb-3 border border-emerald-500/30">
                🔥 Season Drop Active (Νέο Update σε {seasonDaysLeft} μέρες)
              </span>
              <h2 className="text-3xl font-black mb-2 tracking-tight">Δείξε πόσο μπάλα ξέρεις!</h2>
              <button 
                onClick={() => setScreen('mode_select')}
                className="w-full py-4 bg-gradient-to-r from-emerald-500 to-cyan-500 text-slate-950 font-black text-lg rounded-2xl shadow-lg shadow-emerald-500/20 hover:scale-[1.02] transition flex items-center justify-center gap-2 mt-4"
              >
                <Play fill="currentColor" size={20} /> ΕΝΑΡΞΗ ΠΑΙΧΝΙΔΙΟΥ
              </button>
            </div>
          </div>
        )}

        {screen === 'mode_select' && (
          <div className="space-y-4 animate-fade-in">
            <h3 className="text-xl font-bold mb-2">Επιλογή Game Mode</h3>
            <div onClick={() => { setGameMode('classic'); setScreen('game'); startCategoryGame('mix'); }} className="bg-slate-900 border border-slate-800 p-4 rounded-2xl cursor-pointer hover:border-emerald-500 transition">
              <h4 className="font-bold text-white">Classic Match (Mix)</h4>
              <p className="text-xs text-slate-400">Ξεκίνα απευθείας το παιχνίδι.</p>
            </div>
            <button onClick={() => setScreen('home')} className="w-full py-3 text-sm text-slate-400">← Πίσω</button>
          </div>
        )}

        {screen === 'game' && activeSessionQuestions.length > 0 && (
          <div className="space-y-4 animate-fade-in">
            <div className="flex justify-between items-center bg-slate-900 px-4 py-3 rounded-2xl border border-slate-800">
              <span className="text-xs text-slate-400">Φάση {currentQIndex + 1} / {activeSessionQuestions.length}</span>
              <span className="text-cyan-400 font-bold"><Clock size={16} /> {timeLeft}s</span>
            </div>
            <div className="bg-slate-900 border border-slate-800 p-6 rounded-3xl text-center">
              <h3 className="text-lg font-bold text-white mb-6">{activeSessionQuestions[currentQIndex]?.q}</h3>
              <div className="space-y-3">
                {activeSessionQuestions[currentQIndex]?.opts.map((opt, idx) => (
                  <button
                    key={idx}
                    disabled={isAnswered}
                    onClick={() => handleAnswer(idx)}
                    className="w-full p-4 rounded-2xl border bg-slate-950 border-slate-800 hover:border-emerald-500 text-sm font-semibold transition"
                  >
                    {opt}
                  </button>
                ))}
              </div>
            </div>
          </div>
        )}

        {screen === 'results' && (
          <div className="space-y-6 text-center animate-fade-in">
            <div className="bg-slate-900 border border-slate-800 p-6 rounded-3xl shadow-xl">
              <h3 className="text-2xl font-black mb-1">Τέλος Αγώνα!</h3>
              <p className="text-4xl font-black text-emerald-400 my-4">{score} πόντοι</p>
              <button onClick={() => setScreen('home')} className="w-full py-4 bg-emerald-500 text-slate-950 font-black rounded-2xl">ΚΕΝΤΡΙΚΟ ΜΕΝΟΥ</button>
            </div>
          </div>
        )}
      </main>
    </div>
  );
}
