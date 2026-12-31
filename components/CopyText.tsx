"use client";
import { useState } from "react";

// Copies a ready-made message so the admin can paste it into WhatsApp, Messenger or anywhere else.
export function CopyText({ text, label, done }: { text: string; label: string; done: string }) {
  const [copied, setCopied] = useState(false);
  return <button type="button" className="button outline" onClick={async () => {
    try {
      await navigator.clipboard.writeText(text);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      setCopied(false);
    }
  }}>{copied ? done : label}</button>;
}
