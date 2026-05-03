import { useFamilyContext } from "../context/FamilyContext.jsx";
import { useLanguage } from "../context/LanguageContext.jsx";

export default function VocabPage() {
  const { vocabularyCards, speakText } = useFamilyContext();
  const { t } = useLanguage();

  return (
    <section className="panel panel-cream">
      <div className="section-heading">
        <p className="eyebrow">Word Cards</p>
        <h2>{t("vocabTitle")}</h2>
      </div>

      <div className="vocab-grid">
        {vocabularyCards.map((item) => (
          <article className="word-card" key={item.word}>
            <p className="eyebrow">{item.translation}</p>
            <h3>{item.word}</h3>
            <p>{item.sentence}</p>
            <div className="word-actions">
              <button className="speak-button" type="button" onClick={() => speakText(item.word)}>{t("vocabSpeakWord")}</button>
              <button className="speak-button" type="button" onClick={() => speakText(item.sentence)}>{t("vocabSpeakSentence")}</button>
            </div>
          </article>
        ))}
      </div>
    </section>
  );
}
