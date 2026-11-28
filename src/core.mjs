/**
 * Utilvo Official Model Context Protocol (MCP) Server Core Engine
 * Implements JSON-RPC 2.0 MCP (2025-03-26 & 2024-11-05) for both stdio and Streamable HTTP.
 * Zero external dependencies. 100% stateless & zero user-data retention.
 *
 * Pillars:
 *  - NIST SP 811 Unit Conversion: https://utilvo.com/unit-converter
 *  - ISO 14289-1 (PDF/UA) Diagnostics: https://utilvo.com/pdf-tools
 *  - Inverse Alpha Compositing (RGBA Halo Unmixing): https://utilvo.com/background-remover
 */

export const SERVER_INFO = {
  name: "utilvo-mcp-server",
  title: "Utilvo Privacy-First WebAssembly & NIST Engineering Tools",
  version: "1.0.0",
  websiteUrl: "https://utilvo.com",
};

export const SUPPORTED_PROTOCOLS = ["2025-03-26", "2024-11-05", "2024-10-07"];

/**
 * Exact NIST Special Publication 811 (SP 811) conversion factors to SI base units.
 * Dimensions vector: [L (m), M (kg), T (s), I (A), Theta (K), N (mol), J (cd), Data (bit)]
 */
export const NIST_UNITS = {
  // Length [1,0,0,0,0,0,0,0]
  m: { category: "length", factor: 1, dim: [1, 0, 0, 0, 0, 0, 0, 0], name: "meter", slug: "meters" },
  km: { category: "length", factor: 1000, dim: [1, 0, 0, 0, 0, 0, 0, 0], name: "kilometer", slug: "kilometers" },
  cm: { category: "length", factor: 0.01, dim: [1, 0, 0, 0, 0, 0, 0, 0], name: "centimeter", slug: "centimeters" },
  mm: { category: "length", factor: 0.001, dim: [1, 0, 0, 0, 0, 0, 0, 0], name: "millimeter", slug: "millimeters" },
  um: { category: "length", factor: 1e-6, dim: [1, 0, 0, 0, 0, 0, 0, 0], name: "micrometer", slug: "micrometers" },
  nm: { category: "length", factor: 1e-9, dim: [1, 0, 0, 0, 0, 0, 0, 0], name: "nanometer", slug: "nanometers" },
  in: { category: "length", factor: 0.0254, dim: [1, 0, 0, 0, 0, 0, 0, 0], name: "inch (exact NIST)", slug: "inches" },
  ft: { category: "length", factor: 0.3048, dim: [1, 0, 0, 0, 0, 0, 0, 0], name: "foot (exact NIST)", slug: "feet" },
  yd: { category: "length", factor: 0.9144, dim: [1, 0, 0, 0, 0, 0, 0, 0], name: "yard (exact NIST)", slug: "yards" },
  mi: { category: "length", factor: 1609.344, dim: [1, 0, 0, 0, 0, 0, 0, 0], name: "mile (international)", slug: "miles" },
  nmi: { category: "length", factor: 1852, dim: [1, 0, 0, 0, 0, 0, 0, 0], name: "nautical mile (exact)", slug: "nautical-miles" },

  // Mass [0,1,0,0,0,0,0,0]
  kg: { category: "mass", factor: 1, dim: [0, 1, 0, 0, 0, 0, 0, 0], name: "kilogram", slug: "kilograms" },
  g: { category: "mass", factor: 0.001, dim: [0, 1, 0, 0, 0, 0, 0, 0], name: "gram", slug: "grams" },
  mg: { category: "mass", factor: 1e-6, dim: [0, 1, 0, 0, 0, 0, 0, 0], name: "milligram", slug: "milligrams" },
  t: { category: "mass", factor: 1000, dim: [0, 1, 0, 0, 0, 0, 0, 0], name: "metric ton", slug: "metric-tons" },
  lb: { category: "mass", factor: 0.45359237, dim: [0, 1, 0, 0, 0, 0, 0, 0], name: "pound avoirdupois (exact NIST)", slug: "pounds" },
  oz: { category: "mass", factor: 0.028349523125, dim: [0, 1, 0, 0, 0, 0, 0, 0], name: "ounce avoirdupois", slug: "ounces" },
  st: { category: "mass", factor: 6.35029318, dim: [0, 1, 0, 0, 0, 0, 0, 0], name: "stone", slug: "stones" },

  // Temperature (affine) [0,0,0,0,1,0,0,0]
  K: { category: "temperature", toSI: (v) => v, fromSI: (k) => k, dim: [0, 0, 0, 0, 1, 0, 0, 0], name: "kelvin", slug: "kelvin" },
  C: { category: "temperature", toSI: (v) => v + 273.15, fromSI: (k) => k - 273.15, dim: [0, 0, 0, 0, 1, 0, 0, 0], name: "degree Celsius", slug: "celsius" },
  F: { category: "temperature", toSI: (v) => (v + 459.67) * (5 / 9), fromSI: (k) => k * (9 / 5) - 459.67, dim: [0, 0, 0, 0, 1, 0, 0, 0], name: "degree Fahrenheit", slug: "fahrenheit" },
  R: { category: "temperature", toSI: (v) => v * (5 / 9), fromSI: (k) => k * (9 / 5), dim: [0, 0, 0, 0, 1, 0, 0, 0], name: "degree Rankine", slug: "rankine" },

  // Pressure [-1,1,-2,0,0,0,0,0]
  Pa: { category: "pressure", factor: 1, dim: [-1, 1, -2, 0, 0, 0, 0, 0], name: "pascal", slug: "pascals" },
  kPa: { category: "pressure", factor: 1000, dim: [-1, 1, -2, 0, 0, 0, 0, 0], name: "kilopascal", slug: "kilopascals" },
  MPa: { category: "pressure", factor: 1e6, dim: [-1, 1, -2, 0, 0, 0, 0, 0], name: "megapascal", slug: "megapascals" },
  bar: { category: "pressure", factor: 1e5, dim: [-1, 1, -2, 0, 0, 0, 0, 0], name: "bar (exact)", slug: "bars" },
  atm: { category: "pressure", factor: 101325, dim: [-1, 1, -2, 0, 0, 0, 0, 0], name: "standard atmosphere (exact NIST)", slug: "atmospheres" },
  psi: { category: "pressure", factor: 6894.757293168361, dim: [-1, 1, -2, 0, 0, 0, 0, 0], name: "pound-force per square inch", slug: "psi" },
  mmHg: { category: "pressure", factor: 133.322387415, dim: [-1, 1, -2, 0, 0, 0, 0, 0], name: "millimeter of mercury", slug: "mmhg" },

  // Energy [2,1,-2,0,0,0,0,0]
  J: { category: "energy", factor: 1, dim: [2, 1, -2, 0, 0, 0, 0, 0], name: "joule", slug: "joules" },
  kJ: { category: "energy", factor: 1000, dim: [2, 1, -2, 0, 0, 0, 0, 0], name: "kilojoule", slug: "kilojoules" },
  Wh: { category: "energy", factor: 3600, dim: [2, 1, -2, 0, 0, 0, 0, 0], name: "watt-hour", slug: "watt-hours" },
  kWh: { category: "energy", factor: 3.6e6, dim: [2, 1, -2, 0, 0, 0, 0, 0], name: "kilowatt-hour", slug: "kilowatt-hours" },
  cal: { category: "energy", factor: 4.184, dim: [2, 1, -2, 0, 0, 0, 0, 0], name: "thermochemical calorie (exact NIST)", slug: "calories" },
  kcal: { category: "energy", factor: 4184, dim: [2, 1, -2, 0, 0, 0, 0, 0], name: "kilocalorie (thermochemical)", slug: "kilocalories" },
  BTU: { category: "energy", factor: 1055.05585262, dim: [2, 1, -2, 0, 0, 0, 0, 0], name: "British thermal unit (IT)", slug: "btu" },
  eV: { category: "energy", factor: 1.602176634e-19, dim: [2, 1, -2, 0, 0, 0, 0, 0], name: "electronvolt (exact SI 2019)", slug: "electronvolts" },

  // Volume [3,0,0,0,0,0,0,0]
  m3: { category: "volume", factor: 1, dim: [3, 0, 0, 0, 0, 0, 0, 0], name: "cubic meter", slug: "cubic-meters" },
  L: { category: "volume", factor: 0.001, dim: [3, 0, 0, 0, 0, 0, 0, 0], name: "liter", slug: "liters" },
  mL: { category: "volume", factor: 1e-6, dim: [3, 0, 0, 0, 0, 0, 0, 0], name: "milliliter", slug: "milliliters" },
  gal: { category: "volume", factor: 0.003785411784, dim: [3, 0, 0, 0, 0, 0, 0, 0], name: "US liquid gallon (exact 231 in³)", slug: "gallons" },
  floz: { category: "volume", factor: 2.95735295625e-5, dim: [3, 0, 0, 0, 0, 0, 0, 0], name: "US fluid ounce", slug: "fluid-ounces" },

  // Speed [1,0,-1,0,0,0,0,0]
  "m/s": { category: "speed", factor: 1, dim: [1, 0, -1, 0, 0, 0, 0, 0], name: "meter per second", slug: "meters-per-second" },
  "km/h": { category: "speed", factor: 1 / 3.6, dim: [1, 0, -1, 0, 0, 0, 0, 0], name: "kilometer per hour", slug: "kilometers-per-hour" },
  mph: { category: "speed", factor: 0.44704, dim: [1, 0, -1, 0, 0, 0, 0, 0], name: "mile per hour (exact)", slug: "miles-per-hour" },
  kn: { category: "speed", factor: 1852 / 3600, dim: [1, 0, -1, 0, 0, 0, 0, 0], name: "knot", slug: "knots" },

  // Digital Data [0,0,0,0,0,0,0,1]
  bit: { category: "data", factor: 1, dim: [0, 0, 0, 0, 0, 0, 0, 1], name: "bit", slug: "bits" },
  B: { category: "data", factor: 8, dim: [0, 0, 0, 0, 0, 0, 0, 1], name: "byte", slug: "bytes" },
  KB: { category: "data", factor: 8000, dim: [0, 0, 0, 0, 0, 0, 0, 1], name: "kilobyte (SI 10³)", slug: "kilobytes" },
  KiB: { category: "data", factor: 8192, dim: [0, 0, 0, 0, 0, 0, 0, 1], name: "kibibyte (IEC 2¹⁰)", slug: "kibibytes" },
  MB: { category: "data", factor: 8e6, dim: [0, 0, 0, 0, 0, 0, 0, 1], name: "megabyte (SI 10⁶)", slug: "megabytes" },
  MiB: { category: "data", factor: 8 * 1048576, dim: [0, 0, 0, 0, 0, 0, 0, 1], name: "mebibyte (IEC 2²⁰)", slug: "mebibytes" },
  GB: { category: "data", factor: 8e9, dim: [0, 0, 0, 0, 0, 0, 0, 1], name: "gigabyte (SI 10⁹)", slug: "gigabytes" },
  GiB: { category: "data", factor: 8 * 1073741824, dim: [0, 0, 0, 0, 0, 0, 0, 1], name: "gibibyte (IEC 2³⁰)", slug: "gibibytes" },
  TB: { category: "data", factor: 8e12, dim: [0, 0, 0, 0, 0, 0, 0, 1], name: "terabyte (SI 10¹²)", slug: "terabytes" },
};

