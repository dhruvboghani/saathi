"use client";

import { useState } from "react";
import type { AppUser } from "@/lib/auth";

interface AccountClientProps {
  user: AppUser | null;
  nextUrl?: string;
}

export function AccountClient({ user, nextUrl }: AccountClientProps) {
  const [mode, setMode] = useState<"login" | "signup">("signup");

  // Shared
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  // Signup only
  const [firstName, setFirstName] = useState("");
  const [lastName, setLastName] = useState("");
  const [phone, setPhone] = useState("");

  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setBusy(true);
    setError(null);

    try {
      const endpoint =
        mode === "signup" ? "/api/auth/signup" : "/api/auth/login";
      const payload =
        mode === "signup"
          ? {
              email,
              first_name: firstName,
              last_name: lastName,
              phone,
              password,
            }
          : { email, password };

      const res = await fetch(endpoint, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });
      const data = (await res.json()) as { ok?: boolean; error?: string };

      if (!res.ok || !data.ok) {
        setError(data.error ?? "Authentication failed.");
        return;
      }

      if (nextUrl && nextUrl.startsWith("/")) {
        window.location.href = nextUrl;
      } else {
        window.location.reload();
      }
    } catch {
      setError("Network error. Please try again.");
    } finally {
      setBusy(false);
    }
  }

  async function handleLogout() {
    await fetch("/api/auth/logout", { method: "POST" });
    window.location.reload();
  }

  if (!user) {
    return (
      <div className="panel-bone p-0 overflow-hidden">
        <div className="tabs" role="tablist" aria-label="Account access">
          <button
            type="button"
            role="tab"
            aria-selected={mode === "signup"}
            onClick={() => {
              setMode("signup");
              setError(null);
            }}
          >
            Sign up (Free)
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={mode === "login"}
            onClick={() => {
              setMode("login");
              setError(null);
            }}
          >
            Log in
          </button>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 p-6 sm:p-10">
          <div className="lg:col-span-7">
            <h2 className="text-2xl mb-2">
              {mode === "signup" ? "Create your free account" : "Log in to Sathi"}
            </h2>
            <p className="text-sm mb-5" style={{ color: "#55575A" }}>
              {mode === "signup"
                ? "All features are currently free. Sign up once to unlock premium document downloads."
                : "Enter your email and password to access premium features."}
            </p>

            <form onSubmit={handleSubmit} className="space-y-3">
              {mode === "signup" && (
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div className="fld">
                    <label htmlFor="au-fn">First name</label>
                    <input
                      id="au-fn"
                      type="text"
                      required
                      value={firstName}
                      onChange={(e) => setFirstName(e.target.value)}
                      placeholder="Ramesh"
                    />
                  </div>
                  <div className="fld">
                    <label htmlFor="au-ln">Last name</label>
                    <input
                      id="au-ln"
                      type="text"
                      required
                      value={lastName}
                      onChange={(e) => setLastName(e.target.value)}
                      placeholder="Patel"
                    />
                  </div>
                </div>
              )}

              <div className="fld">
                <label htmlFor="au-email">Email</label>
                <input
                  id="au-email"
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="ramesh@example.com"
                />
              </div>

              {mode === "signup" && (
                <div className="fld">
                  <label htmlFor="au-phone">Phone number</label>
                  <input
                    id="au-phone"
                    type="tel"
                    required
                    value={phone}
                    onChange={(e) => setPhone(e.target.value)}
                    placeholder="9876543210"
                  />
                </div>
              )}

              <div className="fld">
                <label htmlFor="au-pass">Password</label>
                <input
                  id="au-pass"
                  type="password"
                  required
                  minLength={6}
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="Minimum 6 characters"
                />
              </div>

              {error && (
                <p
                  className="text-sm font-semibold"
                  style={{ color: "var(--od)" }}
                >
                  {error}
                </p>
              )}

              <button type="submit" disabled={busy} className="btn">
                {busy
                  ? "Please wait..."
                  : mode === "signup"
                    ? "Sign up"
                    : "Log in"}
              </button>
            </form>
          </div>

          <div className="lg:col-span-5 flex flex-col justify-center space-y-3 border-t lg:border-t-0 lg:border-l pt-6 lg:pt-0 lg:pl-8" style={{ borderColor: "var(--ll)" }}>
            <h3 className="text-xl">Why create an account?</h3>
            <ul className="list-disc pl-5 text-sm space-y-2" style={{ color: "#55575A" }}>
              <li>All features — including premium templates — are currently free.</li>
              <li>Instant access, no email verification needed.</li>
              <li>Daily rates and scheme finder work with no login at all.</li>
            </ul>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="panel-bone">
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
        <div className="lg:col-span-7 space-y-3">
          <div className="flex items-center justify-between">
            <h2 className="text-2xl">
              {user.first_name} {user.last_name}
            </h2>
            <button
              type="button"
              onClick={handleLogout}
              className="text-sm underline underline-offset-4 cursor-pointer"
            >
              Log out
            </button>
          </div>
          <p className="text-sm" style={{ color: "#55575A" }}>
            <strong>Email:</strong> {user.email}
          </p>
          <p className="text-sm" style={{ color: "#55575A" }}>
            <strong>Phone:</strong> {user.phone}
          </p>
        </div>

        <div className="lg:col-span-5 flex flex-col justify-center border-t lg:border-t-0 lg:border-l pt-6 lg:pt-0 lg:pl-8" style={{ borderColor: "var(--ll)" }}>
          <h3 className="text-xl mb-1">All features unlocked</h3>
          <p className="text-sm" style={{ color: "#55575A" }}>
            You are signed in. All free and premium document templates are
            available to download without restrictions.
          </p>
        </div>
      </div>
    </div>
  );
}
