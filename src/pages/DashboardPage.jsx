import { useNavigate } from "react-router-dom";
import { useFamilyContext } from "../context/FamilyContext.jsx";
import { useState, useRef, useCallback, useEffect } from "react";
import { useLanguage } from "../context/LanguageContext.jsx";

/* ============================================================
   媒体工具函数
   ============================================================ */

function getSupportedMimeType() {
  const types = ["audio/webm;codecs=opus", "audio/webm", "audio/mp4", "audio/ogg"];
  for (const t of types) {
    if (MediaRecorder.isTypeSupported(t)) return t;
  }
  return "";
}

function formatTime(seconds) {
  const m = Math.floor(seconds / 60);
  const s = Math.floor(seconds % 60);
  return `${m}:${String(s).padStart(2, "0")}`;
}

export default function DashboardPage() {
  const navigate = useNavigate();
  const { t } = useLanguage();
  const {
    activeMember,
    todayLog,
    todayQuizReward,
    diaryForm,
    setDiaryForm,
    diaryMessage,
    wishInput,
    setWishInput,
    wishMessage,
    getMemberTotalPoints,
    getMemberMonthlyPoints,
    getStreak,
    currentMonthKey,
    handleDiarySubmit,
    handleWishSubmit,
    startQuiz,
    state,
  } = useFamilyContext();

  // ---- 媒体状态 ----
  const [pendingImages, setPendingImages] = useState([]);
  const [imagePreviews, setImagePreviews] = useState([]);
  const [audioBlob, setAudioBlob] = useState(null);
  const [audioUrl, setAudioUrl] = useState(null);
  const [isRecording, setIsRecording] = useState(false);
  const [recordingTime, setRecordingTime] = useState(0);
  const [audioDuration, setAudioDuration] = useState(0);

  const mediaRecorderRef = useRef(null);
  const chunksRef = useRef([]);
  const timerRef = useRef(null);
  const fileInputRef = useRef(null);
  const audioInputRef = useRef(null);

  // ---- 魔法道具效果 ----
  const hasMaraudersMap = (state.items || []).some(
    (i) => i.ownerMemberId === activeMember?.id && i.itemType === 'marauders-map'
  );
  const hasPensieve = (state.items || []).some(
    (i) => i.ownerMemberId === activeMember?.id && i.itemType === 'pensieve'
  );
  const [dailyWord] = useState(() => {
    const words = ['adventure', 'brilliant', 'curious', 'discover', 'enchanted', 'fantastic', 'glimmer', 'harmony', 'imagine', 'journey'];
    const dayOfYear = Math.floor((Date.now() / 86400000) % 365);
    return words[dayOfYear % words.length];
  });
  const [grammarHint, setGrammarHint] = useState(null);
  const [hintLoading, setHintLoading] = useState(false);

  const canRecordAudio = typeof navigator !== "undefined" && Boolean(navigator.mediaDevices?.getUserMedia) && (window.isSecureContext || location.hostname === "localhost" || location.hostname === "127.0.0.1");

  // 防御性保护
  if (!diaryForm || !setDiaryForm) {
    return (
      <section className="panel panel-soft">
        <div className="section-heading">
          <h2>{t("dashLoading")}</h2>
        </div>
      </section>
    );
  }

  // ---- 图片处理 ----
  const handleImageSelect = (event) => {
    const files = Array.from(event.target.files || []);
    if (!files.length) return;

    const newImages = [...pendingImages, ...files].slice(0, 4); // 最多 4 张
    setPendingImages(newImages);

    // 生成预览
    const newPreviews = files.map((file) => URL.createObjectURL(file));
    setImagePreviews((prev) => [...prev, ...newPreviews].slice(0, 4));
  };

  const handleAudioFileSelect = (event) => {
    const file = event.target.files?.[0];
    if (!file) return;
    setAudioBlob(file);
    const url = URL.createObjectURL(file);
    setAudioUrl(url);
    const audio = new Audio(url);
    audio.onloadedmetadata = () => setAudioDuration(audio.duration);
  };

  const removeImage = (index) => {
    setPendingImages((prev) => prev.filter((_, i) => i !== index));
    setImagePreviews((prev) => {
      URL.revokeObjectURL(prev[index]);
      return prev.filter((_, i) => i !== index);
    });
  };

  // ---- 语音录制 ----
  const startRecording = useCallback(async () => {
    if (!navigator.mediaDevices?.getUserMedia) {
      alert(t("dashBrowserNoRecord"));
      return;
    }
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      const mimeType = getSupportedMimeType();
      const recorder = new MediaRecorder(stream, mimeType ? { mimeType } : undefined);
      chunksRef.current = [];

      recorder.ondataavailable = (e) => {
        if (e.data.size > 0) chunksRef.current.push(e.data);
      };

      recorder.onstop = () => {
        const blob = new Blob(chunksRef.current, { type: mimeType || "audio/webm" });
        setAudioBlob(blob);
        const url = URL.createObjectURL(blob);
        setAudioUrl(url);
        // 估算时长
        const audio = new Audio(url);
        audio.onloadedmetadata = () => setAudioDuration(audio.duration);
        stream.getTracks().forEach((t) => t.stop());
      };

      recorder.start(200);
      mediaRecorderRef.current = recorder;
      setIsRecording(true);
      setRecordingTime(0);

      timerRef.current = setInterval(() => {
        setRecordingTime((prev) => {
          if (prev >= 59) {
            stopRecording();
            return prev;
          }
          return prev + 1;
        });
      }, 1000);
    } catch {
      alert(t("dashMicPermissionDenied"));
    }
  }, []);

  const stopRecording = useCallback(() => {
    if (timerRef.current) {
      clearInterval(timerRef.current);
      timerRef.current = null;
    }
    if (mediaRecorderRef.current && mediaRecorderRef.current.state !== "inactive") {
      mediaRecorderRef.current.stop();
    }
    setIsRecording(false);
  }, []);

  const clearAudio = () => {
    if (audioUrl) URL.revokeObjectURL(audioUrl);
    setAudioBlob(null);
    setAudioUrl(null);
    setAudioDuration(0);
  };

  useEffect(() => {
    return () => {
      if (timerRef.current) clearInterval(timerRef.current);
      imagePreviews.forEach((url) => URL.revokeObjectURL(url));
      if (audioUrl) URL.revokeObjectURL(audioUrl);
    };
  }, []);

  // ---- 表单提交 ----
  const handleFormSubmit = async (event) => {
    event.preventDefault();
    if (!activeMember) return;

    await handleDiarySubmit(event, {
      pendingImages: pendingImages,
      pendingAudioBlob: audioBlob,
    });

    // 清空已提交的媒体
    imagePreviews.forEach((url) => URL.revokeObjectURL(url));
    setPendingImages([]);
    setImagePreviews([]);
    if (audioUrl) URL.revokeObjectURL(audioUrl);
    setAudioBlob(null);
    setAudioUrl(null);
    setAudioDuration(0);
  };

  const handleOpenGame = () => {
    if (!activeMember || !todayLog) return;
    startQuiz();
    navigate("/game");
  };

  return (
    <section className="panel panel-soft">
      <div className="section-heading">
        <p className="eyebrow">Today Mission</p>
        <h2>{t("dashTitleMission")}</h2>
      </div>

      <div className="dashboard-grid">

        {/* 活点地图：每日隐藏单词 */}
        {hasMaraudersMap && (
          <div className="item-effect-card marauders-card">
            <span className="item-effect-icon">🗺️</span>
            <div>
              <span className="item-effect-label">活点地图 · 今日隐藏单词</span>
              <strong className="hidden-word">{dailyWord}</strong>
            </div>
          </div>
        )}

        {/* 冥想盆：AI 语法提示 */}
        {hasPensieve && todayLog && (
          <div className="item-effect-card pensieve-card">
            <span className="item-effect-icon">🕯️</span>
            <div>
              <span className="item-effect-label">冥想盆 · 语法提示</span>
              {!grammarHint && !hintLoading && (
                <button
                  className="button small"
                  onClick={() => {
                    setHintLoading(true);
                    const endpoint = window.location.origin.replace('http:', 'https:') + '/functions/v1/generate-quiz';
                    fetch(endpoint, {
                      method: 'POST',
                      headers: { 'Content-Type': 'application/json' },
                      body: JSON.stringify({
                        memberId: activeMember?.id,
                        role: activeMember?.role || 'baby',
                        diaryLog: { learned: todayLog.learned, difficulty: todayLog.difficulty, story: todayLog.story },
                        count: 1,
                        mode: 'pet-feeding',
                        petInfo: { type: 'pensieve', name: '冥想盆', level: 1 },
                      }),
                    }).then(r => r.json()).then(data => {
                      setGrammarHint(data.questions?.[0]?.explanation || 'Today your writing looks magical! Keep it up.');
                    }).catch(() => {
                      setGrammarHint('Focus on using complete sentences in your diary.');
                    }).finally(() => setHintLoading(false));
                  }}
                >
                  {hintLoading ? '思考中...' : '获取语法提示'}
                </button>
              )}
              {grammarHint && <p className="grammar-hint-text">{grammarHint}</p>}
            </div>
          </div>
        )}

        <article className="mission-card">
          <div className="section-row">
            <div>
              <p className="eyebrow">Learning Log / Diary</p>
              <h3>{t("dashTitle")}</h3>
            </div>
            <span className="reward-chip">{t("dashPointsHint")}</span>
          </div>

          <form className="stack-form" onSubmit={handleFormSubmit}>
            <label>
              <span>{t("dashLabelLearned")}</span>
              <input
                type="text"
                placeholder={t("dashPlaceholderLearned")}
                value={diaryForm.learned}
                onChange={(event) => setDiaryForm((current) => ({ ...current, learned: event.target.value }))}
              />
            </label>
            <label>
              <span>{t("dashLabelDifficulty")}</span>
              <input
                type="text"
                placeholder={t("dashPlaceholderDifficulty")}
                value={diaryForm.difficulty}
                onChange={(event) => setDiaryForm((current) => ({ ...current, difficulty: event.target.value }))}
              />
            </label>
            <label>
              <span>{t("dashLabelStory")}</span>
              <textarea
                rows="6"
                placeholder={t("dashPlaceholderStory")}
                value={diaryForm.story}
                onChange={(event) => setDiaryForm((current) => ({ ...current, story: event.target.value }))}
              />
            </label>

            {/* === 图片上传区域 === */}
            <div className="media-upload-section">
              <p className="media-section-label">{t("dashMediaImagesLabel")}</p>
              <div className="media-upload-row">
                <button
                  type="button"
                  className="media-add-btn"
                  onClick={() => fileInputRef.current?.click()}
                  disabled={pendingImages.length >= 4}
                >
                  <span>+</span>
                  <small>{t("dashUploadImage")}</small>
                </button>
                <input
                  ref={fileInputRef}
                  type="file"
                  accept="image/*"
                  multiple
                  style={{ display: "none" }}
                  onChange={handleImageSelect}
                />
                {imagePreviews.map((url, idx) => (
                  <div className="media-thumb" key={url}>
                    <img src={url} alt={`preview-${idx}`} />
                    <button type="button" className="media-remove" onClick={() => removeImage(idx)} title={t("dashRemoveTitle")}>
                      ×
                    </button>
                  </div>
                ))}
              </div>
            </div>

            {/* === 语音录制区域 === */}
            <div className="media-upload-section">
              <p className="media-section-label">{t("dashMediaAudioLabel")}</p>
              <div className="audio-recorder-row">
                {!audioBlob ? (
                  <>
                    {canRecordAudio ? (
                      <button
                        type="button"
                        className={`audio-record-btn ${isRecording ? "recording" : ""}`}
                        onMouseDown={startRecording}
                        onMouseUp={stopRecording}
                        onMouseLeave={isRecording ? stopRecording : undefined}
                        onTouchStart={(e) => { e.preventDefault(); startRecording(); }}
                        onTouchEnd={(e) => { e.preventDefault(); stopRecording(); }}
                      >
                        {isRecording ? t("dashRecording", {time: formatTime(recordingTime)}) : t("dashRecordHint")}
                      </button>
                    ) : (
                      <div className="audio-fallback-row">
                        <p className="audio-hint">{t("dashAudioFallback")}</p>
                        <button
                          type="button"
                          className="button secondary"
                          onClick={() => audioInputRef.current?.click()}
                        >
                          {t("dashUploadAudio")}
                        </button>
                        <input
                          ref={audioInputRef}
                          type="file"
                          accept="audio/*"
                          style={{ display: "none" }}
                          onChange={handleAudioFileSelect}
                        />
                      </div>
                    )}
                  </>
                ) : (
                  <div className="audio-player-row">
                    <audio src={audioUrl} controls preload="metadata" />
                    <button type="button" className="ghost-button small-button" onClick={clearAudio}>
                      {t("dashRemoveAudio")}
                    </button>
                  </div>
                )}
              </div>
            </div>

            <div className="inline-actions">
              <button className="button primary" type="submit">{t("dashSubmitDiary")}</button>
              <button className="button secondary" type="button" onClick={handleOpenGame} disabled={!activeMember || !todayLog}>
                {t("dashOpenGame")}
              </button>
            </div>
          </form>

          <p className={`form-message ${diaryMessage.tone}`.trim()}>{diaryMessage.text}</p>
        </article>

        <aside className="status-card">
          <div className="section-row compact-row">
            <div>
              <p className="eyebrow">Current Member</p>
              <h3>{activeMember ? t("dashMemberBoard", {name: activeMember.name}) : t("dashPleaseLogin")}</h3>
            </div>
            <span className="streak-chip">{t("dashStreak", {days: activeMember ? getStreak(activeMember.id) : 0})}</span>
          </div>

          <div className="status-grid">
            <article>
              <span>{t("dashTotalPoints")}</span>
              <strong>{activeMember ? getMemberTotalPoints(activeMember.id) : 0}</strong>
            </article>
            <article>
              <span>{t("dashMonthlyPoints")}</span>
              <strong>{activeMember ? getMemberMonthlyPoints(activeMember.id, currentMonthKey) : 0}</strong>
            </article>
            <article>
              <span>{t("dashTodayLogStatus")}</span>
              <strong>{todayLog ? t("dashTodayLogDone") : t("dashTodayLogTodo")}</strong>
            </article>
            <article>
              <span>{t("dashTodayGame")}</span>
              <strong>{todayQuizReward ? t("dashTodayGameDone") : t("dashTodayGameNotStarted")}</strong>
            </article>
          </div>

          <form className="stack-form slim-form" onSubmit={handleWishSubmit}>
            <label>
              <span>{t("dashWishLabel")}</span>
              <input
                type="text"
                placeholder={t("dashWishPlaceholder")}
                value={wishInput}
                onChange={(event) => setWishInput(event.target.value)}
              />
            </label>
            <button className="button secondary block" type="submit">{t("dashSaveWish")}</button>
          </form>

          <p className={`form-message ${wishMessage.tone}`.trim()}>{wishMessage.text}</p>
        </aside>
      </div>
    </section>
  );
}
