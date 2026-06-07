import { createContext, useContext, useEffect, useRef, useState } from "react";
import {
  getAuthSession,
  loadCloudFamilyState,
  saveCloudFamilyState,
  signInWithEmail,
  signOutAuth,
  subscribeToAuthChanges,
  uploadLogFile,
} from "../lib/familySync";
import quizBank from "../data/quizBank";
import { createEmptyAbilityModel, recordAnswer, deserializeAbilityModel, serializeAbilityModel } from '../config/abilityModel.js';
import { getTotalPoints, purchaseItem as purchaseItemPure, feedPet as feedPetPure, completeFeeding as completeFeedingPure } from './familyShopLogic.js';

const parentRoles = new Set(["爸爸", "妈妈"]);

const stopWords = new Set([
  "a", "an", "and", "are", "am", "after", "again", "all", "as", "at",
  "be", "because", "been", "before", "but", "by", "can", "could",
  "did", "do", "does", "for", "from", "had", "has", "have",
  "her", "him", "his", "i", "if", "in", "into", "is", "it", "its",
  "me", "my", "not", "of", "on", "or", "our", "she", "so", "still",
  "that", "the", "their", "them", "there", "they", "this", "to",
  "today", "very", "was", "we", "were", "will", "with", "you", "your",
]);

const vocabularyCards = [
  { word: "finish", translation: "完成", sentence: "I was tired but finished my homework." },
  { word: "practice", translation: "练习", sentence: "I practiced speaking for five minutes today." },
  { word: "difficult", translation: "困难的", sentence: "Some new words were difficult, but I kept reading them." },
  { word: "listen", translation: "听", sentence: "I listened to BBC News and finished it." },
  { word: "diary", translation: "日记", sentence: "I wrote my English diary after dinner." },
  { word: "reward", translation: "奖励", sentence: "The monthly winner can choose a special reward." },
];

const defaultMembers = [
  { id: "dad", name: "爸爸 Qinghai", role: "爸爸", pin: "qinghai123", rewardWish: "哈根达斯", authUsername: "Qinghai", homeBackground: "/images/dad-bg.jpg" },
  { id: "mom", name: "妈妈 Huiying", role: "妈妈", pin: "huiying123", rewardWish: "惊喜盲盒", authUsername: "Huiying", homeBackground: "/images/mom-bg.jpg" },
  { id: "baby", name: "宝宝 Sophia", role: "宝宝", pin: "sophia123", rewardWish: "汉堡套餐", authUsername: "Sophia", homeBackground: "/images/sophia-bg.jpg" },
];

const usernameToEmail = (username) => `${username.toLowerCase()}@family.local`;

// 兼容非 HTTPS 环境的 UUID 生成（crypto.randomUUID 需要 secure context）
function generateUUID() {
  if (typeof crypto !== "undefined" && typeof crypto.randomUUID === "function") {
    return crypto.randomUUID();
  }
  // fallback: 使用 crypto.getRandomValues（HTTP 下可用）或 Math.random
  if (typeof crypto !== "undefined" && typeof crypto.getRandomValues === "function") {
    const bytes = new Uint8Array(16);
    crypto.getRandomValues(bytes);
    bytes[6] = (bytes[6] & 0x0f) | 0x40; // version 4
    bytes[8] = (bytes[8] & 0x3f) | 0x80; // variant 10
    const hex = Array.from(bytes, (b) => b.toString(16).padStart(2, "0")).join("");
    return `${hex.slice(0, 8)}-${hex.slice(8, 12)}-${hex.slice(12, 16)}-${hex.slice(16, 20)}-${hex.slice(20)}`;
  }
  // 最终 fallback
  return "xxxxxxxx-xxxx-4xxx-yxxx-xxxxxxxxxxxx".replace(/[xy]/g, (c) => {
    const r = (Math.random() * 16) | 0;
    return (c === "x" ? r : (r & 0x3) | 0x8).toString(16);
  });
}

const initialDiary = { learned: "", difficulty: "", story: "", images: [], audioUrl: "" };
const initialDraft = { name: "", role: "宝宝", pin: "", rewardWish: "", authUsername: "", homeBackground: "" };

const defaultMemberMap = new Map(defaultMembers.map((m) => [m.id, m]));

function normalizeCloudState(cloudState) {
  if (!cloudState) return cloudState;
  return {
    ...cloudState,
    abilityModels: cloudState.abilityModels || {},
    pets: cloudState.pets || [],
    items: cloudState.items || [],
    purchases: cloudState.purchases || [],
    members: cloudState.members.map((member) => {
      const defaults = defaultMemberMap.get(member.id);
      return {
        ...member,
        homeBackground: member.homeBackground != null ? member.homeBackground : (defaults?.homeBackground || ""),
      };
    }),
  };
}

