// The free tool's one request: pasted text in, a quiz or flashcards out, checked against the
// schema generated from the MindAI contract (npm run contracts:tools).
import { z } from "zod";
import { tunnelHeaders } from "@kit/lib/tunnel-headers";
import { toolGenerateControllerGenerateResponse } from "@site/api/tools/fluxo-tools.zod";

export type GeneratedTool = z.infer<typeof toolGenerateControllerGenerateResponse>;
export type ToolKind = GeneratedTool["kind"];

export type GenerateRequest = {
  text: string;
  kind: ToolKind;
  locale: string;
  appLocale: string;
  page: string;
  turnstileToken: string;
};

// What the widget shows for a refusal; the backend's `code` decides it.
export type ToolFailure = "tooShort" | "tooLong" | "limit" | "busy" | "unavailable" | "off" | "captcha" | "network" | "generic";

const FAILURES: Record<string, ToolFailure> = {
  "fluxo_tools.text_too_short": "tooShort",
  "fluxo_tools.text_too_long": "tooLong",
  "fluxo_tools.limit": "limit",
  "fluxo_tools.busy": "busy",
  "fluxo_tools.ai_unavailable": "unavailable",
  "fluxo_tools.feature_off": "off",
  "turnstile.token_missing": "captcha",
  "turnstile.verification_failed": "captcha",
};

const errorBodySchema = z.object({ code: z.string() });

export class ToolRequestError extends Error {
  constructor(readonly failure: ToolFailure) {
    super(`fluxo tool request failed: ${failure}`);
    this.name = "ToolRequestError";
  }
}

const failureOf = async (response: Response): Promise<ToolFailure> => {
  const body = errorBodySchema.safeParse(await response.json().catch(() => null));
  if (body.success) return FAILURES[body.data.code] ?? "generic";
  if (response.status === 429) return "limit";
  return "generic";
};

export const generateTool = async (apiBase: string, request: GenerateRequest): Promise<GeneratedTool> => {
  const url = `${apiBase.replace(/\/+$/, "")}/public/fluxo/tools/generate`;
  const response = await fetch(url, {
    method: "POST",
    headers: { "Content-Type": "application/json", Accept: "application/json", ...tunnelHeaders(url) },
    body: JSON.stringify(request),
  }).catch(() => null);
  if (!response) throw new ToolRequestError("network");
  if (!response.ok) throw new ToolRequestError(await failureOf(response));
  const parsed = toolGenerateControllerGenerateResponse.safeParse(await response.json().catch(() => null));
  if (!parsed.success) throw new ToolRequestError("generic");
  return parsed.data;
};
