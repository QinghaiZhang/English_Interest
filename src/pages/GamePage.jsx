import { useState, useCallback, useEffect, useRef } from "react";
import { useFamilyContext } from "../context/FamilyContext.jsx";
import { useLanguage } from "../context/LanguageContext.jsx";
import { getRandomWord, shuffleLetters, getLevelLabel } from "../data/wordBank.js";
import { getRandomQuiz } from "../data/quizBank.js";
import { generateAiQuiz, formatQuestionsForGame } from "../lib/aiQuizClient.js";
import { getRoleProfileByMemberId } from "../config/roleProfiles.js";

/* ============================================================
   小游戏模块 — 双游戏模式
   Game 1: 📝 知识问答 (Quiz Challenge) — 原有4选1问答，最高8分
   Game 2: 🧩 拼字拼图 (Spelling Puzzle) — 字母拼写拼图，最高5分
   ============================================================ */

// ---- Puzzle 游戏配置 ----
const PUZZLE_ROUND_SIZE = 6;
const LEVEL_UP_STREAK = 2;
const LEVEL_DOWN_WRONG = 1;
const LEVEL_MULTIPLIER = { 1: 1, 2: 1.5, 3: 2 };
function getStreakMultiplier(streak) {
  return Math.min(1 + streak * 0.5, 2.5);
}