function createInitialState() {
  return {
    activeMemberId: null,
    members: defaultMembers,
    logs: [],
    quizRewards: [],
    monthlySettlements: [],
    familyLogs: [],
    abilityModels: {}, // keyed by memberId, populated lazily or from localStorage
    pets: [],
    items: [],
    purchases: [],
  };
}

function formatDateKey(date) {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");
  return `${year}-${month}-${day}`;
}

function getTodayKey() {
  return formatDateKey(new Date());
}

function getCurrentMonthKey() {
  return getTodayKey().slice(0, 7);
}

function slugify(value) {
  return value.toLowerCase().replace(/[^a-z0-9\u4e00-\u9fa5]+/g, "-").replace(/^-+|-+$/g, "");
}

function getRoleEmoji(role) {
  if (role.includes("爸")) return "👨";
  if (role.includes("妈") || role.includes("奶")) return "👩";
  if (role.includes("爷")) return "👴";
  if (role.includes("哥")) return "🧑";
  if (role.includes("姐")) return "👧";
  return "🧒";
}

function isParentRole(role) {
  return parentRoles.has(role);
}

function extractEnglishWords(text) {
  const matches = text.match(/[A-Za-z]+(?:'[A-Za-z]+)?/g) || [];
  return [...new Set(matches.map((word) => word.toLowerCase()))].filter(
    (word) => word.length >= 3 && !stopWords.has(word),
  );
}

function buildNotebook(logs, memberId) {
  const notebookMap = new Map();
  const filteredLogs = memberId ? logs.filter((log) => log.memberId === memberId) : logs;
  filteredLogs.forEach((log) => {
    const textPool = [log.learned, log.difficulty, log.story].filter(Boolean).join(" ");
    const words = extractEnglishWords(textPool);
    words.forEach((word) => {
      const existing = notebookMap.get(word) || { word, count: 0, latestDate: log.dateKey, sample: log.story || log.difficulty || log.learned };
      notebookMap.set(word, {
        ...existing,
        count: existing.count + 1,
        latestDate: log.dateKey > existing.latestDate ? log.dateKey : existing.latestDate,
        sample: existing.sample || log.story || log.difficulty || log.learned,
      });
    });
  });
  return [...notebookMap.values()].sort((left, right) => {
    if (right.count !== left.count) return right.count - left.count;
    return right.latestDate.localeCompare(left.latestDate);
  });
}

const FamilyContext = createContext(null);

export function useFamilyContext() {
  const context = useContext(FamilyContext);
  if (!context) throw new Error("useFamilyContext must be used within FamilyProvider");
  return context;
}

export function FamilyProvider({ children }) {
  const [state, setState] = useState(createInitialState());
  const [loading, setLoading] = useState(true);
  const [syncState, setSyncState] = useState({
    mode: "cloud",
    status: "正在连接云端...",
    lastSyncedAt: null,
  });
  const [authState, setAuthState] = useState({
    session: null,
    username: "",
    status: "等待登录",
  });
  const [authForm, setAuthForm] = useState({ username: "", password: "" });
  const [authMessage, setAuthMessage] = useState({ text: "", tone: "" });
  const [diaryMessage, setDiaryMessage] = useState({ text: "", tone: "" });
  const [wishMessage, setWishMessage] = useState({ text: "", tone: "" });
  const [memberMessage, setMemberMessage] = useState({ text: "", tone: "" });
  const [settlementMessage, setSettlementMessage] = useState({ text: "", tone: "" });
  const [authMode, setAuthMode] = useState("");
  const [loginPin, setLoginPin] = useState("");
  const [loginMemberId, setLoginMemberId] = useState(null);
  const [loginMessage, setLoginMessage] = useState({ text: "", tone: "" });
  const [adminMessage, setAdminMessage] = useState({ text: "", tone: "" });
  const [selectedSettlementMonth, setSelectedSettlementMonth] = useState("");
  const [diaryForm, setDiaryForm] = useState(initialDiary);
  const [wishInput, setWishInput] = useState("");
  const [newMember, setNewMember] = useState(initialDraft);
  const [editingMemberId, setEditingMemberId] = useState(null);
  const [editDraft, setEditDraft] = useState(initialDraft);
  const [quiz, setQuiz] = useState({
    unlocked: false,
    started: false,
    currentIndex: 0,
    score: 0,
    answered: false,
    selectedIndex: null,
    feedback: "",
    result: "",
    totalQuestions: 0,
  });

  const didHydrateRef = useRef(false);
  const authAutoBoundRef = useRef(false);
  const authUsernameRef = useRef("");

  const todayKey = getTodayKey();
  const currentMonthKey = getCurrentMonthKey();

  const activeMember = state.members.find((member) => member.id === state.activeMemberId) || null;
  const todayLog = activeMember ? state.logs.find((log) => log.memberId === activeMember.id && log.dateKey === todayKey) || null : null;
  const todayQuizReward = activeMember ? state.quizRewards.find((reward) => reward.memberId === activeMember.id && reward.dateKey === todayKey) || null : null;
  const todayFamilyLog = state.familyLogs?.find((log) => log.dateKey === todayKey) || null;
  const editingMember = editingMemberId ? state.members.find((member) => member.id === editingMemberId) || null : null;
  const canUseAdmin = Boolean(activeMember && isParentRole(activeMember.role));
  const boundAuthMember = authState.username ? state.members.find((member) => (member.authUsername || "").toLowerCase() === authState.username.toLowerCase()) || null : null;

  const getMemberTotalPoints = (memberId) => {
    return getTotalPoints(state, memberId);
  };

  const getMemberMonthlyPoints = (memberId, monthKey) => {
    const logPoints = (state.logs || []).filter((item) => item.memberId === memberId && item.monthKey === monthKey).reduce((sum, item) => sum + (item.pointsAwarded || 0), 0);
    const gamePoints = (state.quizRewards || []).filter((item) => item.memberId === memberId && item.monthKey === monthKey).reduce((sum, item) => sum + (item.pointsAwarded || 0), 0);
    // 月度只计算赚的积分，不扣除消费（消费从总积分扣）
    return logPoints + gamePoints;
  };

  const getMonthlyRanking = (monthKey) =>
    state.members.map((member) => ({ member, points: getMemberMonthlyPoints(member.id, monthKey) })).sort((left, right) => right.points - left.points);

  const getStreak = (memberId) => {
    const dates = (state.logs || []).filter((item) => item.memberId === memberId).map((item) => item.dateKey).sort().reverse();
    if (!dates.length) return 0;
    let streak = 0;
    const cursor = new Date(`${todayKey}T00:00:00`);
    for (const dateKey of dates) {
      if (dateKey !== formatDateKey(cursor)) break;
      streak += 1;
      cursor.setDate(cursor.getDate() - 1);
    }
    return streak;
  };

  const totalFamilyPoints = state.members.reduce((sum, member) => sum + getMemberTotalPoints(member.id), 0);
  const monthlyRanking = getMonthlyRanking(currentMonthKey);
  const currentChampion = monthlyRanking[0] || null;
  const activeRank = activeMember ? monthlyRanking.findIndex((item) => item.member.id === activeMember.id) + 1 : 0;
  const activeMonthPoints = activeMember ? getMemberMonthlyPoints(activeMember.id, currentMonthKey) : 0;
  const memberNotebook = activeMember ? buildNotebook(state.logs, activeMember.id) : [];
  const familyNotebook = buildNotebook(state.logs);
  const todayNotebook = todayLog ? buildNotebook([todayLog]) : [];
  const settlementMonths = [...new Set([...state.logs.map((item) => item.monthKey), ...state.quizRewards.map((item) => item.monthKey)])].sort().reverse();

  // Current member's ability model (lazy-init if missing)
  const currentAbilityModel = (() => {
    if (!activeMember) return null;
    return (state.abilityModels || {})[activeMember.id] || null;
  })();

  const saveStateToCloud = async (newState) => {
    try {
      const syncedAt = await saveCloudFamilyState(newState);
      setSyncState((current) => ({ ...current, status: "云端同步成功", lastSyncedAt: syncedAt }));
    } catch (error) {
      setSyncState((current) => ({ ...current, status: "云端同步失败" }));
      console.error("Save to cloud failed:", error);
    }
  };

  useEffect(() => {
    let cancelled = false;
    async function hydrateFromCloud() {
      try {
        const result = await loadCloudFamilyState();
        if (cancelled) return;
        if (result?.state) {
          const normalized = normalizeCloudState(result.state);
          setState(normalized);
          setSyncState({ mode: "cloud", status: "已连接云端", lastSyncedAt: result.updatedAt });
        } else {
          const initial = createInitialState();
          await saveCloudFamilyState(initial);
          setState(initial);
          setSyncState({ mode: "cloud", status: "云端已初始化", lastSyncAt: null });
        }
      } catch (error) {
        if (cancelled) return;
        setSyncState({ mode: "cloud", status: "云端连接失败，请检查配置" });
        console.error("Load from cloud failed:", error);
      } finally {
        setLoading(false);
        didHydrateRef.current = true;
        // hydration完成后，若已有认证用户则自动恢复角色绑定（避免云端activeMemberId:null覆盖登录态）
        if (!cancelled && authUsernameRef.current) {
          const cloudMembers = result?.state?.members || state.members || [];
          const matchedMember = cloudMembers.find(
            (m) => (m.authUsername || "").toLowerCase() === authUsernameRef.current.toLowerCase()
          );
          if (matchedMember) {
            setState((prev) => ({ ...prev, activeMemberId: matchedMember.id }));
            setAuthMessage({ text: `${getRoleEmoji(matchedMember.role)} ${matchedMember.name} 已自动登录。`, tone: "success" });
          }
        }
      }
    }
    hydrateFromCloud();
    return () => { cancelled = true; };
  }, []);

  useEffect(() => {
    setSelectedSettlementMonth((current) => current || settlementMonths[0] || "");
  }, [settlementMonths]);

  useEffect(() => {
    let cancelled = false;
    async function hydrateAuth() {
      try {
        const session = await getAuthSession();
        if (cancelled) return;
        const email = session?.user?.email || "";
        const username = email ? email.replace("@family.local", "") : "";
        if (username) authUsernameRef.current = username;
        setAuthState({ session, username, status: username ? `已登录 ${username}` : "等待登录" });
      } catch {
        if (cancelled) return;
        setAuthState({ session: null, username: "", status: "Auth 初始化失败" });
      }
    }
    const unsubscribe = subscribeToAuthChanges((session) => {
      const email = session?.user?.email || "";
      const username = email ? email.replace("@family.local", "") : "";
      if (username) authUsernameRef.current = username;
      setAuthState({ session, username, status: username ? `已登录 ${username}` : "等待登录" });
    });
    hydrateAuth();
    return () => { cancelled = true; unsubscribe(); };
  }, []);

  useEffect(() => {
    if (!authState.username || !boundAuthMember) return;
    // 仅在未绑定角色时才自动绑定（避免重复覆盖）
    if (state.activeMemberId === boundAuthMember.id) return;
    setState((current) => ({ ...current, activeMemberId: boundAuthMember.id }));
    setAuthMessage({ text: `${boundAuthMember.name} 已自动登录。`, tone: "success" });
  }, [authState.username, boundAuthMember]);

  useEffect(() => {
    if (!activeMember) {
      setDiaryForm(initialDiary);
      setWishInput("");
      setQuiz((current) => ({ ...current, unlocked: false, started: false, result: "" }));
      return;
    }
    setWishInput(activeMember.rewardWish || "");
    if (todayLog) {
      setDiaryForm({
        learned: todayLog.learned || "",
        difficulty: todayLog.difficulty || "",
        story: todayLog.story || "",
        images: todayLog.images || [],
        audioUrl: todayLog.audioUrl || "",
      });
      setQuiz((current) => ({ ...current, unlocked: true }));
    } else {
      setDiaryForm(initialDiary);
      setQuiz((current) => ({ ...current, unlocked: false, started: false, result: "" }));
    }
  }, [activeMember, todayLog]);

  useEffect(() => {
    if (!editingMember) {
      setEditDraft(initialDraft);
      return;
    }
    setEditDraft({ name: editingMember.name, role: editingMember.role, pin: editingMember.pin, rewardWish: editingMember.rewardWish || "", authUsername: editingMember.authUsername || "", homeBackground: editingMember.homeBackground || "" });
  }, [editingMember]);

  const handleAuthSubmit = async (event) => {
    event.preventDefault();
    if (!authForm.username.trim() || !authForm.password.trim()) {
      setAuthMessage({ text: "请输入用户名和密码。", tone: "error" });
      return;
    }
    const inputUsername = authForm.username.trim();
    const email = usernameToEmail(inputUsername);
    try {
      await signInWithEmail(email, authForm.password);
      authUsernameRef.current = inputUsername;
      // 立即根据用户名匹配并激活对应家庭成员角色
      const matchedMember = state.members.find(
        (m) => (m.authUsername || "").toLowerCase() === inputUsername.toLowerCase()
      );
      if (matchedMember) {
        setState((prev) => ({ ...prev, activeMemberId: matchedMember.id }));
        authAutoBoundRef.current = true;
        setAuthMessage({
          text: `${getRoleEmoji(matchedMember.role)} ${matchedMember.name} 已登录，角色：${matchedMember.role}`,
          tone: "success",
        });
      } else {
        setAuthMessage({
          text: `账号 ${inputUsername} 登录成功，但未找到关联的家庭角色。请联系家长在后台绑定。`,
          tone: "error",
        });
      }
    } catch {
      setAuthMessage({ text: "登录失败，请检查用户名和密码。", tone: "error" });
    }
  };

  const handleLogout = () => {
    setState((current) => ({ ...current, activeMemberId: null }));
    setAuthMessage({ text: "已退出当前成员。", tone: "success" });
    setQuiz((current) => ({ ...current, started: false, result: "" }));
  };

  const handleCloudLogout = async () => {
    try {
      await signOutAuth();
      authAutoBoundRef.current = false;
      setAuthMessage({ text: "已退出账号。", tone: "success" });
    } catch {
      setAuthMessage({ text: "退出失败。", tone: "error" });
    }
  };

  const handleDiarySubmit = async (event, extraMedia = {}) => {
    event.preventDefault();
    if (!activeMember) {
      setDiaryMessage({ text: "请先登录一个家庭成员。", tone: "error" });
      return;
    }
    if (!diaryForm.learned || !diaryForm.difficulty || !diaryForm.story) {
      setDiaryMessage({ text: "请把 3 个字段都填写完整。", tone: "error" });
      return;
    }

    let uploadedImages = extraMedia.images || [];
    let uploadedAudioUrl = extraMedia.audioUrl || "";

    if ((extraMedia.pendingImages && extraMedia.pendingImages.length > 0) || extraMedia.pendingAudioBlob) {
      setDiaryMessage({ text: "正在上传媒体文件...", tone: "info" });
      try {
        if (extraMedia.pendingImages && extraMedia.pendingImages.length > 0) {
          uploadedImages = await Promise.all(
            extraMedia.pendingImages.map((file) => uploadLogFile(file, activeMember.id, todayKey))
          );
        }
        if (extraMedia.pendingAudioBlob) {
          const ext = extraMedia.pendingAudioBlob.type.includes("mp4") ? "m4a" : "webm";
          // 简化 MIME type，去掉 codecs 参数避免服务端校验失败
          const simplifiedType = extraMedia.pendingAudioBlob.type.split(";")[0].trim();
          const audioFile = new File([extraMedia.pendingAudioBlob], `voice_${Date.now()}.${ext}`, { type: simplifiedType });
          uploadedAudioUrl = await uploadLogFile(audioFile, activeMember.id, todayKey);
        }
      } catch (error) {
        setDiaryMessage({ text: `媒体上传失败: ${error.message}`, tone: "error" });
        return;
      }
    }

    const extractedWords = extractEnglishWords([diaryForm.learned, diaryForm.difficulty, diaryForm.story].join(" "));
    const mediaPayload = { images: uploadedImages };
    if (uploadedAudioUrl) mediaPayload.audioUrl = uploadedAudioUrl;

    setState((current) => {
      const existingIndex = current.logs.findIndex((item) => item.memberId === activeMember.id && item.dateKey === todayKey);
      if (existingIndex >= 0) {
        const nextLogs = [...current.logs];
        const oldImages = nextLogs[existingIndex].images || [];
        nextLogs[existingIndex] = {
          ...nextLogs[existingIndex],
          ...diaryForm,
          ...mediaPayload,
          images: [...oldImages, ...uploadedImages],
          updatedAt: new Date().toISOString(),
        };
        const newState = { ...current, logs: nextLogs };
        saveStateToCloud(newState);
        return newState;
      }
      const newState = {
        ...current,
        logs: [
          { id: generateUUID(), memberId: activeMember.id, dateKey: todayKey, monthKey: currentMonthKey, ...diaryForm, ...mediaPayload, pointsAwarded: 10, createdAt: new Date().toISOString() },
          ...current.logs,
        ],
      };
      saveStateToCloud(newState);
      return newState;
    });
    setQuiz((current) => ({ ...current, unlocked: true }));
    setDiaryMessage({
      text: todayLog ? `日志已更新，识别 ${extractedWords.length} 个关键词。` : `${activeMember.name} 今日日志完成，获得 10 分，收录 ${extractedWords.length} 个关键词。`,
      tone: "success",
    });
  };

  const handleFamilyJournalSubmit = (event, content) => {
    event.preventDefault();
    if (!activeMember) {
      setDiaryMessage({ text: "请先登录成员。", tone: "error" });
      return;
    }
    if (!content.trim()) {
      setDiaryMessage({ text: "请先写下你的段落。", tone: "error" });
      return;
    }
    setState((current) => {
      const existingIndex = current.familyLogs?.findIndex((log) => log.dateKey === todayKey) ?? -1;
      const entry = { memberId: activeMember.id, content: content.trim(), updatedAt: new Date().toISOString() };
      let nextFamilyLogs;
      if (existingIndex >= 0) {
        nextFamilyLogs = [...current.familyLogs];
        const existingEntries = nextFamilyLogs[existingIndex].entries || [];
        const entryIndex = existingEntries.findIndex((e) => e.memberId === activeMember.id);
        let nextEntries;
        if (entryIndex >= 0) {
          nextEntries = [...existingEntries];
          nextEntries[entryIndex] = entry;
        } else {
          nextEntries = [...existingEntries, entry];
        }
        nextFamilyLogs[existingIndex] = { ...nextFamilyLogs[existingIndex], entries: nextEntries, updatedAt: new Date().toISOString() };
      } else {
        nextFamilyLogs = [
          { id: generateUUID(), dateKey: todayKey, monthKey: currentMonthKey, entries: [entry], createdAt: new Date().toISOString(), updatedAt: new Date().toISOString() },
          ...(current.familyLogs || []),
        ];
      }
      const newState = { ...current, familyLogs: nextFamilyLogs };
      saveStateToCloud(newState);
      return newState;
    });
    setDiaryMessage({ text: `${activeMember.name} 的家庭日记段落已保存。`, tone: "success" });
  };

  const handleWishSubmit = (event) => {
    event.preventDefault();
    if (!activeMember) {
      setWishMessage({ text: "请先登录成员。", tone: "error" });
      return;
    }
    if (!wishInput.trim()) {
      setWishMessage({ text: "请先写下想要的奖励。", tone: "error" });
      return;
    }
    setState((current) => {
      const newState = {
        ...current,
        members: current.members.map((member) => member.id === activeMember.id ? { ...member, rewardWish: wishInput.trim() } : member),
      };
      saveStateToCloud(newState);
      return newState;
    });
    setWishMessage({ text: "奖励愿望已更新。", tone: "success" });
  };

  const handleAddMember = (event) => {
    event.preventDefault();
    if (!newMember.name || !newMember.role || !newMember.pin.trim()) {
      setMemberMessage({ text: "请填写名称、角色和密码。", tone: "error" });
      return;
    }
    const member = {
      id: slugify(`${newMember.role}-${newMember.name}-${Date.now()}`),
      name: newMember.name.trim(),
      role: newMember.role,
      pin: newMember.pin.trim(),
      rewardWish: newMember.rewardWish.trim() || "惊喜奖励",
      authUsername: newMember.authUsername.trim(),
      homeBackground: newMember.homeBackground.trim(),
    };
    setState((current) => {
      const newState = { ...current, members: [...current.members, member] };
      saveStateToCloud(newState);
      return newState;
    });
    setNewMember(initialDraft);
    setMemberMessage({ text: `${member.name} 已加入家庭空间。`, tone: "success" });
  };

  const handleStartEdit = (member) => {
    setEditingMemberId(member.id);
    setAdminMessage({ text: "", tone: "" });
  };

  const handleSaveEdit = (event) => {
    event.preventDefault();
    if (!editingMemberId) return;
    if (!editDraft.name || !editDraft.role || !editDraft.pin.trim()) {
      setAdminMessage({ text: "请填写完整信息。", tone: "error" });
      return;
    }
    setState((current) => {
      const newState = {
        ...current,
        members: current.members.map((member) =>
          member.id === editingMemberId
            ? { ...member, name: editDraft.name.trim(), role: editDraft.role, pin: editDraft.pin.trim(), rewardWish: editDraft.rewardWish.trim() || "惊喜奖励", authUsername: editDraft.authUsername.trim(), homeBackground: editDraft.homeBackground.trim() }
            : member,
        ),
      };
      saveStateToCloud(newState);
      return newState;
    });
    setAdminMessage({ text: "成员资料已更新。", tone: "success" });
  };

  const handleDeleteMember = (memberId) => {
    const member = state.members.find((item) => item.id === memberId);
    if (!member) return;
    if (state.members.length === 1) {
      setAdminMessage({ text: "至少要保留一个家庭成员。", tone: "error" });
      return;
    }
    if (memberId === activeMember?.id) {
      setAdminMessage({ text: "不能删除当前正在登录的成员。", tone: "error" });
      return;
    }
    if (!window.confirm(`确认删除 ${member.name} 吗？此操作会删除该成员的日志和积分记录。`)) return;
    setState((current) => {
      const newState = {
        ...current,
        members: current.members.filter((item) => item.id !== memberId),
        logs: current.logs.filter((item) => item.memberId !== memberId),
        quizRewards: current.quizRewards.filter((item) => item.memberId !== memberId),
      };
      saveStateToCloud(newState);
      return newState;
    });
    if (editingMemberId === memberId) setEditingMemberId(null);
    setAdminMessage({ text: `${member.name} 已从家庭空间移除。`, tone: "success" });
  };

  const handleSettlement = (event) => {
    event.preventDefault();
    if (!selectedSettlementMonth) {
      setSettlementMessage({ text: "当前没有可结算的月份。", tone: "error" });
      return;
    }
    if (state.monthlySettlements.some((item) => item.monthKey === selectedSettlementMonth)) {
      setSettlementMessage({ text: `${selectedSettlementMonth} 已经结算过了。`, tone: "error" });
      return;
    }
    const ranking = getMonthlyRanking(selectedSettlementMonth);
    if (!ranking.length) {
      setSettlementMessage({ text: `${selectedSettlementMonth} 暂无积分数据可结算。`, tone: "error" });
      return;
    }
    const winner = ranking[0];
    setState((current) => {
      const newState = {
        ...current,
        monthlySettlements: [
          { id: generateUUID(), monthKey: selectedSettlementMonth, winnerMemberId: winner.member.id, winnerName: winner.member.name, role: winner.member.role, points: winner.points, rewardWish: winner.member.rewardWish || "惊喜奖励", createdAt: new Date().toISOString() },
          ...current.monthlySettlements,
        ],
      };
      saveStateToCloud(newState);
      return newState;
    });
    setSettlementMessage({ text: `${selectedSettlementMonth} 结算完成，冠军是 ${winner.member.name}。`, tone: "success" });
  };

  // ---- 魔法商店：购买道具 / 喂养宠物 / 完成喂养 ----

  const purchaseItem = (itemType) => {
    if (!activeMember) throw new Error('not logged in');
    const newState = purchaseItemPure(state, activeMember.id, itemType, todayKey);
    setState(newState);
    saveStateToCloud(newState);
    return newState;
  };

  const feedPet = (petId) => {
    if (!activeMember) throw new Error('not logged in');
    const newState = feedPetPure(state, activeMember.id, petId, todayKey);
    setState(newState);
    saveStateToCloud(newState);
    return newState;
  };

  const completeFeeding = (petId, correct) => {
    const newState = completeFeedingPure(state, petId, correct);
    setState(newState);
    saveStateToCloud(newState);
    return newState;
  };

  const startQuiz = (totalQuestions = 0) => {
    if (!activeMember) {
      setDiaryMessage({ text: "请先登录成员。", tone: "error" });
      return;
    }
    if (!todayLog) {
      setDiaryMessage({ text: "请先完成今日日志。", tone: "error" });
      return;
    }
    setQuiz({ unlocked: true, started: true, currentIndex: 0, score: 0, answered: false, selectedIndex: null, feedback: "", result: "", totalQuestions });
  };

  const answerQuiz = (index, question) => {
    if (!quiz.started || quiz.answered) return;
    // question 由 GamePage 传入（支持随机化）
    const correct = index === question.correctIndex;

    // Update ability model based on this answer
    if (activeMember && question) {
      const topic = question.id || `quiz_${question.category}_${quiz.currentIndex}`;
      const dimension = question.category || 'vocabulary';
      setState((current) => {
        const models = current.abilityModels || {};
        const currentModel = models[activeMember.id];
        if (!currentModel) return current; // no model yet, skip
        const updatedModel = recordAnswer(currentModel, topic, dimension, correct);
        return {
          ...current,
          abilityModels: {
            ...models,
            [activeMember.id]: updatedModel,
          },
        };
      });
    }

    setQuiz((current) => ({
      ...current,
      answered: true,
      selectedIndex: index,
      score: current.score + (correct ? 1 : 0),
      feedback: correct ? "回答正确。" : `正确答案是: ${question.options[question.correctIndex]}`,
    }));
  };

  const nextQuiz = () => {
    if (!quiz.answered) {
      setQuiz((current) => ({ ...current, feedback: "请先选择一个答案。" }));
      return;
    }
    if (quiz.currentIndex === quiz.totalQuestions - 1) {
      if (!activeMember) return;
      const finalScore = quiz.score;
      const bonus = finalScore * 2;
      const alreadyRewarded = state.quizRewards.some(
        (item) => item.memberId === activeMember.id && item.dateKey === todayKey && item.gameType !== 'spelling-puzzle'
      );
      if (!alreadyRewarded) {
        setState((current) => {
          const newState = {
            ...current,
            quizRewards: [
              { id: generateUUID(), memberId: activeMember.id, dateKey: todayKey, monthKey: currentMonthKey, score: finalScore, pointsAwarded: bonus, createdAt: new Date().toISOString() },
              ...current.quizRewards,
            ],
          };
          saveStateToCloud(newState);
          return newState;
        });
      }
      setQuiz((current) => ({
        ...current,
        started: false,
        result: alreadyRewarded
          ? `${activeMember.name} 本次答对 ${finalScore} / ${quiz.totalQuestions} 题。今天的积分已经领取过了。`
          : `${activeMember.name} 本次答对 ${finalScore} / ${quiz.totalQuestions} 题，获得 ${bonus} 分。`,
      }));
      return;
    }
    setQuiz((current) => ({ ...current, currentIndex: current.currentIndex + 1, answered: false, selectedIndex: null, feedback: "" }));
  };

  const speakText = (text) => {
    if (!window.speechSynthesis) return;
    const utterance = new SpeechSynthesisUtterance(text);
    utterance.lang = "en-US";
    window.speechSynthesis.cancel();
    window.speechSynthesis.speak(utterance);
  };

  const currentQuestion = quizBank[quiz.currentIndex];

  const getRoleScene = () => {
    if (!activeMember) {
      return {
        theme: "family",
        eyebrow: "Family English Galaxy",
        title: "选择一个家庭角色，进入你的专属英语世界。",
        description: "每个角色登录后都会进入不同气氛的主页。",
        moodTitle: "登录后会看到",
        moodText: "角色化首页、今日任务、自动单词本、小游戏解锁。",
        focusTitle: "今天先做什么",
        focusText: "先登录，再写第一篇英文复盘日志。",
        badge: "未登录",
      };
    }
    if (activeMember.role === "宝宝") {
      return {
        theme: "baby",
        eyebrow: "English Adventure Island",
        title: `${activeMember.name} 的英语冒险岛已经亮灯啦。`,
        description: "这里像一个会发光的英语游乐园。",
        moodTitle: "冒险状态",
        moodText: todayLog ? "今天的冒险门已经打开。" : "先写一篇真实英文复盘。",
        focusTitle: "今日目标",
        focusText: `你现在排在家庭第 ${activeRank || "-"} 名，已经拿到 ${activeMonthPoints} 分。`,
        badge: todayLog ? "冒险已解锁" : "等待解锁",
      };
    }
    if (activeMember.role === "爸爸") {
      return {
        theme: "dad",
        eyebrow: "Captain Mission Deck",
        title: `${activeMember.name} 的英语指挥舱已就绪。`,
        description: "这里更像一间安静而有目标感的家庭训练舱。",
        moodTitle: "指挥状态",
        moodText: todayLog ? "今日任务已推进。" : "今天还差一篇日志。",
        focusTitle: "家庭目标",
        focusText: `你目前家庭排名第 ${activeRank || "-"}，本月积分 ${activeMonthPoints}。`,
        badge: "家长权限已开启",
      };
    }
    if (activeMember.role === "妈妈") {
      return {
        theme: "mom",
        eyebrow: "Story Garden Studio",
        title: `${activeMember.name} 的英语花园工作室正在发光。`,
        description: "这里像一座会呼吸的绘本花园。",
        moodTitle: "陪伴状态",
        moodText: todayLog ? "今天已经种下一篇日志。" : "先写下真实的英语生活片段。",
        focusTitle: "家庭节奏",
        focusText: `你目前家庭排名第 ${activeRank || "-"}，本月积分 ${activeMonthPoints}。`,
        badge: "家长权限已开启",
      };
    }
    return {
      theme: "family",
      eyebrow: "Family English Space",
      title: `${activeMember.name} 的英语空间已打开。`,
      description: "你的主页会根据角色切换氛围。",
      moodTitle: "今日状态",
      moodText: todayLog ? "今天已经完成关键一步。" : "先完成日志任务。",
      focusTitle: "当前进度",
      focusText: `你目前家庭排名第 ${activeRank || "-"}，本月积分 ${activeMonthPoints}。`,
      badge: todayLog ? "今日已点亮" : "今日待开始",
    };
  };

  const roleScene = getRoleScene();

  const value = {
    state,
    setState,
    loading,
    syncState,
    authState,
    authForm,
    setAuthForm,
    authMessage,
    setAuthMessage,
    authMode,
    setAuthMode,
    loginPin,
    setLoginPin,
    loginMemberId,
    setLoginMemberId,
    loginMessage,
    setLoginMessage,
    diaryMessage,
    setDiaryMessage,
    wishMessage,
    setWishMessage,
    memberMessage,
    setMemberMessage,
    settlementMessage,
    setSettlementMessage,
    adminMessage,
    setAdminMessage,
    selectedSettlementMonth,
    setSelectedSettlementMonth,
    diaryForm,
    setDiaryForm,
    wishInput,
    setWishInput,
    newMember,
    setNewMember,
    editingMemberId,
    setEditingMemberId,
    editDraft,
    setEditDraft,
    quiz,
    setQuiz,
    activeMember,
    todayLog,
    todayQuizReward,
    todayFamilyLog,
    editingMember,
    canUseAdmin,
    boundAuthMember,
    todayKey,
    currentMonthKey,
    getMemberTotalPoints,
    getMemberMonthlyPoints,
    getMonthlyRanking,
    getStreak,
    totalFamilyPoints,
    monthlyRanking,
    currentChampion,
    activeRank,
    activeMonthPoints,
    memberNotebook,
    familyNotebook,
    todayNotebook,
    settlementMonths,
    vocabularyCards,
    quizBank,
    currentQuestion,
    roleScene,
    handleAuthSubmit,
    handleLogout,
    handleCloudLogout,
    handleDiarySubmit,
    handleFamilyJournalSubmit,
    handleWishSubmit,
    handleAddMember,
    handleStartEdit,
    handleSaveEdit,
    handleDeleteMember,
    handleSettlement,
    purchaseItem,
    feedPet,
    completeFeeding,
    startQuiz,
    answerQuiz,
    nextQuiz,
    speakText,
    getRoleEmoji,
    isParentRole,
    saveStateToCloud,               // exposed for GamePage Puzzle cloud sync
    currentAbilityModel,           // current member's ability model
    abilityModels: state.abilityModels || {},  // all members' ability models
    initAbilityModel: (memberId) => {   // helper to lazy-init a member's model
      setState((current) => {
        const models = current.abilityModels || {};
        if (models[memberId]) return current;
        return {
          ...current,
          abilityModels: { ...models, [memberId]: createEmptyAbilityModel(memberId) },
        };
      });
    },
  };

  return <FamilyContext.Provider value={value}>{children}</FamilyContext.Provider>;
}