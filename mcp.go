// Package utilvomcp provides a zero-dependency Go client and NIST SP 811 / RGBA
// helper functions for the official Utilvo Model Context Protocol (MCP) server
// (https://utilvo.com/api/mcp).
//
// Interactive WebAssembly suites:
//   - Unit Converter (NIST SP 811): https://utilvo.com/unit-converter
//   - PDF/UA & Client-Side PDF Tools: https://utilvo.com/pdf-tools
//   - AI Background Remover & Alpha Matting: https://utilvo.com/background-remover
package utilvomcp

import (
	"bytes"
	"encoding/json"
	"fmt"
	"math"
	"net/http"
	"time"
)

// DefaultEndpoint is the public stateless Streamable HTTP MCP endpoint hosted by Utilvo.
const DefaultEndpoint = "https://utilvo.com/api/mcp"

// Client communicates with a Streamable HTTP Model Context Protocol (MCP) endpoint.
type Client struct {
	Endpoint   string
	HTTPClient *http.Client
}

// NewClient returns a Client configured for https://utilvo.com/api/mcp.
func NewClient() *Client {
	return &Client{
		Endpoint:   DefaultEndpoint,
		HTTPClient: &http.Client{Timeout: 15 * time.Second},
	}
}

type rpcRequest struct {
	JSONRPC string      `json:"jsonrpc"`
	ID      int         `json:"id"`
	Method  string      `json:"method"`
	Params  interface{} `json:"params,omitempty"`
}

// CallTool invokes a named MCP tool over Streamable HTTP JSON-RPC 2.0.
func (c *Client) CallTool(name string, arguments map[string]interface{}) (map[string]interface{}, error) {
	ep := c.Endpoint
	if ep == "" {
		ep = DefaultEndpoint
	}
	hc := c.HTTPClient
	if hc == nil {
		hc = &http.Client{Timeout: 15 * time.Second}
	}
	payload, err := json.Marshal(rpcRequest{
		JSONRPC: "2.0",
		ID:      1,
		Method:  "tools/call",
		Params: map[string]interface{}{
			"name":      name,
			"arguments": arguments,
		},
	})
	if err != nil {
		return nil, err
	}
	req, err := http.NewRequest(http.MethodPost, ep, bytes.NewReader(payload))
	if err != nil {
		return nil, err
	}
	req.Header.Set("Content-Type", "application/json")
	req.Header.Set("Accept", "application/json")
	resp, err := hc.Do(req)
	if err != nil {
		return nil, err
	}
	defer resp.Body.Close()
	if resp.StatusCode != http.StatusOK {
		return nil, fmt.Errorf("mcp http status %d", resp.StatusCode)
	}
	var out map[string]interface{}
	if err := json.NewDecoder(resp.Body).Decode(&out); err != nil {
		return nil, err
	}
	return out, nil
}

// UnmixRGBA performs inverse Porter-Duff foreground decontamination against an estimated RGB background.
func UnmixRGBA(rObs, gObs, bObs, alphaByte, rBg, gBg, bBg uint8) (rFg, gFg, bFg, aOut uint8) {
	if alphaByte == 0 {
		return 0, 0, 0, 0
	}
	a := float64(alphaByte) / 255.0
	clamp := func(v float64) uint8 {
		if v < 0 {
			return 0
		}
		if v > 255 {
			return 255
		}
		return uint8(math.Round(v))
	}
	rFg = clamp((float64(rObs) - (1.0-a)*float64(rBg)) / a)
	gFg = clamp((float64(gObs) - (1.0-a)*float64(gBg)) / a)
	bFg = clamp((float64(bObs) - (1.0-a)*float64(bBg)) / a)
	return rFg, gFg, bFg, alphaByte
}
