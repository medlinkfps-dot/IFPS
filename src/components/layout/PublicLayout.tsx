import React, { useState, useEffect } from 'react';
import { Outlet } from 'react-router-dom';
import { Navbar } from './Navbar';
import { Footer } from './Footer';

export type PublicThemeMode = 'dark' | 'light';

export const PublicLayout: React.FC = () => {
  const [themeMode, setThemeMode] = useState<PublicThemeMode>(() => {
    try {
      const saved = localStorage.getItem('ifps_theme_mode');
      return saved === 'light' ? 'light' : 'dark';
    } catch {
      return 'dark';
    }
  });

  useEffect(() => {
    try {
      localStorage.setItem('ifps_theme_mode', themeMode);
    } catch {
      // ignore storage errors
    }

    const bg = themeMode === 'light' ? '#f3f7fa' : '#051124';
    document.documentElement.style.backgroundColor = bg;
    document.body.style.backgroundColor = bg;
    const metaTheme = document.querySelector('meta[name="theme-color"]');
    if (metaTheme) {
      metaTheme.setAttribute('content', bg);
    }

    return () => {
      document.documentElement.style.backgroundColor = '';
      document.body.style.backgroundColor = '';
    };
  }, [themeMode]);

  const toggleTheme = () => {
    setThemeMode((prev) => (prev === 'dark' ? 'light' : 'dark'));
  };

  const isLight = themeMode === 'light';

  return (
    <div
      className={`${
        isLight ? 'daylight-glass-theme text-slate-800' : 'royal-glass-theme text-slate-100'
      } relative min-h-screen flex flex-col font-arabic overflow-x-clip transition-colors duration-300`}
    >
      {/* Lightweight GPU-cached ambient radial glows (zero filter-blur jank during scroll) */}
      <div
        className="fixed inset-0 pointer-events-none z-0"
        aria-hidden="true"
        style={{
          backgroundImage: isLight
            ? 'radial-gradient(620px circle at 85% 8%, rgba(27, 127, 75, 0.14), transparent 70%), radial-gradient(560px circle at 12% 38%, rgba(214, 40, 57, 0.09), transparent 70%), radial-gradient(520px circle at 65% 85%, rgba(11, 37, 69, 0.08), transparent 70%)'
            : 'radial-gradient(620px circle at 85% 8%, rgba(27, 127, 75, 0.24), transparent 70%), radial-gradient(560px circle at 12% 38%, rgba(214, 40, 57, 0.15), transparent 70%), radial-gradient(520px circle at 65% 85%, rgba(30, 88, 160, 0.18), transparent 70%)',
        }}
      />

      <div className="relative z-10 flex flex-col min-h-screen">
        <Navbar themeMode={themeMode} onToggleTheme={toggleTheme} />
        <main className="flex-grow">
          <Outlet />
        </main>
        <Footer themeMode={themeMode} />
      </div>
    </div>
  );
};