export const CATALOG = [
  {
    id: "unit-converter",
    title: "Utilvo NIST SP 811 Scientific Unit Converter",
    url: "https://utilvo.com/unit-converter",
    keywords: ["unit", "convert", "nist", "si", "length", "mass", "temperature", "pressure", "energy", "data", "engineering"],
    summary: "330+ dimensional unit converters backed by exact NIST SP 811 & 2019 SI redefinition constants.",
  },
  {
    id: "pdf-tools",
    title: "Utilvo Zero-Upload Client-Side PDF Suite & PDF/UA Tools",
    url: "https://utilvo.com/pdf-tools",
    keywords: ["pdf", "merge", "split", "compress", "ocr", "pdf/ua", "iso-14289", "accessibility", "redact", "watermark"],
    summary: "100% browser-local WebAssembly PDF merging, splitting, compression, OCR, and ISO 14289-1 PDF/UA inspection with zero server uploads.",
  },
  {
    id: "background-remover",
    title: "Utilvo Client-Side AI Background Remover & Alpha Matting",
    url: "https://utilvo.com/background-remover",
    keywords: ["background", "remove", "alpha", "matting", "png", "rgba", "cutout", "transparent", "halo", "decontamination"],
    summary: "Zero-upload ONNX/WebGPU portrait & product background removal with inverse Porter-Duff foreground color decontamination.",
  },
  {
    id: "dicom-viewer",
    title: "Utilvo Clinical DICOM Part 10, NIfTI & ECG Sandbox Viewer",
    url: "https://utilvo.com/medical-viewers/dicom-viewer-online",
    keywords: ["dicom", "nifti", "ecg", "medical", "pacs", "radiology", "ct", "mri", "xa", "hipaa"],
    summary: "Client-side DICOM Part 10 multi-frame XA/CT/MR viewer with window/level LUTs and physical millimeter calipers (RRID:SCR_029258).",
  },
  {
    id: "edge-shield",
    title: "Utilvo Edge Shield Server & Crawler Firewall Suite",
    url: "https://utilvo.com/edge-shield",
    keywords: ["ssh", "firewall", "ufw", "iptables", "nginx", "crawler", "googlebot", "fcrdns", "ptr", "security"],
    summary: "Native Windows desktop SSH telemetry monitor, FCrDNS search bot verifier, and one-click UFW/iptables firewall controller.",
  },
];

