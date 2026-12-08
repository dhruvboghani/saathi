"use client";

import { useState } from "react";

interface RazorpayUpgradeButtonProps {
  plan: "monthly" | "per_doc";
  label: string;
  userEmail?: string;
}

declare global {
  interface Window {
    Razorpay?: new (options: Record<string, unknown>) => { open: () => void };
  }
}

function loadRazorpayScript(): Promise<boolean> {
  return new Promise((resolve) => {
    if (window.Razorpay) {
      resolve(true);
      return;
    }
    const script = document.createElement("script");
    script.src = "https://checkout.razorpay.com/v1/checkout.js";
    script.async = true;
    script.onload = () => resolve(true);
    script.onerror = () => resolve(false);
    document.body.appendChild(script);
  });
}

export function RazorpayUpgradeButton({
  plan,
  label,
  userEmail,
}: RazorpayUpgradeButtonProps) {
  const [busy, setBusy] = useState(false);
  const [msg, setMsg] = useState<string | null>(null);

  async function handleCheckout() {
    setBusy(true);
    setMsg(null);
    try {
      const res = await fetch("/api/payments/create-order", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ plan }),
      });
      const data = (await res.json()) as {
        orderId?: string;
        amount?: number;
        keyId?: string;
        error?: string;
      };
      if (!res.ok || !data.orderId || !data.keyId) {
        setMsg(data.error ?? "Payments are not configured yet.");
        return;
      }

      const loaded = await loadRazorpayScript();
      if (!loaded || !window.Razorpay) {
        setMsg("Could not load Razorpay checkout.");
        return;
      }

      const rzp = new window.Razorpay({
        key: data.keyId,
        amount: data.amount,
        currency: "INR",
        name: "Sathi",
        description: plan === "monthly" ? "Sathi Monthly Plan" : "Single Watermark-Free Document",
        order_id: data.orderId,
        prefill: userEmail ? { email: userEmail } : undefined,
        handler: () => {
          setMsg("Payment received. Your plan will activate shortly.");
        },
      });
      rzp.open();
    } catch {
      setMsg("Checkout failed.");
    } finally {
      setBusy(false);
    }
  }

  return (
    <div>
      <button
        type="button"
        onClick={handleCheckout}
        disabled={busy}
        className="btn"
      >
        {busy ? "Opening checkout..." : label}
      </button>
      {msg && (
        <p className="mt-2 text-xs" style={{ color: "var(--od)" }}>
          {msg}
        </p>
      )}
    </div>
  );
}
