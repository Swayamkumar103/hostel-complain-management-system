import Link from 'next/link';
import {
  Bell,
  CalendarClock,
  ClipboardList,
  GraduationCap,
  HardHat,
  History,
  ShieldCheck,
  Timer,
  Wrench,
} from 'lucide-react';

const officeFeatures = [
  {
    icon: Timer,
    title: 'Service-level targets',
    description: 'Urgent 24 h, High 48 h, Medium 72 h and Low 5 days, with overdue alerts.',
  },
  {
    icon: History,
    title: 'Full history',
    description: 'Every assignment, status change, escalation and note is recorded with who did it and when.',
  },
  {
    icon: CalendarClock,
    title: 'Technician workload',
    description: "Wardens see each technician's active jobs and specialization before assigning.",
  },
  {
    icon: Bell,
    title: 'In-app notifications',
    description: 'Each role gets the updates that matter to them, without email or SMS setup.',
  },
];

const portals = [
  {
    icon: GraduationCap,
    iconClass: 'text-emerald-600 bg-emerald-50',
    title: 'Students',
    items: [
      'Report a problem with photos',
      'See who is assigned and when they will visit',
      'Get notified when the work is done',
    ],
  },
  {
    icon: ShieldCheck,
    iconClass: 'text-indigo-600 bg-indigo-50',
    title: 'Wardens and administrators',
    items: [
      'Review new complaints for your hostel',
      'Set priority and assign the right technician',
      'Escalate urgent issues and watch service levels',
    ],
  },
  {
    icon: HardHat,
    iconClass: 'text-orange-700 bg-orange-50',
    title: 'Technicians',
    items: [
      'See only the jobs assigned to you',
      'Start, pause and complete work from your phone',
      'Attach notes and completion photos',
    ],
  },
];

const steps = [
  {
    icon: ClipboardList,
    title: 'Report',
    description: 'A student submits the complaint with the room, category and photos.',
  },
  {
    icon: ShieldCheck,
    title: 'Assign',
    description: 'The warden sets priority, picks a technician and schedules a visit.',
  },
  {
    icon: HardHat,
    title: 'Fix',
    description: 'The technician starts the job, adds notes and marks it complete.',
  },
  {
    icon: Bell,
    title: 'Close the loop',
    description: 'The student and warden are notified, and every step is in the history.',
  },
];

