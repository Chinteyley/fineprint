"use client";

import React from "react";
import type { OpenUIError, ParseResult } from "@openuidev/react-lang";
import { CheckCircle2, Code2, Radio, X } from "lucide-react";

interface OpenUIInspectorProps {
  open: boolean;
  onClose: () => void;
  source: string;
  isStreaming: boolean;
  engineLabel: string;
  parseResult: ParseResult | null;
  errors: OpenUIError[];
  liveState: Record<string, unknown>;
}

function highlightLine(line: string): React.ReactNode {
  const eqIdx = line.indexOf("=");
  if (eqIdx > 0) {
    const lhs = line.slice(0, eqIdx).trim();
    const rhs = line.slice(eqIdx + 1);
    const isStateVar = lhs.startsWith("$");
    return (
      <>
        <span className={isStateVar ? "text-[#38BDF8]" : "text-[#FDBA74]"}>{lhs}</span>
        <span className="text-[#6B707B]"> =</span>
        <span className="text-[#D8D6CF]">
          {rhs.split(/(@[A-Za-z]+|\$[A-Za-z0-9_]+|\b(?:Query|Mutation|Action|Workspace|RiskRadar|ExposureStrip|FilterBar|ClauseCard|RedlineDiff|LeverageDial|ScenarioControls|ScenarioChart|CounterEmail|ActionDock|Stack|Button|Table|Col|Callout)\b)/g).map((part, idx) => {
            if (part.startsWith("@")) {
              return (
                <span key={idx} className="text-[#6EE7B7]">
                  {part}
                </span>
              );
            }
            if (part.startsWith("$")) {
              return (
                <span key={idx} className="text-[#38BDF8]">
                  {part}
                </span>
              );
            }
            if (/^[A-Z]/.test(part)) {
              return (
                <span key={idx} className="text-[#FB923C]">
                  {part}
                </span>
              );
            }
            return <React.Fragment key={idx}>{part}</React.Fragment>;
          })}
        </span>
      </>
    );
  }
  return <span className="text-[#C6C9D1]">{line}</span>;
}

export function OpenUIInspector({
  open,
  onClose,
  source,
  isStreaming,
  engineLabel,
  parseResult,
  errors,
  liveState,
}: OpenUIInspectorProps) {
  if (!open) return null;

  const lines = source ? source.split("\n") : [];
  const stateEntries = Object.entries(liveState).filter(([k]) => k.startsWith("$"));

  return (
    <aside
      className="fixed bottom-0 right-0 top-0 z-40 flex w-full max-w-xl flex-col border-l border-white/[0.1] bg-[#0D0F12]/96 shadow-[-20px_0_60px_rgba(0,0,0,0.65)] backdrop-blur-xl"
      aria-label="Live OpenUI Lang 1.0 Inspector"
    >
      <div className="flex items-center justify-between border-b border-white/[0.08] px-5 py-4">
        <div className="flex items-center gap-2.5">
          <Code2 className="h-4 w-4 text-[#F97316]" />
          <div>
            <h2 className="font-mono text-xs font-semibold uppercase tracking-[0.14em] text-[#F5F4F0]">
              Live OpenUI Lang 1.0 Stream
            </h2>
            <p className="font-mono text-[11px] text-[#8B909B]">{engineLabel}</p>
          </div>
        </div>

        <button
          type="button"
          onClick={onClose}
          aria-label="Close OpenUI inspector"
          className="cursor-pointer rounded-lg border border-white/10 p-1.5 text-[#9CA0AA] hover:border-white/25 hover:text-[#F5F4F0]"
        >
          <X className="h-4 w-4" />
        </button>
      </div>

      {/* Telemetry Strip */}
      <div className="grid grid-cols-3 gap-2 border-b border-white/[0.07] bg-[#131518] px-5 py-3 font-mono text-[11px]">
        <div className="flex items-center gap-1.5">
          {isStreaming ? (
            <>
              <Radio className="h-3.5 w-3.5 animate-pulse text-[#F97316]" />
              <span className="text-[#FDBA74]">Streaming SSE</span>
            </>
          ) : (
            <>
              <CheckCircle2 className="h-3.5 w-3.5 text-[#10B981]" />
              <span className="text-[#6EE7B7]">
                {errors.length === 0 ? "0 Parser Errors" : `${errors.length} Errors`}
              </span>
            </>
          )}
        </div>
        <div className="text-center text-[#B4B8C2]">
          {parseResult?.meta.statementCount ?? lines.length} statements
        </div>
        <div className="text-right text-[#9CA0AA]">
          {parseResult?.queryStatements.length ?? 0}Q · {parseResult?.mutationStatements.length ?? 0}M
        </div>
      </div>

      {/* Reactive $state snapshot */}
      {stateEntries.length > 0 ? (
        <div className="border-b border-white/[0.07] bg-[#101216] px-5 py-3">
          <div className="mb-1.5 font-mono text-[10px] uppercase tracking-[0.14em] text-[#7D828E]">
            Live Reactive $State Bindings
          </div>
          <div className="flex flex-wrap gap-1.5">
            {stateEntries.map(([key, val]) => (
              <span
                key={key}
                className="rounded border border-[#38BDF8]/25 bg-[#38BDF8]/10 px-2 py-0.5 font-mono text-[11px] text-[#7DD3FC]"
              >
                {key} = {JSON.stringify(val)}
              </span>
            ))}
          </div>
        </div>
      ) : null}

      {/* Raw OpenUI Lang Program */}
      <div className="flex-1 overflow-auto p-4 font-mono text-[11px] leading-6">
        {lines.map((line, i) => (
          <div key={i} className="flex gap-3 hover:bg-white/[0.03]">
            <span className="w-6 shrink-0 select-none text-right text-[#525866]">{i + 1}</span>
            <span className="break-all">{highlightLine(line)}</span>
          </div>
        ))}
      </div>
    </aside>
  );
}
