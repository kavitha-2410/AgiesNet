import {useEffect, useState} from 'react';
import {Menu, X} from 'lucide-react';
import {BRAND_NAME, NAV_LINKS} from '../data/projectData';
import type {NavigateFn, PageId} from '../types';

interface NavbarProps {
  currentPage: PageId;
  onNavigate: NavigateFn;
}

export default function Navbar({currentPage, onNavigate}: NavbarProps) {
  const [mobileOpen, setMobileOpen] = useState(false);

  useEffect(() => {
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        setMobileOpen(false);
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, []);

  const handleLinkClick = (event: React.MouseEvent<HTMLAnchorElement>, page: PageId) => {
    event.preventDefault();
    setMobileOpen(false);
    onNavigate(page);
  };

  return (
    <header className="sticky top-0 z-50 h-16 border-b hairline-divider bg-[#050914]/88 backdrop-blur-md">
      <div className="mx-auto flex h-full max-w-6xl items-center justify-between gap-8 px-5 sm:px-8">
        {/* Zone 1: Single-line brand wordmark */}
        <a
          href="#/"
          onClick={(e) => handleLinkClick(e, 'home')}
          className="inline-flex shrink-0 items-center gap-2.5 whitespace-nowrap font-display text-lg font-bold tracking-tight text-white transition-opacity hover:opacity-90"
        >
          <svg
            aria-hidden="true"
            viewBox="0 0 28 28"
            className="h-6 w-6 shrink-0"
            fill="none"
          >
            <defs>
              <linearGradient id="brandShieldGrad" x1="2" y1="2" x2="26" y2="26" gradientUnits="userSpaceOnUse">
                <stop stopColor="#60A5FA" />
                <stop offset="0.52" stopColor="#6366F1" />
                <stop offset="1" stopColor="#A78BFA" />
              </linearGradient>
            </defs>
            <path
              d="M14 2.5L23.5 6.8V13.6C23.5 19.3 19.45 23.75 14 25.5C8.55 23.75 4.5 19.3 4.5 13.6V6.8L14 2.5Z"
              stroke="url(#brandShieldGrad)"
              strokeWidth="1.75"
              fill="rgba(79, 70, 229, 0.14)"
            />
            <path
              d="M14 8.2L18.6 10.85V16.15L14 18.8L9.4 16.15V10.85L14 8.2Z"
              stroke="url(#brandShieldGrad)"
              strokeWidth="1.4"
            />
          </svg>
          {BRAND_NAME}
        </a>

        {/* Zone 2: Clean single-line text navigation links */}
        <nav aria-label="Primary" className="hidden items-center gap-7 lg:flex">
          {NAV_LINKS.map((item) => {
            const isActive = currentPage === item.id;
            return (
              <a
                key={item.id}
                href={item.href}
                onClick={(e) => handleLinkClick(e, item.id)}
                aria-current={isActive ? 'page' : undefined}
                className={`relative whitespace-nowrap shrink-0 py-1 text-sm font-medium transition-colors duration-150 ${
                  isActive ? 'text-white' : 'text-slate-300 hover:text-white'
                }`}
              >
                {item.label}
                <span
                  aria-hidden="true"
                  className={`absolute inset-x-0 -bottom-0.5 h-0.5 rounded-full bg-gradient-to-r from-blue-400 via-indigo-400 to-violet-400 transition-opacity duration-150 ${
                    isActive ? 'opacity-100' : 'opacity-0'
                  }`}
                />
              </a>
            );
          })}
        </nav>

        {/* Zone 3: Single primary action (desktop) / menu toggle (mobile) */}
        <div className="flex shrink-0 items-center">
          <a
            href="#/contact"
            onClick={(e) => handleLinkClick(e, 'contact')}
            aria-current={currentPage === 'contact' ? 'page' : undefined}
            className={`hidden whitespace-nowrap shrink-0 rounded-lg px-4 py-2 text-sm font-medium text-white lg:inline-flex ${
              currentPage === 'contact'
                ? 'bg-indigo-600/90 ring-1 ring-indigo-300/60'
                : 'btn-primary-cyber'
            }`}
          >
            Contact
          </a>

          <button
            type="button"
            onClick={() => setMobileOpen((prev) => !prev)}
            aria-expanded={mobileOpen}
            aria-controls="mobile-nav-drawer"
            aria-label={mobileOpen ? 'Close navigation menu' : 'Open navigation menu'}
            className="inline-flex h-11 w-11 items-center justify-center rounded-lg border hairline-divider text-slate-200 transition-colors hover:border-indigo-400/50 hover:text-white lg:hidden"
          >
            {mobileOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
          </button>
        </div>
      </div>

      {/* Mobile navigation panel */}
      {mobileOpen && (
        <div
          id="mobile-nav-drawer"
          className="border-b hairline-divider bg-[#070d1d]/98 px-5 pb-6 pt-3 backdrop-blur-lg lg:hidden"
        >
          <nav aria-label="Mobile" className="flex flex-col">
            {NAV_LINKS.map((item) => {
              const isActive = currentPage === item.id;
              return (
                <a
                  key={item.id}
                  href={item.href}
                  onClick={(e) => handleLinkClick(e, item.id)}
                  aria-current={isActive ? 'page' : undefined}
                  className={`flex min-h-11 items-center border-b hairline-divider text-base font-medium transition-colors ${
                    isActive ? 'text-indigo-300' : 'text-slate-200 hover:text-white'
                  }`}
                >
                  {item.label}
                </a>
              );
            })}
            <a
              href="#/contact"
              onClick={(e) => handleLinkClick(e, 'contact')}
              aria-current={currentPage === 'contact' ? 'page' : undefined}
              className="btn-primary-cyber mt-4 inline-flex min-h-11 items-center justify-center rounded-lg px-5 py-2.5 text-sm font-medium text-white"
            >
              Contact
            </a>
          </nav>
        </div>
      )}
    </header>
  );
}