export default function Home() {
  return (
    <main className="min-h-screen bg-white text-slate-900">
      <header className="border-b border-slate-100 bg-white">
        <div className="mx-auto flex h-20 max-w-7xl items-center justify-between px-6 lg:px-10">
          <Link href="/" className="flex items-center gap-3" aria-label="HostelFix home">
            <span className="flex h-11 w-11 items-center justify-center rounded-xl bg-indigo-600 text-white">
              <Wrench size={23} strokeWidth={2.2} />
            </span>
            <span className="text-xl font-bold tracking-tight">HostelFix</span>
          </Link>

          <nav className="flex items-center gap-2 sm:gap-3">
            <Link
              href="/login"
              className="rounded-xl px-4 py-2.5 text-sm font-semibold text-slate-700 transition hover:bg-slate-50"
            >
              Log in
            </Link>
            <Link
              href="/register"
              className="rounded-xl bg-indigo-600 px-4 py-2.5 text-sm font-semibold text-white shadow-sm transition hover:bg-indigo-700"
            >
              Create account
            </Link>
          </nav>
        </div>
      </header>

      <section className="bg-white">
        <div className="mx-auto grid max-w-7xl items-center gap-12 px-6 py-16 lg:grid-cols-[1.05fr_0.95fr] lg:px-10 lg:py-24">
          <div>
            <p className="mb-5 text-sm font-bold uppercase tracking-[0.18em] text-indigo-600">
              Hostel maintenance, organised
            </p>
            <h1 className="max-w-2xl text-5xl font-bold leading-[1.08] tracking-tight text-slate-950 sm:text-6xl">
              Maintenance complaints, from report to resolution
            </h1>
            <p className="mt-6 max-w-xl text-lg leading-8 text-slate-600">
              HostelFix gives students, wardens and technicians one clear system for
              assigning jobs, tracking repairs and keeping every person informed.
            </p>
            <div className="mt-9 flex flex-wrap gap-3">
              <Link
                href="/login"
                className="rounded-xl bg-indigo-600 px-6 py-3.5 text-sm font-semibold text-white shadow-sm transition hover:bg-indigo-700"
              >
                Open your portal
              </Link>
              <Link
                href="/register"
                className="rounded-xl border border-slate-200 px-6 py-3.5 text-sm font-semibold text-slate-700 transition hover:border-slate-300 hover:bg-slate-50"
              >
                Register
              </Link>
            </div>
          </div>

          <div className="relative mx-auto w-full max-w-xl">
            <div className="rounded-3xl border border-indigo-100 bg-gradient-to-br from-indigo-50 to-sky-50 p-5 shadow-xl shadow-indigo-100/60 sm:p-8">
              <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
                <div className="flex items-center justify-between border-b border-slate-100 pb-4">
                  <div>
                    <p className="text-xs font-semibold uppercase tracking-wider text-slate-400">Live complaint</p>
                    <p className="mt-1 font-bold text-slate-900">Room 204 — Water leakage</p>
                  </div>
                  <span className="rounded-full bg-red-50 px-3 py-1 text-xs font-bold text-red-600">Urgent</span>
                </div>
                <div className="grid grid-cols-2 gap-3 py-5">
                  <div className="rounded-xl bg-slate-50 p-4">
                    <p className="text-xs text-slate-500">Status</p>
                    <p className="mt-1 text-sm font-bold text-indigo-700">In progress</p>
                  </div>
                  <div className="rounded-xl bg-slate-50 p-4">
                    <p className="text-xs text-slate-500">Technician</p>
                    <p className="mt-1 text-sm font-bold text-slate-800">Assigned</p>
                  </div>
                </div>
                <div className="space-y-3">
                  {['Complaint submitted', 'Technician assigned', 'Repair in progress'].map((item, index) => (
                    <div key={item} className="flex items-center gap-3">
                      <span className={`h-7 w-7 rounded-full ${index < 2 ? 'bg-indigo-600' : 'bg-indigo-100'}`} />
                      <span className="text-sm font-medium text-slate-600">{item}</span>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      <section className="border-y border-slate-100 bg-[#f7f9fb]">
        <div className="mx-auto max-w-7xl px-6 py-16 lg:px-10 lg:py-20">
          <h2 className="text-3xl font-bold tracking-tight text-slate-950">Built for the hostel office</h2>
          <div className="mt-10 grid gap-x-12 gap-y-10 md:grid-cols-2">
            {officeFeatures.map((feature) => {
              const Icon = feature.icon;
              return (
                <div key={feature.title} className="flex gap-5">
                  <span className="mt-1 flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-white text-slate-700 shadow-sm">
                    <Icon size={23} strokeWidth={1.8} />
                  </span>
                  <div>
                    <h3 className="text-lg font-bold text-slate-950">{feature.title}</h3>
                    <p className="mt-2 max-w-xl leading-7 text-slate-600">{feature.description}</p>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      <section className="bg-white">
        <div className="mx-auto max-w-7xl px-6 py-16 lg:px-10 lg:py-20">
          <h2 className="text-3xl font-bold tracking-tight text-slate-950">One system, three portals</h2>
          <div className="mt-8 grid gap-6 md:grid-cols-3">
            {portals.map((portal) => {
              const Icon = portal.icon;
              return (
                <article
                  key={portal.title}
                  className="rounded-2xl border border-slate-200 bg-white p-6 shadow-[0_8px_22px_rgba(15,23,42,0.04)]"
                >
                  <span className={`flex h-12 w-12 items-center justify-center rounded-xl ${portal.iconClass}`}>
                    <Icon size={23} strokeWidth={2} />
                  </span>
                  <h3 className="mt-5 text-lg font-bold text-slate-950">{portal.title}</h3>
                  <ul className="mt-4 space-y-2.5 text-sm leading-6 text-slate-600">
                    {portal.items.map((item) => (
                      <li key={item}>{item}</li>
                    ))}
                  </ul>
                </article>
              );
            })}
          </div>
        </div>
      </section>

      <section className="border-y border-slate-100 bg-[#f7f9fb]">
        <div className="mx-auto max-w-7xl px-6 py-16 lg:px-10 lg:py-20">
          <h2 className="text-3xl font-bold tracking-tight text-slate-950">How a complaint moves</h2>
          <div className="mt-10 grid gap-8 md:grid-cols-4">
            {steps.map((step, index) => {
              const Icon = step.icon;
              return (
                <article key={step.title}>
                  <div className="mb-5 flex items-center gap-3">
                    <span className="flex h-11 w-11 items-center justify-center rounded-full bg-indigo-950 text-sm font-bold text-white">
                      {index + 1}
                    </span>
                    <Icon size={22} className="text-slate-400" strokeWidth={1.8} />
                  </div>
                  <h3 className="text-lg font-bold text-slate-950">{step.title}</h3>
                  <p className="mt-3 leading-7 text-slate-600">{step.description}</p>
                </article>
              );
            })}
          </div>
        </div>
      </section>

      <footer className="border-t border-slate-100 bg-white">
        <div className="mx-auto flex max-w-7xl flex-col gap-3 px-6 py-7 text-sm text-slate-500 sm:flex-row sm:items-center sm:justify-between lg:px-10">
          <span>HostelFix hostel maintenance system</span>
          <span>Accounts are approved by the hostel office.</span>
        </div>
      </footer>
    </main>
  );
}
