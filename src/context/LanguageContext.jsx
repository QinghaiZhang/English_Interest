import { createContext, useContext, useState, useCallback } from "react";

const LanguageContext = createContext({
  lang: "zh",
  toggleLang: () => {},
  t: (key) => key,
  getRoleLabel: (role) => role,
});

export function LanguageProvider({ children }) {
  const [lang, setLang] = useState(() => {
    try {
      return localStorage.getItem("app-lang") || "zh";
    } catch {
      return "zh";
    }
  });

  const toggleLang = useCallback(() => {
    setLang((prev) => {
      const next = prev === "zh" ? "en" : "zh";
      try {
        localStorage.setItem("app-lang", next);
      } catch {
        // private mode
      }
      return next;
    });
  }, []);

  const t = useCallback(
    (key, vars = {}) => {
      let text = TRANSLATIONS[lang]?.[key] ?? TRANSLATIONS.zh[key] ?? key;
      Object.entries(vars).forEach(([k, v]) => {
        text = text.replace(new RegExp(`\\{${k}\\}`, "g"), String(v));
      });
      return text;
    },
    [lang]
  );

  const getRoleLabel = useCallback((role) => {
    const key = ROLE_KEYS[role];
    return key ? t(key) : role;
  }, [t]);

  return (
    <LanguageContext.Provider value={{ lang, toggleLang, t, getRoleLabel }}>
      {children}
    </LanguageContext.Provider>
  );
}

export function useLanguage() {
  return useContext(LanguageContext);
}

const ROLE_KEYS = {
  "爸爸": "roleFather",
  "妈妈": "roleMother",
  "宝宝": "roleBaby",
  "哥哥": "roleBrother",
  "姐姐": "roleSister",
  "爷爷": "roleGrandpa",
  "奶奶": "roleGrandma",
};

