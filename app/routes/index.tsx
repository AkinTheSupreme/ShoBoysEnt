import { Link } from "@remix-run/react";
import { useOptionalUser } from "~/utils";

const patientSnapshot = {
  name: "Camila Rojas",
  age: 42,
  mrn: "MRN-174029",
  primary: "Dr. Angela Patel",
  location: "Virtual • South Valley Clinic",
  vitals: [
    { label: "BP", value: "118/76", trend: "Stable" },
    { label: "HR", value: "72 bpm", trend: "↓ 2 vs last visit" },
    { label: "SpO₂", value: "98%", trend: "Stable" },
    { label: "Temp", value: "98.4°F", trend: "No fever" },
  ],
  activeProblems: ["Type 2 Diabetes", "Hypertension", "Seasonal Asthma"],
  meds: [
    { name: "Metformin", details: "500mg 2x daily", status: "On schedule" },
    { name: "Lisinopril", details: "10mg daily", status: "Refill in 10 days" },
    { name: "Albuterol Inhaler", details: "PRN", status: "No overuse noted" },
  ],
};

const aiSignals = [
  {
    title: "Glycemic control looks steady",
    detail: "Average glucose 118 mg/dL over last 14 days; continue current plan.",
    emphasis: "Low risk",
  },
  {
    title: "Blood pressure responding to meds",
    detail: "12% improvement vs baseline; consider step-down at next review if home readings remain <120/80.",
    emphasis: "Improving",
  },
  {
    title: "Refill assist ready",
    detail: "Lisinopril supply projected to run out in 10 days. Auto-draft renewal and send to preferred pharmacy?",
    emphasis: "Actionable",
  },
];

const careTasks = [
  {
    title: "Schedule retinal screening",
    owner: "Care Navigator",
    due: "This week",
    status: "Pending",
  },
  {
    title: "Upload home BP logs",
    owner: "Patient portal",
    due: "2 days",
    status: "In progress",
  },
  {
    title: "Discuss GLP-1 eligibility",
    owner: "Dr. Patel",
    due: "Next visit",
    status: "Planned",
  },
];

const timeline = [
  {
    time: "Today • 9:18a",
    title: "AI note summarization ready",
    detail: "Draft visit note with vitals, meds, and patient questions pre-filled.",
  },
  {
    time: "Yesterday",
    title: "Patient submitted symptom check",
    detail: "Mild shortness of breath at night; no wheeze. Recommended spacer refresher video.",
  },
  {
    time: "2 days ago",
    title: "Lab results ingested",
    detail: "A1C 6.7% (↓0.4), LDL 94, eGFR 92. AI flagged improvement and adherence stability.",
  },
];

