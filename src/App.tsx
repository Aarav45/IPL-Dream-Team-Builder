import React, { useState, useEffect } from 'react';
import { Trophy, Coins, Users, Loader2, TrendingUp, TrendingDown, Volume2, VolumeX, Search, Sun, Moon, ChevronDown, ChevronUp, Info } from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import { audio } from './lib/audio';
import { PLAYERS, Role } from './lib/data';

export default function App() {
  const [step, setStep] = useState(1);
  const [teamName, setTeamName] = useState("");
  const [selectedPlayers, setSelectedPlayers] = useState<number[]>([]);
  const [captainId, setCaptainId] = useState<number | null>(null);
  const [viceCaptainId, setViceCaptainId] = useState<number | null>(null);
  const [isMuted, setIsMuted] = useState(true);
  const [isDarkMode, setIsDarkMode] = useState(true);
  const [expandedPlayerId, setExpandedPlayerId] = useState<number | null>(null);
  
  const [searchQuery, setSearchQuery] = useState("");
  const [filterRole, setFilterRole] = useState("ALL");
  const [filterTeam, setFilterTeam] = useState("ALL");
  const [sortBy, setSortBy] = useState("PRICE_DESC");

  useEffect(() => {
    if (captainId && !selectedPlayers.includes(captainId)) setCaptainId(null);
    if (viceCaptainId && !selectedPlayers.includes(viceCaptainId)) setViceCaptainId(null);
  }, [selectedPlayers, captainId, viceCaptainId]);

  // Initialize audio on first interaction
  useEffect(() => {
    const handleFirstInteraction = () => {
      audio.init();
      if (!isMuted) {
        audio.playBGM();
      }
      window.removeEventListener('click', handleFirstInteraction);
    };
    window.addEventListener('click', handleFirstInteraction);
    return () => window.removeEventListener('click', handleFirstInteraction);
  }, [isMuted]);

  const toggleMute = () => {
    const muted = audio.toggleMute();
    setIsMuted(muted);
    if (!muted) {
      audio.playBGM();
    }
  };

  const handleNextStep = (nextStep: number) => {
    audio.playClick();
    setStep(nextStep);
  };

  const togglePlayer = (id: number) => {
    const player = PLAYERS.find(p => p.id === id)!;
    const isSelected = selectedPlayers.includes(id);
    const currentCost = selectedPlayers.reduce((sum, pid) => sum + PLAYERS.find(p => p.id === pid)!.price, 0);
    
    if (isSelected) {
      audio.playClick();
      setSelectedPlayers(selectedPlayers.filter(pid => pid !== id));
    } else {
      if (selectedPlayers.length < 11 && currentCost + player.price <= 100) {
        audio.playSelect();
        setSelectedPlayers([...selectedPlayers, id]);
      }
    }
  };

  const evaluateTeam = () => {
    const team = selectedPlayers.map(id => PLAYERS.find(p => p.id === id)!);
    const captain = captainId ? PLAYERS.find(p => p.id === captainId) : null;
    const viceCaptain = viceCaptainId ? PLAYERS.find(p => p.id === viceCaptainId) : null;

    const batters = team.filter(p => p.role === 'BAT').length;
    const bowlers = team.filter(p => p.role === 'BOWL').length;
    const ars = team.filter(p => p.role === 'AR').length;
    const wks = team.filter(p => p.role === 'WK').length;
    
    const bowlingOptions = bowlers + ars;
    const battingOptions = batters + wks + ars;

    let strengths: string[] = [];
    let weaknesses: string[] = [];
    let score = 60; // Base score
    let summary = "";

    // 1. ROLE BALANCE & TEAM STRUCTURE
    const hasStrongTopOrder = batters >= 4;
    const hasMiddleOrderStability = ars >= 2 && wks >= 1;
    const hasBowlingDepth = bowlingOptions >= 5;
    const hasSpecialistBowlers = bowlers >= 3;

    // Batting Analysis
    if (hasStrongTopOrder) {
      strengths.push("Explosive top order 🔥");
      score += 10;
    } else {
      weaknesses.push("Fragile batting lineup 📉");
      score -= 15;
    }

    if (hasMiddleOrderStability) {
      strengths.push("Good all-rounder depth for middle-order stability ⚖️");
      score += 10;
    } else if (ars === 0) {
      weaknesses.push("Lacking all-rounders for flexibility ⚠️");
      score -= 10;
    }

    // Bowling Analysis
    if (hasBowlingDepth && hasSpecialistBowlers) {
      strengths.push("Excellent bowling depth with multiple options 🎯");
      score += 15;
    } else if (bowlingOptions === 4) {
      weaknesses.push("Bare minimum bowling options 😬");
      score -= 5;
    } else if (bowlingOptions < 4) {
      weaknesses.push("Severe lack of bowling options 🚨");
      score -= 20;
    }

    if (!hasSpecialistBowlers) {
      weaknesses.push("Too few specialist bowlers ⚠️");
      score -= 10;
    }

    // Wicketkeeper Analysis
    if (wks === 0) {
      weaknesses.push("No Wicketkeeper selected! ❌");
      score -= 25;
    } else if (wks > 2) {
      weaknesses.push("Too many wicketkeepers 🧤");
      score -= 5;
    }

    // 2. CAPTAIN & VICE-CAPTAIN ANALYSIS
    if (captain) {
      if (captain.price >= 10) {
        strengths.push(`Star Captain: ${captain.name} brings elite leadership 🫡`);
        score += 8;
      } else if (captain.price <= 7) {
        weaknesses.push(`Risky Captain: ${captain.name} might lack the experience for big games 🧐`);
        score -= 5;
      }

      if (captain.role === 'AR') {
        strengths.push("Tactical flexibility with an all-rounder captain 🧠");
        score += 5;
      }
    }

    if (viceCaptain) {
      if (viceCaptain.price >= 9) {
        strengths.push(`Solid Vice-Captain: ${viceCaptain.name} provides great support 🔥`);
        score += 4;
      }
      
      if (captain && viceCaptain && captain.role === 'BOWL' && viceCaptain.role === 'BOWL') {
        weaknesses.push("Leadership is too bowling-focused, batting might suffer 🏏");
        score -= 5;
      }
    }

    // 3. OVERALL BALANCE
    const isBattingHeavy = batters + wks > 7;
    const isBowlingHeavy = bowlers > 6;
    const isBalanced = hasStrongTopOrder && hasBowlingDepth && wks >= 1 && ars >= 1;

    if (isBattingHeavy) {
      weaknesses.push("Too dependent on batters, compromising bowling 🏏");
      score -= 10;
    }
    if (isBowlingHeavy) {
      weaknesses.push("Too bowling-heavy, lacking batting firepower 🎯");
      score -= 10;
    }
    if (isBalanced && !isBattingHeavy && !isBowlingHeavy) {
      strengths.push("Perfectly balanced squad ⚖️");
      score += 10;
    }

    // Cap score
    score = Math.max(0, Math.min(100, score));

    // Determine Verdict and Summary
    let resultText = "";
    let resultIcon = "";

    if (wks === 0 || bowlingOptions < 4 || batters < 3 || isBowlingHeavy) {
      resultText = "Poor Combination";
      resultIcon = "💀";
      summary = "A fundamentally flawed team with poor structure and missing key roles.";
      score = Math.min(score, 45);
    } else if ((isBattingHeavy && bowlingOptions < 5) || (!isBalanced && score < 70)) {
      resultText = "Decent but Risky";
      resultIcon = "😐";
      summary = "A risky combination that relies too heavily on one department.";
      score = Math.min(score, 65);
    } else if (score >= 85 && isBalanced && hasSpecialistBowlers && ars >= 2) {
      resultText = "Tournament Winners";
      resultIcon = "🏆";
      summary = "An exceptional combination with strong batting, deep bowling, and great all-round balance.";
    } else if (score >= 75 && isBalanced) {
      resultText = "Sure-shot Playoff Team";
      resultIcon = "🔥";
      summary = "A very strong and balanced team with great depth across all roles.";
    } else {
      resultText = "Well Balanced Side";
      resultIcon = "⚖️";
      summary = "A solid, balanced team that covers most bases.";
    }

    if (strengths.length === 0) strengths.push("Decent mix of players 👍");
    if (weaknesses.length === 0) weaknesses.push("No glaring weaknesses! 🛡️");

    return { summary, strengths, weaknesses, resultText, resultIcon, score };
  };

  const getRoleColor = (role: Role) => {
    switch(role) {
      case 'BAT': return 'bg-blue-100/80 dark:bg-blue-500/10 text-blue-700 dark:text-blue-400 border-blue-200 dark:border-blue-500/30 shadow-[inset_0_0_10px_rgba(59,130,246,0.1)]';
      case 'BOWL': return 'bg-rose-100/80 dark:bg-rose-500/10 text-rose-700 dark:text-rose-400 border-rose-200 dark:border-rose-500/30 shadow-[inset_0_0_10px_rgba(244,63,94,0.1)]';
      case 'AR': return 'bg-violet-100/80 dark:bg-violet-500/10 text-violet-700 dark:text-violet-400 border-violet-200 dark:border-violet-500/30 shadow-[inset_0_0_10px_rgba(139,92,246,0.1)]';
      case 'WK': return 'bg-amber-100/80 dark:bg-amber-500/10 text-amber-700 dark:text-amber-400 border-amber-200 dark:border-amber-500/30 shadow-[inset_0_0_10px_rgba(245,158,11,0.1)]';
    }
  };

  const renderStep = () => {
    switch(step) {
      case 1:
        return (
          <motion.div 
            key="step1"
            initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0, y: -50 }}
            className="flex flex-col items-center justify-center h-full bg-gradient-to-b from-indigo-100 to-slate-50 dark:from-indigo-950 dark:to-[#0B0F19] text-slate-900 dark:text-white p-6 text-center relative overflow-hidden"
          >
            <div className="absolute inset-0 bg-[url('https://images.unsplash.com/photo-1540747913346-19e32dc3e97e?q=80&w=1000&auto=format&fit=crop')] bg-cover bg-center opacity-10 dark:opacity-[0.15] mix-blend-overlay"></div>
            <div className="relative z-10 flex flex-col items-center w-full">
              <motion.div 
                initial={{ scale: 0 }} animate={{ scale: 1 }} transition={{ type: "spring", bounce: 0.5 }}
              >
                <Trophy className="w-28 h-28 text-yellow-500 dark:text-yellow-400 mb-8 drop-shadow-[0_0_25px_rgba(250,204,21,0.6)]" />
              </motion.div>
              <h1 className="text-5xl sm:text-6xl font-display font-black mb-4 uppercase tracking-wider leading-tight">Build your<br/><span className="text-transparent bg-clip-text bg-gradient-to-r from-yellow-500 to-orange-600 dark:from-yellow-400 dark:to-orange-500 drop-shadow-sm">DREAM IPL XI</span></h1>
              <p className="text-xl text-indigo-800/80 dark:text-indigo-200/80 mb-12 font-medium">Can your team win the title?</p>
              <motion.button 
                whileHover={{ scale: 1.05 }}
                whileTap={{ scale: 0.95 }}
                onClick={() => handleNextStep(2)} 
                className="w-full max-w-[280px] bg-gradient-to-r from-yellow-400 to-yellow-500 text-slate-900 font-black text-2xl py-4 px-10 rounded-2xl shadow-[0_10px_30px_rgba(250,204,21,0.4)] transition-shadow hover:shadow-[0_10px_40px_rgba(250,204,21,0.6)]"
              >
                Start Building
              </motion.button>
            </div>
          </motion.div>
        );
      
      case 2:
        return (
          <motion.div 
            key="step2"
            initial={{ opacity: 0, x: 100 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -100 }}
            className="flex flex-col items-center justify-center h-full bg-slate-50 dark:bg-[#0B0F19] text-slate-900 dark:text-white p-6 relative"
          >
            <div className="absolute top-0 left-0 w-full h-64 bg-gradient-to-b from-blue-500/10 to-transparent dark:from-blue-500/5 pointer-events-none"></div>
            <h2 className="text-3xl font-display font-black mb-8 text-center uppercase tracking-wide z-10">Name Your Franchise</h2>
            <div className="w-full relative z-10">
              <input 
                type="text" 
                value={teamName}
                onChange={(e) => setTeamName(e.target.value)}
                placeholder="Enter your team name..."
                className="w-full glass border-2 border-slate-200 dark:border-white/10 rounded-2xl p-5 text-2xl text-center focus:border-yellow-500 dark:focus:border-yellow-400 focus:ring-4 focus:ring-yellow-500/20 outline-none transition-all mb-8 font-bold placeholder:text-slate-400 dark:placeholder:text-slate-600 text-slate-900 dark:text-white shadow-lg"
              />
            </div>
            <div className="flex flex-wrap justify-center gap-3 mb-12 z-10">
              {["RCB Destroyers 🔥", "Chennai Kings 2.0 🟡", "Ultimate XI 💀"].map(name => (
                <button 
                  key={name} 
                  onClick={() => { audio.playClick(); setTeamName(name); }} 
                  className="glass px-5 py-3 rounded-full text-sm font-bold active:scale-95 transition-all text-slate-700 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white hover:border-slate-400 dark:hover:border-slate-500"
                >
                  {name}
                </button>
              ))}
            </div>
            <motion.button 
              whileTap={{ scale: 0.95 }}
              disabled={!teamName.trim()}
              onClick={() => handleNextStep(3)} 
              className="w-full z-10 bg-blue-600 disabled:bg-slate-300 dark:disabled:bg-slate-800 disabled:text-slate-500 dark:disabled:text-slate-600 text-white font-black text-xl py-5 rounded-2xl transition-all shadow-lg disabled:shadow-none hover:bg-blue-700"
            >
              Continue
            </motion.button>
          </motion.div>
        );

      case 3:
        return (
          <motion.div 
            key="step3"
            initial={{ opacity: 0, x: 100 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -100 }}
            className="flex flex-col items-center justify-center h-full bg-slate-50 dark:bg-[#0B0F19] text-slate-900 dark:text-white p-6 relative"
          >
            <div className="absolute top-0 left-0 w-full h-64 bg-gradient-to-b from-indigo-500/10 to-transparent dark:from-indigo-500/5 pointer-events-none"></div>
            <h2 className="text-4xl font-display font-black mb-12 text-center uppercase tracking-widest text-transparent bg-clip-text bg-gradient-to-r from-blue-600 to-indigo-600 dark:from-blue-400 dark:to-indigo-400 z-10">The Rules</h2>
            
            <div className="flex flex-col gap-6 w-full max-w-sm mb-12 z-10">
              <motion.div initial={{ x: -50, opacity: 0 }} animate={{ x: 0, opacity: 1 }} transition={{ delay: 0.1 }} className="flex items-center gap-6 glass p-6 rounded-3xl">
                <div className="bg-yellow-100 dark:bg-yellow-400/20 p-4 rounded-2xl text-yellow-600 dark:text-yellow-400 shadow-inner">
                  <Coins className="w-10 h-10" />
                </div>
                <div>
                  <div className="text-sm text-slate-500 dark:text-slate-400 uppercase tracking-wider font-bold mb-1">Budget</div>
                  <div className="text-4xl font-display font-black text-slate-900 dark:text-white">100 Cr</div>
                </div>
              </motion.div>
              
              <motion.div initial={{ x: 50, opacity: 0 }} animate={{ x: 0, opacity: 1 }} transition={{ delay: 0.2 }} className="flex items-center gap-6 glass p-6 rounded-3xl">
                <div className="bg-blue-100 dark:bg-blue-400/20 p-4 rounded-2xl text-blue-600 dark:text-blue-400 shadow-inner">
                  <Users className="w-10 h-10" />
                </div>
                <div>
                  <div className="text-sm text-slate-500 dark:text-slate-400 uppercase tracking-wider font-bold mb-1">Squad Size</div>
                  <div className="text-4xl font-display font-black text-slate-900 dark:text-white">11 Players</div>
                </div>
              </motion.div>
            </div>

            <motion.button 
              whileTap={{ scale: 0.95 }}
              onClick={() => handleNextStep(4)} 
              className="w-full z-10 bg-gradient-to-r from-yellow-400 to-yellow-500 text-slate-900 font-black text-2xl py-5 rounded-2xl shadow-[0_10px_30px_rgba(250,204,21,0.3)] hover:shadow-[0_10px_40px_rgba(250,204,21,0.5)] transition-shadow"
            >
              Let's Go!
            </motion.button>
          </motion.div>
        );

      case 4:
        const totalCost = selectedPlayers.reduce((sum, id) => sum + PLAYERS.find(p => p.id === id)!.price, 0);
        const remainingBudget = 100 - totalCost;
        const isFull = selectedPlayers.length === 11;

        const currentTeam = selectedPlayers.map(id => PLAYERS.find(p => p.id === id)!);
        const currentBatters = currentTeam.filter(p => p.role === 'BAT').length;
        const currentBowlers = currentTeam.filter(p => p.role === 'BOWL').length;
        const currentWks = currentTeam.filter(p => p.role === 'WK').length;
        const currentArs = currentTeam.filter(p => p.role === 'AR').length;

        let feedback = "Select your first player to start building your dream team! 🏏";

        if (isFull) {
          if (remainingBudget < 0) feedback = "Over budget! Remove a player to fix your squad. 🚨";
          else if (currentWks === 0) feedback = "Invalid squad: You need at least one Wicket Keeper! ❌";
          else if (currentBowlers < 3) feedback = "Invalid squad: You need more bowlers! ❌";
          else feedback = "Squad complete! Ready for evaluation. ✅";
        } else if (selectedPlayers.length > 0) {
          if (remainingBudget < 0) {
            feedback = "You are over budget! Remove someone. 🚨";
          } else if (remainingBudget < 15 && selectedPlayers.length <= 8) {
            feedback = "Budget is extremely tight! Look for budget picks. 💸";
          } else if (currentBatters > 5) {
            feedback = "Top-heavy! You need bowlers to defend totals. 🏏";
          } else if (currentBowlers > 5) {
            feedback = "Bowling heavy! Make sure you have enough firepower. 🎯";
          } else if (currentWks > 2) {
            feedback = "Multiple wicketkeepers selected. Are you sure? 🧤";
          } else if (currentWks === 0 && selectedPlayers.length >= 9) {
            feedback = "Don't forget to pick a Wicket Keeper! 🧤";
          } else if (currentBowlers < 2 && selectedPlayers.length >= 7) {
            feedback = "Your bowling attack looks very thin! 😬";
          } else if (currentArs >= 3) {
            feedback = "Excellent all-round depth! 🌟";
          } else if (selectedPlayers.length >= 8) {
            feedback = "Squad is taking shape beautifully! 🏆";
          } else if (selectedPlayers.length <= 3) {
            feedback = "Off to a strong start! Keep going. 🔥";
          } else {
            feedback = "Good balance so far. Keep building! 👌";
          }
        }

        let processedPlayers = [...PLAYERS];
        if (searchQuery) {
          processedPlayers = processedPlayers.filter(p => p.name.toLowerCase().includes(searchQuery.toLowerCase()));
        }
        if (filterRole !== "ALL") {
          processedPlayers = processedPlayers.filter(p => p.role === filterRole);
        }
        if (filterTeam !== "ALL") {
          processedPlayers = processedPlayers.filter(p => p.team === filterTeam);
        }
        processedPlayers.sort((a, b) => {
          if (sortBy === "PRICE_DESC") return b.price - a.price;
          if (sortBy === "PRICE_ASC") return a.price - b.price;
          if (sortBy === "NAME_ASC") return a.name.localeCompare(b.name);
          return 0;
        });

        return (
          <motion.div 
            key="step4"
            initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
            className="flex flex-col h-full bg-slate-50 dark:bg-[#0B0F19] text-slate-900 dark:text-white relative"
          >
            {/* Sticky Header */}
            <div className="sticky top-0 z-20 glass p-4 border-b-0 rounded-b-3xl shadow-sm mb-2">
              <div className="flex justify-between items-center mb-3">
                <div className="flex flex-col">
                  <span className="text-[10px] text-slate-500 dark:text-slate-400 uppercase font-black tracking-widest">Players</span>
                  <span className={`text-2xl font-display font-black ${isFull ? 'text-green-600 dark:text-green-400' : 'text-slate-900 dark:text-white'}`}>{selectedPlayers.length} <span className="text-slate-400 dark:text-slate-500 text-lg">/ 11</span></span>
                </div>
                <div className="flex flex-col items-end">
                  <span className="text-[10px] text-slate-500 dark:text-slate-400 uppercase font-black tracking-widest">Budget</span>
                  <span className={`text-2xl font-display font-black ${remainingBudget < 0 ? 'text-rose-600 dark:text-rose-400' : 'text-yellow-600 dark:text-yellow-400'}`}>{remainingBudget.toFixed(1)} <span className="text-slate-400 dark:text-slate-500 text-lg">Cr</span></span>
                </div>
              </div>
              {/* Smart Feedback */}
              <div className="bg-indigo-50/80 dark:bg-indigo-500/10 border border-indigo-200/50 dark:border-indigo-500/20 rounded-xl p-2.5 text-center text-sm font-bold text-indigo-700 dark:text-indigo-300 mb-2 shadow-inner">
                {feedback}
              </div>
              <div className="text-center text-[10px] text-slate-500 dark:text-slate-400 font-semibold mb-3">
                Tap a player card to view stats. Tap + to select.
              </div>

              {/* Search, Filter, Sort Controls */}
              <div className="flex flex-col gap-2">
                <div className="relative">
                  <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400 dark:text-slate-500" />
                  <input 
                    type="text" 
                    placeholder="Search players..." 
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    className="w-full bg-white/80 dark:bg-slate-900/80 border border-slate-200 dark:border-slate-700/80 rounded-xl pl-9 pr-3 py-2.5 text-sm font-medium text-slate-900 dark:text-white placeholder:text-slate-400 dark:placeholder:text-slate-500 focus:border-indigo-500 focus:ring-2 focus:ring-indigo-500/20 outline-none transition-all"
                  />
                </div>
                <div className="flex gap-2 overflow-x-auto pb-1 scrollbar-hide">
                  <select 
                    value={filterRole} 
                    onChange={(e) => setFilterRole(e.target.value)}
                    className="bg-white/80 dark:bg-slate-900/80 border border-slate-200 dark:border-slate-700/80 rounded-xl px-3 py-2 text-xs font-bold text-slate-900 dark:text-white focus:outline-none focus:border-indigo-500 focus:ring-2 focus:ring-indigo-500/20 shrink-0 transition-all appearance-none"
                  >
                    <option value="ALL">All Roles</option>
                    <option value="BAT">BAT</option>
                    <option value="BOWL">BOWL</option>
                    <option value="AR">AR</option>
                    <option value="WK">WK</option>
                  </select>
                  <select 
                    value={filterTeam} 
                    onChange={(e) => setFilterTeam(e.target.value)}
                    className="bg-white/80 dark:bg-slate-900/80 border border-slate-200 dark:border-slate-700/80 rounded-xl px-3 py-2 text-xs font-bold text-slate-900 dark:text-white focus:outline-none focus:border-indigo-500 focus:ring-2 focus:ring-indigo-500/20 shrink-0 transition-all appearance-none"
                  >
                    <option value="ALL">All Teams</option>
                    <option value="CSK">CSK</option>
                    <option value="MI">MI</option>
                    <option value="RCB">RCB</option>
                    <option value="KKR">KKR</option>
                    <option value="SRH">SRH</option>
                    <option value="RR">RR</option>
                    <option value="DC">DC</option>
                    <option value="PBKS">PBKS</option>
                    <option value="LSG">LSG</option>
                    <option value="GT">GT</option>
                  </select>
                  <select 
                    value={sortBy} 
                    onChange={(e) => setSortBy(e.target.value)}
                    className="bg-white/80 dark:bg-slate-900/80 border border-slate-200 dark:border-slate-700/80 rounded-xl px-3 py-2 text-xs font-bold text-slate-900 dark:text-white focus:outline-none focus:border-indigo-500 focus:ring-2 focus:ring-indigo-500/20 shrink-0 transition-all appearance-none"
                  >
                    <option value="PRICE_DESC">Price: High to Low</option>
                    <option value="PRICE_ASC">Price: Low to High</option>
                    <option value="NAME_ASC">Name: A-Z</option>
                  </select>
                </div>
              </div>
            </div>

            {/* Player List */}
            <div className="flex-1 overflow-y-auto p-4 pb-32 space-y-3">
              {processedPlayers.length === 0 ? (
                <div className="text-center text-slate-500 py-10 font-medium">No players found matching your criteria.</div>
              ) : (
                processedPlayers.map(player => {
                  const isSelected = selectedPlayers.includes(player.id);
                  const isDisabled = !isSelected && (isFull || remainingBudget < player.price);
                  const isExpanded = expandedPlayerId === player.id;
                  
                  return (
                    <motion.div 
                      key={player.id}
                      layout
                      className={`flex flex-col p-4 rounded-2xl border transition-all duration-300 ${isSelected ? 'bg-indigo-50/90 dark:bg-indigo-900/30 border-indigo-500 shadow-[0_4px_20px_rgba(99,102,241,0.15)]' : 'bg-white/80 dark:bg-slate-900/60 backdrop-blur-md border-slate-200/80 dark:border-slate-800/80 hover:border-slate-300 dark:hover:border-slate-700 shadow-sm'} ${isDisabled ? 'opacity-40 grayscale' : ''}`}
                    >
                      <div className="flex items-center justify-between cursor-pointer group" onClick={() => {
                        if (isExpanded) setExpandedPlayerId(null);
                        else setExpandedPlayerId(player.id);
                      }}>
                        <div className="flex items-center gap-4">
                          <div className={`w-12 h-12 rounded-xl flex items-center justify-center font-black text-sm border ${getRoleColor(player.role)} transition-transform group-hover:scale-105`}>
                            {player.role}
                          </div>
                          <div>
                            <div className="font-bold text-lg leading-tight text-slate-900 dark:text-white">{player.name}</div>
                            <div className="text-xs text-slate-500 dark:text-slate-400 font-semibold tracking-wider mt-1">{player.team}</div>
                          </div>
                        </div>
                        <div className="flex items-center gap-3">
                          <div className="flex flex-col items-end justify-center bg-slate-100/80 dark:bg-slate-950/50 px-3 py-2 rounded-xl border border-slate-200/50 dark:border-slate-800/50">
                            <div className="font-display font-black text-yellow-600 dark:text-yellow-400 text-lg leading-none">{player.price.toFixed(1)}</div>
                            <div className="text-[10px] text-slate-500 font-bold uppercase mt-1">Cr</div>
                          </div>
                          <button 
                            onClick={(e) => {
                              e.stopPropagation();
                              if (!isDisabled) togglePlayer(player.id);
                            }}
                            disabled={isDisabled}
                            className={`w-9 h-9 rounded-full flex items-center justify-center transition-all duration-300 ${isSelected ? 'bg-indigo-500 text-white shadow-md scale-110' : 'bg-slate-200 dark:bg-slate-800 text-slate-500 dark:text-slate-400 hover:bg-slate-300 dark:hover:bg-slate-700 hover:scale-105'}`}
                          >
                            {isSelected ? '✓' : '+'}
                          </button>
                        </div>
                      </div>
                      
                      <AnimatePresence>
                        {isExpanded && player.stats && (
                          <motion.div
                            initial={{ height: 0, opacity: 0, marginTop: 0 }}
                            animate={{ height: 'auto', opacity: 1, marginTop: 16 }}
                            exit={{ height: 0, opacity: 0, marginTop: 0 }}
                            className="overflow-hidden"
                          >
                            <div className="pt-4 border-t border-slate-200/80 dark:border-slate-800/80 grid grid-cols-3 gap-2">
                              <div className="bg-slate-50/80 dark:bg-slate-950/50 p-2 rounded-lg text-center border border-slate-100 dark:border-slate-800/50">
                                <div className="text-[10px] text-slate-500 font-bold uppercase mb-1">Matches</div>
                                <div className="font-display font-black text-slate-900 dark:text-white">{player.stats.matches}</div>
                              </div>
                              {player.stats.runs !== undefined && (
                                <div className="bg-slate-50/80 dark:bg-slate-950/50 p-2 rounded-lg text-center border border-slate-100 dark:border-slate-800/50">
                                  <div className="text-[10px] text-slate-500 font-bold uppercase mb-1">Runs</div>
                                  <div className="font-display font-black text-slate-900 dark:text-white">{player.stats.runs}</div>
                                </div>
                              )}
                              {player.stats.average !== undefined && (
                                <div className="bg-slate-50/80 dark:bg-slate-950/50 p-2 rounded-lg text-center border border-slate-100 dark:border-slate-800/50">
                                  <div className="text-[10px] text-slate-500 font-bold uppercase mb-1">Avg</div>
                                  <div className="font-display font-black text-slate-900 dark:text-white">{player.stats.average}</div>
                                </div>
                              )}
                              {player.stats.strikeRate !== undefined && (
                                <div className="bg-slate-50/80 dark:bg-slate-950/50 p-2 rounded-lg text-center border border-slate-100 dark:border-slate-800/50">
                                  <div className="text-[10px] text-slate-500 font-bold uppercase mb-1">SR</div>
                                  <div className="font-display font-black text-slate-900 dark:text-white">{player.stats.strikeRate}</div>
                                </div>
                              )}
                              {player.stats.wickets !== undefined && (
                                <div className="bg-slate-50/80 dark:bg-slate-950/50 p-2 rounded-lg text-center border border-slate-100 dark:border-slate-800/50">
                                  <div className="text-[10px] text-slate-500 font-bold uppercase mb-1">Wickets</div>
                                  <div className="font-display font-black text-slate-900 dark:text-white">{player.stats.wickets}</div>
                                </div>
                              )}
                              {player.stats.economy !== undefined && (
                                <div className="bg-slate-50/80 dark:bg-slate-950/50 p-2 rounded-lg text-center border border-slate-100 dark:border-slate-800/50">
                                  <div className="text-[10px] text-slate-500 font-bold uppercase mb-1">Econ</div>
                                  <div className="font-display font-black text-slate-900 dark:text-white">{player.stats.economy}</div>
                                </div>
                              )}
                            </div>
                          </motion.div>
                        )}
                      </AnimatePresence>
                    </motion.div>
                  )
                }))}
            </div>

            {/* Evaluate Button */}
            <AnimatePresence>
              {isFull && remainingBudget >= 0 && (
                <motion.div 
                  initial={{ y: 100 }}
                  animate={{ y: 0 }}
                  exit={{ y: 100 }}
                  className="absolute bottom-0 left-0 right-0 p-6 bg-gradient-to-t from-slate-50 via-slate-50 dark:from-[#0B0F19] dark:via-[#0B0F19] to-transparent z-30"
                >
                  <motion.button 
                    whileTap={{ scale: 0.95 }}
                    onClick={() => {
                      audio.playClick();
                      setStep(5);
                    }} 
                    className="w-full bg-gradient-to-r from-green-500 to-emerald-600 text-white font-black text-xl py-5 rounded-2xl shadow-[0_10px_30px_rgba(34,197,94,0.3)] hover:shadow-[0_10px_40px_rgba(34,197,94,0.5)] transition-shadow"
                  >
                    Select Captains
                  </motion.button>
                </motion.div>
              )}
            </AnimatePresence>
          </motion.div>
        );

      case 5:
        const teamForSelection = selectedPlayers.map(id => PLAYERS.find(p => p.id === id)!);
        return (
          <motion.div 
            key="step5"
            initial={{ opacity: 0, x: 100 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -100 }}
            className="flex flex-col h-full bg-slate-50 dark:bg-[#0B0F19] text-slate-900 dark:text-white p-6 relative"
          >
            <div className="absolute top-0 left-0 w-full h-64 bg-gradient-to-b from-yellow-500/10 to-transparent dark:from-yellow-500/5 pointer-events-none"></div>
            <div className="text-center mb-8 z-10">
              <h2 className="text-3xl font-display font-black uppercase tracking-wide mb-2">Pick Your Leaders</h2>
              <p className="text-slate-500 dark:text-slate-400 text-sm font-semibold">Choose a Captain (2x points) and Vice-Captain (1.5x points)</p>
            </div>

            <div className="flex-1 overflow-y-auto space-y-3 mb-6 pr-1 z-10">
              {teamForSelection.map(player => (
                <div 
                  key={player.id}
                  className={`flex items-center justify-between p-4 rounded-2xl border transition-all duration-300 ${captainId === player.id ? 'border-yellow-500 bg-yellow-50/90 dark:bg-yellow-500/10 shadow-[0_4px_20px_rgba(234,179,8,0.15)]' : viceCaptainId === player.id ? 'border-blue-500 bg-blue-50/90 dark:bg-blue-500/10 shadow-[0_4px_20px_rgba(59,130,246,0.15)]' : 'border-slate-200/80 dark:border-slate-800/80 bg-white/80 dark:bg-slate-900/60 backdrop-blur-md hover:border-slate-300 dark:hover:border-slate-700'}`}
                >
                  <div className="flex items-center gap-3">
                    <div className={`w-10 h-10 rounded-xl flex items-center justify-center font-black text-xs border ${getRoleColor(player.role)}`}>
                      {player.role}
                    </div>
                    <div>
                      <div className="font-bold text-base leading-tight">{player.name}</div>
                      <div className="text-[10px] text-slate-500 dark:text-slate-400 font-semibold uppercase">{player.team}</div>
                    </div>
                  </div>
                  <div className="flex gap-2">
                    <button 
                      onClick={() => {
                        audio.playClick();
                        if (captainId === player.id) setCaptainId(null);
                        else {
                          if (viceCaptainId === player.id) setViceCaptainId(null);
                          setCaptainId(player.id);
                        }
                      }}
                      className={`px-3 py-2 rounded-xl text-xs font-black transition-all duration-300 ${captainId === player.id ? 'bg-yellow-500 text-slate-900 shadow-md scale-105' : 'bg-slate-100/80 dark:bg-slate-800/80 text-slate-500 dark:text-slate-400 hover:bg-slate-200 dark:hover:bg-slate-700'}`}
                    >
                      C
                    </button>
                    <button 
                      onClick={() => {
                        audio.playClick();
                        if (viceCaptainId === player.id) setViceCaptainId(null);
                        else {
                          if (captainId === player.id) setCaptainId(null);
                          setViceCaptainId(player.id);
                        }
                      }}
                      className={`px-3 py-2 rounded-xl text-xs font-black transition-all duration-300 ${viceCaptainId === player.id ? 'bg-blue-500 text-white shadow-md scale-105' : 'bg-slate-100/80 dark:bg-slate-800/80 text-slate-500 dark:text-slate-400 hover:bg-slate-200 dark:hover:bg-slate-700'}`}
                    >
                      VC
                    </button>
                  </div>
                </div>
              ))}
            </div>

            <motion.button 
              whileTap={{ scale: 0.95 }}
              disabled={!captainId || !viceCaptainId}
              onClick={() => {
                audio.playClick();
                setStep(6);
                setTimeout(() => {
                  audio.playCheer();
                  setStep(7);
                }, 2500);
              }} 
              className="w-full z-10 bg-gradient-to-r from-yellow-400 to-yellow-500 disabled:from-slate-300 dark:disabled:from-slate-800 disabled:to-slate-300 dark:disabled:to-slate-800 disabled:text-slate-500 dark:disabled:text-slate-600 text-slate-900 font-black text-xl py-5 rounded-2xl shadow-lg disabled:shadow-none transition-all"
            >
              Final Evaluation
            </motion.button>
          </motion.div>
        );

      case 6:
        return (
          <motion.div 
            key="step6"
            initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
            className="flex flex-col items-center justify-center h-full bg-slate-50 dark:bg-[#0B0F19] text-slate-900 dark:text-white p-6 text-center"
          >
            <motion.div
              animate={{ rotate: 360 }}
              transition={{ repeat: Infinity, duration: 1, ease: "linear" }}
            >
              <Loader2 className="w-20 h-20 text-yellow-500 dark:text-yellow-400 mb-8 drop-shadow-md" />
            </motion.div>
            <h2 className="text-3xl font-display font-black mb-3 uppercase tracking-wide">Analyzing Team...</h2>
            <p className="text-slate-500 dark:text-slate-400 font-medium text-lg">Crunching the numbers for <span className="text-slate-900 dark:text-white font-bold">{teamName}</span></p>
          </motion.div>
        );

      case 7:
        const evaluation = evaluateTeam();
        const { strengths, weaknesses, resultText, resultIcon, score } = evaluation;
        const captain = captainId ? PLAYERS.find(p => p.id === captainId) : null;
        const viceCaptain = viceCaptainId ? PLAYERS.find(p => p.id === viceCaptainId) : null;
        return (
          <motion.div 
            key="step7"
            initial={{ opacity: 0, scale: 0.9 }} animate={{ opacity: 1, scale: 1 }}
            className="flex flex-col h-full bg-slate-50 dark:bg-[#0B0F19] text-slate-900 dark:text-white p-4 sm:p-6 overflow-y-auto relative"
          >
            <div className="absolute top-0 left-0 w-full h-64 bg-gradient-to-b from-indigo-500/10 to-transparent dark:from-indigo-500/5 pointer-events-none"></div>
            <div className="text-center mb-6 pt-16 sm:pt-4 z-10">
              <div className="text-[10px] sm:text-xs text-slate-500 uppercase font-black tracking-widest mb-1 sm:mb-2">Your Franchise</div>
              <h2 className="text-2xl sm:text-3xl font-display font-black text-transparent bg-clip-text bg-gradient-to-r from-yellow-400 to-orange-600 dark:from-yellow-400 dark:to-orange-500 leading-tight drop-shadow-sm">{teamName}</h2>
            </div>

            <div className="flex gap-2 sm:gap-3 mb-4 sm:mb-6 z-10">
              <div className="flex-1 glass p-2 sm:p-3 rounded-2xl flex items-center gap-2 sm:gap-3">
                <div className="w-6 h-6 sm:w-8 sm:h-8 rounded-full bg-yellow-500 flex items-center justify-center text-slate-900 font-black text-[8px] sm:text-[10px] shadow-sm">C</div>
                <div className="overflow-hidden">
                  <div className="text-[8px] sm:text-[10px] text-slate-500 dark:text-slate-400 font-bold uppercase">Captain</div>
                  <div className="text-[10px] sm:text-xs font-bold truncate">{captain?.name}</div>
                </div>
              </div>
              <div className="flex-1 glass p-2 sm:p-3 rounded-2xl flex items-center gap-2 sm:gap-3">
                <div className="w-6 h-6 sm:w-8 sm:h-8 rounded-full bg-blue-500 flex items-center justify-center text-white font-black text-[8px] sm:text-[10px] shadow-sm">VC</div>
                <div className="overflow-hidden">
                  <div className="text-[8px] sm:text-[10px] text-slate-500 dark:text-slate-400 font-bold uppercase">Vice-Captain</div>
                  <div className="text-[10px] sm:text-xs font-bold truncate">{viceCaptain?.name}</div>
                </div>
              </div>
            </div>

            <motion.div 
              initial={{ y: 20, opacity: 0 }} animate={{ y: 0, opacity: 1 }} transition={{ delay: 0.3 }}
              className="glass rounded-3xl p-4 sm:p-6 mb-4 sm:mb-6 text-center shadow-xl dark:shadow-2xl relative z-10 border-t border-l border-white/40 dark:border-white/10"
            >
              <div className="absolute inset-0 bg-gradient-to-br from-indigo-500/5 to-purple-500/5 dark:from-indigo-500/10 dark:to-purple-500/10 rounded-3xl"></div>
              <div className="relative z-10 flex flex-col items-center justify-center py-2 sm:py-4">
                <div className="text-[10px] sm:text-xs text-slate-500 dark:text-slate-400 uppercase font-black tracking-widest mb-2 sm:mb-4">Final Verdict</div>
                {resultIcon && <div id="verdictIcon" className="text-5xl sm:text-6xl mb-2 sm:mb-3 drop-shadow-lg">{resultIcon}</div>}
                {resultText && <h2 id="verdictText" className="text-xl sm:text-2xl font-display font-black text-slate-900 dark:text-white mb-2 sm:mb-3">{resultText}</h2>}
                {score !== undefined && <div className="text-sm sm:text-lg text-yellow-600 dark:text-yellow-400 font-bold bg-yellow-100/80 dark:bg-yellow-400/10 inline-flex px-3 sm:px-4 py-0.5 sm:py-1 rounded-full border border-yellow-200/50 dark:border-yellow-400/20 shadow-sm">Rating: {score}/100</div>}
              </div>
            </motion.div>

            <div className="flex flex-col gap-2 sm:gap-3 mb-6 sm:mb-8 z-10">
              <motion.div initial={{ x: -20, opacity: 0 }} animate={{ x: 0, opacity: 1 }} transition={{ delay: 0.6 }} className="bg-green-50/80 dark:bg-green-950/30 border border-green-200/50 dark:border-green-500/20 rounded-2xl p-3 sm:p-4 backdrop-blur-sm">
                <div className="flex items-center gap-2 text-green-600 dark:text-green-400 font-black uppercase tracking-wider text-[8px] sm:text-[10px] mb-1 sm:mb-2">
                  <TrendingUp className="w-3 h-3 sm:w-4 sm:h-4" /> Strengths
                </div>
                <ul className="text-green-800 dark:text-green-100 font-medium space-y-0.5 sm:space-y-1 text-[10px] sm:text-xs">
                  {strengths.map((s, i) => (
                    <li key={i} className="flex items-start gap-2">
                      <span className="text-green-500 mt-0.5">•</span> {s}
                    </li>
                  ))}
                </ul>
              </motion.div>
              <motion.div initial={{ x: 20, opacity: 0 }} animate={{ x: 0, opacity: 1 }} transition={{ delay: 0.9 }} className="bg-rose-50/80 dark:bg-rose-950/30 border border-rose-200/50 dark:border-rose-500/20 rounded-2xl p-3 sm:p-4 backdrop-blur-sm">
                <div className="flex items-center gap-2 text-rose-600 dark:text-rose-400 font-black uppercase tracking-wider text-[8px] sm:text-[10px] mb-1 sm:mb-2">
                  <TrendingDown className="w-3 h-3 sm:w-4 sm:h-4" /> Weaknesses
                </div>
                <ul className="text-rose-800 dark:text-rose-100 font-medium space-y-0.5 sm:space-y-1 text-[10px] sm:text-xs">
                  {weaknesses.map((w, i) => (
                    <li key={i} className="flex items-start gap-2">
                      <span className="text-rose-500 mt-0.5">•</span> {w}
                    </li>
                  ))}
                </ul>
              </motion.div>
            </div>

            <motion.button 
              initial={{ y: 20, opacity: 0 }} animate={{ y: 0, opacity: 1 }} transition={{ delay: 1.2 }}
              whileTap={{ scale: 0.95 }}
              onClick={() => {
                audio.playClick();
                setSelectedPlayers([]);
                setCaptainId(null);
                setViceCaptainId(null);
                setStep(1);
              }} 
              className="w-full glass text-slate-900 dark:text-white font-black text-lg sm:text-xl py-4 sm:py-5 rounded-2xl hover:bg-white/90 dark:hover:bg-slate-800/80 active:scale-95 transition-all mt-auto border border-slate-300/50 dark:border-slate-700/50 mb-4 z-10"
            >
              Build Another Team
            </motion.button>
          </motion.div>
        );
    }
  };

  return (
    <div className={`fixed inset-0 flex justify-center sm:p-4 transition-colors duration-500 ${isDarkMode ? 'dark bg-black' : 'bg-slate-200'}`}>
      <div className="w-full h-full sm:max-w-[430px] sm:h-[900px] sm:max-h-full bg-slate-50 dark:bg-[#0B0F19] sm:rounded-[2.5rem] sm:border-[8px] border-slate-300 dark:border-slate-800/80 overflow-hidden relative shadow-2xl transition-colors duration-500">
        
        {/* Theme Toggle */}
        <button 
          onClick={() => { audio.playClick(); setIsDarkMode(!isDarkMode); }}
          className={`absolute z-50 glass p-3 rounded-full text-slate-900 dark:text-white transition-all hover:scale-110 active:scale-95 shadow-sm ${step === 4 ? 'top-4 left-1/2 -translate-x-[110%]' : 'top-6 right-20'}`}
        >
          {isDarkMode ? <Sun className="w-5 h-5" /> : <Moon className="w-5 h-5" />}
        </button>

        {/* Mute Toggle */}
        <button 
          onClick={toggleMute}
          className={`absolute z-50 glass p-3 rounded-full text-slate-900 dark:text-white transition-all hover:scale-110 active:scale-95 shadow-sm ${step === 4 ? 'top-4 left-1/2 translate-x-[10%]' : 'top-6 right-6'}`}
        >
          {isMuted ? <VolumeX className="w-5 h-5" /> : <Volume2 className="w-5 h-5" />}
        </button>

        <AnimatePresence mode="wait">
          {renderStep()}
        </AnimatePresence>
      </div>
    </div>
  );
}
