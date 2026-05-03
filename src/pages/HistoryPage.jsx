import { useFamilyContext } from "../context/FamilyContext.jsx";
import { useLanguage } from "../context/LanguageContext.jsx";

export default function HistoryPage() {
  const { state, monthlyRanking, currentMonthKey, getRoleEmoji } = useFamilyContext();
  const { t, getRoleLabel } = useLanguage();

  return (
    <section className="panel panel-soft">
      <div className="section-heading">
        <p className="eyebrow">History & Ranking</p>
        <h2>{t("historyTitle")}</h2>
      </div>

      <div className="history-grid">
        <article className="history-card">
          <div className="section-row compact-row">
            <div>
              <p className="eyebrow">Latest Logs</p>
              <h3>{t("historyRecentLogs")}</h3>
            </div>
          </div>

          <div className="history-list">
            {state.logs.length ? state.logs.slice(0, 6).map((log) => {
              const member = state.members.find((item) => item.id === log.memberId);
              return (
                <article className="history-item" key={log.id}>
                  <header>
                    <strong>{member?.name || t("historyUnknownMember")}</strong>
                    <span>{log.dateKey}</span>
                  </header>
                  <p><strong>{t("historyLearnedLabel")}</strong> {log.learned}</p>
                  <p><strong>{t("historyDifficultyLabel")}</strong> {log.difficulty}</p>
                  <p><strong>{t("historyStoryLabel")}</strong> {log.story}</p>

                  {log.images && log.images.length > 0 ? (
                    <div className="log-image-gallery">
                      {log.images.map((url, idx) => (
                        <a key={`${log.id}-img-${idx}`} href={url} target="_blank" rel="noopener noreferrer" className="log-image-thumb">
                          <img src={url} alt={t("historyImageAlt", { name: member?.name || t("historyLog"), n: idx + 1 })} loading="lazy" />
                        </a>
                      ))}
                    </div>
                  ) : null}

                  {log.audioUrl ? (
                    <div className="log-audio-player">
                      <span className="log-audio-label">{t("historyAudioLabel")}</span>
                      <audio src={log.audioUrl} controls preload="none" />
                    </div>
                  ) : null}
                </article>
              );
            }) : <div className="empty-state">{t("historyEmptyLogs")}</div>}
          </div>
        </article>

        <article className="leaderboard-card">
          <div className="section-row compact-row">
            <div>
              <p className="eyebrow">Monthly Rank</p>
              <h3>{t("historyMonthlyBoard")}</h3>
            </div>
            <span className="reward-chip">{t("historyRealtimeUpdate")}</span>
          </div>

          <div className="leaderboard-list">
            {monthlyRanking.length ? monthlyRanking.map((item, index) => (
              <article className="leaderboard-item" key={item.member.id}>
                <div className="leaderboard-member">
                  <span className="rank-badge">{index + 1}</span>
                  <div>
                    <strong>{item.member.name}</strong>
                    <p>{getRoleLabel(item.member.role)} · {t("historyWants")} {item.member.rewardWish || t("familySurpriseReward")}</p>
                  </div>
                </div>
                <span className="leaderboard-points">{item.points} {t("historyPointsUnit")}</span>
              </article>
            )) : <div className="empty-state">{t("historyEmptyRank")}</div>}
          </div>
        </article>
      </div>

      <div style={{ marginTop: "28px" }}>
        <div className="section-heading">
          <p className="eyebrow">Family Journal Archives</p>
          <h3>{t("historyFamilyJournalTitle")}</h3>
        </div>
        <div className="journal-history-grid">
          {state.familyLogs?.length ? state.familyLogs.slice(0, 4).map((log) => (
            <article className="journal-history-item" key={log.id}>
              <header>
                <strong>{log.dateKey}</strong>
                <span>{log.entries?.filter((e) => e.content.trim()).length || 0} / {state.members.length} {t("historyParticipants")}</span>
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
          )) : <div className="empty-state">{t("historyEmptyFamilyJournal")}</div>}
        </div>
      </div>
    </section>
  );
}
