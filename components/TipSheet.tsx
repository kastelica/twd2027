"use client";

import { useState } from "react";
import { createPortal } from "react-dom";

const AMOUNTS = [3, 5, 10];

export function TipSheet({
  hostId,
  nightId,
  nightTitle,
  venmo,
  cashApp,
  paypal,
}: {
  hostId: string;
  nightId?: string;
  nightTitle?: string;
  venmo: string;
  cashApp: string;
  paypal: string;
}) {
  const [open, setOpen] = useState(false);
  const [amount, setAmount] = useState(5);
  const note = nightTitle ? `TWD ${nightTitle}` : "TWD";
  const links = [
    venmo ? { method: "venmo" as const, label: "Venmo", href: `https://venmo.com/${venmo.replace(/^@/, "")}?txn=pay&amount=${amount}&note=${encodeURIComponent(note)}` } : null,
    cashApp ? { method: "cash_app" as const, label: "Cash App", href: `https://cash.app/$${cashApp.replace(/^\$/, "")}/${amount}` } : null,
    paypal ? { method: "paypal" as const, label: "PayPal", href: `https://www.paypal.com/paypalme/${paypal.replace(/^@/, "")}/${amount}` } : null,
  ].filter(Boolean) as { method: "venmo" | "cash_app" | "paypal"; label: string; href: string }[];

  if (links.length === 0) return null;

  async function tap(method: string) {
    await fetch("/api/tips", {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({ hostId, nightId, method, amount }),
    });
  }

  return (
    <div>
      <button type="button" className="text-button" onClick={() => setOpen(true)}>
        Tip
      </button>
      {open ? createPortal(
        <div className="host-modal" role="dialog" aria-label="Tip the host" onClick={() => setOpen(false)}>
          <div className="host-modal-card" onClick={(event) => event.stopPropagation()}>
            <p>Tip the host</p>
            <p>
              {AMOUNTS.map((value) => (
                <button key={value} type="button" className="text-button" onClick={() => setAmount(value)}>
                  ${value}
                  {amount === value ? " · selected" : ""}
                </button>
              ))}
            </p>
            <p>
              {links.map((link) => (
                <a key={link.method} href={link.href} onClick={() => void tap(link.method)}>
                  {link.label}
                </a>
              ))}
            </p>
            <p>
              <button type="button" className="text-button" onClick={() => setOpen(false)}>
                Close
              </button>
            </p>
          </div>
        </div>,
        document.body,
      ) : null}
    </div>
  );
}
