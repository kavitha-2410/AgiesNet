import {useState} from 'react';
import {AlertCircle, CheckCircle2, GraduationCap, Mail, Send} from 'lucide-react';
import {FACULTY_GUIDE, TEAM_MEMBERS} from '../data/projectData';
import type {TeamMember} from '../types';

interface FormValues {
  name: string;
  email: string;
  affiliation: string;
  topic: string;
  message: string;
}

interface FormErrors {
  name?: string;
  email?: string;
  message?: string;
}

const INITIAL_VALUES: FormValues = {
  name: '',
  email: '',
  affiliation: '',
  topic: 'General Project Inquiry',
  message: '',
};

const TOPICS = [
  'General Project Inquiry',
  'Technical Architecture Question',
  'Academic Review / Evaluation',
  'Domain Use Case Discussion',
  'Project Documentation Request',
];

function getAvatarGradient(accent: TeamMember['accent']): string {
  switch (accent) {
    case 'blue':
      return 'from-blue-600/35 to-indigo-600/25 border-blue-400/35 text-blue-200';
    case 'indigo':
      return 'from-indigo-600/35 to-violet-600/25 border-indigo-400/35 text-indigo-200';
    case 'violet':
      return 'from-violet-600/35 to-indigo-600/25 border-violet-400/35 text-violet-200';
    case 'sky':
      return 'from-sky-600/35 to-blue-600/25 border-sky-400/35 text-sky-200';
  }
}

function validate(values: FormValues): FormErrors {
  const errors: FormErrors = {};
  if (values.name.trim().length < 2) {
    errors.name = 'Please enter your full name.';
  }
  const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  if (!emailPattern.test(values.email.trim())) {
    errors.email = 'Please enter a valid email address.';
  }
  if (values.message.trim().length < 15) {
    errors.message = 'Please write a message of at least 15 characters.';
  }
  return errors;
}