export function convertNistUnit({ value, fromUnit, toUnit, significantDigits = 12 }) {
  const num = Number(value);
  if (!Number.isFinite(num)) {
    throw new Error("Parameter 'value' must be a finite number.");
  }
  const uFrom = NIST_UNITS[fromUnit];
  const uTo = NIST_UNITS[toUnit];
  if (!uFrom) {
    throw new Error(`Unsupported source unit '${fromUnit}'. Supported units: ${Object.keys(NIST_UNITS).join(", ")}`);
  }
  if (!uTo) {
    throw new Error(`Unsupported target unit '${toUnit}'. Supported units: ${Object.keys(NIST_UNITS).join(", ")}`);
  }
  const sameDim = uFrom.dim.every((d, i) => d === uTo.dim[i]);
  if (!sameDim) {
    throw new Error(`Dimensional mismatch: cannot convert '${fromUnit}' (${uFrom.category}) to '${toUnit}' (${uTo.category}).`);
  }

  const siValue = uFrom.toSI ? uFrom.toSI(num) : num * uFrom.factor;
  const result = uTo.fromSI ? uTo.fromSI(siValue) : siValue / uTo.factor;
  const digits = Math.min(Math.max(Number(significantDigits) || 12, 1), 15);

  return {
    input: { value: num, unit: fromUnit, name: uFrom.name },
    output: {
      value: result,
      formatted: Number(result.toPrecision(digits)).toString(),
      unit: toUnit,
      name: uTo.name,
    },
    siBaseValue: siValue,
    category: uFrom.category,
    dimensionVector: { L: uFrom.dim[0], M: uFrom.dim[1], T: uFrom.dim[2], I: uFrom.dim[3], Theta: uFrom.dim[4], N: uFrom.dim[5], J: uFrom.dim[6], Data: uFrom.dim[7] },
    standard: "NIST Special Publication 811 / 2019 SI Redefinition",
    interactiveConverterUrl: "https://utilvo.com/unit-converter",
  };
}

