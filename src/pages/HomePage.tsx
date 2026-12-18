import {ArrowRight, ArrowUpRight, ShieldCheck} from 'lucide-react';
import IllustrationFrame from '../components/IllustrationFrame';
import {DOMAINS, HERO_IMAGE, PROJECT_TITLE, SCOPE_FACTS, SERVICES} from '../data/projectData';
import type {NavigateFn} from '../types';

interface HomePageProps {
  onNavigate: NavigateFn;
}

export default function HomePage({onNavigate}: HomePageProps) {
  return (
    <div className="animate-page-enter">
      {/* HERO SECTION */}
      <section className="relative overflow-hidden border-b hairline-divider bg-[#050914]">
        {/* Restrained ambient cobalt-violet glow behind right-side shield */}
        <div
          aria-hidden="true"
          className="hero-glow-orb pointer-events-none absolute -right-24 top-1/2 h-[34rem] w-[34rem] -translate-y-1/2 rounded-full"
        />

        {/* Desktop full-bleed right-balanced hero illustration */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 hidden lg:block"
        >
          <img
            src={HERO_IMAGE.src}
            alt=""
            referrerPolicy="no-referrer"
            className="h-full w-full object-cover object-right opacity-95"
          />
          <div className="absolute inset-0 bg-gradient-to-r from-[#050914] via-[#050914]/90 via-48% to-[#050914]/15" />
          <div className="absolute inset-x-0 bottom-0 h-28 bg-gradient-to-t from-[#050914] to-transparent" />
          <div className="absolute inset-x-0 top-0 h-20 bg-gradient-to-b from-[#050914]/70 to-transparent" />
        </div>

        <div className="relative mx-auto max-w-6xl px-5 pb-16 pt-16 sm:px-8 sm:pt-24 lg:py-28">
          <div className="max-w-2xl">
            <p className="text-sm font-medium text-indigo-300">
              Final-Year Project · Cybersecurity &amp; Artificial Intelligence
            </p>

            <h1 className="mt-5 font-display text-[clamp(2.25rem,4.3vw,3.75rem)] font-bold leading-[1.08] tracking-tight text-white text-balance">
              AI-Based Cyber Threat Detection &amp;{' '}
              <span className="text-gradient-cyber">Intelligent Security Monitoring</span>
            </h1>

            <p className="mt-5 font-display text-lg font-medium text-slate-200 sm:text-xl">
              Proactive, context-aware defense for critical digital records.
            </p>

            <p className="mt-4 max-w-xl text-base leading-relaxed text-slate-300">
              A conceptual cybersecurity framework designed to identify emerging intrusions,
              behavioral anomalies, unauthorized access, and fraud across government registries,
              banking channels, and healthcare systems before sensitive information is compromised.
            </p>

            <div className="mt-9 flex flex-wrap items-center gap-6">
              <button
                type="button"
                onClick={() => onNavigate('about')}
                className="btn-primary-cyber inline-flex min-h-12 items-center gap-2 whitespace-nowrap shrink-0 rounded-lg px-6 py-3 text-sm font-semibold text-white"
              >
                Get Started
                <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </button>

              <a
                href="#/how-it-works"
                onClick={(e) => {
                  e.preventDefault();
                  onNavigate('how-it-works');
                }}
                className="inline-flex min-h-11 items-center gap-1.5 whitespace-nowrap shrink-0 text-sm font-medium text-slate-200 transition-colors hover:text-indigo-300"
              >
                Explore Workflow
                <ArrowUpRight className="h-4 w-4" aria-hidden="true" />
              </a>
            </div>
          </div>

          {/* Mobile / tablet focal visual */}
          <div className="mt-10 lg:hidden">
            <IllustrationFrame
              src={HERO_IMAGE.src}
              alt={HERO_IMAGE.alt}
              aspectClass="aspect-video"
              fallbackLabel={PROJECT_TITLE}
            />
          </div>
        </div>
      </section>

      {/* FULL-WIDTH FACTUAL SCOPE STRIP */}
      <section aria-label="Project scope summary" className="border-b hairline-divider bg-[#070d1c]">
        <div className="mx-auto grid max-w-6xl grid-cols-2 gap-x-6 gap-y-8 px-5 py-8 sm:px-8 lg:grid-cols-4 lg:gap-0 lg:divide-x lg:divide-slate-400/15">
          {SCOPE_FACTS.map((fact) => (
            <div key={fact.label} className="lg:px-6 lg:first:pl-0 lg:last:pr-0">
              <p className="font-mono text-2xl font-medium text-gradient-cyber tabular-nums sm:text-3xl">
                {fact.value}
              </p>
              <p className="mt-1.5 text-sm font-semibold text-white">{fact.label}</p>
              <p className="mt-0.5 text-xs text-slate-400">{fact.note}</p>
            </div>
          ))}
        </div>
      </section>

      {/* PROJECT INTRODUCTION */}
      <section className="mx-auto max-w-6xl px-5 py-20 sm:px-8 lg:py-24">
        <div className="grid grid-cols-1 gap-10 lg:grid-cols-12 lg:gap-14">
          <div className="lg:col-span-5">
            <p className="text-sm font-medium text-indigo-300">Project Introduction</p>
            <h2 className="mt-3 font-display text-3xl font-semibold leading-tight text-white text-balance sm:text-4xl">
              Moving security from reactive rules to behavioral awareness
            </h2>
          </div>

          <div className="space-y-5 text-base leading-relaxed text-slate-300 lg:col-span-7">
            <p>
              Essential public and private services—from land-title archives and national
              examinations to digital banking and hospital laboratories—depend on the uninterrupted
              integrity of digital records. Yet traditional rule-based security tools only recognize
              threats that have already been manually cataloged, leaving quiet insider misuse,
              stolen credentials, and unfamiliar attack sequences undetected.
            </p>
            <p>
              This final-year project outlines an intelligent, AI-based monitoring model that
              evaluates user activity in context. By combining anomaly detection, threat
              classification, and fraud-pattern recognition with contextual risk scoring, the
              framework prioritizes genuine risks and guides rapid protective action without
              overwhelming administrators with noise.
            </p>
            <div className="pt-2">
              <a
                href="#/about"
                onClick={(e) => {
                  e.preventDefault();
                  onNavigate('about');
                }}
                className="inline-flex items-center gap-1.5 text-sm font-medium text-indigo-300 transition-colors hover:text-indigo-200"
              >
                Read the full project overview and objectives
                <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </a>
            </div>
          </div>
        </div>
      </section>

      {/* PROTECTED DOMAINS PREVIEW */}
      <section className="border-t hairline-divider bg-[#070d1c]/70">
        <div className="mx-auto max-w-6xl px-5 py-20 sm:px-8 lg:py-24">
          <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
            <div className="max-w-xl">
              <p className="text-sm font-medium text-indigo-300">Application Domains</p>
              <h2 className="mt-3 font-display text-3xl font-semibold text-white text-balance sm:text-4xl">
                Built around three high-stakes sectors
              </h2>
            </div>
            <a
              href="#/domains"
              onClick={(e) => {
                e.preventDefault();
                onNavigate('domains');
              }}
              className="inline-flex shrink-0 items-center gap-1.5 whitespace-nowrap text-sm font-medium text-slate-200 transition-colors hover:text-indigo-300"
            >
              Explore all domains
              <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </a>
          </div>

          <div className="mt-12 divide-y divide-slate-400/15 border-y hairline-divider">
            {DOMAINS.map((domain) => (
              <div
                key={domain.id}
                className="grid grid-cols-1 items-center gap-8 py-10 lg:grid-cols-12 lg:gap-10"
              >
                <div className="lg:col-span-4">
                  <IllustrationFrame
                    src={domain.imageSrc}
                    alt={domain.imageAlt}
                    aspectClass="aspect-video"
                    fallbackLabel={`${domain.label} Security`}
                  />
                </div>
                <div className="lg:col-span-6">
                  <p className="font-mono text-xs text-indigo-300 tabular-nums">
                    {domain.index}. {domain.sector}
                  </p>
                  <h3 className="mt-2 font-display text-2xl font-semibold text-white">
                    {domain.label}
                  </h3>
                  <p className="mt-3 text-sm leading-relaxed text-slate-300 sm:text-base">
                    {domain.overview}
                  </p>
                  <p className="mt-4 text-xs text-slate-400">
                    Focus: {domain.pillars[0].title} · {domain.pillars[1].title}
                  </p>
                </div>
                <div className="lg:col-span-2 lg:flex lg:justify-end">
                  <button
                    type="button"
                    onClick={() => onNavigate('domains', domain.id)}
                    className="inline-flex min-h-10 items-center gap-1.5 whitespace-nowrap shrink-0 rounded-lg border hairline-divider bg-[#0b1224] px-4 py-2 text-xs font-medium text-slate-100 transition-colors hover:border-indigo-400/55 hover:text-white"
                  >
                    View Sector
                    <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* CORE SERVICES NUMBERED LIST PREVIEW */}
      <section className="mx-auto max-w-6xl px-5 py-20 sm:px-8 lg:py-24">
        <div className="grid grid-cols-1 gap-12 lg:grid-cols-12">
          <div className="lg:col-span-4">
            <p className="text-sm font-medium text-indigo-300">Core Services</p>
            <h2 className="mt-3 font-display text-3xl font-semibold text-white text-balance">
              Five integrated monitoring pillars
            </h2>
            <p className="mt-4 text-sm leading-relaxed text-slate-300">
              Each capability addresses a distinct stage of modern cyber defense, from continuous
              visibility to clear, actionable incident alerts.
            </p>
            <button
              type="button"
              onClick={() => onNavigate('services')}
              className="mt-7 inline-flex min-h-10 items-center gap-2 whitespace-nowrap shrink-0 rounded-lg border hairline-divider bg-[#0b1224] px-4 py-2.5 text-sm font-medium text-white transition-colors hover:border-indigo-400/55"
            >
              View All Services
              <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </button>
          </div>

          <div className="divide-y divide-slate-400/15 border-t hairline-divider lg:col-span-8 lg:border-t-0">
            {SERVICES.map((service) => (
              <button
                key={service.id}
                type="button"
                onClick={() => onNavigate('services', service.id)}
                className="group flex w-full items-start justify-between gap-6 py-5 text-left transition-colors hover:text-white first:lg:pt-0"
              >
                <div className="flex items-start gap-5">
                  <span className="mt-0.5 font-mono text-sm text-indigo-300 tabular-nums">
                    {service.index}.
                  </span>
                  <div>
                    <h3 className="font-display text-lg font-semibold text-white transition-colors group-hover:text-indigo-200">
                      {service.title}
                    </h3>
                    <p className="mt-1 text-sm leading-relaxed text-slate-300">
                      {service.summary}
                    </p>
                  </div>
                </div>
                <ArrowUpRight
                  className="mt-1 h-4 w-4 shrink-0 text-slate-500 transition-transform duration-150 group-hover:-translate-y-0.5 group-hover:translate-x-0.5 group-hover:text-indigo-300"
                  aria-hidden="true"
                />
              </button>
            ))}
          </div>
        </div>
      </section>

      {/* CLOSING CTA BAND */}
      <section className="border-t hairline-divider bg-gradient-to-b from-[#081024] to-[#050914]">
        <div className="mx-auto flex max-w-6xl flex-col items-start justify-between gap-8 px-5 py-20 sm:px-8 lg:flex-row lg:items-center">
          <div className="max-w-2xl">
            <div className="inline-flex items-center gap-2 text-sm font-medium text-indigo-300">
              <ShieldCheck className="h-4 w-4" aria-hidden="true" />
              <span>End-to-End Architecture</span>
            </div>
            <h2 className="mt-3 font-display text-3xl font-semibold text-white text-balance">
              Walk through the complete detection workflow
            </h2>
            <p className="mt-3 text-base leading-relaxed text-slate-300">
              Inspect every stage of our interactive flowchart—from log collection and feature
              extraction to parallel AI models, decision gating, and incident response.
            </p>
          </div>
          <button
            type="button"
            onClick={() => onNavigate('how-it-works')}
            className="btn-primary-cyber inline-flex min-h-12 shrink-0 items-center gap-2 whitespace-nowrap rounded-lg px-6 py-3 text-sm font-semibold text-white"
          >
            View Workflow Flowchart
            <ArrowRight className="h-4 w-4" aria-hidden="true" />
          </button>
        </div>
      </section>
    </div>
  );
}
