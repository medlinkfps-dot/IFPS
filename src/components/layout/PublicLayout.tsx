import React from 'react';
import { Outlet } from 'react-router-dom';
import { Navbar } from './Navbar';
import { Footer } from './Footer';

export const PublicLayout: React.FC = () => {
  return (
    <div className="royal-glass-theme relative min-h-screen flex flex-col font-arabic text-slate-100 overflow-x-clip">
      {/* Ambient Caustic Light Orbs refracted behind 40px Liquid Glass */}
      <div className="fixed inset-0 pointer-events-none overflow-hidden z-0" aria-hidden="true">
        <div
          className="animate-orb-slow absolute -top-24 -right-24 w-[460px] h-[460px] rounded-full blur-[90px]"
          style={{ background: 'rgba(41, 157, 145, 0.42)' }}
        />
        <div
          className="animate-orb-reverse absolute top-1/3 -left-28 w-[520px] h-[520px] rounded-full blur-[100px]"
          style={{ background: 'rgba(56, 189, 248, 0.32)' }}
        />
        <div
          className="animate-orb-slow absolute bottom-10 right-1/3 w-[380px] h-[380px] rounded-full blur-[95px]"
          style={{ background: 'rgba(197, 160, 89, 0.20)' }}
        />
      </div>

      <div className="relative z-10 flex flex-col min-h-screen">
        <Navbar />
        <main className="flex-grow">
          <Outlet />
        </main>
        <Footer />
      </div>
    </div>
  );
};
