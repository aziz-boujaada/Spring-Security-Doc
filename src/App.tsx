/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { useEffect } from 'react';
import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom';
import { AppShell } from './components/layout/AppShell';
import { LandingPage } from './pages/LandingPage';
import { Chapter1Fundamentals } from './pages/chapters/Chapter1Fundamentals';
import { Chapter2Architecture } from './pages/chapters/Chapter2Architecture';
import { Chapter3Configuration } from './pages/chapters/Chapter3Configuration';
import { Chapter4HttpBasic } from './pages/chapters/Chapter4HttpBasic';
import { Chapter5PasswordEncoding } from './pages/chapters/Chapter5PasswordEncoding';
import { Chapter6CsrfCorsSessions } from './pages/chapters/Chapter6CsrfCorsSessions';
import { Chapter7FormLogin } from './pages/chapters/Chapter7FormLogin';
import { EventProLabPage } from './pages/EventProLabPage';
import { useThemeStore } from './stores/useThemeStore';

export default function App() {
  const initTheme = useThemeStore((s) => s.initTheme);

  useEffect(() => {
    initTheme();
  }, [initTheme]);

  return (
    <BrowserRouter>
      <AppShell>
        <Routes>
          <Route path="/" element={<LandingPage />} />
          <Route path="/chapitre/fondamentaux" element={<Chapter1Fundamentals />} />
          <Route path="/chapitre/architecture" element={<Chapter2Architecture />} />
          <Route path="/chapitre/configuration" element={<Chapter3Configuration />} />
          <Route path="/chapitre/http-basic" element={<Chapter4HttpBasic />} />
          <Route path="/chapitre/password-encoding" element={<Chapter5PasswordEncoding />} />
          <Route path="/chapitre/csrf-cors-sessions" element={<Chapter6CsrfCorsSessions />} />
          <Route path="/chapitre/form-login" element={<Chapter7FormLogin />} />
          <Route path="/eventpro-lab" element={<EventProLabPage />} />
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </AppShell>
    </BrowserRouter>
  );
}
