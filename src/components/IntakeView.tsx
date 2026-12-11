"use client";

import React, { useRef, useState } from "react";
import { ArrowUpRight, FileText, Flame, ShieldAlert, Sparkles, Upload } from "lucide-react";
import { analyzeCustomContract } from "@/lib/analyzer";
import { PRESET_CONTRACTS } from "@/lib/presets";
import type { ContractDocument } from "@/lib/types";

interface IntakeViewProps {
  onSelectDocument: (doc: ContractDocument) => void;
}

const PRESET_ACCENTS: Record<string, { tag: string; gradeColor: string; traps: string }> = {
  "nyc-lease": {
    tag: "RESIDENTIAL LEASE",
    gradeColor: "border-[#F97316]/40 bg-[#F97316]/12 text-[#FDBA74]",
    traps: "Hidden $6,470 fees · 8% auto-renewal · $17k early-exit trap",
  },
  "series-b-offer": {
    tag: "STARTUP EQUITY & OFFER",
    gradeColor: "border-[#F59E0B]/40 bg-[#F59E0B]/12 text-[#FCD34D]",
    traps: "$333k 90-day option trap · Broad PIIA IP grab · 24m clawback",
  },
  "agency-msa": {
    tag: "FREELANCE MSA & SOW",
    gradeColor: "border-[#EF4444]/40 bg-[#EF4444]/12 text-[#FCA5A5]",
    traps: "Uncapped indemnity · Background IP grab · Unlimited revisions · Net-60",
  },
};

