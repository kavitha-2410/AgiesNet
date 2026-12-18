import {BRAND_NAME, DOMAINS, FACULTY_GUIDE, NAV_LINKS, PROJECT_TITLE} from '../data/projectData';
import type {NavigateFn, PageId} from '../types';

interface FooterProps {
  onNavigate: NavigateFn;
}

export default function Footer({onNavigate}: FooterProps) {
  const handleNav = (event: React.MouseEvent<HTMLAnchorElement>, page: PageId, anchor?: string) => {
    event.preventDefault();
    onNavigate(page, anchor);
  };

  return (
    <footer className="border-t hairline-divider bg-[#040711]">
      <div className="mx-auto max-w-6xl px-5 py-16 sm:px-8">
        <div className="grid grid-cols-1 gap-12 md:grid-cols-12">
          <div className="md:col-span-5">
            <a
              href="#/"
              onClick={(e) => handleNav(e, 'home')}
              className="font-display text-xl font-bold tracking-tight text-white"
            >
              {BRAND_NAME}
            </a>
            <p className="mt-3 max-w-sm text-sm leading-relaxed text-slate-300">
              {PROJECT_TITLE}. A final-year academic research presentation focused on intelligent
              threat detection, behavioral monitoring, and sensitive record protection.
            </p>
            <p className="mt-5 text-xs text-slate-400">
              {FACULTY_GUIDE.department} · Academic Year {FACULTY_GUIDE.academicYear}
            </p>
          </div>

          <div className="md:col-span-2">
            <h2 className="text-sm font-semibold text-white">Pages</h2>
            <ul className="mt-4 space-y-2.5 text-sm text-slate-300">
              {NAV_LINKS.map((item) => (
                <li key={item.id}>
                  <a
                    href={item.href}
                    onClick={(e) => handleNav(e, item.id)}
                    className="transition-colors hover:text-indigo-300"
                  >
                    {item.label}
                  </a>
                </li>
              ))}
              <li>
                <a
                  href="#/contact"
                  onClick={(e) => handleNav(e, 'contact')}
                  className="transition-colors hover:text-indigo-300"
                >
                  Contact
                </a>
              </li>
            </ul>
          </div>

          <div className="md:col-span-2">
            <h2 className="text-sm font-semibold text-white">Domains</h2>
            <ul className="mt-4 space-y-2.5 text-sm text-slate-300">
              {DOMAINS.map((domain) => (
                <li key={domain.id}>
                  <a
                    href={`#/domains#${domain.id}`}
                    onClick={(e) => handleNav(e, 'domains', domain.id)}
                    className="transition-colors hover:text-indigo-300"
                  >
                    {domain.label}
                  </a>
                </li>
              ))}
            </ul>
          </div>

          <div className="md:col-span-3">
            <h2 className="text-sm font-semibold text-white">Project Office</h2>
            <ul className="mt-4 space-y-2.5 text-sm text-slate-300">
              <li>{FACULTY_GUIDE.institution}</li>
              <li className="text-slate-400">Guide: {FACULTY_GUIDE.name}</li>
              <li>
                <a
                  href={`mailto:${FACULTY_GUIDE.email}`}
                  className="text-indigo-300 transition-colors hover:text-indigo-200"
                >
                  {FACULTY_GUIDE.email}
                </a>
              </li>
            </ul>
          </div>
        </div>

        <div className="mt-14 flex flex-col gap-3 border-t hairline-divider pt-6 text-xs text-slate-400 sm:flex-row sm:items-center sm:justify-between">
          <p>© 2026 {BRAND_NAME} Final-Year Project Team. All rights reserved.</p>
          <p>Informational project showcase · Frontend-only sample presentation</p>
        </div>
      </div>
    </footer>
  );
}
