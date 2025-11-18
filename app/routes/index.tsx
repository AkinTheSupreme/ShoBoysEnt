import { Link } from "@remix-run/react";
import { useEffect, useRef, useState } from "react";
import { useOptionalUser } from "~/utils";

const carePrograms = [
  {
    title: "Care Timeline",
    description:
      "Consolidated encounters, orders, and results with AI summarization of what changed since the last visit.",
  },
  {
    title: "Order Hub",
    description:
      "Smart ordering with duplicate checks, defaults for common panels, and routing to in-network facilities.",
  },
  {
    title: "Population Health",
    description:
      "Cohort builder for chronic conditions, risk scoring, and outreach cadences synchronized with the EHR inbox.",
  },
];

const patientSnapshot = {
  name: "Aanya Carter",
  mrn: "7842331",
  location: "A3 • Room 14",
  diagnoses: ["Type 2 DM", "HTN", "Asthma"],
  vitals: [
    { label: "HR", value: "82 bpm", trend: "stable" },
    { label: "BP", value: "128 / 76", trend: "improving" },
    { label: "SpO₂", value: "98%", trend: "stable" },
  ],
  labs: [
    { label: "A1c", value: "6.7%", note: "-0.5 vs 3 mo" },
    { label: "eGFR", value: "92 mL/min", note: "normal" },
    { label: "LDL", value: "72 mg/dL", note: "at goal" },
  ],
  medications: [
    { name: "Metformin XR", dose: "1000 mg", schedule: "qAM" },
    { name: "Lisinopril", dose: "10 mg", schedule: "daily" },
    { name: "Budesonide inhaler", dose: "90 mcg", schedule: "BID PRN" },
  ],
  tasks: [
    { label: "Refill requests", count: 2 },
    { label: "Chart reviews", count: 4 },
    { label: "Prior auth", count: 1 },
  ],
};

const patientHistory =
  "45-year-old with T2DM, HTN, and asthma; last exacerbation 8 months ago, on metformin, lisinopril, budesonide. Recent A1c 6.7 with improving BP and inhaler use.";

const aiAssistants = [
  {
    title: "Summarize & draft",
    detail:
      "Turn chart history into visit-ready briefs, assessment & plan starters, and patient-friendly after-visit summaries.",
  },
  {
    title: "Clinical guardrails",
    detail:
      "Medication safety checks, dose ranges, and guideline hints are enforced before orders are signed.",
  },
  {
    title: "Ambient capture",
    detail:
      "Dictation plus entity extraction to generate structured problems, meds, and orders without extra clicks.",
  },
];

type SpeechRecognitionLike = {
  start: () => void;
  stop: () => void;
  abort: () => void;
  onresult: ((event: { results: Array<{ isFinal: boolean; [index: number]: { transcript?: string } }>; }) => void) | null;
  onend: (() => void) | null;
  interimResults: boolean;
  continuous: boolean;
  lang: string;
};

type SpeechRecognitionConstructor = new () => SpeechRecognitionLike;

function buildDiagnosis(transcript: string, history: string) {
  const cleanTranscript = transcript.trim();
  if (!cleanTranscript) {
    return `Ambient capture is ready. We will synthesize what the patient says alongside their history (${history}) to draft a differential and next steps.`;
  }

  const text = cleanTranscript.toLowerCase();
  const considerations: string[] = [];

  if (text.includes("wheeze") || text.includes("shortness") || text.includes("breath")) {
    considerations.push("Asthma control check with peak flow, rescue inhaler use, and steroid adherence");
  }
  if (text.includes("cough") || text.includes("sputum")) {
    considerations.push("Consider viral URI vs. bronchitis; auscultate and review O2 sat");
  }
  if (text.includes("dizzy") || text.includes("lightheaded") || text.includes("faint")) {
    considerations.push("Assess orthostatics and glucose swings; review lisinopril dosing");
  }
  if (text.includes("chest") || text.includes("pain")) {
    considerations.push("Rule out cardiac causes, obtain ECG, and trend troponins if warranted");
  }
  if (text.includes("sugar") || text.includes("glucose") || text.includes("a1c")) {
    considerations.push("Reinforce diabetes plan, order BMP and A1c, consider CGM if fluctuations persist");
  }
  if (text.includes("pressure") || text.includes("hypertension") || text.includes("bp")) {
    considerations.push("Titrate lisinopril or add thiazide; check home BP log and renal function");
  }

  const uniqueConsiderations = considerations.filter((item, index) => considerations.indexOf(item) === index);
  const ranked = uniqueConsiderations.join(". ");

  return `Real-time synthesis with history (${history}). ${ranked || "No acute triggers detected; continue routine assessment and SDoH check."} Generate an assessment & plan, propose orders, and queue follow-up tasks.`;
}

