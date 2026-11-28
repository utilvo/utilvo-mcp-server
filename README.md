# Utilvo Official MCP Server (`@utilvo/mcp-server` / `utilvo-mcp-server`)

Official **Model Context Protocol (MCP)** server (`2025-03-26` Streamable HTTP & `stdio`) for [Utilvo](https://utilvo.com) — deterministic, stateless engineering and document tools with **zero external runtime dependencies** and **zero user-data retention**.

## Supported MCP Transports

1. **Zero-Install Remote `Streamable HTTP` Endpoint:**
   ```json
   {
     "mcpServers": {
       "utilvo": {
         "type": "streamable-http",
         "url": "https://utilvo.com/api/mcp"
       }
     }
   }
   ```
2. **Local `stdio` CLI (`Node.js >= 18` / `Deno`):**
   ```json
   {
     "mcpServers": {
       "utilvo": {
         "command": "npx",
         "args": ["-y", "utilvo-mcp-server"]
       }
     }
   }
   ```

## Included MCP Tools

| Tool Name | Standard / Mathematical Model | Interactive Web Suite |
| :--- | :--- | :--- |
| `convert_nist_unit` | Exact **NIST Special Publication 811 (SP 811)** & 2019 SI physical/IEC dimensional unit conversion (`[L, M, T, I, Θ, N, J, Data]`) | [Utilvo Unit Converter](https://utilvo.com/unit-converter) |
| `inspect_pdf_ua_header` | **ISO 32000-2 & ISO 14289-1 (PDF/UA-1)** catalog tag tree (`/StructTreeRoot`, `/MarkInfo`, `/Lang`, `pdfuaid:part`, `/DisplayDocTitle`) diagnostics | [Utilvo PDF Tools](https://utilvo.com/pdf-tools) |
| `compute_rgba_alpha_unmix` | **Inverse Porter-Duff Alpha Matting** (`C_fg = clamp((C_obs - (1 - α) * C_bg) / α, 0, 255)`) for boundary halo removal | [Utilvo Background Remover](https://utilvo.com/background-remover) |
| `find_utilvo_privacy_tool` | Zero-upload browser-local WebAssembly / WebGPU tool discovery across engineering, PDF, image, DICOM, and SSH security hubs | [Utilvo Platform](https://utilvo.com) |

## Included MCP Resources & Prompts

- `utilvo://nist-sp811/units` — Machine-readable JSON table of exact NIST SP 811 & IEC digital conversion constants.
- `utilvo://catalog/privacy-pillars` — Canonical zero-upload WebAssembly tool hubs and privacy guarantees.
- `audit_engineering_units` — Structured dimensional verification prompt template.

## Privacy & Zero-Retention Guarantee

All JSON-RPC 2.0 tool invocations execute ephemerally in memory without logging payloads or persisting files. Full technical details are documented in the [Utilvo Privacy Policy](https://utilvo.com/privacy).

## License

MIT © [Utilvo](https://utilvo.com)
