"use client";

import { useState, useRef } from "react";
import emailjs from "@emailjs/browser";

const EMAILJS_SERVICE_ID       = process.env.NEXT_PUBLIC_EMAILJS_SERVICE_ID       ?? "YOUR_SERVICE_ID";
const EMAILJS_NEWSLETTER_TPL   = process.env.NEXT_PUBLIC_EMAILJS_NEWSLETTER_TPL   ?? "YOUR_NEWSLETTER_TEMPLATE_ID";
const EMAILJS_PUBLIC_KEY       = process.env.NEXT_PUBLIC_EMAILJS_PUBLIC_KEY       ?? "YOUR_PUBLIC_KEY";

type Status = "idle" | "sending" | "success" | "error";

export default function NewsletterForm() {
  const formRef             = useRef<HTMLFormElement>(null);
  const [status, setStatus] = useState<Status>("idle");

  async function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    if (!formRef.current) return;
    setStatus("sending");

    try {
      await emailjs.sendForm(
        EMAILJS_SERVICE_ID,
        EMAILJS_NEWSLETTER_TPL,
        formRef.current,
        { publicKey: EMAILJS_PUBLIC_KEY }
      );
      setStatus("success");
      formRef.current.reset();
    } catch (err) {
      console.error("Newsletter EmailJS error:", err);
      setStatus("error");
    }
  }

  if (status === "success") {
    return (
      <div className="mt-8 flex flex-col items-center gap-3">
        <span className="text-3xl">✅</span>
        <p className="text-gray-700 font-semibold">You&apos;re subscribed!</p>
        <p className="text-sm text-gray-500">Check your inbox — a confirmation is on its way.</p>
      </div>
    );
  }

  return (
    <form ref={formRef} onSubmit={handleSubmit}
      className="mt-8 flex flex-col sm:flex-row gap-3 max-w-md mx-auto">
      <input
        type="email" name="subscriber_email" required
        placeholder="your@email.com"
        className="flex-1 rounded-full border border-gray-200 bg-white px-5 py-3 text-sm text-gray-900 placeholder-gray-400 outline-none hover:border-blue-300 focus:border-blue-500 focus:ring-2 focus:ring-blue-500/20 transition-all"
      />
      <button
        type="submit"
        disabled={status === "sending"}
        className="rounded-full px-6 py-3 text-sm font-bold text-white transition-all duration-200 hover:-translate-y-0.5 hover:shadow-lg disabled:opacity-70"
        style={{ background: "linear-gradient(135deg,#0044bb,#0099ff)" }}
      >
        {status === "sending" ? "Sending…" : "Subscribe →"}
      </button>
      {status === "error" && (
        <p className="w-full text-center text-xs text-red-500 mt-1">
          Something went wrong. Please try again.
        </p>
      )}
    </form>
  );
}