function VoiceDiagnosisPanel({ history }: { history: string }) {
  const [supported, setSupported] = useState(false);
  const [listening, setListening] = useState(false);
  const [transcript, setTranscript] = useState("");
  const [aiPlan, setAiPlan] = useState(buildDiagnosis("", history));
  const [error, setError] = useState<string | null>(null);
  const recognitionRef = useRef<SpeechRecognitionLike | null>(null);

  useEffect(() => {
    if (typeof window === "undefined") return;
    const SpeechRecognition: SpeechRecognitionConstructor | undefined =
      (window as unknown as { SpeechRecognition?: SpeechRecognitionConstructor }).SpeechRecognition ??
      (window as unknown as { webkitSpeechRecognition?: SpeechRecognitionConstructor }).webkitSpeechRecognition;

    if (!SpeechRecognition) {
      setError("Browser microphone access is unavailable in this environment.");
      return;
    }

    const instance = new SpeechRecognition();
    instance.lang = "en-US";
    instance.continuous = true;
    instance.interimResults = true;
    recognitionRef.current = instance;
    setSupported(true);
  }, []);

  useEffect(() => {
    return () => {
      recognitionRef.current?.abort();
    };
  }, []);

  const startListening = () => {
    if (!recognitionRef.current) {
      setError("Browser microphone access is unavailable in this environment.");
      return;
    }
    setError(null);
    const recognition = recognitionRef.current;
    setTranscript("");
    setAiPlan(buildDiagnosis("", history));

    recognition.onresult = (event) => {
      const combined: string[] = [];
      event.results.forEach((result) => {
        const part = result[0]?.transcript ?? "";
        combined.push(part);
      });
      const fullTranscript = combined.join(" ").trim();
      setTranscript(fullTranscript);
      setAiPlan(buildDiagnosis(fullTranscript, history));
    };

    recognition.onend = () => setListening(false);
    recognition.onerror = () => {
      setListening(false);
      setError("We could not access the microphone. Please check browser permissions.");
    };
    recognition.start();
    setListening(true);
  };

  const stopListening = () => {
    recognitionRef.current?.stop();
    setListening(false);
  };

  return (
    <div className="rounded-3xl border border-cyan-400/20 bg-slate-900/60 p-6 shadow-lg shadow-cyan-900/40">
      <div className="flex items-center justify-between">
        <div>
          <p className="text-xs uppercase tracking-[0.2em] text-cyan-200">Ambient diagnosis</p>
          <h3 className="text-xl font-semibold text-white">Voice-driven assessment</h3>
          <p className="text-sm text-slate-200">Speak naturally; the assistant will align symptoms with chart history in real time.</p>
        </div>
        <button
          type="button"
          onClick={listening ? stopListening : startListening}
          disabled={!supported}
          className={`inline-flex h-12 w-12 items-center justify-center rounded-full border transition ${
            listening
              ? "border-emerald-300 bg-emerald-400/20 text-emerald-100 shadow-lg shadow-emerald-500/30"
              : "border-white/20 bg-white/10 text-cyan-100 hover:border-cyan-200/60 hover:shadow-cyan-400/30"
          } ${supported ? "" : "opacity-50"}`}
        >
          <span className="sr-only">{listening ? "Stop listening" : "Start listening"}</span>
          <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth="1.5" stroke="currentColor" className="h-6 w-6">
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              d="M12 18.75a3.75 3.75 0 0 0 3.75-3.75V7.5a3.75 3.75 0 1 0-7.5 0v7.5A3.75 3.75 0 0 0 12 18.75Zm0 0v2.25m-3.75 0h7.5"
            />
          </svg>
        </button>
      </div>

      <div className="mt-4 grid gap-4 sm:grid-cols-[1.3fr_1fr]">
        <div className="rounded-2xl border border-white/10 bg-slate-950/80 p-4">
          <p className="text-[11px] uppercase tracking-wide text-slate-400">Live transcript</p>
          <p className="mt-2 min-h-[92px] whitespace-pre-wrap text-sm text-slate-100">{transcript || "Awaiting audio..."}</p>
        </div>
        <div className="rounded-2xl border border-cyan-400/30 bg-cyan-400/10 p-4">
          <p className="text-[11px] uppercase tracking-wide text-cyan-100">AI differential</p>
          <p className="mt-2 text-sm text-white">{aiPlan}</p>
          {(!supported || error) && (
            <p className="mt-3 rounded-md bg-amber-500/20 px-3 py-2 text-xs text-amber-100">
              {error ||
                "Browser microphone access is unavailable here. You can still see how the assistant synthesizes history and real-time speech."}
            </p>
          )}
        </div>
      </div>
    </div>
  );
}

