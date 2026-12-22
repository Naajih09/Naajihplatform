import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import {
  AlertCircle,
  CheckCircle2,
  Clock3,
  MailCheck,
  ShieldCheck,
} from "lucide-react";
import { getApiBaseUrl } from "@/lib/api-base";

type EarlyAccessStatus = {
  email: string;
  role: string;
  firstName: string | null;
  lastName: string | null;
  phone: string | null;
  location: string | null;
  organization: string | null;
  focus: string | null;
  goal: string | null;
  submitted: boolean;
  earlyAccessSubmittedAt: string | null;
};

const ROLE_LABELS: Record<string, string> = {
  ENTREPRENEUR: "Entrepreneur",
  INVESTOR: "Investor",
  ASPIRING_BUSINESS_OWNER: "Aspiring business owner",
};

const ROLE_FIELDS: Record<
  string,
  { organization: string; focus: string; goal: string }
> = {
  ENTREPRENEUR: {
    organization: "Business name",
    focus: "Business sector",
    goal: "What are you looking for? (e.g. investment, partners, mentorship)",
  },
  INVESTOR: {
    organization: "Organisation / firm (optional)",
    focus: "Investment focus (sectors you back)",
    goal: "What kind of opportunities are you looking for?",
  },
  ASPIRING_BUSINESS_OWNER: {
    organization: "Business idea / name (optional)",
    focus: "What do you want to learn first?",
    goal: "What is your goal on NaajihBiz?",
  },
};

const steps = [
  "Your account and details are saved",
  "We are preparing early access",
  "We will email you when the product is ready",
];

const inputClass =
  "w-full rounded-lg border border-white/10 bg-slate-900/70 px-3 py-2.5 text-sm text-white placeholder:text-slate-500 outline-none focus:border-primary/60";
const labelClass =
  "mb-1.5 block text-xs font-semibold uppercase tracking-wide text-slate-400";

