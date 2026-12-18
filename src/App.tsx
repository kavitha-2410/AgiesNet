import {useCallback, useEffect, useState} from 'react';
import Footer from './components/Footer';
import Navbar from './components/Navbar';
import AboutPage from './pages/AboutPage';
import ContactPage from './pages/ContactPage';
import DomainsPage from './pages/DomainsPage';
import FeaturesPage from './pages/FeaturesPage';
import HomePage from './pages/HomePage';
import HowItWorksPage from './pages/HowItWorksPage';
import ServicesPage from './pages/ServicesPage';
import type {NavigateFn, PageId} from './types';

const VALID_PAGES: ReadonlySet<PageId> = new Set<PageId>([
  'home',
  'about',
  'services',
  'domains',
  'features',
  'how-it-works',
  'contact',
]);

function parseHash(rawHash: string): {page: PageId; anchor?: string} {
  const cleaned = rawHash.replace(/^#\/?/, '');
  if (!cleaned) {
    return {page: 'home'};
  }
  const [routePart, anchorPart] = cleaned.split('#');
  const candidate = routePart.replace(/\/+$/, '') as PageId;
  if (VALID_PAGES.has(candidate)) {
    return {page: candidate, anchor: anchorPart || undefined};
  }
  return {page: 'home'};
}

function buildHash(page: PageId, anchor?: string): string {
  const base = page === 'home' ? '#/' : `#/${page}`;
  return anchor ? `${base}#${anchor}` : base;
}

export default function App() {
  const [route, setRoute] = useState<{page: PageId; anchor?: string}>(() =>
    parseHash(window.location.hash),
  );

  useEffect(() => {
    const handleHashChange = () => {
      setRoute(parseHash(window.location.hash));
    };
    window.addEventListener('hashchange', handleHashChange);
    return () => window.removeEventListener('hashchange', handleHashChange);
  }, []);

  useEffect(() => {
    if (route.anchor) {
      const targetId = route.anchor;
      const frame = window.requestAnimationFrame(() => {
        const el = document.getElementById(targetId);
        if (el) {
          el.scrollIntoView({behavior: 'smooth', block: 'start'});
        }
      });
      return () => window.cancelAnimationFrame(frame);
    }
    window.scrollTo({top: 0, behavior: 'smooth'});
  }, [route.page, route.anchor]);

  const navigate: NavigateFn = useCallback((page, anchor) => {
    const nextHash = buildHash(page, anchor);
    if (window.location.hash !== nextHash) {
      window.location.hash = nextHash;
    } else {
      setRoute({page, anchor});
      if (anchor) {
        document.getElementById(anchor)?.scrollIntoView({behavior: 'smooth', block: 'start'});
      } else {
        window.scrollTo({top: 0, behavior: 'smooth'});
      }
    }
  }, []);

  const renderPage = () => {
    switch (route.page) {
      case 'about':
        return <AboutPage onNavigate={navigate} />;
      case 'services':
        return <ServicesPage onNavigate={navigate} initialServiceId={route.anchor} />;
      case 'domains':
        return <DomainsPage onNavigate={navigate} initialDomain={route.anchor} />;
      case 'features':
        return <FeaturesPage onNavigate={navigate} />;
      case 'how-it-works':
        return <HowItWorksPage onNavigate={navigate} />;
      case 'contact':
        return <ContactPage />;
      case 'home':
      default:
        return <HomePage onNavigate={navigate} />;
    }
  };

  return (
    <div className="bg-navy-canvas flex min-h-screen flex-col text-slate-100">
      <a
        href="#main-content"
        className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-[60] focus:rounded-lg focus:bg-indigo-600 focus:px-4 focus:py-2 focus:text-sm focus:font-semibold focus:text-white"
      >
        Skip to main content
      </a>

      <Navbar currentPage={route.page} onNavigate={navigate} />

      <main id="main-content" className="flex-1" key={route.page}>
        {renderPage()}
      </main>

      <Footer onNavigate={navigate} />
    </div>
  );
}