const TRANSLATIONS = {
  zh: {
    // Role translations
    roleFather: "爸爸",
    roleMother: "妈妈",
    roleBaby: "宝宝",
    roleBrother: "哥哥",
    roleSister: "姐姐",
    roleGrandpa: "爷爷",
    roleGrandma: "奶奶",

    // AppShell & Global Nav
    brandKickerDefault: "Family English Time",
    brandKickerHP: "Hogwarts English",
    brandTitleDefault: "亲子趣味英语学习站",
    brandTitleHP: "霍格沃茨英语魔法学校",
    navDashboard: "今日任务",
    navNotebook: "单词本",
    navFamily: "家庭成员",
    navFamilyJournal: "家庭时光",
    navGame: "小游戏",
    navHistory: "排行榜",
    navRewards: "奖励",
    navVocab: "单词卡",
    navAdmin: "家长后台",
    btnThemeHP: "进入霍格沃茨模式",
    btnThemeDefault: "切换到普通模式",
    btnLogout: "退出登录",
    btnLogin: "登录",

    // Footer
    footerDefault:
      "亲子趣味英语学习站 · 每个模块独立页面 · 角色化主页 · 自动单词本 · 日志积分 · 小游戏解锁 · 家长后台。",
    footerHP:
      "Hogwarts School of English · 霍格沃茨英语魔法学校 · 角色化学院 · 自动咒语本 · 日志积分 · 魔法挑战 · 家长后台。",

    // HomePage
    homeLoading: "正在加载...",
    homeHeroTitle: "每天一点点，\n英语更自然",
    homeHeroSubtitle:
      "爸爸、妈妈、宝宝都有专属的英语主页和成长节奏。完成日志，收集单词，解锁魔法挑战。",
    homeHeroCTA: "开始今日任务",
    homeHeroCTAFallback: "进入学习空间",
    homeHeroFamilyJournal: "家庭时光",
    homeLoginTitle: "欢迎回来",
    homeLoginSubtitle: "登录后进入你的专属学习空间",
    homeLoginUsernamePlaceholder: "用户名",
    homeLoginPasswordPlaceholder: "密码",
    homeLoginSubmit: "登录",
    homeLoginHint: "Qinghai / Huiying / Sophia",
    homeUserTotalPoints: "总积分",
    homeUserNotebook: "单词本",
    homeUserTodayLog: "今日日志",
    homeUserCheckedIn: "今日已打卡",
    homeUserNotCheckedIn: "今日未打卡",
    homeUserLogout: "退出",
    homeStatusLogs: "日志",
    homeStatusFamilyPoints: "家庭积分",
    homeStatusChampion: "本月冠军",
    homeStatusLoggedIn: "已登录",
    homeStatusNotLoggedIn: "未登录",
    homeStatusPending: "待定",
    homePointsSuffix: "分",
    homeRoleTitle: "选择一个家庭角色，进入你的专属英语世界。",
    homeRoleBadgePoints: "本月 {points} 分",
    homeRoleNotebookEmpty: "今日单词本",
    homeRoleNotebookCount: "已收录 {count} 个关键词",
    homeRoleNotebookHint: "完成日志后自动出现",

    // DashboardPage
    dashLoading: "正在加载数据...",
    dashEyebrow: "LEARNING LOG / DIARY",
    dashTitle: "完成 1 篇英文日志即可解锁小游戏",
    dashTitleMission: "今天的英文复盘任务",
    dashPointsHint: "完成日志 +10 分",
    dashLabelLearned: "今天学了什么",
    dashLabelDifficulty: "今天哪里觉得难",
    dashLabelStory: "用英语写一段真实复盘",
    dashPlaceholderLearned: "如: 今天背了 20 个单词 / listened to BBC News",
    dashPlaceholderDifficulty: "如: 听 BBC News 还是不太懂",
    dashPlaceholderStory:
      "例如: I was tired but finished my homework. Today I learned 20 new words.",
    dashMediaLabel: "添加图片或语音（可选）",
    dashMediaImagesLabel: "📷 添加照片（可选，最多 4 张）",
    dashUploadImage: "上传图片",
    dashRemoveTitle: "删除",
    dashMediaAudioLabel: "🎙️ 语音复盘（可选，最长 60 秒）",
    dashRecordHint: "🎙️ 按住录音",
    dashRecording: "🔴 录制中 {time}",
    dashAudioFallback:
      "当前为 HTTP 连接，浏览器禁止麦克风访问。你可以先在其他设备录音，再上传音频文件。",
    dashUploadAudio: "📁 上传音频文件",
    dashRemoveAudio: "删除语音",
    dashSubmitDiary: "保存日志",
    dashCurrentMember: "CURRENT MEMBER",
    dashMemberBoard: "{name} 的今日看板",
    dashPleaseLogin: "请先登录成员",
    dashStreak: "连续 {days} 天",
    dashTotalPoints: "总积分",
    dashMonthlyPoints: "本月积分",
    dashTodayLogStatus: "今日日志",
    dashTodayLogDone: "已完成",
    dashTodayLogTodo: "未完成",
    dashTodayGame: "今日游戏",
    dashTodayGameDone: "已通关",
    dashTodayGameNotStarted: "未开始",
    dashWishLabel: "本月想要的奖励",
    dashWishPlaceholder: "如: 哈根达斯 / 汉堡 / 盲盒",
    dashSaveWish: "保存我的奖励愿望",
    dashBrowserNoRecord: "您的浏览器不支持语音录制。",
    dashMicPermissionDenied: "无法访问麦克风，请检查权限设置。",
    dashOpenGame: "打开英文小游戏",

    // NotebookPage
    notebookAutoTitle: "自动单词本",
    notebookMyTitle: "{name} 的自动单词本",
    notebookLoginHint: "登录后查看你的单词本",
    notebookAutoDesc:
      "系统会从你写下的英文日志、困难描述和学习内容中自动提取关键词，不需要手动抄写。",
    notebookAppearCount: "出现 {count} 次",
    notebookEmptyAuto: "还没有自动收录内容，先写一篇英文复盘吧。",
    notebookFamilyHotTitle: "家庭热门词汇",
    notebookFamilyHotEmpty: "家庭热词会在写日志后自动出现",

    // FamilyPage
    familyTitle: "家庭成员",
    familyWishLabel: "想要: {wish}",
    familySurpriseReward: "惊喜奖励",
    familyMonthlyPoints: "本月积分",
    familyRank: "家庭排名",
    familyLogDone: "今日日志已完成",
    familyLogTodo: "今日日志未完成",
    familyGameDone: "小游戏已通关",
    familyGameTodo: "小游戏待挑战",

    // GamePage
    gameTitle: "小游戏",
    gameLockedTitle: "先完成今日英文日志",
    gameLockedHint: "完成日志后，这里会解锁好玩的英文小游戏。",
    gameSelectTitle: "🎮 选择一个小游戏",
    gameQuiz: "知识问答",
    gameQuizDesc1: "英文句子理解和语法选择题，共 {count} 道题目。",
    gameQuizDesc2: "测试你的英文阅读和理解能力。",
    gameQuizCount: "{count} 道题",
    gameQuizMaxPoints: "⭐ 最高 8 分",
    gamePuzzle: "拼字拼图",
    gamePuzzleDesc1: "把打乱的字母重新排列，拼出正确的英文单词。",
    gamePuzzleDesc2: "连续答对还能升级难度，挑战更长单词！",
    gamePuzzleCount: "{count} 道题",
    gamePuzzleMaxPoints: "⭐ 最高 5 分",
    gameAlreadyGotPoints: "今天已经拿到小游戏积分了，还可以继续练习。",
    gameQuizResultTitle: "📝 问答挑战结果",
    gameChallengeComplete: "挑战完成！",
    gameCorrect: "答对",
    gameTotalQuestions: "总题数",
    gamePointsEarned: "获得积分",
    gamePointsEarnedCapped: "获得积分（上限5）",
    gameBackToSelect: "← 返回选择其他游戏",
    gamePlayAgain: "🔄 再玩一次",
    gameQuizRunningTitle: "📝 英文知识问答",
    gameQuestionProgress: "第 {current}/{total} 题",
    gameScoreInline: "⭐ 已得 {points} 分",
    gameViewResult: "📊 查看结果",
    gameNextQuestion: "➡️ 下一题",
    gameBackSelect: "← 返回选择",
    gamePuzzleResultTitle: "拼图挑战结果",
    gamePuzzleRunningTitle: "🧩 英文拼写拼图",
    gamePuzzleUnlockTitle: "日志完成后解锁小游戏",
    gamePuzzleUnlocked: "拼图游戏已解锁！",
    gamePuzzleUnlockedDesc:
      "把打乱的英文字母重新排列，拼出正确的单词吧！连续答对还能升级难度哦～",
    gamePuzzleLockedDesc: "完成日志后，这里会解锁好玩的英文拼图小游戏。",
    gameStartPuzzle: "🎮 开始拼图挑战",
    gameReachedLevel: "达到难度",
    gameGreatJob: "完成得很棒！",
    gameCanContinuePractice:
      "今天已经拿到积分了，还可以继续练习提升水平哦～",
    gamePlayAnotherRound: "🔄 再玩一局",
    gamePuzzleProgress: "第 {current}/{total} 题",
    gamePuzzleScore: "⭐ {points}/5分",
    gameHint: "提示",
    gameHintUsed: "已提示",
    gameHintTooltip: "获取提示",
    gameHintText: "💡 提示：首字母是 {letter}",
    gameConfirmSubmit: "✅ 确认提交",
    gameResetQuestion: "🔄 重置本题",
    gamePleaseComplete: "请先拼完所有字母～",
    gameCorrectFeedback:
      "🎉 太棒了！{word} = {translation} (+{points}分)",
    gameLevelUp: " ⬆️ 升级到 {level}！",
    gameWrongFeedback: "❌ 不对哦，正确答案是 {word}",
    gamePuzzleFinalResult:
      "🏆 {name} 拼图挑战完成！\n答对 {correct}/{total} 题，获得 {points} 分！（上限5分）",
    gamePuzzleAlreadyRewarded:
      "{name} 本次答对 {correct}/{total} 题。今天的积分已经领取过了，可以继续练习哦～",
    gamePuzzleNoPoints: "{name} 完成了本轮练习，继续加油！",
    levelEasy: "简单",
    levelMedium: "中等",
    levelHard: "困难",

    // HistoryPage
    historyTitle: "排行榜",
    historyRecentLogs: "最近的英文复盘",
    historyLearnedLabel: "学了什么:",
    historyDifficultyLabel: "遇到的困难:",
    historyStoryLabel: "英文复盘:",
    historyUnknownMember: "未知成员",
    historyLog: "日志",
    historyImageAlt: "{name} 图片 {n}",
    historyAudioLabel: "🎙️ 语音复盘",
    historyEmptyLogs: "还没有日志记录，今天就从第一篇开始。",
    historyMonthlyBoard: "本月积分榜",
    historyRealtimeUpdate: "实时更新",
    historyPointsUnit: "分",
    historyEmptyRank: "本月还没有积分，开始写第一篇日志吧。",
    historyWants: "想要",
    historyFamilyJournalTitle: "历史家庭英语日记",
    historyParticipants: "人参与",
    historyEmptyFamilyJournal: "还没有家庭日记。",

    // RewardsPage
    rewardsTitle: "奖励池",
    rewardsAvailable: "可以争取的奖励",
    rewardIceCream: "哈根达斯",
    rewardBurger: "汉堡套餐",
    rewardBlindBox: "惊喜盲盒",
    rewardMovieNight: "亲子电影夜",
    rewardPark: "游乐场通行券",
    rewardBook: "新绘本一本",
    rewardsChampionPrediction: "当前冠军预测",
    rewardsLeading: "当前以 {points} 分领先。",
    rewardsIfSettled: "如果今天就结算，TA 将获得: {reward}",
    rewardsNoChampion: "本月冠军还在等待产生。",
    rewardsHistorySettlements: "历史月度结算",
    rewardsMonthChampion: "{month} 冠军: {winner}",
    rewardsArchiveDetail: "{role} · {points} 分 · 奖励 {reward}",
    rewardsEmptySettlements: "还没有月度结算记录。",

    // AdminPage
    adminTitle: "家长后台",
    adminManageUsers: "管理家庭用户",
    adminManageDesc:
      "家长可以新增成员、编辑角色、调整 PIN、修改奖励愿望，必要时删除成员。",
    adminMemberInfo: "{role} · 密码 {pin} · 愿望 {wish}",
    adminNotBound: "未绑定",
    adminUsernameLabel: "用户名: {username}",
    adminEdit: "编辑",
    adminDelete: "删除",
    adminEditingName: "编辑 {name}",
    adminAddNewMember: "添加新成员",
    adminMemberName: "成员名称",
    adminNamePlaceholder: "如: 爷爷 Mike",
    adminRole: "角色",
    adminLoginPassword: "登录密码",
    adminPinPlaceholder: "如: zqh / why / zlh",
    adminRewardWish: "奖励愿望",
    adminWishPlaceholder: "如: 哈根达斯 / 小盲盒",
    adminBindUsername: "绑定用户名",
    adminUsernamePlaceholder: "如: Qinghai / Huiying / Sophia",
    adminHomeBackground: "主页背景图路径",
    adminBackgroundPlaceholder: "如: /images/sophia-bg.jpg",
    adminSaveMember: "保存成员信息",
    adminAddMemberBtn: "添加成员",
    adminCancelEdit: "取消编辑",
    adminFamilyCount: "家庭人数",
    adminMonthlyLogs: "本月已完成日志",
    adminSettlementTitle: "月度积分结算",
    adminSettlementDesc:
      "每个月只结算一次。结算后会记录当月冠军、积分和想要的奖励，方便家庭奖励兑现。",
    adminSelectMonth: "选择结算月份",
    adminNoSettlementMonth: "暂无可结算月份",
    adminGenerateSettlement: "生成月度结算",
    adminNoPermission: "当前账号没有家长后台权限",
    adminNoPermissionDesc:
      "请使用爸爸或妈妈角色登录，才能管理成员、修改 PIN、配置奖励和做月度结算。",

    // VocabPage
    vocabTitle: "单词卡",
    vocabSpeakWord: "发音单词",
    vocabSpeakSentence: "朗读例句",

    // FamilyJournalPage
    journalTitle: "家庭英语时光",
    journalDesc:
      "爸爸、妈妈、宝宝各自写一段英文，合并成一篇完整的家庭日记。",
    journalSubmitted: "已提交",
    journalPlaceholder: "{name}，用英语写一段今天的感受...",
    journalUpdate: "更新我的段落",
    journalSubmit: "提交我的段落",
    journalNotWritten: "{name} 还没有写段落，登录后可编辑。",
    journalTodayTitle: "📖 今天的家庭英语日记",
    journalCompleteBadge: "✅ 今日日记已完成",
    journalWaiting: "等待全家人提交...",
    journalSays: "说：",
    journalNotSubmitted: "（尚未提交）",
    journalHistoryTitle: "历史家庭日记",
    journalParticipants: "人参与",
    journalEmpty: "还没有家庭日记，今天就开始第一篇吧。",
  },

  en: {
    // Role translations
    roleFather: "Father",
    roleMother: "Mother",
    roleBaby: "Baby",
    roleBrother: "Brother",
    roleSister: "Sister",
    roleGrandpa: "Grandpa",
    roleGrandma: "Grandma",

    // AppShell & Global Nav
    brandKickerDefault: "Family English Time",
    brandKickerHP: "Hogwarts English",
    brandTitleDefault: "Family Fun English Learning",
    brandTitleHP: "Hogwarts School of English",
    navDashboard: "Daily Task",
    navNotebook: "Notebook",
    navFamily: "Family",
    navFamilyJournal: "Family Time",
    navGame: "Games",
    navHistory: "Leaderboard",
    navRewards: "Rewards",
    navVocab: "Word Cards",
    navAdmin: "Parent Dashboard",
    btnThemeHP: "Enter Hogwarts Mode",
    btnThemeDefault: "Switch to Normal Mode",
    btnLogout: "Logout",
    btnLogin: "Login",

    // Footer
    footerDefault:
      "Family Fun English Learning · Role-based homepages · Auto vocabulary · Journal points · Mini-games · Parent dashboard.",
    footerHP:
      "Hogwarts School of English · House-based roles · Auto spellbook · Journal points · Magical challenges · Parent dashboard.",

    // HomePage
    homeLoading: "Loading...",
    homeHeroTitle: "A little every day,\nEnglish comes naturally",
    homeHeroSubtitle:
      "Dad, Mom, and Baby each have their own English homepage and learning pace. Complete journals, collect words, unlock magical challenges.",
    homeHeroCTA: "Start Today's Task",
    homeHeroCTAFallback: "Enter Learning Space",
    homeHeroFamilyJournal: "Family Time",
    homeLoginTitle: "Welcome Back",
    homeLoginSubtitle: "Log in to enter your exclusive learning space",
    homeLoginUsernamePlaceholder: "Username",
    homeLoginPasswordPlaceholder: "Password",
    homeLoginSubmit: "Login",
    homeLoginHint: "Qinghai / Huiying / Sophia",
    homeUserTotalPoints: "Total Points",
    homeUserNotebook: "Notebook",
    homeUserTodayLog: "Today's Log",
    homeUserCheckedIn: "Checked In",
    homeUserNotCheckedIn: "Not Checked In",
    homeUserLogout: "Logout",
    homeStatusLogs: "Logs",
    homeStatusFamilyPoints: "Family Points",
    homeStatusChampion: "Monthly Champion",
    homeStatusLoggedIn: "Logged In",
    homeStatusNotLoggedIn: "Not Logged In",
    homeStatusPending: "Pending",
    homePointsSuffix: "pts",
    homeRoleTitle:
      "Choose a family role and enter your exclusive English world.",
    homeRoleBadgePoints: "{points} pts this month",
    homeRoleNotebookEmpty: "Today's Notebook",
    homeRoleNotebookCount: "{count} words collected",
    homeRoleNotebookHint: "Appears automatically after completing journal",

    // DashboardPage
    dashLoading: "Loading data...",
    dashEyebrow: "LEARNING LOG / DIARY",
    dashTitle: "Complete 1 English journal to unlock mini-games",
    dashTitleMission: "Today's English Journal Task",
    dashPointsHint: "+10 pts per journal",
    dashLabelLearned: "What did you learn today?",
    dashLabelDifficulty: "What was difficult today?",
    dashLabelStory: "Write a real reflection in English",
    dashPlaceholderLearned:
      "e.g. Learned 20 words today / listened to BBC News",
    dashPlaceholderDifficulty: "e.g. Still don't understand BBC News",
    dashPlaceholderStory:
      "e.g. I was tired but finished my homework. Today I learned 20 new words.",
    dashMediaLabel: "Add images or voice (optional)",
    dashMediaImagesLabel: "📷 Add Photos (optional, max 4)",
    dashUploadImage: "Upload Image",
    dashRemoveTitle: "Remove",
    dashMediaAudioLabel: "🎙️ Voice Journal (optional, max 60s)",
    dashRecordHint: "🎙️ Hold to Record",
    dashRecording: "🔴 Recording {time}",
    dashAudioFallback:
      "You are on an HTTP connection, so the browser blocks microphone access. You can record on another device and upload the audio file.",
    dashUploadAudio: "📁 Upload Audio File",
    dashRemoveAudio: "Remove Audio",
    dashSubmitDiary: "Save Journal",
    dashCurrentMember: "CURRENT MEMBER",
    dashMemberBoard: "{name}'s Daily Board",
    dashPleaseLogin: "Please log in first",
    dashStreak: "{days} day streak",
    dashTotalPoints: "Total Points",
    dashMonthlyPoints: "Monthly Points",
    dashTodayLogStatus: "Today's Log",
    dashTodayLogDone: "Done",
    dashTodayLogTodo: "Pending",
    dashTodayGame: "Today's Game",
    dashTodayGameDone: "Cleared",
    dashTodayGameNotStarted: "Not Started",
    dashWishLabel: "This month's reward wish",
    dashWishPlaceholder: "e.g. Haagen-Dazs / Burger / Blind Box",
    dashSaveWish: "Save My Reward Wish",
    dashBrowserNoRecord: "Your browser does not support voice recording.",
    dashMicPermissionDenied:
      "Cannot access microphone. Please check permission settings.",
    dashOpenGame: "Open English Mini-Games",

    // NotebookPage
    notebookAutoTitle: "Auto Notebook",
    notebookMyTitle: "{name}'s Auto Notebook",
    notebookLoginHint: "Log in to view your notebook",
    notebookAutoDesc:
      "The system automatically extracts keywords from your English journals, difficulty descriptions, and learning content. No manual copying needed.",
    notebookAppearCount: "Appeared {count} times",
    notebookEmptyAuto: "No auto-collected content yet. Write an English journal first!",
    notebookFamilyHotTitle: "Family Hot Words",
    notebookFamilyHotEmpty:
      "Family hot words will appear automatically after writing journals.",

    // FamilyPage
    familyTitle: "Family Members",
    familyWishLabel: "Wants: {wish}",
    familySurpriseReward: "Surprise Reward",
    familyMonthlyPoints: "Monthly Points",
    familyRank: "Family Rank",
    familyLogDone: "Today's journal completed",
    familyLogTodo: "Today's journal pending",
    familyGameDone: "Mini-game cleared",
    familyGameTodo: "Mini-game pending",

    // GamePage
    gameTitle: "Mini Games",
    gameLockedTitle: "Complete today's English journal first",
    gameLockedHint:
      "Fun English mini-games will unlock after you complete your journal.",
    gameSelectTitle: "🎮 Choose a Mini Game",
    gameQuiz: "Quiz Challenge",
    gameQuizDesc1:
      "English sentence comprehension and grammar questions, {count} questions total.",
    gameQuizDesc2: "Test your English reading and comprehension.",
    gameQuizCount: "{count} questions",
    gameQuizMaxPoints: "⭐ Max 8 pts",
    gamePuzzle: "Word Puzzle",
    gamePuzzleDesc1:
      "Rearrange scrambled letters to spell the correct English word.",
    gamePuzzleDesc2:
      "Answer correctly in a row to level up and challenge longer words!",
    gamePuzzleCount: "{count} questions",
    gamePuzzleMaxPoints: "⭐ Max 5 pts",
    gameAlreadyGotPoints:
      "You've already claimed mini-game points today, but you can keep practicing.",
    gameQuizResultTitle: "📝 Quiz Results",
    gameChallengeComplete: "Challenge Complete!",
    gameCorrect: "Correct",
    gameTotalQuestions: "Total Questions",
    gamePointsEarned: "Points Earned",
    gamePointsEarnedCapped: "Points Earned (Max 5)",
    gameBackToSelect: "← Back to Game Selection",
    gamePlayAgain: "🔄 Play Again",
    gameQuizRunningTitle: "📝 English Knowledge Quiz",
    gameQuestionProgress: "Question {current} of {total}",
    gameScoreInline: "⭐ {points} pts",
    gameViewResult: "📊 View Results",
    gameNextQuestion: "➡️ Next Question",
    gameBackSelect: "← Back to Selection",
    gamePuzzleResultTitle: "Puzzle Results",
    gamePuzzleRunningTitle: "🧩 English Spelling Puzzle",
    gamePuzzleUnlockTitle: "Complete journal to unlock games",
    gamePuzzleUnlocked: "Puzzle game unlocked!",
    gamePuzzleUnlockedDesc:
      "Rearrange scrambled letters to spell words correctly! Consecutive correct answers level you up!",
    gamePuzzleLockedDesc:
      "Complete your journal to unlock the English puzzle mini-game.",
    gameStartPuzzle: "🎮 Start Puzzle Challenge",
    gameReachedLevel: "Level Reached",
    gameGreatJob: "Great job!",
    gameCanContinuePractice:
      "You've already claimed points today, but keep practicing to improve!",
    gamePlayAnotherRound: "🔄 Play Another Round",
    gamePuzzleProgress: "Question {current} of {total}",
    gamePuzzleScore: "⭐ {points}/5 pts",
    gameHint: "Hint",
    gameHintUsed: "Hint Used",
    gameHintTooltip: "Get a hint",
    gameHintText: "💡 Hint: First letter is {letter}",
    gameConfirmSubmit: "✅ Submit",
    gameResetQuestion: "🔄 Reset Question",
    gamePleaseComplete: "Please fill in all letters first~",
    gameCorrectFeedback:
      "🎉 Awesome! {word} = {translation} (+{points} pts)",
    gameLevelUp: " ⬆️ Leveled up to {level}!",
    gameWrongFeedback: "❌ Not quite, the correct answer is {word}",
    gamePuzzleFinalResult:
      "🏆 {name} completed the puzzle challenge!\n{correct}/{total} correct, earned {points} pts! (Max 5)",
    gamePuzzleAlreadyRewarded:
      "{name} got {correct}/{total} correct today. Points already claimed, but keep practicing!",
    gamePuzzleNoPoints: "{name} finished this round, keep it up!",
    levelEasy: "Easy",
    levelMedium: "Medium",
    levelHard: "Hard",

    // HistoryPage
    historyTitle: "Leaderboard",
    historyRecentLogs: "Recent English Journals",
    historyLearnedLabel: "Learned:",
    historyDifficultyLabel: "Difficulties:",
    historyStoryLabel: "English Reflection:",
    historyUnknownMember: "Unknown Member",
    historyLog: "Log",
    historyImageAlt: "{name} image {n}",
    historyAudioLabel: "🎙️ Voice Journal",
    historyEmptyLogs: "No journal records yet. Start with your first one today.",
    historyMonthlyBoard: "Monthly Leaderboard",
    historyRealtimeUpdate: "Live Update",
    historyPointsUnit: "pts",
    historyEmptyRank:
      "No points this month yet. Start writing your first journal!",
    historyWants: "Wish:",
    historyFamilyJournalTitle: "Family Journal History",
    historyParticipants: "participants",
    historyEmptyFamilyJournal: "No family journals yet.",

    // RewardsPage
    rewardsTitle: "Reward Pool",
    rewardsAvailable: "Available Rewards",
    rewardIceCream: "Ice Cream",
    rewardBurger: "Burger Meal",
    rewardBlindBox: "Surprise Blind Box",
    rewardMovieNight: "Family Movie Night",
    rewardPark: "Amusement Park Pass",
    rewardBook: "New Picture Book",
    rewardsChampionPrediction: "Current Champion Prediction",
    rewardsLeading: "Leading with {points} points.",
    rewardsIfSettled: "If settled today, they will receive: {reward}",
    rewardsNoChampion: "This month's champion is yet to be decided.",
    rewardsHistorySettlements: "Past Monthly Settlements",
    rewardsMonthChampion: "{month} Champion: {winner}",
    rewardsArchiveDetail: "{role} · {points} pts · Reward: {reward}",
    rewardsEmptySettlements: "No monthly settlement records yet.",

    // AdminPage
    adminTitle: "Parent Dashboard",
    adminManageUsers: "Manage Family Users",
    adminManageDesc:
      "Parents can add members, edit roles, adjust PINs, modify reward wishes, and delete members when necessary.",
    adminMemberInfo: "{role} · PIN {pin} · Wish {wish}",
    adminNotBound: "Not Bound",
    adminUsernameLabel: "Username: {username}",
    adminEdit: "Edit",
    adminDelete: "Delete",
    adminEditingName: "Editing {name}",
    adminAddNewMember: "Add New Member",
    adminMemberName: "Member Name",
    adminNamePlaceholder: "e.g. Grandpa Mike",
    adminRole: "Role",
    adminLoginPassword: "Login Password",
    adminPinPlaceholder: "e.g. zqh / why / zlh",
    adminRewardWish: "Reward Wish",
    adminWishPlaceholder: "e.g. Haagen-Dazs / Small Blind Box",
    adminBindUsername: "Bind Username",
    adminUsernamePlaceholder: "e.g. Qinghai / Huiying / Sophia",
    adminHomeBackground: "Home Background Path",
    adminBackgroundPlaceholder: "e.g. /images/sophia-bg.jpg",
    adminSaveMember: "Save Member Info",
    adminAddMemberBtn: "Add Member",
    adminCancelEdit: "Cancel Edit",
    adminFamilyCount: "Family Size",
    adminMonthlyLogs: "Journals This Month",
    adminSettlementTitle: "Monthly Settlement",
    adminSettlementDesc:
      "Settle only once per month. After settlement, the monthly champion, points, and desired reward will be recorded for easy reward fulfillment.",
    adminSelectMonth: "Select Settlement Month",
    adminNoSettlementMonth: "No months available for settlement",
    adminGenerateSettlement: "Generate Monthly Settlement",
    adminNoPermission: "Current account does not have parent dashboard access",
    adminNoPermissionDesc:
      "Please log in as a Father or Mother role to manage members, modify PINs, configure rewards, and perform monthly settlements.",

    // VocabPage
    vocabTitle: "Word Cards",
    vocabSpeakWord: "Pronounce Word",
    vocabSpeakSentence: "Read Sentence",

    // FamilyJournalPage
    journalTitle: "Family English Time",
    journalDesc:
      "Dad, Mom, and Baby each write an English paragraph, combining into one complete family diary.",
    journalSubmitted: "Submitted",
    journalPlaceholder: "{name}, write about how you feel today in English...",
    journalUpdate: "Update My Paragraph",
    journalSubmit: "Submit My Paragraph",
    journalNotWritten:
      "{name} hasn't written a paragraph yet. Log in to edit.",
    journalTodayTitle: "📖 Today's Family English Diary",
    journalCompleteBadge: "✅ Today's Diary Complete",
    journalWaiting: "Waiting for everyone to submit...",
    journalSays: "says:",
    journalNotSubmitted: "(Not submitted yet)",
    journalHistoryTitle: "Family Journal History",
    journalParticipants: "participants",
    journalEmpty: "No family journals yet. Start the first one today!",
  },
};
