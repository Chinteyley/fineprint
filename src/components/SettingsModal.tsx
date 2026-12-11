"use client";

import React, { useState } from "react";
import { KeyRound, Sparkles, X } from "lucide-react";
import type { LLMConfig, LLMProvider } from "@/lib/types";

interface SettingsModalProps {
  open: boolean;
  config: LLMConfig;
  onSave: (next: LLMConfig) => void;
  onClose: () => void;
}

const PROVIDERS: Array<{ id: LLMProvider; label: string; defaultModel: string; hint: string }> = [
  {
    id: "openui",
    label: "OpenUI Gateway (Thesys)",
    defaultModel: "c1/openai/gpt-4.1/v-20250617",
    hint: "Uses THESYS_API_KEY or pasted key against https://api.thesys.dev/v1/embed",
  },
  {
    id: "openai",
    label: "OpenAI",
    defaultModel: "gpt-4.1-mini",
    hint: "Streams OpenUI Lang 1.0 using generateSystemPrompt({ library })",
  },
  {
    id: "nebius",
    label: "Nebius Token Factory",
    defaultModel: "meta-llama/Llama-3.3-70B-Instruct",
    hint: "OpenAI-compatible endpoint at https://api.studio.nebius.com/v1",
  },
  {
    id: "anthropic",
    label: "Anthropic Claude",
    defaultModel: "claude-sonnet-4-20250514",
    hint: "Direct streaming Messages API with Fineprint's OpenUI system prompt",
  },
];

export function SettingsModal({ open, config, onSave, onClose }: SettingsModalProps) {
  const [draft, setDraft] = useState<LLMConfig>(config);

  if (!open) return null;

  const activeProvider = PROVIDERS.find((p) => p.id === draft.provider) ?? PROVIDERS[0];

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 p-4 backdrop-blur-sm"
      role="dialog"
      aria-label="OpenUI Streaming Engine Settings"
    >
      <div className="w-full max-w-lg rounded-2xl border border-white/[0.1] bg-[#131518] p-6 shadow-2xl">
        <div className="flex items-center justify-between border-b border-white/[0.08] pb-4">
          <div className="flex items-center gap-2.5">
            <KeyRound className="h-4 w-4 text-[#F97316]" />
            <h2 className="font-serif text-2xl text-[#F5F4F0]">Streaming Engine Mode</h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close settings"
            className="cursor-pointer rounded-lg border border-white/10 p-1.5 text-[#9CA0AA] hover:text-[#F5F4F0]"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <div className="mt-5 space-y-4">
          <div className="grid grid-cols-2 gap-2.5">
            <button
              type="button"
              onClick={() => setDraft((d) => ({ ...d, enabled: false }))}
              className={`cursor-pointer rounded-xl border p-3.5 text-left transition-all ${
                !draft.enabled
                  ? "border-[#10B981]/50 bg-[#10B981]/10"
                  : "border-white/[0.08] bg-[#0B0C0E] hover:border-white/20"
              }`}
            >
              <div className="flex items-center gap-1.5 font-mono text-xs font-semibold text-[#F5F4F0]">
                <Sparkles className="h-3.5 w-3.5 text-[#10B981]" />
                Instant Engine
              </div>
              <p className="mt-1 text-[11px] leading-relaxed text-[#9CA0AA]">
                Default. Zero API key. Streams handcrafted &amp; heuristic OpenUI Lang 1.0 over SSE.
              </p>
            </button>

            <button
              type="button"
              onClick={() => setDraft((d) => ({ ...d, enabled: true }))}
              className={`cursor-pointer rounded-xl border p-3.5 text-left transition-all ${
                draft.enabled
                  ? "border-[#F97316]/50 bg-[#F97316]/10"
                  : "border-white/[0.08] bg-[#0B0C0E] hover:border-white/20"
              }`}
            >
              <div className="flex items-center gap-1.5 font-mono text-xs font-semibold text-[#F5F4F0]">
                <KeyRound className="h-3.5 w-3.5 text-[#F97316]" />
                Live LLM BYOK
              </div>
              <p className="mt-1 text-[11px] leading-relaxed text-[#9CA0AA]">
                Stream live OpenUI Lang 1.0 directly from OpenUI Gateway, OpenAI, Nebius, or Claude.
              </p>
            </button>
          </div>

          {draft.enabled ? (
            <div className="space-y-3 rounded-xl border border-white/[0.08] bg-[#0B0C0E] p-4">
              <div>
                <label className="block font-mono text-[10px] uppercase tracking-[0.14em] text-[#8B909B]">
                  Provider
                </label>
                <div className="mt-1.5 grid grid-cols-2 gap-1.5">
                  {PROVIDERS.map((p) => (
                    <button
                      key={p.id}
                      type="button"
                      onClick={() =>
                        setDraft((d) => ({
                          ...d,
                          provider: p.id,
                          model: p.defaultModel,
                        }))
                      }
                      className={`cursor-pointer rounded-lg border px-2.5 py-1.5 text-left text-xs transition-colors ${
                        draft.provider === p.id
                          ? "border-[#F97316] bg-[#F97316]/15 font-medium text-[#F5F4F0]"
                          : "border-white/10 bg-[#131518] text-[#9CA0AA] hover:text-[#F5F4F0]"
                      }`}
                    >
                      {p.label}
                    </button>
                  ))}
                </div>
                <p className="mt-1.5 text-[11px] text-[#7D828E]">{activeProvider.hint}</p>
              </div>

              <div>
                <label className="block font-mono text-[10px] uppercase tracking-[0.14em] text-[#8B909B]">
                  API Key (kept in browser memory / request header only)
                </label>
                <input
                  type="password"
                  value={draft.apiKey}
                  onChange={(e) => setDraft((d) => ({ ...d, apiKey: e.target.value }))}
                  placeholder="sk-... (or leave blank to use server env var)"
                  className="mt-1 w-full rounded-lg border border-white/10 bg-[#131518] px-3 py-2 font-mono text-xs text-[#F5F4F0] placeholder:text-[#525866] focus:border-[#F97316]/50 focus:outline-none"
                />
              </div>

              <div>
                <label className="block font-mono text-[10px] uppercase tracking-[0.14em] text-[#8B909B]">
                  Model ID
                </label>
                <input
                  type="text"
                  value={draft.model}
                  onChange={(e) => setDraft((d) => ({ ...d, model: e.target.value }))}
                  className="mt-1 w-full rounded-lg border border-white/10 bg-[#131518] px-3 py-2 font-mono text-xs text-[#F5F4F0] focus:border-[#F97316]/50 focus:outline-none"
                />
              </div>
            </div>
          ) : null}
        </div>

        <div className="mt-6 flex items-center justify-end gap-2">
          <button
            type="button"
            onClick={onClose}
            className="cursor-pointer rounded-lg border border-white/10 px-3.5 py-2 text-xs font-medium text-[#9CA0AA] hover:text-[#F5F4F0]"
          >
            Cancel
          </button>
          <button
            type="button"
            onClick={() => {
              onSave(draft);
              onClose();
            }}
            className="cursor-pointer rounded-lg bg-[#F97316] px-4 py-2 text-xs font-semibold text-[#0B0C0E] hover:bg-[#FB923C]"
          >
            Save Engine Settings
          </button>
        </div>
      </div>
    </div>
  );
}
