import { useFamilyContext } from "../context/FamilyContext.jsx";
import { useLanguage } from "../context/LanguageContext.jsx";

export default function NotebookPage() {
  const { activeMember, memberNotebook, familyNotebook } = useFamilyContext();
  const { t } = useLanguage();

  return (
    <section className="panel panel-cream">
      <div className="section-heading">
        <p className="eyebrow">Auto Notebook</p>
        <h2>{t("notebookAutoTitle")}</h2>
      </div>

      <div className="notebook-grid">
        <article className="notebook-card">
          <p className="eyebrow">My Notebook</p>
          <h3>{activeMember ? t("notebookMyTitle", { name: activeMember.name }) : t("notebookLoginHint")}</h3>
          <p className="panel-copy">{t("notebookAutoDesc")}</p>
          <div className="notebook-list">
            {memberNotebook.length ? memberNotebook.slice(0, 12).map((item) => (
              <article className="word-chip-card" key={item.word}>
                <strong>{item.word}</strong>
                <span>{t("notebookAppearCount", { count: item.count })}</span>
                <p>{item.sample}</p>
              </article>
            )) : <div className="empty-state">{t("notebookEmptyAuto")}</div>}
          </div>
        </article>

        <article className="notebook-card warm-card">
          <p className="eyebrow">Family Hot Words</p>
          <h3>{t("notebookFamilyHotTitle")}</h3>
          <div className="mini-word-list family-list">
            {familyNotebook.length ? familyNotebook.slice(0, 16).map((item) => <span key={item.word}>{item.word}</span>) : <span>{t("notebookFamilyHotEmpty")}</span>}
          </div>
        </article>
      </div>
    </section>
  );
}