export default function Index() {
  const user = useOptionalUser();

  return (
    <main className="min-h-screen bg-slate-950 text-white">
      <div className="relative isolate overflow-hidden bg-gradient-to-b from-slate-900 via-slate-950 to-slate-950">
        <div className="absolute inset-x-0 -top-24 -z-10 transform-gpu blur-3xl">
          <div
            className="relative left-1/2 aspect-[3/1] w-[72rem] -translate-x-1/2 bg-[radial-gradient(circle_at_center,_#22d3ee_0,_transparent_45%)] opacity-50"
            aria-hidden
          />
        </div>
        <div className="mx-auto flex max-w-6xl flex-col gap-10 px-6 py-16 sm:py-24 lg:flex-row lg:items-center lg:gap-16">
          <div className="space-y-6 lg:w-1/2">
            <p className="inline-flex items-center rounded-full border border-cyan-400/50 px-3 py-1 text-sm font-medium uppercase tracking-[0.2em] text-cyan-200">
              EHR + AI Operations
            </p>
            <h1 className="text-4xl font-black leading-tight sm:text-5xl lg:text-6xl">
              AegisHealth: an intelligent EHR built for collaborative care teams
            </h1>
            <p className="text-lg text-slate-200">
              Orchestrate clinical work, capture structured data automatically, and surface AI insights where decisions
              happen. Secure by default and ready to plug into your existing tools.
            </p>
            <div className="flex flex-wrap gap-3">
              <Link
                to={user ? "/notes" : "/join"}
                className="rounded-lg bg-cyan-400 px-5 py-3 text-base font-semibold text-slate-900 shadow-lg shadow-cyan-500/30 transition hover:-translate-y-0.5 hover:shadow-cyan-500/50"
              >
                {user ? "Open workspace" : "Create workspace"}
              </Link>
              <Link
                to={user ? "/notes" : "/login"}
                className="rounded-lg border border-white/10 px-5 py-3 text-base font-semibold text-white transition hover:border-cyan-300/60 hover:text-cyan-100"
              >
                {user ? "Go to tasks" : "Log in"}
              </Link>
            </div>
            <dl className="grid grid-cols-2 gap-4 sm:grid-cols-3">
              {[
                { label: "Clinician shortcuts", value: "150+" },
                { label: "Guideline guardrails", value: "40" },
                { label: "HL7/FHIR events", value: "Realtime" },
              ].map((stat) => (
                <div key={stat.label} className="rounded-xl border border-white/5 bg-white/5 p-3">
                  <dt className="text-xs uppercase tracking-wide text-slate-300">{stat.label}</dt>
                  <dd className="text-2xl font-semibold text-white">{stat.value}</dd>
                </div>
              ))}
            </dl>
          </div>

          <div className="lg:w-1/2">
            <div className="rounded-3xl border border-white/10 bg-white/5 p-6 shadow-2xl shadow-cyan-900/40 backdrop-blur">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-xs uppercase tracking-[0.2em] text-slate-300">Patient chart</p>
                  <p className="text-xl font-semibold text-white">{patientSnapshot.name}</p>
                  <p className="text-sm text-slate-300">MRN {patientSnapshot.mrn} · {patientSnapshot.location}</p>
                </div>
                <span className="rounded-full bg-emerald-400/20 px-3 py-1 text-xs font-semibold text-emerald-200">
                  Stable
                </span>
              </div>

              <div className="mt-6 grid gap-4 sm:grid-cols-2">
                <div className="rounded-2xl border border-white/10 bg-white/5 p-4">
                  <p className="text-sm font-semibold text-white">Active diagnoses</p>
                  <div className="mt-3 flex flex-wrap gap-2">
                    {patientSnapshot.diagnoses.map((dx) => (
                      <span key={dx} className="rounded-full bg-cyan-400/10 px-3 py-1 text-xs font-semibold text-cyan-100">
                        {dx}
                      </span>
                    ))}
                  </div>
                  <div className="mt-4 grid grid-cols-3 gap-3">
                    {patientSnapshot.vitals.map((vital) => (
                      <div
                        key={vital.label}
                        className="rounded-lg bg-slate-900/60 px-3 py-2 text-center text-sm font-semibold text-white"
                      >
                        <p className="text-[11px] uppercase tracking-wide text-slate-400">{vital.label}</p>
                        <p>{vital.value}</p>
                        <p className="text-[11px] text-emerald-300">{vital.trend}</p>
                      </div>
                    ))}
                  </div>
                </div>

                <div className="rounded-2xl border border-white/10 bg-white/5 p-4">
                  <div className="flex items-center justify-between">
                    <p className="text-sm font-semibold text-white">AI assistant</p>
                    <span className="rounded-full bg-indigo-500/20 px-3 py-1 text-[11px] font-semibold text-indigo-100">
                      Context aware
                    </span>
                  </div>
                  <p className="mt-2 text-sm text-slate-200">
                    "Last visit focused on asthma control. Since then, rescue inhaler use is down 40%. Suggest renewing
                    budesonide, add lifestyle counseling, and schedule labs in 6 weeks."
                  </p>
                  <div className="mt-3 space-y-2 text-sm text-slate-200">
                    <div className="flex items-center gap-2">
                      <span className="inline-flex h-2 w-2 rounded-full bg-emerald-400" />
                      Drafted assessment & plan
                    </div>
                    <div className="flex items-center gap-2">
                      <span className="inline-flex h-2 w-2 rounded-full bg-cyan-300" />
                      Risks checked: renal dosing, ACE/ARB conflict
                    </div>
                    <div className="flex items-center gap-2">
                      <span className="inline-flex h-2 w-2 rounded-full bg-amber-300" />
                      Suggested next steps queued to inbox
                    </div>
                  </div>
                </div>
              </div>

              <div className="mt-4 grid gap-4 sm:grid-cols-3">
                <div className="rounded-2xl border border-white/10 bg-slate-900/60 p-4">
                  <p className="text-sm font-semibold text-white">Medications</p>
                  <ul className="mt-3 space-y-2 text-sm text-slate-100">
                    {patientSnapshot.medications.map((med) => (
                      <li key={med.name} className="rounded-lg bg-white/5 px-3 py-2">
                        <p className="font-semibold">{med.name}</p>
                        <p className="text-slate-300">{med.dose} · {med.schedule}</p>
                      </li>
                    ))}
                  </ul>
                </div>
                <div className="rounded-2xl border border-white/10 bg-slate-900/60 p-4">
                  <p className="text-sm font-semibold text-white">Labs & trends</p>
                  <ul className="mt-3 space-y-3 text-sm text-slate-100">
                    {patientSnapshot.labs.map((lab) => (
                      <li key={lab.label} className="flex items-center justify-between rounded-lg bg-white/5 px-3 py-2">
                        <div>
                          <p className="font-semibold">{lab.label}</p>
                          <p className="text-slate-300">{lab.note}</p>
                        </div>
                        <p className="text-base font-semibold text-emerald-200">{lab.value}</p>
                      </li>
                    ))}
                  </ul>
                </div>
                <div className="rounded-2xl border border-white/10 bg-slate-900/60 p-4">
                  <p className="text-sm font-semibold text-white">Team tasks</p>
                  <ul className="mt-3 space-y-3 text-sm text-slate-100">
                    {patientSnapshot.tasks.map((task) => (
                      <li key={task.label} className="flex items-center justify-between rounded-lg bg-white/5 px-3 py-2">
                        <p className="font-semibold">{task.label}</p>
                        <span className="rounded-full bg-cyan-400/20 px-2 py-1 text-xs font-bold text-cyan-50">
                          {task.count}
                        </span>
                      </li>
                    ))}
                  </ul>
                  <div className="mt-3 rounded-lg border border-cyan-400/30 bg-cyan-400/10 px-3 py-2 text-xs text-cyan-100">
                    AI auto-prioritized tasks by urgency, patient risk, and SLAs.
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>

      <section className="bg-slate-900/70">
        <div className="mx-auto max-w-6xl px-6 py-14">
          <div className="grid gap-6 lg:grid-cols-[1.05fr_0.95fr] lg:items-center">
            <div className="space-y-3">
              <p className="text-xs uppercase tracking-[0.2em] text-cyan-200">New</p>
              <h2 className="text-3xl font-black text-white sm:text-4xl">Voice-driven AI diagnosis</h2>
              <p className="text-lg text-slate-200">
                Capture symptoms hands-free. The AI listens to the patient, matches speech with structured history, and drafts
                a real-time differential you can review before it queues orders or follow-ups.
              </p>
              <ul className="space-y-2 text-sm text-slate-100">
                <li className="flex items-start gap-3">
                  <span className="mt-1 h-2 w-2 rounded-full bg-cyan-300" />
                  Streaming transcript aligned with existing problems and meds.
                </li>
                <li className="flex items-start gap-3">
                  <span className="mt-1 h-2 w-2 rounded-full bg-emerald-300" />
                  Drafted assessments with guardrails before signing orders.
                </li>
                <li className="flex items-start gap-3">
                  <span className="mt-1 h-2 w-2 rounded-full bg-indigo-300" />
                  Works with ambient capture, dictation, or telehealth calls.
                </li>
              </ul>
            </div>

            <VoiceDiagnosisPanel history={patientHistory} />
          </div>

          <div className="flex flex-col gap-8 lg:flex-row lg:items-center lg:justify-between">
            <div className="lg:w-1/2">
              <h2 className="text-3xl font-black text-white sm:text-4xl">Operational fabric for clinicians</h2>
              <p className="mt-3 text-lg text-slate-200">
                Structured workflows, ambient capture, and intelligent routing make it easy for teams to keep every chart up
                to date while reducing clicks.
              </p>
            </div>
            <div className="grid flex-1 gap-4 sm:grid-cols-2">
              {carePrograms.map((program) => (
                <div
                  key={program.title}
                  className="rounded-2xl border border-white/5 bg-white/5 p-5 shadow-lg shadow-black/30"
                >
                  <p className="text-sm font-semibold text-cyan-200">{program.title}</p>
                  <p className="mt-2 text-sm text-slate-100">{program.description}</p>
                </div>
              ))}
            </div>
          </div>

          <div className="mt-12 grid gap-6 lg:grid-cols-[1.2fr_1fr]">
            <div className="rounded-3xl border border-white/5 bg-white/5 p-6 shadow-lg shadow-black/30">
              <div className="flex items-center justify-between">
                <h3 className="text-xl font-semibold text-white">AI augmentation toolkit</h3>
                <span className="rounded-full bg-emerald-400/15 px-3 py-1 text-xs font-semibold text-emerald-200">
                  Privacy-first
                </span>
              </div>
              <p className="mt-2 text-sm text-slate-200">
                Built-in playbooks to turn unstructured notes, lab streams, and device data into structured, reviewable tasks.
                Use your own models or bring an LLM via API; we keep PHI encrypted in transit and at rest.
              </p>
              <div className="mt-4 grid gap-3 sm:grid-cols-3">
                {aiAssistants.map((assistant) => (
                  <div key={assistant.title} className="rounded-xl bg-slate-900/50 px-4 py-3">
                    <p className="text-sm font-semibold text-white">{assistant.title}</p>
                    <p className="mt-1 text-xs text-slate-200">{assistant.detail}</p>
                  </div>
                ))}
              </div>
            </div>

            <div className="rounded-3xl border border-cyan-400/20 bg-cyan-400/10 p-6 text-slate-900 shadow-lg shadow-cyan-900/30">
              <p className="text-xs uppercase tracking-[0.2em] text-slate-800">Security & compliance</p>
              <h3 className="mt-2 text-2xl font-black text-slate-900">Auditable, interoperable, dependable</h3>
              <ul className="mt-4 space-y-3 text-sm text-slate-900/90">
                <li className="flex items-start gap-3">
                  <span className="mt-1 h-2 w-2 rounded-full bg-slate-900" />
                  SOC2-ready controls, PHI encryption, break-glass auditing.
                </li>
                <li className="flex items-start gap-3">
                  <span className="mt-1 h-2 w-2 rounded-full bg-slate-900" />
                  FHIR subscriptions, HL7 v2 interfaces, and webhook delivery for AI pipelines.
                </li>
                <li className="flex items-start gap-3">
                  <span className="mt-1 h-2 w-2 rounded-full bg-slate-900" />
                  Role-based worklists so teams see the right tasks at the right time.
                </li>
              </ul>
              <p className="mt-4 rounded-lg bg-white/60 px-4 py-3 text-sm font-semibold text-slate-900">
                Need a new capability? Swap in your own model endpoint or analytics feed without changing clinician workflows.
              </p>
            </div>
          </div>
        </div>
      </section>
    </main>
  );
}
