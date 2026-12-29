import { AppProvider, useApp } from './context/AppContext';
import { Navbar } from './components/Navbar';
import { HomePage } from './components/HomePage';
import { ScreeningPage } from './components/ScreeningPage';
import { ExplanationPage } from './components/ExplanationPage';
import { DailyAssistancePage } from './components/DailyAssistancePage';
import { DashboardPage } from './components/DashboardPage';
import { LearningResourcesPage } from './components/LearningResourcesPage';
import { AboutPage } from './components/AboutPage';
import { AuthPage } from './components/AuthPage';
import { ProfilePage } from './components/ProfilePage';

function MainShell() {
  const { activeSection, preferences } = useApp();

  const themeClass =
    preferences.theme === 'dark'
      ? 'dark bg-slate-950 text-slate-100'
      : preferences.theme === 'high-contrast'
      ? 'dark bg-black text-white'
      : 'bg-slate-50 text-slate-900';

  const textClass = `text-scale-${preferences.textSize}`;
  const motionClass = preferences.accessibilitySettings.reducedMotion ? 'reduced-motion' : '';

  return (
    <div className={`min-h-screen ${themeClass} ${textClass} ${motionClass}`}>
      <Navbar />
      <main className="mx-auto max-w-7xl px-4 py-8 sm:px-6">
        {activeSection === 'home' && <HomePage />}
        {activeSection === 'screening' && <ScreeningPage />}
        {activeSection === 'explanation' && <ExplanationPage />}
        {activeSection === 'assistance' && <DailyAssistancePage />}
        {activeSection === 'dashboard' && <DashboardPage />}
        {activeSection === 'resources' && <LearningResourcesPage />}
        {activeSection === 'about' && <AboutPage />}
        {activeSection === 'auth' && <AuthPage />}
        {activeSection === 'profile' && <ProfilePage />}
      </main>
    </div>
  );
}

export default function App() {
  return (
    <AppProvider>
      <MainShell />
    </AppProvider>
  );
}