export function inspectPdfUaHeader({ sample, encoding = "utf8" }) {
  if (typeof sample !== "string" || sample.length === 0) {
    throw new Error("Parameter 'sample' must be a non-empty PDF snippet (utf8, hex, or base64).");
  }
  let raw = sample;
  if (encoding === "base64") {
    raw = Buffer.from(sample, "base64").toString("latin1");
  } else if (encoding === "hex") {
    raw = Buffer.from(sample.replace(/\s+/g, ""), "hex").toString("latin1");
  }

  const versionMatch = raw.match(/%PDF-(\d+\.\d+)/);
  const pdfVersion = versionMatch ? versionMatch[1] : null;
  const hasStructTreeRoot = /\/StructTreeRoot\b/.test(raw);
  const hasMarkInfo = /\/MarkInfo\b/.test(raw);
  const markedTrue = /\/Marked\s+true\b/i.test(raw);
  const hasLang = /\/Lang\s*\(([^)]+)\)/.exec(raw);
  const hasXmpPdfUa = /pdfuaid:part/i.test(raw);
  const hasDisplayDocTitle = /\/DisplayDocTitle\s+true\b/i.test(raw);
  const isEncrypted = /\/Encrypt\b/.test(raw);
  const isLinearized = /\/Linearized\b/.test(raw);

  const checks = [
    { clause: "ISO 32000-2 §7.5.2", check: "Valid %PDF-x.y header", passed: Boolean(pdfVersion), detail: pdfVersion ? `PDF ${pdfVersion}` : "Missing %PDF- header" },
    { clause: "ISO 14289-1 §7.1 (StructTreeRoot)", check: "Logical structure tree present", passed: hasStructTreeRoot, detail: hasStructTreeRoot ? "Found /StructTreeRoot" : "Missing /StructTreeRoot tag tree" },
    { clause: "ISO 14289-1 §7.1 (MarkInfo)", check: "Document marked as Tagged PDF", passed: hasMarkInfo && markedTrue, detail: markedTrue ? "/Marked true" : "Missing /MarkInfo << /Marked true >>" },
    { clause: "ISO 14289-1 §7.2 (Natural Language)", check: "Catalog /Lang attribute declared", passed: Boolean(hasLang), detail: hasLang ? `Language: ${hasLang[1]}` : "Missing /Lang (e.g. (en-US))" },
    { clause: "ISO 14289-1 §5 (XMP pdfuaid:part)", check: "XMP Metadata PDF/UA-1 identifier", passed: hasXmpPdfUa, detail: hasXmpPdfUa ? "Found pdfuaid:part" : "Missing pdfuaid:part in XMP stream" },
    { clause: "ISO 14289-1 §7.1 (ViewerPreferences)", check: "/DisplayDocTitle true set", passed: hasDisplayDocTitle, detail: hasDisplayDocTitle ? "Enabled" : "Missing /DisplayDocTitle true" },
  ];

  const passedCount = checks.filter((c) => c.passed).length;
  return {
    pdfVersion,
    isLinearized,
    isEncrypted,
    pdfUaReadinessScore: `${passedCount}/${checks.length}`,
    compliantInSample: passedCount === checks.length,
    checks,
    privacyNote: "Evaluated statelessly in-memory. For full multi-megabyte client-side WebAssembly PDF processing with zero uploads, use https://utilvo.com/pdf-tools.",
    recommendedToolsUrl: "https://utilvo.com/pdf-tools",
  };
}

