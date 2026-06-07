import { useState } from "react";
import { Routes, Route, Navigate } from "react-router-dom";
import { FamilyProvider } from "./context/FamilyContext.jsx";
import { LanguageProvider, useLanguage } from "./context/LanguageContext.jsx";
import AppShell from "./components/AppShell.jsx";
import ErrorBoundary from "./components/ErrorBoundary.jsx";
import HomePage from "./pages/HomePage.jsx";
import DashboardPage from "./pages/DashboardPage.jsx";
import NotebookPage from "./pages/NotebookPage.jsx";
import FamilyPage from "./pages/FamilyPage.jsx";
import GamePage from "./pages/GamePage.jsx";
import HistoryPage from "./pages/HistoryPage.jsx";
import RewardsPage from "./pages/RewardsPage.jsx";
import AdminPage from "./pages/AdminPage.jsx";
import VocabPage from "./pages/VocabPage.jsx";
import FamilyJournalPage from "./pages/FamilyJournalPage.jsx";
import ShopPage from "./pages/ShopPage.jsx";
import GraduationPage from "./pages/GraduationPage.jsx";

function AppInner() {
  const { t } = useLanguage();

  // ---- 主题切换状态（HP 魔法主题） ----
  const [isHogwartsTheme, setIsHogwartsTheme] = useState(() => {
    try {
      return localStorage.getItem("hogwarts-theme") === "true";
    } catch {
      return false;
    }
  });

  const toggleTheme = () => {
    setIsHogwartsTheme((prev) => {
      const next = !prev;
      try {
        localStorage.setItem("hogwarts-theme", String(next));
      } catch {
        // private mode fallback
      }
      return next;
    });
  };

  return (
    <ErrorBoundary>
      <FamilyProvider>
        <div data-theme={isHogwartsTheme ? "hogwarts" : "default"}>
          <div className="sky" />
          <AppShell isHogwartsTheme={isHogwartsTheme} onToggleTheme={toggleTheme} />
          <main className="shell main-content">
            <Routes>
              <Route path="/" element={<HomePage />} />
              <Route path="/dashboard" element={<DashboardPage />} />
              <Route path="/notebook" element={<NotebookPage />} />
              <Route path="/family" element={<FamilyPage />} />
              <Route path="/game" element={<GamePage />} />
              <Route path="/history" element={<HistoryPage />} />
              <Route path="/rewards" element={<RewardsPage />} />
              <Route path="/admin" element={<AdminPage />} />
              <Route path="/vocab" element={<VocabPage />} />
              <Route path="/family-journal" element={<FamilyJournalPage />} />
              <Route path="/shop" element={<ShopPage />} />
              <Route path="/graduation" element={<GraduationPage />} />
              <Route path="*" element={<Navigate to="/" replace />} />
            </Routes>
          </main>
          <footer className="shell footer">
            <p>
              {isHogwartsTheme
                ? t("footerHP")
                : t("footerDefault")}
            </p>
          </footer>
        </div>
      </FamilyProvider>
    </ErrorBoundary>
  );
}

export default function App() {
  return (
    <LanguageProvider>
      <AppInner />
    </LanguageProvider>
  );
}
