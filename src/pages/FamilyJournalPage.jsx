import { useState, useEffect } from "react";
import { useFamilyContext } from "../context/FamilyContext.jsx";
import { useLanguage } from "../context/LanguageContext.jsx";

export default function FamilyJournalPage() {
  const {
    state,
    activeMember,
    todayFamilyLog,
    handleFamilyJournalSubmit,
    getRoleEmoji,
    diaryMessage,
    setDiaryMessage,
  } = useFamilyContext();
  const { t } = useLanguage();

  const [drafts, setDrafts] = useState({});
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    const map = {};
    state.members.forEach((member) => {
      const entry = todayFamilyLog?.entries?.find((e) => e.memberId === member.id);
      map[member.id] = entry?.content || "";
    });
    setDrafts(map);
  }, [todayFamilyLog, state.members]);

  useEffect(() => {
    return () => setDiaryMessage({ text: "", tone: "" });
  }, [setDiaryMessage]);

  const handleSave = async (event, memberId) => {
    if (submitting) return;
    setSubmitting(true);
    await handleFamilyJournalSubmit(event, drafts[memberId] || "");
    setSubmitting(false);
  };

  const isComplete = state.members.length > 0 && state.members.every((m) =>
    todayFamilyLog?.entries?.some((e) => e.memberId === m.id && e.content.trim())
  );

  const getEntryForMember = (memberId) =>
    todayFamilyLog?.entries?.find((e) => e.memberId === memberId);

  const roleBorderClass = (role) => {
    if (role === "爸爸") return "";
    if (role === "妈妈") return "mom";
    return "baby";
  };

  return (
    <section className="panel panel-warm">
      <div className="section-heading">
        <p className="eyebrow">Family English Time</p>
        <h2>{t("journalTitle")}</h2>
        <p className="panel-copy">{t("journalDesc")}</p>
      </div>

      <div className="journal-entries-grid">
        {state.members.map((member) => {
          const isActive = activeMember?.id === member.id;
          const existingEntry = getEntryForMember(member.id);
          const hasSubmitted = Boolean(existingEntry?.content.trim());

          return (
            <article key={member.id} className={`journal-entry-card ${!isActive ? "locked" : ""}`}>
              <div className="journal-entry-header">
                <span className="role-emoji">{getRoleEmoji(member.role)}</span>
                <span>{member.name}</span>
                {hasSubmitted ? <span className="streak-chip" style={{ marginLeft: "auto" }}>{t("journalSubmitted")}</span> : null}
              </div>

              {isActive ? (
                <>
                  <textarea
                    className="journal-entry-textarea"
                    placeholder={t("journalPlaceholder", { name: member.name })}
                    value={drafts[member.id] || ""}
                    onChange={(e) => setDrafts((prev) => ({ ...prev, [member.id]: e.target.value }))}
                  />
                  <button
                    className="button primary block"
                    type="button"
                    onClick={(e) => handleSave(e, member.id)}
                    disabled={submitting || !(drafts[member.id] || "").trim()}
                  >
                    {hasSubmitted ? t("journalUpdate") : t("journalSubmit")}
                  </button>
                </>
              ) : (
                <div className="journal-entry-placeholder">
                  {hasSubmitted ? (
                    <p style={{ margin: 0, color: "var(--ink)", fontStyle: "normal" }}>{existingEntry.content}</p>
                  ) : (
                    <>{t("journalNotWritten", { name: member.name })}</>
                  )}
                </div>
              )}
            </article>
          );
        })}
      </div>

      <div className={`journal-preview ${isComplete ? "completed" : ""}`} style={{ marginTop: "24px" }}>
        <div className="section-row compact-row">
          <div>
            <p className="eyebrow">Journal Preview</p>
            <h3>{t("journalTodayTitle")}</h3>
          </div>
          {isComplete ? (
            <span className="journal-complete-badge">{t("journalCompleteBadge")}</span>
          ) : (
            <span className="reward-chip">{t("journalWaiting")}</span>
          )}
        </div>

        <div className="journal-preview-content">
          {state.members.map((member) => {
            const entry = getEntryForMember(member.id);
            return (
              <div key={member.id} className={`journal-preview-entry ${roleBorderClass(member.role)}`}>
                <strong>{getRoleEmoji(member.role)} {member.name} {t("journalSays")}</strong>
                <p>{entry?.content || t("journalNotSubmitted")}</p>
              </div>
            );
          })}
        </div>
      </div>

      <div style={{ marginTop: "32px" }}>
        <div className="section-heading">
          <p className="eyebrow">Archives</p>
          <h3>{t("journalHistoryTitle")}</h3>
        </div>

        <div className="journal-history-grid">
          {state.familyLogs?.length ? state.familyLogs.slice(0, 6).map((log) => (
            <article className="journal-history-item" key={log.id}>
              <header>
                <strong>{log.dateKey}</strong>
                <span>{log.entries?.filter((e) => e.content.trim()).length || 0} / {state.members.length} {t("journalParticipants")}</span>
              </header>
              <div className="journal-history-snippet">
                {log.entries?.map((entry) => {
                  const member = state.members.find((m) => m.id === entry.memberId);
                  return (
                    <p key={entry.memberId}>
                      <strong>{getRoleEmoji(member?.role)} {member?.name}:</strong> {entry.content}
                    </p>
                  );
                })}
              </div>
            </article>
          )) : <div className="empty-state">{t("journalEmpty")}</div>}
        </div>
      </div>

      <p className={`form-message ${diaryMessage.tone}`.trim()} style={{ marginTop: "16px" }}>{diaryMessage.text}</p>
    </section>
  );
}
