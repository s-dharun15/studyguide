'use client';

import { useState, useEffect } from 'react';

export default function SplashScreen() {
  const [visible, setVisible] = useState(false);
  const [fading, setFading] = useState(false);

  useEffect(() => {
    // Play once per app launch so in-app navigation stays instant
    const alreadyShown = sessionStorage.getItem('sg_splash_shown');
    if (alreadyShown) return;

    sessionStorage.setItem('sg_splash_shown', '1');
    setVisible(true);

    const fadeTimer = setTimeout(() => setFading(true), 850);
    const hideTimer = setTimeout(() => setVisible(false), 1200);

    return () => {
      clearTimeout(fadeTimer);
      clearTimeout(hideTimer);
    };
  }, []);

  if (!visible) return null;

  return (
    <div
      className={`fixed inset-0 z-[100] flex flex-col items-center justify-center bg-[#0b0f19] transition-opacity duration-300 ${
        fading ? 'pointer-events-none opacity-0' : 'opacity-100'
      }`}
    >
      {/* YouTube-style top progress bar */}
      <div className="fixed top-0 left-0 right-0 h-1 overflow-hidden bg-slate-800">
        <div
          className="h-full bg-gradient-to-r from-indigo-500 via-amber-400 to-indigo-500 transition-all duration-700 ease-out"
          style={{ width: fading ? '100%' : '82%' }}
        />
      </div>

      {/* Animated StudyGuide Emblem */}
      <div className="flex flex-col items-center">
        <div className="flex h-24 w-24 animate-bounce items-center justify-center rounded-3xl bg-[#312e81] shadow-2xl shadow-indigo-500/30">
          <svg width="62" height="62" viewBox="0 0 64 64" fill="none">
            <path
              d="M32 4.5L34.6 12.6L42.7 15.2L34.6 17.8L32 25.9L29.4 17.8L21.3 15.2L29.4 12.6L32 4.5Z"
              fill="#f59e0b"
            />
            <path
              d="M10 31C10 29.3 11.4 28 13.1 28C19.5 28.4 25.6 30.6 30.5 34.2V55C25.5 51.6 19.4 49.6 13 49.2C11.3 49.1 10 47.7 10 46V31Z"
              fill="#ffffff"
            />
            <path
              d="M54 31C54 29.3 52.6 28 50.9 28C44.5 28.4 38.4 30.6 33.5 34.2V55C38.5 51.6 44.6 49.6 51 49.2C52.7 49.1 54 47.7 54 46V31Z"
              fill="#e0e7ff"
            />
          </svg>
        </div>

        <h1 className="mt-5 text-2xl font-extrabold tracking-tight text-white">
          StudyGuide
        </h1>
        <p className="mt-1 text-xs font-semibold tracking-wider text-indigo-300 uppercase">
          TN State Board &amp; CBSE
        </p>
      </div>
    </div>
  );
}
