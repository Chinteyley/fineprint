"use client";

import React, { useEffect, useState } from "react";
import { Bot, Flame, MessageSquare, Send, User } from "lucide-react";
import type { ContractDocument } from "@/lib/types";

interface BurnOverlayProps {
  doc: ContractDocument;
  onBurnStart?: () => void;
  onBurnComplete: () => void;
}

export function BurnOverlay({ doc, onBurnStart, onBurnComplete }: BurnOverlayProps) {
  const [burning, setBurning] = useState(false);

  const triggerBurn = () => {
    if (burning) return;
    setBurning(true);
    onBurnStart?.();
    setTimeout(() => {
      onBurnComplete();
    }, 560);
  };

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") triggerBurn();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  });

  return (
    <div
      className={`fixed inset-0 z-50 flex flex-col bg-[#0E0F12] ${
        burning ? "burn-wipe-active pointer-events-none" : ""
      }`}
      role="dialog"
      aria-label="ChatGPT wall of text comparison"
    >
      {/* Ember Burn Front Line */}
      {burning ? <div className="burn-ember-line" aria-hidden="true" /> : null}

      {/* Top Comparison Banner */}
      <div className="border-b border-white/[0.08] bg-[#14161A] px-4 py-3 sm:px-6">
        <div className="mx-auto flex max-w-4xl flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-2.5">
            <span className="inline-flex h-7 w-7 items-center justify-center rounded-lg bg-white/[0.06] text-[#9CA0AA]">
              <MessageSquare className="h-4 w-4" />
            </span>
            <div>
              <div className="text-xs font-semibold text-[#F5F4F0]">
                What a normal AI chatbot dumps on you
              </div>
              <div className="font-mono text-[11px] text-[#8B909B]">
                800+ words of passive prose · 0 toggles · 0 live redlines · 0 scenario math
              </div>
            </div>
          </div>

          <button
            type="button"
            onClick={triggerBurn}
            className="inline-flex cursor-pointer items-center gap-2 rounded-lg bg-[#F97316] px-4 py-2 text-xs font-bold uppercase tracking-wider text-[#0B0C0E] shadow-[0_0_28px_rgba(249,115,22,0.45)] transition-transform hover:scale-[1.02] hover:bg-[#FB923C]"
          >
            <Flame className="h-4 w-4" />
            Burn the Chat
          </button>
        </div>
      </div>

      {/* Painfully Authentic Chat Wall */}
      <div className="flex-1 overflow-y-auto px-4 py-8 sm:px-6">
        <div className="mx-auto max-w-3xl space-y-6">
          {/* User bubble */}
          <div className="flex justify-end">
            <div className="flex max-w-xl items-start gap-3">
              <div className="rounded-2xl rounded-tr-sm bg-[#23262E] px-4 py-3 text-sm text-[#E5E4DE]">
                Hey can you review my {doc.title} and tell me what&apos;s risky and what I should
                negotiate? [pasted 1,400 words]
              </div>
              <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-white/10 text-[#C6C9D1]">
                <User className="h-4 w-4" />
              </div>
            </div>
          </div>

          {/* Endless assistant wall */}
          <div className="flex items-start gap-3">
            <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full border border-white/10 bg-[#1B1E24] text-[#8B909B]">
              <Bot className="h-4 w-4" />
            </div>
            <div className="flex-1 rounded-2xl rounded-tl-sm border border-white/[0.06] bg-[#16181D] p-5 text-sm leading-7 text-[#AEB3BE]">
              {doc.chatGptWall.split("\n\n").map((para, idx) => (
                <p key={idx} className={idx > 0 ? "mt-4 whitespace-pre-line" : "whitespace-pre-line"}>
                  {para.split(/(\*\*[^*]+\*\*)/g).map((seg, i) =>
                    seg.startsWith("**") && seg.endsWith("**") ? (
                      <strong key={i} className="font-semibold text-[#DCDCE0]">
                        {seg.slice(2, -2)}
                      </strong>
                    ) : (
                      <React.Fragment key={i}>{seg}</React.Fragment>
                    )
                  )}
                </p>
              ))}
            </div>
          </div>
        </div>
      </div>

      {/* Fake chatbox footer highlighting why chat fails */}
      <div className="border-t border-white/[0.08] bg-[#14161A] px-4 py-4">
        <div className="mx-auto flex max-w-3xl items-center gap-3">
          <div className="flex flex-1 items-center justify-between rounded-xl border border-white/[0.08] bg-[#0B0C0E] px-4 py-2.5 text-xs text-[#6B707B]">
            <span>Type another prompt just to ask for redline wording or change tone...</span>
            <Send className="h-4 w-4 opacity-40" />
          </div>
          <button
            type="button"
            onClick={triggerBurn}
            className="inline-flex cursor-pointer items-center gap-1.5 rounded-xl bg-[#F97316] px-4 py-2.5 text-xs font-bold text-[#0B0C0E] hover:bg-[#FB923C]"
          >
            <Flame className="h-4 w-4" />
            Burn It
          </button>
        </div>
      </div>
    </div>
  );
}