export default function GamePage() {
  const { t } = useLanguage();
  const {
    activeMember,
    todayLog,
    todayQuizReward,
    quiz,
    startQuiz,
    setQuiz,
    setState,
    speakText,
    currentMonthKey,
    todayKey,
    state,
    saveStateToCloud,
    // Quiz 游戏需要
    answerQuiz,
    nextQuiz,
    currentQuestion,
    quizBank,
  } = useFamilyContext();

  const levelLabels = [t("levelEasy"), t("levelMedium"), t("levelHard")];
  const getLevelText = (lvl) => levelLabels[lvl - 1] || levelLabels[0];

  // ---- 双游戏选择状态 ----
  const [selectedGame, setSelectedGame] = useState(null); // null | "quiz" | "puzzle"
  const [selectedQuizQuestions, setSelectedQuizQuestions] = useState([]); // Quiz 随机化题目
  const [localSelectedIndex, setLocalSelectedIndex] = useState(null); // Quiz 选中项（未提交）
  const [isLoadingAiQuiz, setIsLoadingAiQuiz] = useState(false);
  const [aiError, setAiError] = useState(null);

  // ====== Puzzle 游戏内部状态 ======
  const [level, setLevel] = useState(1);
  const [currentWord, setCurrentWord] = useState(null);
  const [shuffledTiles, setShuffledTiles] = useState([]);
  const [slotValues, setSlotValues] = useState([]);
  const [correctCount, setCorrectCount] = useState(0);
  const [wrongCount, setWrongCount] = useState(0);
  const [streak, setStreak] = useState(0);
  const [roundScore, setRoundScore] = useState(0);
  const [questionIndex, setQuestionIndex] = useState(0);
  const [usedWords, setUsedWords] = useState(new Set());
  const [feedback, setFeedback] = useState({ text: "", tone: "" });
  const [showResult, setShowResult] = useState(false);
  const [isChecking, setIsChecking] = useState(false);
  const [hintUsed, setHintUsed] = useState(false);
  const [celebrate, setCelebrate] = useState(false);

  const tileIdRef = useRef(0);
  const initRef = useRef(false);

  // ---- 初始化新一题 (Puzzle) ----
  const initPuzzle = useCallback(
    (currentLevel, usedSet) => {
      const wordData = getRandomWord(currentLevel, usedSet);
      if (!wordData) return false;

      const letters = shuffleLetters(wordData.word);
      const tiles = letters.map((letter) => ({
        id: `tile_${++tileIdRef.current}`,
        letter,
        status: "pool",
      }));

      setCurrentWord(wordData);
      setShuffledTiles(tiles);
      setSlotValues(new Array(wordData.word.length).fill(null));
      setFeedback({ text: "", tone: "" });
      setHintUsed(false);
      setCelebrate(false);
      setIsChecking(false);
      return true;
    },
    []
  );

  // ---- 从 Dashboard 进入时自动初始化对应游戏 ----
  useEffect(() => {
    if (quiz.started && !selectedGame && !showResult && todayLog && !initRef.current) {
      initRef.current = true;
      // Dashboard 默认进入选择界面
      setSelectedGame(null);
    }
    if (!quiz.started && selectedGame) {
      // 如果游戏结束了，保持选择界面
      if (showResult) return; // 结果页不重置
      // 如果不是结果页，重置选择
      // setSelectedGame(null); // 可选：结束后回到选择
    }
  }, [quiz.started]);

  // ================================================================
  //   GAME SELECTION HANDLERS
  // ================================================================

  const handleSelectQuiz = async () => {
    if (!todayLog) return;
    initRef.current = true;
    setSelectedGame("quiz");
    setLocalSelectedIndex(null);
    setAiError(null);

    // Try AI-powered quiz generation first
    const roleProfile = activeMember ? getRoleProfileByMemberId(activeMember.id) : null;

    if (roleProfile) {
      setIsLoadingAiQuiz(true);
      try {
        const result = await generateAiQuiz({
          memberId: activeMember.id,
          role: roleProfile.id,
          diaryLog: {
            learned: todayLog.learned || '',
            difficulty: todayLog.difficulty || '',
            story: todayLog.story || '',
          },
          notebook: [],
          abilityModel: null,
          count: roleProfile.maxQuestions,
        });

        if (result.success && result.questions.length > 0) {
          const formatted = formatQuestionsForGame(result.questions);
          setSelectedQuizQuestions(formatted);
          startQuiz(formatted.length);
          setIsLoadingAiQuiz(false);
          return; // Success — don't fall through to static
        }
      } catch (error) {
        console.warn('[AI Quiz] Generation failed, falling back:', error?.message || error);
        setAiError(error?.message || 'Unknown error');
      }
      setIsLoadingAiQuiz(false);
    }

    // Fallback: use original static quiz bank
    const selected = getRandomQuiz(10);
    setSelectedQuizQuestions(selected);
    startQuiz(selected.length);
  };

  const handleSelectPuzzle = () => {
    if (!todayLog) return;
    initRef.current = true;
    setSelectedGame("puzzle");
    startQuiz(); // 复用 Context started 状态
    setLevel(1);
    setCorrectCount(0);
    setWrongCount(0);
    setStreak(0);
    setRoundScore(0);
    setQuestionIndex(0);
    setShowResult(false);
    const freshUsed = new Set();
    setUsedWords(freshUsed);
    initPuzzle(1, freshUsed);
  };

  // 返回选择界面
  const handleBackToSelect = () => {
    setSelectedGame(null);
    setShowResult(false);
    setQuiz((prev) => ({ ...prev, started: false }));
    initRef.current = false;
    // 重置 puzzle 状态
    setLevel(1);
    setCurrentWord(null);
    setShuffledTiles([]);
    setSlotValues([]);
    setCorrectCount(0);
    setWrongCount(0);
    setStreak(0);
    setRoundScore(0);
    setQuestionIndex(0);
    setUsedWords(new Set());
    setFeedback({ text: "", tone: "" });
    setIsChecking(false);
    setHintUsed(false);
    setCelebrate(false);
  };

  // ================================================================
  //   PUZZLE GAME LOGIC
  // ================================================================

  const handleTileClick = (tileId) => {
    if (selectedGame !== "puzzle" || !quiz.started || isChecking || celebrate || showResult) return;

    const firstEmptyIdx = slotValues.findIndex((v) => v === null);
    if (firstEmptyIdx === -1) return;

    setShuffledTiles((prev) =>
      prev.map((t) => (t.id === tileId ? { ...t, status: "slotted" } : t))
    );

    setSlotValues((prev) => {
      const next = [...prev];
      next[firstEmptyIdx] = {
        tileId,
        letter: prev.find((t) => t && t.tileId === tileId)?.letter ||
          shuffledTiles.find((t) => t.id === tileId)?.letter ||
          "",
      };
      return next;
    });
  };

  const handleSlotClick = (slotIdx) => {
    if (selectedGame !== "puzzle" || !quiz.started || isChecking || celebrate || showResult) return;
    const filledValue = slotValues[slotIdx];
    if (!filledValue) return;

    setShuffledTiles((prev) =>
      prev.map((t) =>
        t.id === filledValue.tileId ? { ...t, status: "pool" } : t
      )
    );
    setSlotValues((prev) => {
      const next = [...prev];
      next[slotIdx] = null;
      return next;
    });
    setFeedback({ text: "", tone: "" });
  };

  const handleHint = () => {
    if (selectedGame !== "puzzle" || !quiz.started || hintUsed || !currentWord || isChecking) return;

    const targetLetter = currentWord.word[0];
    const targetIdx = slotValues.findIndex(
      (v, i) => v === null || v.letter !== currentWord.word[i]
    );
    if (targetIdx === -1) return;

    const targetTile = shuffledTiles.find(
      (t) => t.status === "pool" && t.letter === currentWord.word[targetIdx]
    );
    if (!targetTile) return;

    setShuffledTiles((prev) =>
      prev.map((t) => (t.id === targetTile.id ? { ...t, status: "slotted" } : t))
    );
    setSlotValues((prev) => {
      const next = [...prev];
      next[targetIdx] = { tileId: targetTile.id, letter: targetTile.letter };
      return next;
    });
    setHintUsed(true);
    setFeedback({ text: t("gameHintText", { letter: targetLetter.toUpperCase() }), tone: "info" });
  };

  const checkAnswer = () => {
    if (!currentWord || isChecking || celebrate) return;

    if (slotValues.some((v) => v === null)) {
      setFeedback({ text: t("gamePleaseComplete"), tone: "warn" });
      return;
    }

    setIsChecking(true);
    const userAnswer = slotValues.map((v) => v.letter).join("");
    const isCorrect = userAnswer.toLowerCase() === currentWord.word.toLowerCase();

    if (isCorrect) {
      const newStreak = streak + 1;
      const basePoints = 2;
      const levelMult = LEVEL_MULTIPLIER[level] || 1;
      const streakMult = getStreakMultiplier(newStreak - 1);
      let earnedPoints = Math.round(basePoints * levelMult * streakMult);

      // Puzzle 积分上限控制：单局最高5分
      const potentialNewScore = roundScore + earnedPoints;
      if (potentialNewScore > 5) {
        earnedPoints = Math.max(0, 5 - roundScore);
      }

      const newScore = roundScore + earnedPoints;
      const newCorrect = correctCount + 1;

      setStreak(newStreak);
      setRoundScore(newScore);
      setCorrectCount(newCorrect);
      setCelebrate(true);
      setFeedback({
        text: t("gameCorrectFeedback", { word: currentWord.word.toUpperCase(), translation: currentWord.translation, points: earnedPoints }),
        tone: "success",
      });

      setTimeout(() => speakText?.(currentWord.word), 300);

      if (newStreak % LEVEL_UP_STREAK === 0 && level < 3) {
        setTimeout(() => {
          setLevel((l) => Math.min(l + 1, 3));
          setFeedback((f) => ({
            ...f,
            text: f.text + t("gameLevelUp", { level: getLevelText(Math.min(level + 1, 3)) }),
          }));
        }, 800);
      }

      setTimeout(() => {
        nextPuzzleQuestion(newStreak, newCorrect, newScore);
      }, 1600);
    } else {
      const newWrong = wrongCount + 1;
      setWrongCount(newWrong);

      // 隐形斗篷：答错不扣连击
      const hasCloak = (state.items || []).some(
        (i) => i.ownerMemberId === activeMember?.id && i.itemType === 'invisibility-cloak'
      );
      if (!hasCloak) {
        setStreak(0);
      }
      setFeedback({
        text: t("gameWrongFeedback", { word: currentWord.word.toUpperCase() }),
        tone: "error",
      });

      if (newWrong % LEVEL_DOWN_WRONG === 0 && level > 1) {
        setTimeout(() => {
          setLevel((l) => Math.max(l - 1, 1));
        }, 500);
      }

      setTimeout(() => {
        nextPuzzleQuestion(0, correctCount, roundScore);
      }, 1800);
    }
  };

  const nextPuzzleQuestion = (newStreakVal, newCorrectVal, newScoreVal) => {
    const nextQIdx = questionIndex + 1;

    if (nextQIdx >= PUZZLE_ROUND_SIZE) {
      finishPuzzleGame(newCorrectVal, newScoreVal);
      return;
    }

    if (currentWord) {
      setUsedWords((prev) => new Set(prev).add(currentWord.word));
    }

    setQuestionIndex(nextQIdx);
    setStreak(newStreakVal);

    const success = initPuzzle(level, usedWords);
    if (!success) {
      finishPuzzleGame(newCorrectVal, newScoreVal);
    }
  };

  const finishPuzzleGame = (finalCorrect, finalScore) => {
    setShowResult(true);
    setQuiz((prev) => ({ ...prev, started: false }));

    if (!activeMember) return;

    // 仅检查是否已领取过 Puzzle 积分（不跟 Quiz 混用）
    const alreadyRewarded = state.quizRewards.some(
      (item) => item.memberId === activeMember.id && item.dateKey === todayKey && item.gameType === 'spelling-puzzle'
    );
    let resultText = "";

    if (finalScore > 0 && !alreadyRewarded) {
      setState((current) => {
        const newState = {
          ...current,
          quizRewards: [
            {
              id: `puzzle_${Date.now()}`,
              memberId: activeMember.id,
              dateKey: todayKey,
              monthKey: currentMonthKey,
              score: finalCorrect,
              pointsAwarded: finalScore,
              createdAt: new Date().toISOString(),
              gameType: "spelling-puzzle",
            },
            ...current.quizRewards,
          ],
        };
        saveStateToCloud(newState);  // P0-1: 同步到云端
        return newState;
      });
      resultText = t("gamePuzzleFinalResult", { name: activeMember.name, correct: finalCorrect, total: PUZZLE_ROUND_SIZE, points: finalScore });
    } else if (alreadyRewarded) {
      resultText = t("gamePuzzleAlreadyRewarded", { name: activeMember.name, correct: finalCorrect, total: PUZZLE_ROUND_SIZE });
    } else {
      resultText = t("gamePuzzleNoPoints", { name: activeMember.name });
    }

    setQuiz((prev) => ({ ...prev, result: resultText }));
  };

  // 自动验证
  useEffect(() => {
    if (selectedGame !== "puzzle" || !quiz.started || isChecking || celebrate || showResult || !currentWord) return;
    const allFilled = slotValues.every((v) => v !== null);
    if (allFilled && slotValues.length > 0) {
      const timer = setTimeout(() => checkAnswer(), 600);
      return () => clearTimeout(timer);
    }
  }, [slotValues]); // eslint-disable-line react-hooks/exhaustive-deps

  // ================================================================
  //   QUIZ GAME HANDLERS（复用 Context 逻辑）
  // ================================================================

  // ---- 选择选项（仅高亮，不提交）----
  const handleQuizOptionSelect = (index) => {
    if (quiz.answered) return;
    setLocalSelectedIndex(index);
  };

  // ---- 提交答案 ----
  const handleQuizSubmit = () => {
    if (localSelectedIndex === null || quiz.answered) return;
    const currentQ = selectedQuizQuestions[quiz.currentIndex];
    answerQuiz(localSelectedIndex, currentQ);
  };

  const handleQuizNext = () => {
    nextQuiz();
    setLocalSelectedIndex(null); // 重置本地选中
  };

  // Quiz 结束后返回选择
  useEffect(() => {
    if (selectedGame === "quiz" && !quiz.started && quiz.result) {
      // Quiz 自然结束，停留在结果展示即可
    }
  }, [quiz.started, quiz.result, selectedGame]);

  // ---- 获取难度信息 ----
  const levelInfo = getLevelLabel(level);

  /* ==================== RENDER ==================== */

  // ---- 未解锁：提示先写日志 ----
  const renderLocked = () => (
    <div className="game-select-container">
      <div className="puzzle-lock">
        <div className="puzzle-lock-icon">🔒</div>
        <h3>{t("gameLockedTitle")}</h3>
        <p>{t("gameLockedHint")}</p>
      </div>
    </div>
  );

  // ---- 游戏选择界面 ----
  const renderGameSelect = () => (
    <div className="game-select-container">
      <div className="section-heading light">
        <p className="eyebrow">Choose Your Game</p>
        <h2>{t("gameSelectTitle")}</h2>
      </div>

      <div className="game-options-grid">
        {/* Option 1: Quiz */}
        <button className="game-option-card" type="button" onClick={handleSelectQuiz}>
          <div className="game-option-icon">📝</div>
          <h3 className="game-option-title">{t("gameQuiz")}</h3>
          <p className="game-option-desc">
            {t("gameQuizDesc1", { count: quizBank.length })}<br />
            {t("gameQuizDesc2")}
          </p>
          <div className="game-option-meta">
            <span className="game-option-count">{t("gameQuizCount", { count: quizBank.length })}</span>
            <span className="game-option-points">{t("gameQuizMaxPoints")}</span>
          </div>
        </button>

        {/* Option 2: Puzzle */}
        <button className="game-option-card" type="button" onClick={handleSelectPuzzle}>
          <div className="game-option-icon">🧩</div>
          <h3 className="game-option-title">{t("gamePuzzle")}</h3>
          <p className="game-option-desc">
            {t("gamePuzzleDesc1")}<br />
            {t("gamePuzzleDesc2")}
          </p>
          <div className="game-option-meta">
            <span className="game-option-count">{t("gamePuzzleCount", { count: PUZZLE_ROUND_SIZE })}</span>
            <span className="game-option-points">{t("gamePuzzleMaxPoints")}</span>
          </div>
        </button>
      </div>

      {/* 底部历史结果 */}
      <div className="puzzle-footer-info">
        {quiz.result ? (
          <div className="past-result-card">
            <p>{quiz.result}</p>
          </div>
        ) : todayQuizReward ? (
          <div className="past-result-card">
            <p>{t("gameAlreadyGotPoints")}</p>
          </div>
        ) : null}
      </div>
    </div>
  );

  // ---- Quiz 游戏界面（原有4选1问答） ----
  const renderQuizGame = () => {
    if (!quiz.started && quiz.result) {
      // Quiz 结束结果
      return (
        <div className="quiz-container">
          <div className="section-heading light">
            <p className="eyebrow">Quiz Challenge</p>
            <h2>{t("gameQuizResultTitle")}</h2>
          </div>
          <div className="puzzle-result">
            <div className="result-trophy">
              {quiz.score >= 3 ? "🏆" : quiz.score >= 2 ? "🥈" : "🥉"}
            </div>
            <h3>{t("gameChallengeComplete")}</h3>
            <div className="result-stats-grid">
              <div className="result-stat">
                <span className="result-stat-value">{quiz.score}</span>
                <span className="result-stat-label">{t("gameCorrect")}</span>
              </div>
              <div className="result-stat">
                <span className="result-stat-value">{selectedQuizQuestions.length || 10}</span>
                <span className="result-stat-label">{t("gameTotalQuestions")}</span>
              </div>
              <div className="result-stat">
                <span className="result-stat-value highlight">{quiz.score * 2}</span>
                <span className="result-stat-label">{t("gamePointsEarned")}</span>
              </div>
            </div>
            <div className="result-detail">
              <p>{quiz.result}</p>
            </div>
            <div className="game-result-actions">
              <button className="button primary" type="button" onClick={handleBackToSelect}>
                {t("gameBackToSelect")}
              </button>
              <button className="button secondary" type="button" onClick={handleSelectQuiz}>
                {t("gamePlayAgain")}
              </button>
            </div>
          </div>
        </div>
      );
    }

    // Quiz 进行中
    return (
      <div className="quiz-container">
        <div className="section-heading light">
          <p className="eyebrow">Quiz Challenge</p>
          <h2>{t("gameQuizRunningTitle")}</h2>
        </div>

        {isLoadingAiQuiz && (
          <div className="ai-quiz-loading">
            <div className="ai-loading-wand">🪄</div>
            <p className="ai-loading-text">
              AI 正在为你量身出题<span className="ai-loading-dots"><i>.</i><i>.</i><i>.</i></span>
            </p>
            <div className="ai-loading-sparkles" aria-hidden="true">
              <span className="sparkle s1">✦</span>
              <span className="sparkle s2">✧</span>
              <span className="sparkle s3">✦</span>
              <span className="sparkle s4">✧</span>
            </div>
          </div>
        )}

        {!isLoadingAiQuiz && aiError && quiz.started && (
          <div className="ai-fallback-notice" style={{
            textAlign: 'center', padding: '8px 16px', margin: '8px 0',
            background: 'var(--warning-bg, #fff3cd)', color: 'var(--warning-text, #856404)',
            borderRadius: '8px', fontSize: '0.85rem'
          }}>
            ⚡ AI 出题暂不可用，已切换到经典题库
          </div>
        )}

        {(() => {
          const currentQ = selectedQuizQuestions[quiz.currentIndex];
          return currentQ ? (
            <div className="quiz-game-area">
              <div className="quiz-progress">
                {t("gameQuestionProgress", { current: quiz.currentIndex + 1, total: selectedQuizQuestions.length })}
                <span className="quiz-score-inline">{t("gameScoreInline", { points: quiz.score * 2 })}</span>
              </div>

              <div className="quiz-question-block">
                <p className="quiz-question-text">{currentQ.question}</p>
              </div>

              <div className="quiz-options-list">
                {currentQ.options.map((option, idx) => {
                  let optionClass = "quiz-option-btn";
                  if (quiz.answered) {
                    // 已提交：显示正确/错误标记
                    if (idx === currentQ.correctIndex) {
                      optionClass += " correct";
                    } else if (idx === quiz.selectedIndex && idx !== currentQ.correctIndex) {
                      optionClass += " wrong";
                    }
                  } else if (localSelectedIndex === idx) {
                    // 未提交：显示选中高亮
                    optionClass += " selected";
                  }
                  return (
                    <button
                      key={idx}
                      className={optionClass}
                      type="button"
                      onClick={() => handleQuizOptionSelect(idx)}
                      disabled={quiz.answered}
                    >
                      <span className="quiz-option-letter">{String.fromCharCode(65 + idx)}</span>
                      <span className="quiz-option-text">{option}</span>
                    </button>
                  );
                })}
              </div>

              {quiz.feedback && (
                <p className={`quiz-feedback ${quiz.answered ? (quiz.selectedIndex === currentQ.correctIndex ? "success" : "error") : "info"}`}>
                  {quiz.feedback}
                </p>
              )}

              <div className="quiz-actions">
                {!quiz.answered ? (
                  /* 未提交：显示确认答案按钮 */
                  <button
                    className="button primary quiz-submit-btn"
                    type="button"
                    onClick={handleQuizSubmit}
                    disabled={localSelectedIndex === null}
                  >
                    {t("gameConfirmSubmit")}
                  </button>
                ) : (
                  /* 已提交：显示下一题按钮 */
                  <button className="button primary quiz-next-btn" type="button" onClick={handleQuizNext}>
                    {quiz.currentIndex === selectedQuizQuestions.length - 1 ? t("gameViewResult") : t("gameNextQuestion")}
                  </button>
                )}
                <button className="ghost-button" type="button" onClick={handleBackToSelect}>
                  {t("gameBackSelect")}
                </button>
              </div>
            </div>
          ) : null;
        })()}
      </div>
    );
  };

  // ---- Puzzle 游戏界面 ----
  const renderPuzzleGame = () => (
    <div className="puzzle-container">
      <div className="section-heading light">
        <p className="eyebrow">English Word Puzzle</p>
        <h2>{showResult ? t("gamePuzzleResultTitle") : quiz.started ? t("gamePuzzleRunningTitle") : t("gamePuzzleUnlockTitle")}</h2>
      </div>

      <div className="puzzle-inner-wrap">
        {!quiz.started && !showResult ? (
          <div className="puzzle-lock">
            <div className="puzzle-lock-icon">🧩</div>
            <h3>{todayLog ? t("gamePuzzleUnlocked") : t("gameLockedTitle")}</h3>
            <p>
              {todayLog
                ? t("gamePuzzleUnlockedDesc")
                : t("gamePuzzleLockedDesc")}
            </p>
            {todayLog ? (
              <button className="button primary puzzle-start-btn" type="button" onClick={handleSelectPuzzle}>
                {t("gameStartPuzzle")}
              </button>
            ) : null}
          </div>
        ) : showResult ? (
          <div className="puzzle-result">
            <div className="result-trophy">
              {roundScore >= 4 ? "🏆" : roundScore >= 2 ? "🥈" : "🥉"}
            </div>
            <h3>{t("gameChallengeComplete")}</h3>
            <div className="result-stats-grid">
              <div className="result-stat">
                <span className="result-stat-value">{correctCount}</span>
                <span className="result-stat-label">{t("gameCorrect")}</span>
              </div>
              <div className="result-stat">
                <span className="result-stat-value">{PUZZLE_ROUND_SIZE}</span>
                <span className="result-stat-label">{t("gameTotalQuestions")}</span>
              </div>
              <div className="result-stat">
                <span className="result-stat-value highlight">{roundScore}</span>
                <span className="result-stat-label">{t("gamePointsEarnedCapped")}</span>
              </div>
              <div className="result-stat">
                <span className="result-stat-value">{getLevelText(level)}</span>
                <span className="result-stat-label">{t("gameReachedLevel")}</span>
              </div>
            </div>
            <div className="result-detail">
              <p>{quiz.result || t("gameGreatJob")}</p>
            </div>
            {todayQuizReward ? (
              <p className="result-replay-hint">{t("gameCanContinuePractice")}</p>
            ) : null}
            <div className="game-result-actions">
              <button className="button secondary" type="button" onClick={handleBackToSelect}>
                {t("gameBackToSelect")}
              </button>
              <button
                className="button primary"
                type="button"
                onClick={() => {
                  setShowResult(false);
                  handleSelectPuzzle();
                }}
              >
                {t("gamePlayAnotherRound")}
              </button>
            </div>
          </div>
        ) : (
          <div className={`puzzle-game-area ${celebrate ? "celebrating" : ""}`}>
            <div className="puzzle-status-bar">
              <div className="status-left">
                <span className="puzzle-level-badge" style={{ color: levelInfo.color }}>
                  {levelInfo.emoji} {getLevelText(level)}
                </span>
                <span className="puzzle-progress">
                  {t("gamePuzzleProgress", { current: questionIndex + 1, total: PUZZLE_ROUND_SIZE })}
                </span>
              </div>
              <div className="status-right">
                <span className="puzzle-score">{t("gamePuzzleScore", { points: roundScore })}</span>
                {streak > 1 ? (
                  <span className="puzzle-streak">🔥 ×{streak}</span>
                ) : null}
              </div>
            </div>

            {currentWord && (
              <div className="puzzle-word-hint">
                <span className="hint-emoji">{currentWord.emoji}</span>
                <div className="hint-text-group">
                  <span className="hint-translation">{currentWord.translation}</span>
                  <span className="hint-sentence">{currentWord.hint}</span>
                </div>
                <button
                  className="puzzle-hint-btn"
                  type="button"
                  onClick={handleHint}
                  disabled={hintUsed}
                  title={t("gameHintTooltip")}
                >
                  💡 {hintUsed ? t("gameHintUsed") : t("gameHint")}
                </button>
              </div>
            )}

            <div className="puzzle-slots-row">
              {slotValues.map((val, idx) => (
                <button
                  key={`slot_${idx}_${val?.tileId || "empty"}`}
                  className={`puzzle-slot ${val ? "filled" : "empty"} ${
                    feedback.tone === "error" && val?.letter !== currentWord?.word[idx]
                      ? "wrong-letter"
                      : ""
                  } ${feedback.tone === "success" ? "correct-letter" : ""}`}
                  type="button"
                  onClick={() => handleSlotClick(idx)}
                >
                  {val ? val.letter.toUpperCase() : ""}
                </button>
              ))}
            </div>

            {feedback.text ? (
              <p className={`puzzle-feedback puzzle-feedback-${feedback.tone}`}>
                {feedback.text}
              </p>
            ) : null}

            <div className="puzzle-tile-pool">
              {shuffledTiles.map((tile) => (
                <button
                  key={tile.id}
                  className={`puzzle-tile ${tile.status}`}
                  type="button"
                  onClick={() => handleTileClick(tile.id)}
                  disabled={tile.status === "slotted"}
                >
                  {tile.letter.toUpperCase()}
                </button>
              ))}
            </div>

            <div className="puzzle-actions">
              <button
                className="button secondary puzzle-submit-btn"
                type="button"
                onClick={checkAnswer}
                disabled={
                  slotValues.some((v) => v === null) || isChecking || celebrate
                }
              >
                {t("gameConfirmSubmit")}
              </button>
              <button
                className="ghost-button puzzle-clear-btn"
                type="button"
                onClick={() => {
                  if (isChecking || celebrate) return;
                  setShuffledTiles((prev) =>
                    prev.map((t) => (t.status === "slotted" ? { ...t, status: "pool" } : t))
                  );
                  setSlotValues(new Array(currentWord?.word?.length || 0).fill(null));
                  setFeedback({ text: "", tone: "" });
                }}
                disabled={isChecking || celebrate}
              >
                {t("gameResetQuestion")}
              </button>
              <button className="ghost-button" type="button" onClick={handleBackToSelect}>
                {t("gameBackSelect")}
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );

  /* ==================== 主渲染逻辑 ==================== */
  return (
    <section className="panel panel-night">
      {/* 未登录/未完成日志 → 锁定提示 */}
      {!todayLog ? (
        renderLocked()
      ) : !quiz.started && !selectedGame && !showResult ? (
        /* 游戏选择界面 */
        renderGameSelect()
      ) : selectedGame === "quiz" ? (
        /* Quiz 问答游戏 */
        renderQuizGame()
      ) : selectedGame === "puzzle" ? (
        /* Puzzle 拼图游戏 */
        renderPuzzleGame()
      ) : (
        /* fallback: 选择界面 */
        renderGameSelect()
      )}
    </section>
  );
}
