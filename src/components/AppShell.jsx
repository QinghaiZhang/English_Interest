import { useState } from "react";
import { NavLink } from "react-router-dom";
import { useFamilyContext } from "../context/FamilyContext.jsx";
import { useLanguage } from "../context/LanguageContext.jsx";
import PetCorner from "./PetCorner.jsx";
import PetFeedModal from "./PetFeedModal.jsx";

export default function AppShell({ isHogwartsTheme, onToggleTheme }) {
  const { activeMember, canUseAdmin, handleLogout, state, feedPet, completeFeeding, todayLog } = useFamilyContext();
  const { lang, toggleLang, t, getRoleLabel } = useLanguage();
  const [menuOpen, setMenuOpen] = useState(false);

  // ---- 喂养弹窗状态 ----
  const [feedModalOpen, setFeedModalOpen] = useState(false);
  const [feedLoading, setFeedLoading] = useState(false);
  const [feedQuestion, setFeedQuestion] = useState(null);
  const [feedResult, setFeedResult] = useState(null);
  const [feedingPetId, setFeedingPetId] = useState(null);

  const closeMenu = () => setMenuOpen(false);

  // ---- 喂养完整流程 ----
  const handleFeedClick = async () => {
    const activePet = (state.pets || []).find(
      (p) => p.ownerMemberId === activeMember?.id && p.status === 'active'
    );
    if (!activePet || !activeMember) return;

    // 1) Deduct 1 point
    try {
      feedPet(activePet.id);
    } catch (e) {
      alert(e.message);
      return;
    }

    // 2) Open modal + loading
    setFeedingPetId(activePet.id);
    setFeedLoading(true);
    setFeedQuestion(null);
    setFeedResult(null);
    setFeedModalOpen(true);

    // 3) Call AI API (pet-feeding mode)
    try {
      const petReq = {
        memberId: activeMember.id,
        role: activeMember.role || 'baby',
        diaryLog: {
          learned: todayLog?.learned || '',
          difficulty: todayLog?.difficulty || '',
          story: todayLog?.story || '',
        },
        notebook: [],
        abilityModel: null,
        count: 1,
        mode: 'pet-feeding',
        petInfo: { type: activePet.petType, name: activePet.name || activePet.petType, level: activePet.level },
      };

      const endpoint = window.location.origin.replace('http:', 'https:') + '/functions/v1/generate-quiz';
      const response = await fetch(endpoint, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(petReq),
      });

      if (response.ok) {
        const data = await response.json();
        if (data.questions && data.questions.length > 0) {
          setFeedQuestion(data.questions[0]);
        } else {
          setFeedQuestion(null);
        }
      } else {
        setFeedQuestion(null);
      }
    } catch (e) {
      console.warn('[Feed] AI generation failed:', e);
      setFeedQuestion(null);
    }
    setFeedLoading(false);
  };

  const handleFeedSubmit = (selectedIndex) => {
    if (!feedQuestion || !feedingPetId) return;

    const correct = selectedIndex === (
      typeof feedQuestion.correctAnswer === 'number'
        ? feedQuestion.correctAnswer
        : feedQuestion.options?.indexOf(feedQuestion.correctAnswer)
    );

    completeFeeding(feedingPetId, correct);

    setFeedResult({
      correct,
      explanation: feedQuestion.explanation || (correct ? 'Great job!' : 'Better luck next time!'),
    });
  };

  const handleFeedClose = () => {
    setFeedModalOpen(false);
    setFeedQuestion(null);
    setFeedResult(null);
    setFeedingPetId(null);
  };

  return (
    <>
    <header className="app-shell">
      <div className="shell shell-nav">
        <nav className="topbar">
          {/* 品牌区域 */}
          <NavLink className="brand" to="/" onClick={closeMenu}>
            <span className="brand-badge">ABC</span>
            <div>
              <p className="brand-kicker">
                {isHogwartsTheme ? t("brandKickerHP") : t("brandKickerDefault")}
              </p>
              <h1>
                {isHogwartsTheme
                  ? t("brandTitleHP")
                  : t("brandTitleDefault")}
              </h1>
            </div>
          </NavLink>

          {/* 右侧操作区（移动端：汉堡 + 功能按钮） */}
          <div className="nav-right">
            <button
              className={`hamburger-btn${menuOpen ? " open" : ""}`}
              type="button"
              onClick={() => setMenuOpen(!menuOpen)}
              aria-label="Toggle navigation menu"
              aria-expanded={menuOpen}
            >
              <span className="hamburger-line" />
              <span className="hamburger-line" />
              <span className="hamburger-line" />
            </button>

            {/* 语言切换 */}
            <button
              className="lang-toggle"
              onClick={toggleLang}
              type="button"
              title={lang === "zh" ? "Switch to English" : "切换到中文"}
            >
              <span className="lang-icon">{lang === "zh" ? "中" : "EN"}</span>
            </button>

            {/* 主题切换 */}
            <button
              className={`theme-toggle${isHogwartsTheme ? " active" : ""}`}
              onClick={onToggleTheme}
              type="button"
              title={isHogwartsTheme ? t("btnThemeDefault") : t("btnThemeHP")}
            >
              {isHogwartsTheme ? "🪄" : "✨"}
            </button>

            {/* 用户信息 / 登录 */}
            <div className="nav-user">
              {activeMember ? (
                <>
                  <span className="user-badge">{getRoleLabel(activeMember.role)} · {activeMember.name}</span>
                  <button className="ghost-button" type="button" onClick={handleLogout}>{t("btnLogout")}</button>
                </>
              ) : (
                <NavLink className="button primary" to="/">{t("btnLogin")}</NavLink>
              )}
            </div>
          </div>
        </nav>

        {/* 移动端导航菜单抽屉（独立于 topbar，展开时显示在下方） */}
        <div className={`mobile-drawer${menuOpen ? " open" : ""}`}>
          <div className="mobile-nav-links">
            <NavLink className="nav-link" to="/dashboard" onClick={closeMenu}>{t("navDashboard")}</NavLink>
            <NavLink className="nav-link" to="/notebook" onClick={closeMenu}>{t("navNotebook")}</NavLink>
            <NavLink className="nav-link" to="/family" onClick={closeMenu}>{t("navFamily")}</NavLink>
            <NavLink className="nav-link" to="/family-journal" onClick={closeMenu}>{t("navFamilyJournal")}</NavLink>
            <NavLink className="nav-link" to="/game" onClick={closeMenu}>{t("navGame")}</NavLink>
            <NavLink className="nav-link" to="/history" onClick={closeMenu}>{t("navHistory")}</NavLink>
            <NavLink className="nav-link" to="/rewards" onClick={closeMenu}>{t("navRewards")}</NavLink>
            <NavLink className="nav-link" to="/vocab" onClick={closeMenu}>{t("navVocab")}</NavLink>
            <NavLink className="nav-link" to="/shop" onClick={closeMenu}>🛒 对角巷</NavLink>
            <NavLink className="nav-link" to="/graduation" onClick={closeMenu}>🏛️ 收藏馆</NavLink>
            {canUseAdmin ? <NavLink className="nav-link" to="/admin" onClick={closeMenu}>{t("navAdmin")}</NavLink> : null}
          </div>
        </div>

        {/* 桌面端导航链接（仅在宽屏显示） */}
        <div className="desktop-nav-links">
          <NavLink className="nav-link" to="/dashboard">{t("navDashboard")}</NavLink>
          <NavLink className="nav-link" to="/notebook">{t("navNotebook")}</NavLink>
          <NavLink className="nav-link" to="/family">{t("navFamily")}</NavLink>
          <NavLink className="nav-link" to="/family-journal">{t("navFamilyJournal")}</NavLink>
          <NavLink className="nav-link" to="/game">{t("navGame")}</NavLink>
          <NavLink className="nav-link" to="/history">{t("navHistory")}</NavLink>
          <NavLink className="nav-link" to="/rewards">{t("navRewards")}</NavLink>
          <NavLink className="nav-link" to="/vocab">{t("navVocab")}</NavLink>
          <NavLink className="nav-link" to="/shop">🛒 对角巷</NavLink>
          <NavLink className="nav-link" to="/graduation">🏛️ 收藏馆</NavLink>
          {canUseAdmin ? <NavLink className="nav-link" to="/admin">{t("navAdmin")}</NavLink> : null}
        </div>
      </div>

      {/* 移动端遮罩 */}
      {menuOpen && <div className="mobile-overlay" onClick={closeMenu} />}

      {/* 全站宠物角（右下角常驻） */}
      <PetCorner
        activePet={
          activeMember
            ? (state.pets || []).find((p) => p.ownerMemberId === activeMember.id && p.status !== 'graduated') || null
            : null
        }
        ownedItems={
          activeMember
            ? (state.items || []).filter((i) => i.ownerMemberId === activeMember.id)
            : []
        }
        onFeedClick={handleFeedClick}
      />
    </header>

    {/* 喂养答题弹窗 — 在 header 外面避免 backdrop-filter 影响 fixed 定位 */}
    {feedModalOpen && (
      <PetFeedModal
        isOpen={feedModalOpen}
        pet={activeMember ? (state.pets || []).find((p) => p.ownerMemberId === activeMember.id && p.status === 'active') || null : null}
        question={feedQuestion}
        loading={feedLoading}
        onClose={handleFeedClose}
        onSubmit={handleFeedSubmit}
        result={feedResult}
      />
    )}
    </>
  );
}
