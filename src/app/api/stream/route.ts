import { generateSystemPrompt } from "@openuidev/lang-core";
import OpenAI from "openai";
import { analyzeCustomContract } from "@/lib/analyzer";
import { generateProgramForView } from "@/lib/openui-programs";
import { FINEPRINT_TOOL_SPECS, getFineprintLibrarySpec } from "@/lib/openui-schemas";
import { getPresetById } from "@/lib/presets";
import type { ContractDocument, LLMProvider, ToneMode, ViewMode } from "@/lib/types";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

interface StreamRequestBody {
  docId?: string;
  document?: ContractDocument;
  rawText?: string;
  fileName?: string;
  view?: ViewMode;
  tone?: ToneMode;
  focusClauseId?: string;
  prompt?: string;
  llm?: {
    enabled?: boolean;
    provider?: LLMProvider;
    apiKey?: string;
    model?: string;
    baseUrl?: string;
  };
}

function resolveDocument(body: StreamRequestBody): ContractDocument {
  if (body.document && Array.isArray(body.document.clauses)) {
    return body.document;
  }
  if (body.rawText && body.rawText.trim().length > 10) {
    return analyzeCustomContract(body.rawText, body.fileName);
  }
  if (body.docId) {
    const preset = getPresetById(body.docId);
    if (preset) return preset;
  }
  return getPresetById("nyc-lease")!;
}

function buildSystemPrompt(doc: ContractDocument, view: ViewMode): string {
  const exampleProgram = generateProgramForView(doc, view);
  return generateSystemPrompt({
    library: getFineprintLibrarySpec(),
    promptOptions: {
      tools: FINEPRINT_TOOL_SPECS,
      toolCalls: true,
      bindings: true,
      preamble:
        "You are Fineprint, a zero-chat contract negotiation interface. Output ONLY valid OpenUI Lang 1.0 statements with Workspace as root. Never output chat prose or markdown fences. Every interactive control must use real $bindings, @Set, @FormatUSD, @CalcSavings, @RiskLabel, @ToggleClause, @SwitchView, @CopyToClipboard, @DownloadRedline, Query(\"get_document_state\", ...), and Mutation(\"toggle_clause_stance\", ...).",
      toolExamples: [exampleProgram],
      additionalRules: [
        "Output raw OpenUI Lang 1.0 ONLY. Do NOT wrap output in ``` fences or add commentary.",
        "Always include an ActionDock with one-tap screen transition buttons at the bottom of Workspace.",
      ],
    },
  });
}

function resolveLiveLLM(req: Request, body: StreamRequestBody) {
  const headerKey = req.headers.get("x-fineprint-api-key")?.trim();
  const headerProvider = req.headers.get("x-fineprint-provider")?.trim() as LLMProvider | undefined;
  const headerModel = req.headers.get("x-fineprint-model")?.trim();
  const headerBaseUrl = req.headers.get("x-fineprint-base-url")?.trim();

  if (body.llm?.enabled || headerKey) {
    const provider: LLMProvider = body.llm?.provider ?? headerProvider ?? "openai";
    const apiKey =
      body.llm?.apiKey?.trim() ||
      headerKey ||
      (provider === "openui"
        ? process.env.THESYS_API_KEY
        : provider === "nebius"
          ? process.env.NEBIUS_API_KEY
          : provider === "anthropic"
            ? process.env.ANTHROPIC_API_KEY
            : process.env.OPENAI_API_KEY) ||
      "";
    if (!apiKey) return null;

    const defaultModels: Record<LLMProvider, string> = {
      openui: "c1/openai/gpt-4.1/v-20250617",
      openai: "gpt-4.1-mini",
      nebius: "meta-llama/Llama-3.3-70B-Instruct",
      anthropic: "claude-sonnet-4-20250514",
    };

    const defaultBaseUrls: Record<LLMProvider, string | undefined> = {
      openui: "https://api.thesys.dev/v1/embed",
      openai: undefined,
      nebius: "https://api.studio.nebius.com/v1",
      anthropic: "https://api.anthropic.com/v1/messages",
    };

    return {
      provider,
      apiKey,
      model: body.llm?.model?.trim() || headerModel || defaultModels[provider],
      baseUrl: body.llm?.baseUrl?.trim() || headerBaseUrl || defaultBaseUrls[provider],
    };
  }
  return null;
}

// Instant mode paces its slices; raise it (e.g. 55) to stream at roughly real-LLM speed for demos.
const INSTANT_CHUNK_DELAY_MS = Number(process.env.FINEPRINT_CHUNK_DELAY_MS ?? 8);

function sseLine(payload: Record<string, unknown>): Uint8Array {
  return new TextEncoder().encode(`data: ${JSON.stringify(payload)}\n\n`);
}

async function streamInstantProgram(
  controller: ReadableStreamDefaultController<Uint8Array>,
  program: string,
  meta: Record<string, unknown>
) {
  controller.enqueue(sseLine({ type: "meta", ...meta }));

  const lines = program.split("\n");
  for (let i = 0; i < lines.length; i++) {
    const line = lines[i] + (i < lines.length - 1 ? "\n" : "");
    // Emit in crisp slices so streaming progressive render & inspector feel tactile and responsive
    const step = Math.max(48, Math.ceil(line.length / 3));
    for (let offset = 0; offset < line.length; offset += step) {
      const chunk = line.slice(offset, offset + step);
      controller.enqueue(sseLine({ type: "chunk", text: chunk }));
      await new Promise((r) => setTimeout(r, INSTANT_CHUNK_DELAY_MS));
    }
  }
  controller.enqueue(sseLine({ type: "done" }));
}