export function IntakeView({ onSelectDocument }: IntakeViewProps) {
  const [pastedText, setPastedText] = useState("");
  const [fileName, setFileName] = useState<string | undefined>(undefined);
  const [dragActive, setDragActive] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleFile = async (file: File) => {
    setError(null);
    if (!/\.(txt|md|markdown)$/i.test(file.name) && !file.type.startsWith("text/")) {
      setError("Please upload a .txt or .md contract file, or paste your contract text directly.");
      return;
    }
    const text = await file.text();
    if (text.trim().length < 20) {
      setError("The uploaded file appears too short to audit.");
      return;
    }
    setFileName(file.name);
    setPastedText(text);
  };

  const handleAnalyzeCustom = () => {
    setError(null);
    if (pastedText.trim().length < 25) {
      setError("Paste at least a few clauses (25+ characters) or select one of the presets above.");
      return;
    }
    const doc = analyzeCustomContract(pastedText, fileName);
    onSelectDocument(doc);
  };

  return (
    <div className="mx-auto w-full max-w-6xl px-4 py-10 sm:px-6 lg:py-14">
      <div className="max-w-3xl">
        <div className="inline-flex items-center gap-2 rounded-full border border-[#F97316]/30 bg-[#F97316]/10 px-3 py-1 font-mono text-[11px] uppercase tracking-[0.16em] text-[#FB923C]">
          <Flame className="h-3.5 w-3.5" />
          <span>Zero-Chat Contract Negotiator · OpenUI Lang 1.0</span>
        </div>

        <h1 className="mt-5 font-serif text-4xl leading-[1.06] tracking-tight text-[#F5F4F0] sm:text-6xl">
          Burn the wall of text.
          <span className="block text-[#9CA0AA]">Negotiate every clause on one living screen.</span>
        </h1>

        <p className="mt-4 max-w-2xl text-base leading-relaxed text-[#B4B8C2]">
          Stop pasting leases, job offers, and freelance MSAs into chatbots for 1,000-word lectures.
          Fineprint streams bespoke OpenUI decision workspaces—risk radar, live redlines, financial
          scenario sliders, and send-ready counter-offers—with zero chat bubbles.
        </p>
      </div>

      {/* 3 Realistic Instant Presets */}
      <div className="mt-10">
        <div className="mb-3.5 flex items-center justify-between">
          <span className="font-mono text-[11px] uppercase tracking-[0.16em] text-[#8B909B]">
            Instant Audit Presets — One Tap to Launch
          </span>
          <span className="font-mono text-[11px] text-[#6B707B]">
            Real dollar-quantified traps · Zero API key needed
          </span>
        </div>

        <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
          {PRESET_CONTRACTS.map((preset) => {
            const meta = PRESET_ACCENTS[preset.id] ?? {
              tag: "CONTRACT",
              gradeColor: "border-white/15 bg-white/5 text-[#F5F4F0]",
              traps: preset.summary,
            };
            const totalRisk = preset.clauses.reduce((s, c) => s + c.dollarImpact, 0);
            const critCount = preset.clauses.filter((c) => c.severity === "critical").length;

            return (
              <button
                key={preset.id}
                type="button"
                onClick={() => onSelectDocument(preset)}
                className="group flex cursor-pointer flex-col justify-between rounded-2xl border border-white/[0.08] bg-[#131518] p-5 text-left transition-all duration-200 hover:-translate-y-0.5 hover:border-[#F97316]/45 hover:bg-[#171A1F] hover:shadow-[0_14px_40px_rgba(0,0,0,0.45)]"
              >
                <div>
                  <div className="flex items-center justify-between gap-2">
                    <span className="font-mono text-[10px] uppercase tracking-[0.15em] text-[#9CA0AA]">
                      {meta.tag}
                    </span>
                    <span
                      className={`rounded border px-1.5 py-0.5 font-mono text-[10px] font-bold ${meta.gradeColor}`}
                    >
                      RISK {preset.risk.overall} · GRADE {preset.risk.grade}
                    </span>
                  </div>

                  <h2 className="mt-3 font-serif text-2xl leading-snug text-[#F5F4F0] group-hover:text-white">
                    {preset.title}
                  </h2>
                  <p className="mt-1 font-mono text-xs text-[#8B909B]">{preset.subtitle}</p>

                  <p className="mt-3 text-xs leading-relaxed text-[#B4B8C2]">{meta.traps}</p>
                </div>

                <div className="mt-5 flex items-center justify-between border-t border-white/[0.07] pt-3.5">
                  <div className="flex items-center gap-3 font-mono text-xs">
                    <span className="text-[#FCA5A5]">
                      ${totalRisk.toLocaleString("en-US")} at risk
                    </span>
                    <span className="text-[#6B707B]">·</span>
                    <span className="text-[#FB923C]">{critCount} critical</span>
                  </div>
                  <span className="inline-flex items-center gap-1 font-mono text-xs font-medium text-[#F5F4F0] transition-transform group-hover:translate-x-0.5 group-hover:text-[#F97316]">
                    Audit
                    <ArrowUpRight className="h-3.5 w-3.5" />
                  </span>
                </div>
              </button>
            );
          })}
        </div>
      </div>

      {/* Paste or Upload Any Contract */}
      <div className="mt-8 rounded-2xl border border-white/[0.08] bg-[#131518] p-6">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-2.5">
            <FileText className="h-4 w-4 text-[#F97316]" />
            <h3 className="font-serif text-xl text-[#F5F4F0]">
              Or paste / drop any real contract
            </h3>
          </div>

          <div className="flex items-center gap-2">
            <input
              ref={fileInputRef}
              type="file"
              accept=".txt,.md,text/plain,text/markdown"
              className="hidden"
              onChange={(e) => {
                const f = e.target.files?.[0];
                if (f) void handleFile(f);
              }}
            />
            <button
              type="button"
              onClick={() => fileInputRef.current?.click()}
              className="inline-flex cursor-pointer items-center gap-1.5 rounded-lg border border-white/12 bg-[#1A1D21] px-3 py-1.5 text-xs font-medium text-[#D8D6CF] transition-colors hover:border-white/25 hover:text-[#F5F4F0]"
            >
              <Upload className="h-3.5 w-3.5" />
              Upload .txt / .md
            </button>
          </div>
        </div>

        <div
          onDragOver={(e) => {
            e.preventDefault();
            setDragActive(true);
          }}
          onDragLeave={() => setDragActive(false)}
          onDrop={(e) => {
            e.preventDefault();
            setDragActive(false);
            const f = e.dataTransfer.files?.[0];
            if (f) void handleFile(f);
          }}
          className={`mt-4 rounded-xl border transition-colors ${
            dragActive
              ? "border-[#F97316] bg-[#F97316]/[0.06]"
              : "border-white/[0.08] bg-[#0B0C0E]"
          }`}
        >
          <textarea
            rows={5}
            value={pastedText}
            onChange={(e) => {
              setPastedText(e.target.value);
              if (!e.target.value) setFileName(undefined);
            }}
            placeholder="Paste any lease, job offer, NDA, consulting MSA, or SaaS order form here — Fineprint's clause engine extracts financial traps, builds a live OpenUI Risk Radar, and drafts calibrated redlines..."
            className="w-full resize-y bg-transparent p-4 font-mono text-xs leading-relaxed text-[#E5E4DE] placeholder:text-[#5F6470] focus:outline-none"
          />
        </div>

        {error ? (
          <div className="mt-3 flex items-center gap-2 text-xs text-[#FCA5A5]">
            <ShieldAlert className="h-3.5 w-3.5" />
            <span>{error}</span>
          </div>
        ) : null}

        <div className="mt-4 flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-2 font-mono text-[11px] text-[#7D828E]">
            <Sparkles className="h-3.5 w-3.5 text-[#10B981]" />
            <span>
              {fileName
                ? `Loaded ${fileName} (${pastedText.length.toLocaleString("en-US")} chars)`
                : "Runs locally via heuristic parser or live via BYOK OpenUI / OpenAI / Nebius / Anthropic"}
            </span>
          </div>

          <button
            type="button"
            onClick={handleAnalyzeCustom}
            className="inline-flex cursor-pointer items-center gap-2 rounded-lg bg-[#F97316] px-4 py-2 text-xs font-semibold text-[#0B0C0E] shadow-[0_0_24px_rgba(249,115,22,0.25)] transition-all hover:bg-[#FB923C]"
          >
            <Flame className="h-3.5 w-3.5" />
            Analyze Contract &amp; Stream OpenUI
          </button>
        </div>
      </div>
    </div>
  );
}
