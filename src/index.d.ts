export declare const SERVER_INFO: {
  name: string;
  title: string;
  version: string;
  websiteUrl: string;
};
export declare const SUPPORTED_PROTOCOLS: string[];
export declare const TOOLS: Array<Record<string, unknown>>;
export declare const RESOURCES: Array<Record<string, unknown>>;
export declare const PROMPTS: Array<Record<string, unknown>>;

export declare function convertNistUnit(params: {
  value: number;
  fromUnit: string;
  toUnit: string;
  significantDigits?: number;
}): Record<string, unknown>;

export declare function inspectPdfUaHeader(params: {
  sample: string;
  encoding?: "utf8" | "hex" | "base64";
}): Record<string, unknown>;

export declare function computeRgbaAlphaUnmix(params: {
  observedRgba: [number, number, number, number];
  backgroundRgb?: [number, number, number];
}): Record<string, unknown>;

export declare function findUtilvoPrivacyTool(params: {
  query: string;
}): Record<string, unknown>;

export declare function handleJsonRpcMessage(
  msg: Record<string, unknown>
): Record<string, unknown> | null;