export default function ContactPage() {
  const [values, setValues] = useState<FormValues>(INITIAL_VALUES);
  const [errors, setErrors] = useState<FormErrors>({});
  const [submitted, setSubmitted] = useState<FormValues | null>(null);

  const handleChange = (field: keyof FormValues, value: string) => {
    setValues((prev) => ({...prev, [field]: value}));
    if (field in errors) {
      setErrors((prev) => {
        const next = {...prev};
        delete next[field as keyof FormErrors];
        return next;
      });
    }
  };

  const handleSubmit = (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const nextErrors = validate(values);
    if (Object.keys(nextErrors).length > 0) {
      setErrors(nextErrors);
      return;
    }
    setSubmitted({...values});
    setValues(INITIAL_VALUES);
    setErrors({});
  };

  return (
    <div className="animate-page-enter">
      {/* Page Header */}
      <section className="border-b hairline-divider">
        <div className="mx-auto max-w-6xl px-5 pb-14 pt-16 sm:px-8 sm:pt-20">
          <p className="text-sm font-medium text-indigo-300">
            Contact &amp; Team · {FACULTY_GUIDE.department}
          </p>
          <h1 className="mt-4 max-w-3xl font-display text-[clamp(2rem,3.8vw,3.25rem)] font-bold leading-tight text-white text-balance">
            Get in touch with the project team
          </h1>
          <p className="mt-5 max-w-2xl text-base leading-relaxed text-slate-300 sm:text-lg">
            Reach out with academic feedback, questions about the proposed security workflow, or
            inquiries regarding our final-year project report.
          </p>
        </div>
      </section>

      {/* Main Split: Contact Form + Team Details */}
      <section className="mx-auto max-w-6xl px-5 py-16 sm:px-8 lg:py-20">
        <div className="grid grid-cols-1 gap-16 lg:grid-cols-12 lg:gap-14">
          {/* Left: Contact Form */}
          <div className="lg:col-span-6">
            <h2 className="font-display text-2xl font-semibold text-white">Send a Message</h2>
            <p className="mt-2 text-sm text-slate-400">
              Fields marked with an asterisk (*) are required.
            </p>

            {submitted ? (
              <div
                role="status"
                aria-live="polite"
                className="surface-panel mt-8 rounded-2xl p-8"
              >
                <div className="inline-flex h-11 w-11 items-center justify-center rounded-xl border border-indigo-400/35 bg-indigo-500/15 text-indigo-200">
                  <CheckCircle2 className="h-5 w-5" aria-hidden="true" />
                </div>
                <h3 className="mt-5 font-display text-xl font-semibold text-white">
                  Message recorded
                </h3>
                <p className="mt-2.5 text-sm leading-relaxed text-slate-300">
                  Thank you, <span className="font-medium text-white">{submitted.name}</span>. Your
                  inquiry regarding{' '}
                  <span className="font-medium text-white">{submitted.topic}</span> has been
                  validated in this frontend demonstration. Because this website has no backend
                  server or database, no external email was sent.
                </p>
                <p className="mt-4 text-xs text-slate-400">
                  For direct correspondence, please email{' '}
                  <a
                    href={`mailto:${TEAM_MEMBERS[0].email}`}
                    className="text-indigo-300 hover:text-indigo-200"
                  >
                    {TEAM_MEMBERS[0].email}
                  </a>
                  .
                </p>
                <button
                  type="button"
                  onClick={() => setSubmitted(null)}
                  className="mt-6 inline-flex min-h-10 items-center justify-center rounded-lg border hairline-divider bg-[#0b1224] px-4 py-2 text-sm font-medium text-white transition-colors hover:border-indigo-400/55"
                >
                  Send Another Message
                </button>
              </div>
            ) : (
              <form onSubmit={handleSubmit} noValidate className="mt-8 space-y-6">
                <div>
                  <label htmlFor="contact-name" className="block text-sm font-medium text-slate-200">
                    Full Name <span aria-hidden="true" className="text-indigo-300">*</span>
                  </label>
                  <input
                    id="contact-name"
                    name="name"
                    type="text"
                    autoComplete="name"
                    required
                    value={values.name}
                    onChange={(e) => handleChange('name', e.target.value)}
                    aria-invalid={Boolean(errors.name)}
                    aria-describedby={errors.name ? 'contact-name-error' : undefined}
                    placeholder="e.g. Priya Sharma"
                    className={`mt-2 block w-full rounded-lg border bg-[#091022] px-4 py-3 text-sm text-white placeholder:text-slate-500 transition-colors focus:border-indigo-400 focus:outline-none ${
                      errors.name ? 'border-rose-400/70' : 'hairline-divider'
                    }`}
                  />
                  {errors.name && (
                    <p
                      id="contact-name-error"
                      className="mt-2 inline-flex items-center gap-1.5 text-xs text-rose-300"
                    >
                      <AlertCircle className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                      {errors.name}
                    </p>
                  )}
                </div>

                <div>
                  <label htmlFor="contact-email" className="block text-sm font-medium text-slate-200">
                    Email Address <span aria-hidden="true" className="text-indigo-300">*</span>
                  </label>
                  <input
                    id="contact-email"
                    name="email"
                    type="email"
                    autoComplete="email"
                    required
                    value={values.email}
                    onChange={(e) => handleChange('email', e.target.value)}
                    aria-invalid={Boolean(errors.email)}
                    aria-describedby={errors.email ? 'contact-email-error' : undefined}
                    placeholder="you@example.edu"
                    className={`mt-2 block w-full rounded-lg border bg-[#091022] px-4 py-3 text-sm text-white placeholder:text-slate-500 transition-colors focus:border-indigo-400 focus:outline-none ${
                      errors.email ? 'border-rose-400/70' : 'hairline-divider'
                    }`}
                  />
                  {errors.email && (
                    <p
                      id="contact-email-error"
                      className="mt-2 inline-flex items-center gap-1.5 text-xs text-rose-300"
                    >
                      <AlertCircle className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                      {errors.email}
                    </p>
                  )}
                </div>

                <div className="grid grid-cols-1 gap-6 sm:grid-cols-2">
                  <div>
                    <label
                      htmlFor="contact-affiliation"
                      className="block text-sm font-medium text-slate-200"
                    >
                      Organization / Department
                    </label>
                    <input
                      id="contact-affiliation"
                      name="affiliation"
                      type="text"
                      value={values.affiliation}
                      onChange={(e) => handleChange('affiliation', e.target.value)}
                      placeholder="Optional"
                      className="mt-2 block w-full rounded-lg border hairline-divider bg-[#091022] px-4 py-3 text-sm text-white placeholder:text-slate-500 transition-colors focus:border-indigo-400 focus:outline-none"
                    />
                  </div>

                  <div>
                    <label htmlFor="contact-topic" className="block text-sm font-medium text-slate-200">
                      Inquiry Topic
                    </label>
                    <select
                      id="contact-topic"
                      name="topic"
                      value={values.topic}
                      onChange={(e) => handleChange('topic', e.target.value)}
                      className="mt-2 block w-full rounded-lg border hairline-divider bg-[#091022] px-4 py-3 text-sm text-white transition-colors focus:border-indigo-400 focus:outline-none"
                    >
                      {TOPICS.map((topic) => (
                        <option key={topic} value={topic} className="bg-[#091022] text-white">
                          {topic}
                        </option>
                      ))}
                    </select>
                  </div>
                </div>

                <div>
                  <label htmlFor="contact-message" className="block text-sm font-medium text-slate-200">
                    Message <span aria-hidden="true" className="text-indigo-300">*</span>
                  </label>
                  <textarea
                    id="contact-message"
                    name="message"
                    rows={5}
                    required
                    value={values.message}
                    onChange={(e) => handleChange('message', e.target.value)}
                    aria-invalid={Boolean(errors.message)}
                    aria-describedby={errors.message ? 'contact-message-error' : undefined}
                    placeholder="Share your question or feedback about the project..."
                    className={`mt-2 block w-full resize-y rounded-lg border bg-[#091022] px-4 py-3 text-sm leading-relaxed text-white placeholder:text-slate-500 transition-colors focus:border-indigo-400 focus:outline-none ${
                      errors.message ? 'border-rose-400/70' : 'hairline-divider'
                    }`}
                  />
                  {errors.message && (
                    <p
                      id="contact-message-error"
                      className="mt-2 inline-flex items-center gap-1.5 text-xs text-rose-300"
                    >
                      <AlertCircle className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                      {errors.message}
                    </p>
                  )}
                </div>

                <div className="flex flex-col gap-3 pt-1 sm:flex-row sm:items-center sm:justify-between">
                  <button
                    type="submit"
                    className="btn-primary-cyber inline-flex min-h-12 items-center justify-center gap-2 whitespace-nowrap shrink-0 rounded-lg px-6 py-3 text-sm font-semibold text-white"
                  >
                    <Send className="h-4 w-4" aria-hidden="true" />
                    Submit Message
                  </button>
                  <p className="text-xs text-slate-400">
                    Frontend demo form · No external server submission
                  </p>
                </div>
              </form>
            )}
          </div>

          {/* Right: Project Team & Faculty Guide */}
          <div className="lg:col-span-6">
            <h2 className="font-display text-2xl font-semibold text-white">Project Team</h2>
            <p className="mt-2 text-sm text-slate-400">
              B.Tech Computer Science &amp; Engineering · Batch {FACULTY_GUIDE.academicYear}
            </p>

            <ul className="mt-8 divide-y divide-slate-400/15 border-y hairline-divider">
              {TEAM_MEMBERS.map((member) => (
                <li key={member.email} className="flex items-start gap-4 py-5">
                  <div
                    aria-hidden="true"
                    className={`flex h-11 w-11 shrink-0 items-center justify-center rounded-xl border bg-gradient-to-br font-display text-sm font-semibold ${getAvatarGradient(
                      member.accent,
                    )}`}
                  >
                    {member.initials}
                  </div>
                  <div className="min-w-0 flex-1">
                    <h3 className="font-display text-base font-semibold text-white">
                      {member.name}
                    </h3>
                    <p className="text-xs font-medium text-indigo-300">{member.role}</p>
                    <p className="mt-1.5 text-sm leading-relaxed text-slate-300">{member.focus}</p>
                    <a
                      href={`mailto:${member.email}`}
                      className="mt-2 inline-flex items-center gap-1.5 text-xs text-slate-400 transition-colors hover:text-indigo-300"
                    >
                      <Mail className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                      <span className="truncate">{member.email}</span>
                    </a>
                  </div>
                </li>
              ))}
            </ul>

            {/* Faculty Guide */}
            <div className="mt-10">
              <div className="inline-flex items-center gap-2 text-xs font-medium text-indigo-300">
                <GraduationCap className="h-4 w-4" aria-hidden="true" />
                <span>Faculty Supervision</span>
              </div>
              <div className="mt-4 flex items-start gap-4">
                <div
                  aria-hidden="true"
                  className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl border border-indigo-400/35 bg-gradient-to-br from-blue-600/25 to-violet-600/30 font-display text-sm font-semibold text-white"
                >
                  {FACULTY_GUIDE.initials}
                </div>
                <div>
                  <h3 className="font-display text-base font-semibold text-white">
                    {FACULTY_GUIDE.name}
                  </h3>
                  <p className="text-xs font-medium text-slate-300">{FACULTY_GUIDE.title}</p>
                  <p className="mt-1 text-xs text-slate-400">
                    {FACULTY_GUIDE.department} · {FACULTY_GUIDE.institution}
                  </p>
                  <a
                    href={`mailto:${FACULTY_GUIDE.email}`}
                    className="mt-2 inline-flex items-center gap-1.5 text-xs text-indigo-300 transition-colors hover:text-indigo-200"
                  >
                    <Mail className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                    {FACULTY_GUIDE.email}
                  </a>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
