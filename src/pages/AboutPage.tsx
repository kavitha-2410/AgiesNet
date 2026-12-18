import {ArrowRight} from 'lucide-react';
import IllustrationFrame from '../components/IllustrationFrame';
import {
  ABOUT_IMAGE,
  ABOUT_OBJECTIVES,
  ARCHITECTURE_LAYERS,
  COMPARISON_ROWS,
  FACULTY_GUIDE,
  PROJECT_TITLE,
} from '../data/projectData';
import type {NavigateFn} from '../types';

interface AboutPageProps {
  onNavigate: NavigateFn;
}

export default function AboutPage({onNavigate}: AboutPageProps) {
  return (
    <div className="animate-page-enter">
      {/* Page Header */}
      <section className="border-b hairline-divider">
        <div className="mx-auto max-w-6xl px-5 pb-14 pt-16 sm:px-8 sm:pt-20">
          <p className="text-sm font-medium text-indigo-300">
            About the Project · Academic Year {FACULTY_GUIDE.academicYear}
          </p>
          <h1 className="mt-4 max-w-4xl font-display text-[clamp(2rem,3.8vw,3.25rem)] font-bold leading-tight text-white text-balance">
            {PROJECT_TITLE}
          </h1>
          <p className="mt-5 max-w-3xl text-base leading-relaxed text-slate-300 sm:text-lg">
            Developed as a final-year capstone study in the {FACULTY_GUIDE.department}, this project
            examines how artificial intelligence and behavioral monitoring strengthen the security
            of sensitive public and institutional records.
          </p>
        </div>
      </section>

      {/* Project Overview */}
      <section className="mx-auto max-w-6xl px-5 py-20 sm:px-8">
        <div className="grid grid-cols-1 gap-10 lg:grid-cols-12 lg:gap-14">
          <div className="lg:col-span-4">
            <h2 className="font-display text-2xl font-semibold text-white sm:text-3xl">
              Project Overview
            </h2>
            <p className="mt-3 text-sm text-slate-400">
              Guided by {FACULTY_GUIDE.name} · {FACULTY_GUIDE.institution}
            </p>
          </div>
          <div className="space-y-5 text-base leading-relaxed text-slate-300 lg:col-span-8">
            <p>
              Digital transformation has placed land ownership titles, confidential examination
              papers, customer bank accounts, and clinical medical reports inside interconnected
              software platforms. While digitization improves accessibility and speed, it also
              widens the attack surface exposed to credential theft, automated fraud, ransomware,
              and unauthorized insider access.
            </p>
            <p>
              Our project presents a unified conceptual framework—named AegisNet for concise
              reference—that applies machine learning concepts to continuous security monitoring.
              Rather than relying exclusively on rigid, predefined rules, the system analyzes how
              users and applications interact with critical records over time, identifying unusual
              activity patterns and prioritizing the events that pose the greatest institutional
              risk.
            </p>
            <p>
              This website serves strictly as a structured informational presentation of the
              project&apos;s motivation, objectives, protected domains, core features, and
              end-to-end architectural workflow.
            </p>
          </div>
        </div>
      </section>

      {/* Objectives */}
      <section className="border-t hairline-divider bg-[#070d1c]/70">
        <div className="mx-auto max-w-6xl px-5 py-20 sm:px-8">
          <div className="max-w-2xl">
            <p className="text-sm font-medium text-indigo-300">Core Goals</p>
            <h2 className="mt-3 font-display text-3xl font-semibold text-white text-balance">
              Project Objectives
            </h2>
          </div>

          <ol className="mt-12 divide-y divide-slate-400/15 border-y hairline-divider">
            {ABOUT_OBJECTIVES.map((obj) => (
              <li
                key={obj.index}
                className="grid grid-cols-1 gap-4 py-7 md:grid-cols-12 md:items-baseline md:gap-8"
              >
                <span className="font-mono text-sm font-medium text-indigo-300 tabular-nums md:col-span-1">
                  {obj.index}.
                </span>
                <h3 className="font-display text-lg font-semibold text-white md:col-span-4">
                  {obj.title}
                </h3>
                <p className="text-sm leading-relaxed text-slate-300 md:col-span-7 sm:text-base">
                  {obj.detail}
                </p>
              </li>
            ))}
          </ol>
        </div>
      </section>

      {/* Why It Matters / Importance */}
      <section className="mx-auto max-w-6xl px-5 py-20 sm:px-8">
        <div className="max-w-3xl">
          <p className="text-sm font-medium text-indigo-300">Why It Matters</p>
          <h2 className="mt-3 font-display text-3xl font-semibold text-white text-balance">
            The importance of intelligent security monitoring
          </h2>
          <p className="mt-4 text-base leading-relaxed text-slate-300">
            Legacy security monitoring struggles against adaptive adversaries and compromised
            insider accounts. Comparing conventional rule-based systems with an AI-assisted
            approach highlights why behavioral intelligence is vital for modern critical sectors.
          </p>
        </div>

        <div className="mt-10 overflow-x-auto rounded-2xl border hairline-divider bg-[#080f21]">
          <table className="w-full min-w-[640px] border-collapse text-left text-sm">
            <thead>
              <tr className="border-b hairline-divider bg-[#0d162e]/80 text-xs font-semibold text-slate-200">
                <th scope="col" className="px-6 py-4">
                  Evaluation Dimension
                </th>
                <th scope="col" className="px-6 py-4 text-slate-300">
                  Traditional Rule-Based Systems
                </th>
                <th scope="col" className="px-6 py-4 text-indigo-200">
                  AI-Based Intelligent Monitoring
                </th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-400/15">
              {COMPARISON_ROWS.map((row) => (
                <tr key={row.dimension} className="align-top transition-colors hover:bg-[#0d162e]/40">
                  <th scope="row" className="px-6 py-5 font-semibold text-white">
                    {row.dimension}
                  </th>
                  <td className="px-6 py-5 leading-relaxed text-slate-400">{row.traditional}</td>
                  <td className="px-6 py-5 leading-relaxed text-slate-200">{row.proposed}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>

      {/* How the System Works (Architectural Summary) */}
      <section className="border-t hairline-divider bg-[#070d1c]/70">
        <div className="mx-auto max-w-6xl px-5 py-20 sm:px-8">
          <div className="grid grid-cols-1 items-stretch gap-12 lg:grid-cols-12">
            <div className="flex flex-col justify-between lg:col-span-6">
              <div>
                <p className="text-sm font-medium text-indigo-300">System Architecture</p>
                <h2 className="mt-3 font-display text-3xl font-semibold text-white text-balance">
                  How the system works at a glance
                </h2>
                <p className="mt-4 text-base leading-relaxed text-slate-300">
                  The framework is organized into three tightly coordinated layers that convert raw
                  institutional activity into verified, actionable protection.
                </p>

                <div className="mt-9 space-y-7">
                  {ARCHITECTURE_LAYERS.map((layer) => (
                    <div key={layer.index} className="border-t hairline-divider pt-6">
                      <p className="font-mono text-xs text-indigo-300 tabular-nums">
                        Layer {layer.index}
                      </p>
                      <h3 className="mt-1.5 font-display text-xl font-semibold text-white">
                        {layer.title}
                      </h3>
                      <p className="mt-2 text-sm leading-relaxed text-slate-300">
                        {layer.description}
                      </p>
                    </div>
                  ))}
                </div>
              </div>

              <div className="mt-10">
                <button
                  type="button"
                  onClick={() => onNavigate('how-it-works')}
                  className="btn-primary-cyber inline-flex min-h-11 items-center gap-2 whitespace-nowrap shrink-0 rounded-lg px-5 py-2.5 text-sm font-semibold text-white"
                >
                  Open Interactive Flowchart
                  <ArrowRight className="h-4 w-4" aria-hidden="true" />
                </button>
              </div>
            </div>

            <div className="lg:col-span-6">
              <IllustrationFrame
                src={ABOUT_IMAGE.src}
                alt={ABOUT_IMAGE.alt}
                aspectClass="aspect-[4/3] lg:aspect-auto lg:h-full lg:min-h-[30rem]"
                fallbackLabel="Three-Tier Security Architecture"
                className="shadow-2xl shadow-indigo-950/40"
              />
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
