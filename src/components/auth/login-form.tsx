"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { signIn } from "next-auth/react";
import { GoogleButton } from "./google-button";

export function LoginForm({
  callbackUrl = "/dashboard",
  googleEnabled,
}: {
  callbackUrl?: string;
  googleEnabled: boolean;
}) {
  const router = useRouter();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  async function onSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    setLoading(true);

    const res = await signIn("credentials", {
      email,
      password,
      redirect: false,
    });

    setLoading(false);
    if (res?.error) {
      setError("Invalid email or password.");
      return;
    }
    router.push(callbackUrl);
    router.refresh();
  }

  return (
    <div className="card w-full max-w-md p-8">
      <p className="mono-label">Access Terminal</p>
      <h1 className="mt-2 font-display text-2xl font-bold">Sign in to the Lab</h1>

      {googleEnabled && (
        <div className="mt-6">
          <GoogleButton callbackUrl={callbackUrl} />
          <div className="my-5 flex items-center gap-3 text-faint">
            <span className="h-px flex-1 bg-border" />
            <span className="font-mono text-[0.65rem] uppercase tracking-[0.14em]">or</span>
            <span className="h-px flex-1 bg-border" />
          </div>
        </div>
      )}

      <form onSubmit={onSubmit} className={googleEnabled ? "" : "mt-6"}>
        <Field
          label="Email"
          type="email"
          value={email}
          onChange={setEmail}
          placeholder="you@example.com"
          autoComplete="email"
        />
        <div className="mt-4">
          <Field
            label="Password"
            type="password"
            value={password}
            onChange={setPassword}
            placeholder="••••••••"
            autoComplete="current-password"
          />
        </div>

        {error && (
          <p className="mt-4 rounded-lg border border-red/40 bg-red/10 px-3 py-2 text-sm text-red">
            {error}
          </p>
        )}

        <button type="submit" disabled={loading} className="btn btn-primary mt-6 w-full py-2.5">
          {loading ? "Authenticating…" : "Sign in"}
        </button>
      </form>

      <p className="mt-6 text-center text-sm text-muted">
        New here?{" "}
        <Link href="/signup" className="text-primary hover:underline">
          Create an account
        </Link>
      </p>
    </div>
  );
}

function Field({
  label,
  type,
  value,
  onChange,
  placeholder,
  autoComplete,
}: {
  label: string;
  type: string;
  value: string;
  onChange: (v: string) => void;
  placeholder?: string;
  autoComplete?: string;
}) {
  return (
    <label className="block">
      <span className="mono-label">{label}</span>
      <input
        type={type}
        value={value}
        onChange={(e) => onChange(e.target.value)}
        placeholder={placeholder}
        autoComplete={autoComplete}
        required
        className="mt-1.5 w-full rounded-lg border border-border bg-surface-2 px-3 py-2.5 text-sm text-foreground outline-none transition-colors placeholder:text-faint focus:border-primary"
      />
    </label>
  );
}