async function streamAnthropic(
  controller: ReadableStreamDefaultController<Uint8Array>,
  apiKey: string,
  model: string,
  systemPrompt: string,
  userMessage: string
) {
  const res = await fetch("https://api.anthropic.com/v1/messages", {
    method: "POST",
    headers: {
      "content-type": "application/json",
      "x-api-key": apiKey,
      "anthropic-version": "2023-06-01",
    },
    body: JSON.stringify({
      model,
      max_tokens: 4096,
      stream: true,
      system: systemPrompt,
      messages: [{ role: "user", content: userMessage }],
    }),
  });

  if (!res.ok || !res.body) {
    throw new Error(`Anthropic API returned ${res.status}`);
  }

  const reader = res.body.getReader();
  const decoder = new TextDecoder();
  let buffer = "";

  while (true) {
    const { done, value } = await reader.read();
    if (done) break;
    buffer += decoder.decode(value, { stream: true });
    const parts = buffer.split("\n\n");
    buffer = parts.pop() ?? "";
    for (const part of parts) {
      const dataLine = part
        .split("\n")
        .find((l) => l.startsWith("data:"))
        ?.slice(5)
        .trim();
      if (!dataLine || dataLine === "[DONE]") continue;
      try {
        const parsed = JSON.parse(dataLine) as {
          type?: string;
          delta?: { type?: string; text?: string };
        };
        if (parsed.type === "content_block_delta" && parsed.delta?.text) {
          controller.enqueue(sseLine({ type: "chunk", text: parsed.delta.text }));
        }
      } catch {
        // Ignore partial non-JSON SSE keepalives
      }
    }
  }
}

export async function POST(req: Request) {
  let body: StreamRequestBody = {};
  try {
    body = (await req.json()) as StreamRequestBody;
  } catch {
    body = {};
  }

  const doc = resolveDocument(body);
  const view: ViewMode = body.view ?? "triage";
  const tone: ToneMode = body.tone ?? "balanced";
  const instantProgram = generateProgramForView(doc, view, {
    tone,
    focusClauseId: body.focusClauseId,
    prompt: body.prompt,
  });
  const liveLlm = resolveLiveLLM(req, body);

  const stream = new ReadableStream<Uint8Array>({
    async start(controller) {
      if (!liveLlm) {
        await streamInstantProgram(controller, instantProgram, {
          mode: "instant",
          engine: "Fineprint OpenUI Lang 1.0 Streaming Engine",
          view,
          docId: doc.id,
        });
        controller.close();
        return;
      }

      const systemPrompt = buildSystemPrompt(doc, view);
      const userMessage = [
        `Generate the OpenUI Lang 1.0 screen for view="${view}" (tone="${tone}") for this contract:`,
        `Title: ${doc.title}`,
        `Counterparty: ${doc.counterparty} (${doc.counterpartyEmail})`,
        `Contract Value: ${doc.contractValueLabel}`,
        body.focusClauseId ? `Focused Clause ID: ${body.focusClauseId}` : "",
        body.prompt ? `User Request: ${body.prompt}` : "",
        `Contract Text:\n${doc.rawText.slice(0, 4500)}`,
      ]
        .filter(Boolean)
        .join("\n");

      try {
        controller.enqueue(
          sseLine({
            type: "meta",
            mode: "live-llm",
            engine: `${liveLlm.provider} · ${liveLlm.model}`,
            view,
            docId: doc.id,
          })
        );

        if (liveLlm.provider === "anthropic") {
          await streamAnthropic(controller, liveLlm.apiKey, liveLlm.model, systemPrompt, userMessage);
        } else {
          const client = new OpenAI({
            apiKey: liveLlm.apiKey,
            baseURL: liveLlm.baseUrl,
          });
          const completion = await client.chat.completions.create({
            model: liveLlm.model,
            stream: true,
            temperature: 0.2,
            messages: [
              { role: "system", content: systemPrompt },
              { role: "user", content: userMessage },
            ],
          });

          for await (const part of completion) {
            const delta = part.choices[0]?.delta?.content;
            if (delta) {
              controller.enqueue(sseLine({ type: "chunk", text: delta }));
            }
          }
        }
        controller.enqueue(sseLine({ type: "done" }));
      } catch (err) {
        const message = err instanceof Error ? err.message : "Live LLM stream failed";
        controller.enqueue(
          sseLine({
            type: "reset",
            reason: `Live LLM (${liveLlm.provider}) error: ${message}. Seamlessly fell back to Instant OpenUI Lang 1.0 stream.`,
          })
        );
        await streamInstantProgram(controller, instantProgram, {
          mode: "instant-fallback",
          engine: "Fineprint Instant Fallback",
          view,
          docId: doc.id,
        });
      } finally {
        controller.close();
      }
    },
  });

  return new Response(stream, {
    headers: {
      "Content-Type": "text/event-stream; charset=utf-8",
      "Cache-Control": "no-cache, no-transform",
      Connection: "keep-alive",
    },
  });
}