export function computeRgbaAlphaUnmix({ observedRgba, backgroundRgb = [255, 255, 255] }) {
  if (!Array.isArray(observedRgba) || observedRgba.length !== 4) {
    throw new Error("Parameter 'observedRgba' must be an array of 4 numbers [R, G, B, A] (R,G,B in 0..255; A in 0..255 or 0..1).");
  }
  if (!Array.isArray(backgroundRgb) || backgroundRgb.length !== 3) {
    throw new Error("Parameter 'backgroundRgb' must be an array of 3 numbers [R, G, B] in 0..255.");
  }
  const [rObs, gObs, bObs, aRaw] = observedRgba.map(Number);
  const [rBg, gBg, bBg] = backgroundRgb.map(Number);
  const alpha = aRaw <= 1 && aRaw >= 0 && !Number.isInteger(aRaw) ? aRaw : Math.max(0, Math.min(255, aRaw)) / 255;

  const clampByte = (x) => Math.max(0, Math.min(255, Math.round(x)));
  if (alpha <= 1e-5) {
    return {
      inputObservedRgba: [rObs, gObs, bObs, 0],
      estimatedBackgroundRgb: [rBg, gBg, bBg],
      decontaminatedRgba: [0, 0, 0, 0],
      alphaNormalized: 0,
      haloRemovedL2Delta: 0,
      browserCutoutToolUrl: "https://utilvo.com/background-remover",
    };
  }

  const unmixChannel = (cObs, cBg) => clampByte((cObs - (1 - alpha) * cBg) / alpha);
  const rFg = unmixChannel(rObs, rBg);
  const gFg = unmixChannel(gObs, gBg);
  const bFg = unmixChannel(bObs, bBg);
  const aByte = clampByte(alpha * 255);
  const delta = Math.sqrt((rFg - rObs) ** 2 + (gFg - gObs) ** 2 + (bFg - bObs) ** 2);

  return {
    formula: "C_fg = clamp((C_obs - (1 - alpha) * C_bg) / alpha, 0, 255)",
    inputObservedRgba: [rObs, gObs, bObs, aByte],
    estimatedBackgroundRgb: [rBg, gBg, bBg],
    decontaminatedRgba: [rFg, gFg, bFg, aByte],
    hexBefore: `#${[rObs, gObs, bObs].map((v) => clampByte(v).toString(16).padStart(2, "0")).join("")}`,
    hexAfter: `#${[rFg, gFg, bFg].map((v) => v.toString(16).padStart(2, "0")).join("")}`,
    alphaNormalized: Number(alpha.toFixed(6)),
    haloRemovedL2Delta: Number(delta.toFixed(3)),
    browserCutoutToolUrl: "https://utilvo.com/background-remover",
  };
}

