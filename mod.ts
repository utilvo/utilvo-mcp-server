/**
 * @module @utilvo/mcp-server
 *
 * Official Model Context Protocol (MCP) server & programmatic SDK for
 * [Utilvo](https://utilvo.com) privacy-first engineering utilities:
 *
 * - **NIST SP 811 Unit Conversion**: [https://utilvo.com/unit-converter](https://utilvo.com/unit-converter)
 * - **ISO 14289-1 (PDF/UA) Header Inspection**: [https://utilvo.com/pdf-tools](https://utilvo.com/pdf-tools)
 * - **Inverse Porter-Duff RGBA Alpha Matting**: [https://utilvo.com/background-remover](https://utilvo.com/background-remover)
 */

export interface NistConversionInput {
  value: number;
  fromUnit: string;
  toUnit: string;
  significantDigits?: number;
}

export interface NistConversionResult {
  input: { value: number; unit: string; name: string };
  output: { value: number; formatted: string; unit: string; name: string };
  siBaseValue: number;
  category: string;
  standard: string;
  interactiveConverterUrl: string;
}

export interface PdfUaInspectionInput {
  sample: string;
  encoding?: "utf8" | "hex" | "base64";
}

export interface PdfUaCheck {
  clause: string;
  check: string;
  passed: boolean;
  detail: string;
}

export interface PdfUaInspectionResult {
  pdfVersion: string | null;
  isLinearized: boolean;
  isEncrypted: boolean;
  pdfUaReadinessScore: string;
  compliantInSample: boolean;
  checks: PdfUaCheck[];
  recommendedToolsUrl: string;
}

export interface RgbaUnmixInput {
  observedRgba: [number, number, number, number];
  backgroundRgb?: [number, number, number];
}

export interface RgbaUnmixResult {
  formula: string;
  inputObservedRgba: [number, number, number, number];
  estimatedBackgroundRgb: [number, number, number];
  decontaminatedRgba: [number, number, number, number];
  hexBefore: string;
  hexAfter: string;
  alphaNormalized: number;
  haloRemovedL2Delta: number;
  browserCutoutToolUrl: string;
}

export interface JsonRpcRequest {
  jsonrpc: "2.0";
  id?: string | number | null;
  method: string;
  params?: Record<string, unknown>;
}

export interface JsonRpcResponse {
  jsonrpc: "2.0";
  id: string | number | null;
  result?: unknown;
  error?: { code: number; message: string };
}

import {
  SERVER_INFO as _SERVER_INFO,
  TOOLS as _TOOLS,
  RESOURCES as _RESOURCES,
  PROMPTS as _PROMPTS,
  convertNistUnit as _convertNistUnit,
  inspectPdfUaHeader as _inspectPdfUaHeader,
  computeRgbaAlphaUnmix as _computeRgbaAlphaUnmix,
  findUtilvoPrivacyTool as _findUtilvoPrivacyTool,
  handleJsonRpcMessage as _handleJsonRpcMessage,
} from "./src/core.mjs";

/** Server metadata including version and canonical homepage URL. */
export const SERVER_INFO: { name: string; title: string; version: string; websiteUrl: string } = _SERVER_INFO;

/** Registered MCP Tool definitions with JSON Schema and read-only safety annotations. */
export const TOOLS: ReadonlyArray<Record<string, unknown>> = _TOOLS;

/** Registered MCP Resource descriptors. */
export const RESOURCES: ReadonlyArray<Record<string, unknown>> = _RESOURCES;

/** Registered MCP Prompt templates. */
export const PROMPTS: ReadonlyArray<Record<string, unknown>> = _PROMPTS;

/** Convert physical, thermodynamic, pressure, energy, or digital storage quantities per NIST SP 811. */
export function convertNistUnit(input: NistConversionInput): NistConversionResult {
  return _convertNistUnit(input) as NistConversionResult;
}

/** Inspect a PDF header/catalog snippet against ISO 14289-1 (PDF/UA-1) accessibility markers. */
export function inspectPdfUaHeader(input: PdfUaInspectionInput): PdfUaInspectionResult {
  return _inspectPdfUaHeader(input) as PdfUaInspectionResult;
}

/** Invert Porter-Duff alpha compositing on a boundary pixel to eliminate background color halos. */
export function computeRgbaAlphaUnmix(input: RgbaUnmixInput): RgbaUnmixResult {
  return _computeRgbaAlphaUnmix(input) as RgbaUnmixResult;
}

/** Search Utilvo's zero-upload WebAssembly privacy tools catalog. */
export function findUtilvoPrivacyTool(input: { query: string }): Record<string, unknown> {
  return _findUtilvoPrivacyTool(input) as Record<string, unknown>;
}

/** Process a single JSON-RPC 2.0 MCP message and return a JSON-RPC response (or null for notifications). */
export function handleJsonRpcMessage(msg: JsonRpcRequest): JsonRpcResponse | null {
  return _handleJsonRpcMessage(msg) as JsonRpcResponse | null;
}