export default function Index() {
  const user = useOptionalUser();
  const primaryCta = user ? "/notes" : "/login";

  return (
    <main className="min-h-screen bg-slate-950 text-slate-50">
      <div className="mx-auto max-w-6xl px-6 pb-16 pt-12 lg:px-10 lg:pt-16">
        <header className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
          <div>
            <p className="text-sm font-semibold uppercase tracking-[0.3em] text-indigo-300">
              Asteria EHR • AI-Augmented Care Workspace
            </p>
            <h1 className="mt-3 text-4xl font-black leading-tight text-white sm:text-5xl lg:text-6xl">
              Streamlined clinical workflows with responsible AI built-in.
            </h1>
            <p className="mt-4 max-w-3xl text-lg text-slate-200 sm:text-xl">
              Asteria combines secure charting, care coordination, and AI-guided insights
              so teams can focus on patients—not paperwork. All signals are traceable,
              versioned, and ready for audit.
            </p>
            <div className="mt-6 flex flex-wrap items-center gap-3">
              <Link
                to={primaryCta}
                className="inline-flex items-center justify-center rounded-full bg-indigo-500 px-6 py-3 text-base font-semibold text-white shadow-lg shadow-indigo-500/30 transition hover:bg-indigo-400 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-indigo-300"
              >
                {user ? `Continue as ${user.email}` : "Launch clinical workspace"}
              </Link>
              <Link
                to="/join"
                className="inline-flex items-center justify-center rounded-full border border-indigo-300/60 px-6 py-3 text-base font-semibold text-indigo-100 transition hover:border-indigo-200 hover:text-white"
              >
                Create secure team account
              </Link>
            </div>
          </div>
          <div className="flex h-full flex-col gap-4 rounded-2xl border border-indigo-800/60 bg-indigo-900/30 p-4 shadow-xl shadow-indigo-900/40 lg:w-72">
            <p className="text-xs font-semibold uppercase tracking-[0.2em] text-indigo-200">
              AI Governance
            </p>
            <ul className="space-y-2 text-sm text-indigo-50">
              <li>✓ HIPAA-aligned data handling and encrypted audit trails</li>
              <li>✓ Human-in-the-loop suggestions with rationale and provenance</li>
              <li>✓ Customizable guardrails by specialty and facility policy</li>
            </ul>
            <div className="mt-auto rounded-xl bg-gradient-to-r from-indigo-500/30 to-cyan-500/30 p-3 text-sm text-indigo-50">
              <p className="font-semibold">AI signal quality</p>
              <p className="text-indigo-100">97.2% clinician acceptance (last 7 days)</p>
            </div>
          </div>
        </header>

        <section className="mt-10 grid gap-6 lg:grid-cols-3">
          <div className="lg:col-span-2 space-y-6">
            <div className="rounded-2xl border border-slate-800 bg-slate-900/80 p-6 shadow-lg shadow-black/20">
              <div className="flex flex-wrap items-start justify-between gap-4">
                <div>
                  <p className="text-sm uppercase tracking-[0.2em] text-indigo-300">Today • Patient workspace</p>
                  <h2 className="mt-2 text-2xl font-bold text-white">{patientSnapshot.name}</h2>
                  <p className="text-sm text-slate-300">
                    {patientSnapshot.age} y/o • {patientSnapshot.mrn} • {patientSnapshot.location}
                  </p>
                  <p className="mt-2 text-sm text-slate-400">Primary: {patientSnapshot.primary}</p>
                </div>
                <div className="rounded-xl bg-slate-800/60 px-4 py-3 text-sm text-indigo-100">
                  <p className="font-semibold text-indigo-200">Care plan status</p>
                  <p>Adherence: 93% • Engagement: 88%</p>
                </div>
              </div>

              <div className="mt-5 grid gap-4 md:grid-cols-2">
                <div className="rounded-xl border border-slate-800 bg-slate-950/40 p-4">
                  <div className="flex items-center justify-between">
                    <h3 className="text-sm font-semibold text-indigo-200">Vitals</h3>
                    <span className="rounded-full bg-indigo-500/20 px-3 py-1 text-xs text-indigo-100">Live</span>
                  </div>
                  <dl className="mt-3 grid grid-cols-2 gap-3 text-sm text-slate-100 sm:grid-cols-4">
                    {patientSnapshot.vitals.map((vital) => (
                      <div
                        key={vital.label}
                        className="rounded-lg border border-slate-800 bg-slate-900/60 p-3"
                      >
                        <dt className="text-xs uppercase tracking-wide text-slate-400">{vital.label}</dt>
                        <dd className="mt-1 text-lg font-semibold text-white">{vital.value}</dd>
                        <p className="text-xs text-indigo-100">{vital.trend}</p>
                      </div>
                    ))}
                  </dl>
                </div>
                <div className="rounded-xl border border-slate-800 bg-slate-950/40 p-4">
                  <h3 className="text-sm font-semibold text-indigo-200">Active problems</h3>
                  <ul className="mt-3 space-y-2 text-sm text-slate-100">
                    {patientSnapshot.activeProblems.map((item) => (
                      <li
                        key={item}
                        className="flex items-center justify-between rounded-lg border border-slate-800 bg-slate-900/60 px-3 py-2"
                      >
                        <span>{item}</span>
                        <span className="text-xs text-indigo-200">Managed</span>
                      </li>
                    ))}
                  </ul>
                </div>
              </div>

              <div className="mt-5 grid gap-4 md:grid-cols-3">
                {patientSnapshot.meds.map((med) => (
                  <div
                    key={med.name}
                    className="rounded-xl border border-slate-800 bg-slate-950/40 p-4"
                  >
                    <p className="text-xs uppercase tracking-[0.2em] text-indigo-200">Medication</p>
                    <h3 className="mt-1 text-lg font-semibold text-white">{med.name}</h3>
                    <p className="text-sm text-slate-200">{med.details}</p>
                    <p className="mt-2 text-xs text-indigo-100">{med.status}</p>
                  </div>
                ))}
              </div>
            </div>

            <div className="grid gap-4 md:grid-cols-2">
              <div className="rounded-2xl border border-slate-800 bg-slate-900/80 p-5 shadow-lg shadow-black/20">
                <div className="flex items-center justify-between">
                  <h3 className="text-lg font-semibold text-white">AI signals</h3>
                  <span className="rounded-full bg-emerald-500/20 px-3 py-1 text-xs font-semibold text-emerald-100">
                    Human review required
                  </span>
                </div>
                <ul className="mt-4 space-y-3">
                  {aiSignals.map((signal) => (
                    <li
                      key={signal.title}
                      className="rounded-xl border border-slate-800 bg-slate-950/40 p-4"
                    >
                      <p className="text-xs uppercase tracking-[0.2em] text-indigo-200">{signal.emphasis}</p>
                      <p className="mt-1 text-base font-semibold text-white">{signal.title}</p>
                      <p className="text-sm text-slate-200">{signal.detail}</p>
                      <div className="mt-2 flex items-center gap-2 text-xs text-indigo-100">
                        <span className="rounded-full bg-indigo-500/20 px-2 py-1">Explainability</span>
                        <span className="rounded-full bg-slate-800 px-2 py-1">Provenance available</span>
                      </div>
                    </li>
                  ))}
                </ul>
              </div>
              <div className="space-y-4">
                <div className="rounded-2xl border border-slate-800 bg-slate-900/80 p-5 shadow-lg shadow-black/20">
                  <div className="flex items-center justify-between">
                    <h3 className="text-lg font-semibold text-white">Care tasks</h3>
                    <span className="text-xs text-indigo-200">Co-owned with patient</span>
                  </div>
                  <ul className="mt-3 space-y-3">
                    {careTasks.map((task) => (
                      <li
                        key={task.title}
                        className="rounded-xl border border-slate-800 bg-slate-950/40 px-4 py-3"
                      >
                        <div className="flex items-center justify-between">
                          <p className="font-semibold text-white">{task.title}</p>
                          <span className="rounded-full bg-indigo-500/20 px-3 py-1 text-xs text-indigo-100">
                            {task.status}
                          </span>
                        </div>
                        <p className="text-sm text-slate-200">Owner: {task.owner}</p>
                        <p className="text-xs text-slate-400">Due: {task.due}</p>
                      </li>
                    ))}
                  </ul>
                </div>
                <div className="rounded-2xl border border-slate-800 bg-slate-900/80 p-5 shadow-lg shadow-black/20">
                  <h3 className="text-lg font-semibold text-white">Care timeline</h3>
                  <ul className="mt-3 space-y-3">
                    {timeline.map((entry) => (
                      <li key={entry.title} className="flex gap-3">
                        <div className="mt-1 h-3 w-3 rounded-full bg-indigo-400" aria-hidden />
                        <div>
                          <p className="text-xs uppercase tracking-[0.2em] text-indigo-200">{entry.time}</p>
                          <p className="text-sm font-semibold text-white">{entry.title}</p>
                          <p className="text-sm text-slate-200">{entry.detail}</p>
                        </div>
                      </li>
                    ))}
                  </ul>
                </div>
              </div>
            </div>
          </div>

          <aside className="space-y-4">
            <div className="rounded-2xl border border-slate-800 bg-slate-900/80 p-5 shadow-lg shadow-black/20">
              <h3 className="text-lg font-semibold text-white">AI copilots</h3>
              <ul className="mt-3 space-y-3 text-sm text-slate-100">
                <li className="flex items-start gap-3">
                  <span className="mt-1 h-2 w-2 rounded-full bg-emerald-400" aria-hidden />
                  <div>
                    <p className="font-semibold text-white">Charting assistant</p>
                    <p>Draft notes with citations and structured data export.</p>
                  </div>
                </li>
                <li className="flex items-start gap-3">
                  <span className="mt-1 h-2 w-2 rounded-full bg-cyan-400" aria-hidden />
                  <div>
                    <p className="font-semibold text-white">Signal triage</p>
                    <p>Prioritize inbox based on risk, context, and patient preference.</p>
                  </div>
                </li>
                <li className="flex items-start gap-3">
                  <span className="mt-1 h-2 w-2 rounded-full bg-indigo-400" aria-hidden />
                  <div>
                    <p className="font-semibold text-white">Care plan generator</p>
                    <p>Build guideline-aligned plans with one-click patient education.</p>
                  </div>
                </li>
              </ul>
              <div className="mt-4 flex flex-wrap gap-2 text-xs text-indigo-100">
                <span className="rounded-full bg-indigo-500/20 px-3 py-1">FHIR / HL7-ready</span>
                <span className="rounded-full bg-slate-800 px-3 py-1">SOC2</span>
                <span className="rounded-full bg-slate-800 px-3 py-1">PHI-safe sandboxes</span>
              </div>
            </div>

            <div className="rounded-2xl border border-slate-800 bg-slate-900/80 p-5 shadow-lg shadow-black/20">
              <h3 className="text-lg font-semibold text-white">Quick actions</h3>
              <div className="mt-3 space-y-2">
                <button className="w-full rounded-xl border border-indigo-500/60 bg-indigo-600 px-4 py-3 text-left text-sm font-semibold text-white transition hover:bg-indigo-500">
                  Export visit packet
                </button>
                <button className="w-full rounded-xl border border-slate-800 bg-slate-950/50 px-4 py-3 text-left text-sm font-semibold text-white transition hover:border-indigo-500/60">
                  Start AI note draft
                </button>
                <button className="w-full rounded-xl border border-slate-800 bg-slate-950/50 px-4 py-3 text-left text-sm font-semibold text-white transition hover:border-indigo-500/60">
                  Share education bundle
                </button>
              </div>
              <p className="mt-3 text-xs text-slate-400">
                All AI-generated content stays in draft until approved. We log every suggestion with the data used to create it.
              </p>
            </div>
          </aside>
        </section>
      </div>
    </main>
  );
}
