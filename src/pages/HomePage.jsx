import { useFamilyContext } from "../context/FamilyContext.jsx";
import { useLanguage } from "../context/LanguageContext.jsx";

export default function HomePage() {
  const { t } = useLanguage();
  const {
    loading,
    state,
    syncState,
    authState,
    authForm,
    setAuthForm,
    authMessage,
    activeMember,
    todayLog,
    roleScene,
    currentChampion,
    totalFamilyPoints,
    activeMonthPoints,
    memberNotebook,
    todayNotebook,
    getMemberTotalPoints,
    getRoleEmoji,
    handleAuthSubmit,
    handleCloudLogout,
  } = useFamilyContext();

  if (loading) {
    return (
      <section className="panel panel-soft">
        <div className="section-heading">
          <h2>{t("homeLoading")}</h2>
        </div>
      </section>
    );
  }

  const isLoggedIn = Boolean(authState.username);

  const memberBg = activeMember?.homeBackground;

  return (
    <>
      {memberBg ? (
        <div
          className="member-bg-layer"
          style={{ backgroundImage: `url(${memberBg})` }}
        />
      ) : null}
      <div className="hp-background-layer"></div>
      <div className="hp-floating-particles"></div>

      <section className="hero-grid redesigned">
        <div className="hero-copy">
          <h1 className="hero-title">{t("homeHeroTitle")}</h1>
          <p className="hero-subtitle">{t("homeHeroSubtitle")}</p>
          <div className="hero-actions">
            <a className="button primary large" href="/dashboard">
              {activeMember ? t("homeHeroCTA") : t("homeHeroCTAFallback")}
            </a>
            {activeMember ? (
              <a className="button secondary" href="/family-journal">
                {t("homeHeroFamilyJournal")}
              </a>
            ) : null}
          </div>
        </div>

        <div className="login-panel redesigned">
          {isLoggedIn && activeMember ? (
            <div className="user-state-card">
              <div className="user-state-header">
                <span className="user-state-avatar">
                  {getRoleEmoji(activeMember.role)}
                </span>
                <div>
                  <h3>{activeMember.name}</h3>
                  <p className="user-state-meta">
                    {activeMember.role} · {t("homeRoleBadgePoints", { points: activeMonthPoints })}
                  </p>
                </div>
              </div>
              <div className="user-state-body">
                <div className="user-state-stat">
                  <strong>{getMemberTotalPoints(activeMember.id)}</strong>
                  <span>{t("homeUserTotalPoints")}</span>
                </div>
                <div className="user-state-stat">
                  <strong>{memberNotebook.length}</strong>
                  <span>{t("homeUserNotebook")}</span>
                </div>
                <div className="user-state-stat">
                  <strong>{todayLog ? t("dashTodayLogDone") : t("dashTodayLogTodo")}</strong>
                  <span>{t("homeUserTodayLog")}</span>
                </div>
              </div>
              <div className="user-state-footer">
                <span className={`today-pill ${todayLog ? "done" : ""}`}>
                  {todayLog ? t("homeUserCheckedIn") : t("homeUserNotCheckedIn")}
                </span>
                <button
                  className="ghost-button small"
                  type="button"
                  onClick={handleCloudLogout}
                >
                  {t("homeUserLogout")}
                </button>
              </div>
            </div>
          ) : (
            <form className="stack-form compact" onSubmit={handleAuthSubmit}>
              <div className="login-title-wrap">
                <h3>{t("homeLoginTitle")}</h3>
                <p>{t("homeLoginSubtitle")}</p>
              </div>
              <label>
                <input
                  type="text"
                  placeholder={t("homeLoginUsernamePlaceholder")}
                  value={authForm.username}
                  onChange={(event) =>
                    setAuthForm((current) => ({
                      ...current,
                      username: event.target.value,
                    }))
                  }
                />
              </label>
              <label>
                <input
                  type="password"
                  placeholder={t("homeLoginPasswordPlaceholder")}
                  value={authForm.password}
                  onChange={(event) =>
                    setAuthForm((current) => ({
                      ...current,
                      password: event.target.value,
                    }))
                  }
                />
              </label>
              <button className="button primary block" type="submit">
                {t("homeLoginSubmit")}
              </button>
              <p className="form-hint compact">
                {t("homeLoginHint")}
              </p>
              <p className={`form-message ${authMessage.tone}`.trim()}>
                {authMessage.text}
              </p>
            </form>
          )}
        </div>
      </section>

      <section className="home-status-bar">
        <div className="status-row">
          <div className="status-pill sync">
            <span className="status-dot online"></span>
            <span>{syncState.status}</span>
          </div>
          <div className="status-pill">
            <span>{t("homeStatusLogs")} {state.logs.length}</span>
          </div>
          <div className="status-pill">
            <span>{t("homeStatusFamilyPoints")} {totalFamilyPoints}</span>
          </div>
          <div className="status-pill">
            <span>
              {t("homeStatusChampion")}{" "}
              {currentChampion
                ? `${currentChampion.member.name} ${currentChampion.points}${t("homePointsSuffix")}`
                : t("homeStatusPending")}
            </span>
          </div>
          {authState.username ? (
            <div className="status-pill auth">
              <span>{t("homeStatusLoggedIn")} {authState.username}</span>
            </div>
          ) : (
            <div className="status-pill auth muted">
              <span>{t("homeStatusNotLoggedIn")}</span>
            </div>
          )}
        </div>
      </section>

      <section className={`role-home role-${roleScene.theme} redesigned`}>
        <div className="role-home-grid">
          <div className="role-home-copy">
            <h2>{roleScene.title}</h2>
            <p className="lead role-lead">{roleScene.description}</p>
            <div className="role-badge-row minimal">
              <span className="scene-badge">{roleScene.badge}</span>
              {activeMember ? (
                <span className="scene-badge">
                  {t("homeRoleBadgePoints", { points: activeMonthPoints })}
                </span>
              ) : null}
            </div>
          </div>

          <div className="role-scene-cards">
            <article className="scene-card">
              <h3>{roleScene.moodTitle}</h3>
              <p>{roleScene.moodText}</p>
            </article>
            <article className="scene-card">
              <h3>{roleScene.focusTitle}</h3>
              <p>{roleScene.focusText}</p>
            </article>
            <article className="scene-card accent-scene-card">
              <h3>
                {todayNotebook.length
                  ? t("homeRoleNotebookCount", { count: todayNotebook.length })
                  : t("homeRoleNotebookEmpty")}
              </h3>
              <div className="mini-word-list">
                {todayNotebook.length ? (
                  todayNotebook
                    .slice(0, 6)
                    .map((item) => <span key={item.word}>{item.word}</span>)
                ) : (
                  <span>{t("homeRoleNotebookHint")}</span>
                )}
              </div>
            </article>
          </div>
        </div>
      </section>
    </>
  );
}