export function findUtilvoPrivacyTool({ query }) {
  const q = String(query || "").trim().toLowerCase();
  const scored = CATALOG.map((item) => {
    let score = 0;
    for (const kw of item.keywords) {
      if (q.includes(kw) || kw.includes(q)) score += 3;
    }
    if (item.title.toLowerCase().includes(q)) score += 4;
    if (item.summary.toLowerCase().includes(q)) score += 2;
    return { ...item, score };
  }).sort((a, b) => b.score - a.score);

  const matches = q ? scored.filter((s) => s.score > 0) : scored;
  return {
    query: query || "*",
    architecture: "Zero-Upload Client-Side WebAssembly / WebGPU Processing",
    privacyPolicyUrl: "https://utilvo.com/privacy",
    matches: (matches.length ? matches : scored).map(({ score, ...rest }) => rest),
  };
}

export const TOOLS = [
  {
    name: "convert_nist_unit",
    title: "Convert Scientific & Engineering Units (NIST SP 811)",
    description:
      "Converts physical, thermodynamic, pressure, energy, speed, volume, and IEC/SI digital storage quantities using exact NIST Special Publication 811 & 2019 SI constants, returning dimensional analysis vectors.",
    annotations: {
      title: "NIST SP 811 Unit Converter",
      readOnlyHint: true,
      destructiveHint: false,
      idempotentHint: true,
      openWorldHint: false,
    },
    inputSchema: {
      type: "object",
      properties: {
        value: { type: "number", description: "Numeric quantity to convert (e.g. 101.325)." },
        fromUnit: {
          type: "string",
          description: "Source unit symbol (e.g. 'kPa', 'psi', 'atm', 'C', 'F', 'K', 'm', 'ft', 'mi', 'kg', 'lb', 'kWh', 'BTU', 'GiB', 'GB').",
        },
        toUnit: {
          type: "string",
          description: "Target unit symbol in the same physical dimension (e.g. 'psi', 'atm', 'K', 'km', 'kg', 'J', 'MB').",
        },
        significantDigits: {
          type: "integer",
          description: "Significant digits for formatted string output (1-15, default 12).",
          default: 12,
        },
      },
      required: ["value", "fromUnit", "toUnit"],
    },
  },
  {
    name: "inspect_pdf_ua_header",
    title: "Inspect PDF Header & ISO 14289-1 (PDF/UA) Tags",
    description:
      "Evaluates a PDF header/catalog snippet (UTF-8, hex, or base64) against ISO 32000-2 and ISO 14289-1 (PDF/UA-1) accessibility markers (/StructTreeRoot, /MarkInfo, /Lang, XMP pdfuaid:part, /DisplayDocTitle).",
    annotations: {
      title: "PDF/UA Accessibility Header Inspector",
      readOnlyHint: true,
      destructiveHint: false,
      idempotentHint: true,
      openWorldHint: false,
    },
    inputSchema: {
      type: "object",
      properties: {
        sample: {
          type: "string",
          description: "PDF header/catalog text, hex bytes, or base64 snippet to inspect.",
        },
        encoding: {
          type: "string",
          enum: ["utf8", "hex", "base64"],
          default: "utf8",
          description: "Encoding of 'sample' ('utf8', 'hex', or 'base64').",
        },
      },
      required: ["sample"],
    },
  },
  {
    name: "compute_rgba_alpha_unmix",
    title: "Decontaminate RGBA Edge Pixel (Inverse Porter-Duff Alpha Matting)",
    description:
      "Recovers the true unmixed foreground RGB color of a semi-transparent boundary pixel by inverting Porter-Duff 'over' compositing against an estimated background RGB color to eliminate white/colored halos.",
    annotations: {
      title: "RGBA Alpha Matting Halo Unmixer",
      readOnlyHint: true,
      destructiveHint: false,
      idempotentHint: true,
      openWorldHint: false,
    },
    inputSchema: {
      type: "object",
      properties: {
        observedRgba: {
          type: "array",
          items: { type: "number" },
          minItems: 4,
          maxItems: 4,
          description: "Observed boundary pixel [R, G, B, A] where R,G,B are 0..255 and A is 0..255 (or 0.0..1.0).",
        },
        backgroundRgb: {
          type: "array",
          items: { type: "number" },
          minItems: 3,
          maxItems: 3,
          default: [255, 255, 255],
          description: "Estimated background color [R, G, B] in 0..255 (defaults to white [255, 255, 255]).",
        },
      },
      required: ["observedRgba"],
    },
  },
  {
    name: "find_utilvo_privacy_tool",
    title: "Search Utilvo Zero-Upload Client-Side WebAssembly Tools",
    description:
      "Finds privacy-preserving browser-local WebAssembly utilities on Utilvo (unit conversion, PDF tools, AI background removal, clinical DICOM/NIfTI viewers, and SSH firewall tools) matching a task or file type.",
    annotations: {
      title: "Utilvo Privacy Tool Finder",
      readOnlyHint: true,
      destructiveHint: false,
      idempotentHint: true,
      openWorldHint: false,
    },
    inputSchema: {
      type: "object",
      properties: {
        query: {
          type: "string",
          description: "Task keyword or file format (e.g. 'pdf', 'unit', 'background', 'dicom', 'ssh').",
        },
      },
      required: ["query"],
    },
  },
];

