import { NavLink } from "react-router-dom";
import { useFamilyContext } from "../context/FamilyContext.jsx";
import { useLanguage } from "../context/LanguageContext.jsx";

export default function AppShell({ isHogwartsTheme, onToggleTheme }) {
  const { activeMember, canUseAdmin, handleLogout } = useFamilyContext();
  const { lang, toggleLang, t, getRoleLabel } = useLanguage();

  return (
    <header className="app-shell">
      <div className="shell shell-nav">
        <nav className="topbar">
          <NavLink className="brand" to="/">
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

          <div className="nav-links">
            <NavLink className="nav-link" to="/dashboard">{t("navDashboard")}</NavLink>
            <NavLink className="nav-link" to="/notebook">{t("navNotebook")}</NavLink>
            <NavLink className="nav-link" to="/family">{t("navFamily")}</NavLink>
            <NavLink className="nav-link" to="/family-journal">{t("navFamilyJournal")}</NavLink>
            <NavLink className="nav-link" to="/game">{t("navGame")}</NavLink>
            <NavLink className="nav-link" to="/history">{t("navHistory")}</NavLink>
            <NavLink className="nav-link" to="/rewards">{t("navRewards")}</NavLink>
            <NavLink className="nav-link" to="/vocab">{t("navVocab")}</NavLink>
            {canUseAdmin ? <NavLink className="nav-link" to="/admin">{t("navAdmin")}</NavLink> : null}
          </div>

          <div className="nav-actions">
            {/* 🌐 语言切换按钮 */}
            <button
              className="lang-toggle"
              onClick={toggleLang}
              type="button"
              title={lang === "zh" ? "Switch to English" : "切换到中文"}
            >
              <span className="lang-icon">{lang === "zh" ? "中" : "EN"}</span>
            </button>

            {/* 🪄 魔法主题切换按钮 */}
            <button
              className={`theme-toggle${isHogwartsTheme ? " active" : ""}`}
              onClick={onToggleTheme}
              type="button"
              title={isHogwartsTheme ? t("btnThemeDefault") : t("btnThemeHP")}
            >
              {isHogwartsTheme ? "🪄" : "✨"}
            </button>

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
      </div>
    </header>
  );
}