export default function EarlyAccessPage() {
  const [status, setStatus] = useState<EarlyAccessStatus | null>(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const [form, setForm] = useState({
    phone: "",
    location: "",
    organization: "",
    focus: "",
    goal: "",
  });
  const token =
    typeof window !== "undefined"
      ? localStorage.getItem("accessToken") ||
        localStorage.getItem("access_token")
      : null;

  useEffect(() => {
    if (!token) {
      setLoading(false);
      return;
    }
    let cancelled = false;
    (async () => {
      try {
        const res = await fetch(`${getApiBaseUrl()}/users/me/early-access`, {
          headers: { Authorization: `Bearer ${token}` },
        });
        if (!res.ok) throw new Error("Could not load your early access.");
        const data = (await res.json()) as EarlyAccessStatus;
        if (cancelled) return;
        setStatus(data);
        setForm({
          phone: data.phone || "",
          location: data.location || "",
          organization: data.organization || "",
          focus: data.focus || "",
          goal: data.goal || "",
        });
      } catch (err: any) {
        if (!cancelled) setError(err.message || "Something went wrong.");
      } finally {
        if (!cancelled) setLoading(false);
      }
    })();
    return () => {
      cancelled = true;
    };
  }, [token]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!token) return;
    setSaving(true);
    setError("");
    try {
      const res = await fetch(`${getApiBaseUrl()}/users/me/early-access`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify(form),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok)
        throw new Error(data.message || "Failed to save your details.");
      setStatus(data as EarlyAccessStatus);
      const stored = localStorage.getItem("user");
      if (stored) {
        try {
          const parsed = JSON.parse(stored);
          localStorage.setItem(
            "user",
            JSON.stringify({ ...parsed, isWaitlistUser: true }),
          );
        } catch {
          /* ignore */
        }
      }
    } catch (err: any) {
      setError(err.message || "Failed to save your details.");
    } finally {
      setSaving(false);
    }
  };

  const role = status?.role || "ENTREPRENEUR";
  const fields = ROLE_FIELDS[role] || ROLE_FIELDS.ENTREPRENEUR;
  const submitted = Boolean(status?.submitted);

  return (
    <main className="relative flex min-h-screen items-center justify-center overflow-hidden bg-slate-950 px-4 py-12 text-white">
      <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(circle_at_top,_rgba(160,255,0,0.16),transparent_35%),radial-gradient(circle_at_bottom_right,_rgba(255,255,255,0.07),transparent_30%)]" />
      <section className="relative w-full max-w-2xl border-y border-white/10 bg-white/5 p-6 shadow-[0_30px_90px_rgba(0,0,0,0.4)] backdrop-blur-xl sm:rounded-2xl sm:border sm:p-10">
        <header className="mb-8 flex items-center gap-3 border-b border-white/10 pb-5">
          <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-primary text-sm font-black text-slate-950">
            N
          </div>
          <div>
            <div className="text-lg font-black">NaajihBiz</div>
            <div className="text-[10px] uppercase tracking-[0.24em] text-slate-400">
              account early access
            </div>
          </div>
        </header>

        <div className="mb-6 flex justify-center">
          <div className="flex h-14 w-14 items-center justify-center rounded-full border border-primary/30 bg-primary/10 text-primary">
            {submitted ? (
              <CheckCircle2 className="h-7 w-7" />
            ) : (
              <ShieldCheck className="h-7 w-7" />
            )}
          </div>
        </div>
        <p className="text-center text-xs font-semibold uppercase tracking-[0.28em] text-primary">
          {submitted ? "You're on the list" : "Account created"}
        </p>
        <h1 className="mt-3 text-center text-3xl font-black sm:text-4xl">
          {submitted
            ? "You're on the early access list."
            : "Your early access is on its way."}
        </h1>
        <p className="mx-auto mt-4 max-w-xl text-center text-sm leading-6 text-slate-300">
          {submitted
            ? "Your details are saved. We're preparing NaajihBiz for launch and will email you when account access opens. You can update your details below any time."
            : "Your account is saved. Tell us a little more so we can match you with the right founders, investors, and academy programs when access opens."}
        </p>

        {status && (
          <div className="mt-6 flex flex-wrap items-center justify-center gap-2 text-xs text-slate-300">
            <span className="rounded-full border border-white/10 bg-slate-900/60 px-3 py-1">
              {status.firstName} {status.lastName}
            </span>
            <span className="rounded-full border border-white/10 bg-slate-900/60 px-3 py-1">
              {status.email}
            </span>
            <span className="rounded-full border border-primary/30 bg-primary/10 px-3 py-1 font-semibold text-primary">
              {ROLE_LABELS[role] || role}
            </span>
          </div>
        )}

        {error && (
          <div className="mt-6 flex items-start gap-2 rounded-lg border border-red-500/30 bg-red-500/10 p-3 text-sm text-red-200">
            <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
            <span>{error}</span>
          </div>
        )}

        {loading ? (
          <p className="mt-8 text-center text-sm text-slate-400">
            Loading your early access…
          </p>
        ) : !token ? (
          <div className="mt-8 text-center">
            <p className="text-sm text-slate-300">
              Sign in to complete your early access details.
            </p>
            <Link
              to="/login?returnUrl=/early-access"
              className="mt-4 inline-block rounded-lg bg-primary px-5 py-2.5 text-sm font-bold text-slate-950"
            >
              Sign in
            </Link>
          </div>
        ) : (
          <form onSubmit={handleSubmit} className="mt-8 space-y-4">
            <div className="grid gap-4 sm:grid-cols-2">
              <label className="block text-left">
                <span className={labelClass}>Phone / WhatsApp</span>
                <input
                  className={inputClass}
                  value={form.phone}
                  placeholder="+234 …"
                  autoComplete="tel"
                  onChange={(e) => setForm({ ...form, phone: e.target.value })}
                />
              </label>
              <label className="block text-left">
                <span className={labelClass}>Location</span>
                <input
                  className={inputClass}
                  value={form.location}
                  placeholder="City, Country"
                  onChange={(e) =>
                    setForm({ ...form, location: e.target.value })
                  }
                />
              </label>
              <label className="block text-left">
                <span className={labelClass}>{fields.organization}</span>
                <input
                  className={inputClass}
                  value={form.organization}
                  onChange={(e) =>
                    setForm({ ...form, organization: e.target.value })
                  }
                />
              </label>
              <label className="block text-left">
                <span className={labelClass}>{fields.focus}</span>
                <input
                  className={inputClass}
                  value={form.focus}
                  onChange={(e) => setForm({ ...form, focus: e.target.value })}
                />
              </label>
            </div>
            <label className="block text-left">
              <span className={labelClass}>{fields.goal}</span>
              <textarea
                className={`${inputClass} min-h-24 resize-y`}
                value={form.goal}
                maxLength={1000}
                onChange={(e) => setForm({ ...form, goal: e.target.value })}
              />
            </label>
            <button
              type="submit"
              disabled={saving}
              className="w-full rounded-lg bg-primary px-5 py-3 text-sm font-bold text-slate-950 disabled:opacity-60"
            >
              {saving
                ? "Saving…"
                : submitted
                  ? "Update my details"
                  : "Save my early access details"}
            </button>
          </form>
        )}

        <ol className="mt-8 space-y-4 border-y border-white/10 py-6">
          {steps.map((step, index) => (
            <li
              key={step}
              className="flex items-start gap-3 text-sm text-slate-200"
            >
              <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-primary text-[11px] font-black text-slate-950">
                {index + 1}
              </span>
              <span className="pt-0.5">{step}</span>
            </li>
          ))}
        </ol>

        <div className="mt-6 grid gap-3 sm:grid-cols-2">
          <div className="flex items-center gap-3 rounded-lg border border-white/10 bg-slate-900/60 p-4 text-sm text-slate-200">
            <Clock3 className="h-4 w-4 shrink-0 text-primary" />
            <span>We’re building toward launch.</span>
          </div>
          <div className="flex items-center gap-3 rounded-lg border border-white/10 bg-slate-900/60 p-4 text-sm text-slate-200">
            <MailCheck className="h-4 w-4 shrink-0 text-primary" />
            <span>We’ll email you when access opens.</span>
          </div>
        </div>
        <p className="mt-6 text-center text-xs text-slate-400">
          Keep an eye on your inbox, including your spam folder, for launch
          updates.
        </p>
      </section>
    </main>
  );
}