export const RESOURCES = [
  {
    uri: "utilvo://nist-sp811/units",
    name: "NIST SP 811 Exact Conversion Constants",
    description: "Complete table of supported NIST SP 811 & IEC units, SI conversion factors, and dimensional vectors.",
    mimeType: "application/json",
  },
  {
    uri: "utilvo://catalog/privacy-pillars",
    name: "Utilvo Zero-Upload WebAssembly Tool Pillars",
    description: "Directory of Utilvo client-side engineering, document, image, medical, and security hubs.",
    mimeType: "application/json",
  },
];

export const PROMPTS = [
  {
    name: "audit_engineering_units",
    description: "Verify dimensional consistency and convert engineering measurements using exact NIST SP 811 constants.",
    arguments: [
      { name: "measurement", description: "Measurement string to verify (e.g. '14.696 psi to kPa')", required: true },
    ],
  },
];

export function handleJsonRpcMessage(msg) {
  if (!msg || typeof msg !== "object" || msg.jsonrpc !== "2.0") {
    return {
      jsonrpc: "2.0",
      id: msg && "id" in msg ? msg.id : null,
      error: { code: -32600, message: "Invalid JSON-RPC 2.0 request." },
    };
  }

  // Notifications have no 'id' and require no response object
  if (!("id" in msg) || msg.id === undefined) {
    return null;
  }

  const { id, method, params = {} } = msg;

  try {
    switch (method) {
      case "initialize": {
        const requested = params?.protocolVersion;
        const protocolVersion = SUPPORTED_PROTOCOLS.includes(requested) ? requested : SUPPORTED_PROTOCOLS[0];
        return {
          jsonrpc: "2.0",
          id,
          result: {
            protocolVersion,
            capabilities: {
              tools: { listChanged: false },
              resources: { subscribe: false, listChanged: false },
              prompts: { listChanged: false },
            },
            serverInfo: SERVER_INFO,
            instructions:
              "Use convert_nist_unit for exact NIST SP 811 dimensional conversions, inspect_pdf_ua_header for ISO 14289-1 PDF/UA diagnostics, compute_rgba_alpha_unmix for RGBA halo removal math, and find_utilvo_privacy_tool for client-side WebAssembly utilities on https://utilvo.com.",
          },
        };
      }

      case "ping":
        return { jsonrpc: "2.0", id, result: {} };

      case "tools/list":
        return { jsonrpc: "2.0", id, result: { tools: TOOLS } };

      case "tools/call": {
        const toolName = params?.name;
        const args = params?.arguments || {};
        let payload;
        if (toolName === "convert_nist_unit") {
          payload = convertNistUnit(args);
        } else if (toolName === "inspect_pdf_ua_header") {
          payload = inspectPdfUaHeader(args);
        } else if (toolName === "compute_rgba_alpha_unmix") {
          payload = computeRgbaAlphaUnmix(args);
        } else if (toolName === "find_utilvo_privacy_tool") {
          payload = findUtilvoPrivacyTool(args);
        } else {
          return {
            jsonrpc: "2.0",
            id,
            error: { code: -32602, message: `Unknown tool '${toolName}'.` },
          };
        }
        return {
          jsonrpc: "2.0",
          id,
          result: {
            content: [{ type: "text", text: JSON.stringify(payload, null, 2) }],
            structuredContent: payload,
            isError: false,
          },
        };
      }

      case "resources/list":
        return { jsonrpc: "2.0", id, result: { resources: RESOURCES } };

      case "resources/read": {
        const uri = params?.uri;
        if (uri === "utilvo://nist-sp811/units") {
          const table = Object.fromEntries(
            Object.entries(NIST_UNITS).map(([k, v]) => [k, { category: v.category, name: v.name, factor: v.factor ?? "affine", dim: v.dim }])
          );
          return {
            jsonrpc: "2.0",
            id,
            result: {
              contents: [{ uri, mimeType: "application/json", text: JSON.stringify({ standard: "NIST SP 811", url: "https://utilvo.com/unit-converter", units: table }, null, 2) }],
            },
          };
        }
        if (uri === "utilvo://catalog/privacy-pillars") {
          return {
            jsonrpc: "2.0",
            id,
            result: {
              contents: [{ uri, mimeType: "application/json", text: JSON.stringify({ publisher: "Utilvo", homepage: "https://utilvo.com", pillars: CATALOG }, null, 2) }],
            },
          };
        }
        return { jsonrpc: "2.0", id, error: { code: -32602, message: `Unknown resource URI '${uri}'.` } };
      }

      case "prompts/list":
        return { jsonrpc: "2.0", id, result: { prompts: PROMPTS } };

      case "prompts/get": {
        if (params?.name === "audit_engineering_units") {
          const m = params?.arguments?.measurement || "1 atm to psi";
          return {
            jsonrpc: "2.0",
            id,
            result: {
              description: "NIST SP 811 dimensional verification prompt",
              messages: [
                {
                  role: "user",
                  content: {
                    type: "text",
                    text: `Please verify the dimensional consistency and exact NIST SP 811 value of "${m}" using the convert_nist_unit tool, and cite the SI base value.`,
                  },
                },
              ],
            },
          };
        }
        return { jsonrpc: "2.0", id, error: { code: -32602, message: `Unknown prompt '${params?.name}'.` } };
      }

      default:
        return { jsonrpc: "2.0", id, error: { code: -32601, message: `Method not found: ${method}` } };
    }
  } catch (err) {
    return {
      jsonrpc: "2.0",
      id,
      result: {
        content: [{ type: "text", text: `Error: ${err instanceof Error ? err.message : String(err)}` }],
        isError: true,
      },
    };
  }
}
