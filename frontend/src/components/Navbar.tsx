import { useState } from 'react';
import { Menu, X, HeartHandshake } from 'lucide-react';
import { useApp } from '../context/AppContext';
import type { NavSection } from '../types';

export function Navbar() {
  const { activeSection, setActiveSection, user } = useApp();
  const [mobileOpen, setMobileOpen] = useState(false);

  const navItems: { id: NavSection; label: string }[] = [
    { id: 'home', label: 'Home' },
    { id: 'screening', label: 'ASD Screening Support' },
    { id: 'explanation', label: 'AI Explanation' },
    { id: 'assistance', label: 'Daily Assistance' },
    { id: 'dashboard', label: 'Progress Dashboard' },
    { id: 'resources', label: 'Learning Resources' },
    { id: 'about', label: 'About the Project' },
  ];

  const handleNav = (id: NavSection) => {
    setActiveSection(id);
    setMobileOpen(false);
  };

  return (
    <header className="sticky top-0 z-40 border-b border-slate-200 bg-white/95 backdrop-blur dark:border-slate-800 dark:bg-slate-900/95">
      <div className="mx-auto flex max-w-7xl items-center justify-between px-4 py-3 sm:px-6">
        <button
          type="button"
          onClick={() => handleNav('home')}
          className="flex items-center gap-2 text-left focus:outline-none focus:ring-2 focus:ring-sky-500 rounded-lg p-1"
          aria-label="ASD Detection and Assistance System Home"
        >
          <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-sky-600 text-white">
            <HeartHandshake className="h-5 w-5" aria-hidden="true" />
          </span>
          <span className="font-semibold tracking-tight text-slate-900 dark:text-white">
            ASD Assistance
          </span>
        </button>

        <nav aria-label="Main Navigation" className="hidden lg:flex items-center gap-1">
          {navItems.map((item) => {
            const active = activeSection === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => handleNav(item.id)}
                aria-current={active ? 'page' : undefined}
                className={`rounded-lg px-3 py-2 text-sm font-medium transition-colors focus:outline-none focus:ring-2 focus:ring-sky-500 ${
                  active
                    ? 'bg-sky-50 text-sky-700 dark:bg-sky-900/40 dark:text-sky-300'
                    : 'text-slate-600 hover:bg-slate-100 hover:text-slate-900 dark:text-slate-300 dark:hover:bg-slate-800'
                }`}
              >
                {item.label}
              </button>
            );
          })}
        </nav>

        <button
          type="button"
          onClick={() => setMobileOpen((v) => !v)}
          className="lg:hidden rounded-lg p-2 text-slate-600 hover:bg-slate-100 focus:outline-none focus:ring-2 focus:ring-sky-500 dark:text-slate-300"
          aria-expanded={mobileOpen}
          aria-label="Toggle navigation menu"
        >
          {mobileOpen ? <X className="h-6 w-6" /> : <Menu className="h-6 w-6" />}
        </button>
      </div>

      {mobileOpen && (
        <nav
          aria-label="Mobile Navigation"
          className="lg:hidden border-t border-slate-200 bg-white px-4 py-3 dark:border-slate-800 dark:bg-slate-900"
        >
          <div className="flex flex-col gap-1">
            {navItems.map((item) => {
              const active = activeSection === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => handleNav(item.id)}
                  aria-current={active ? 'page' : undefined}
                  className={`rounded-lg px-3 py-2.5 text-left text-sm font-medium ${
                    active
                      ? 'bg-sky-50 text-sky-700 dark:bg-sky-900/40 dark:text-sky-300'
                      : 'text-slate-700 hover:bg-slate-100 dark:text-slate-200 dark:hover:bg-slate-800'
                  }`}
                >
                  {item.label}
                </button>
              );
            })}
          </div>
        </nav>
      )}
    </header>
  );
}
