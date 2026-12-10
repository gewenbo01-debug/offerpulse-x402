/**
 * Streamable HTTP + stdio MCP Server for OfferPulse x402 (4 read-only annotated tools).
 */

import { SERVICE_ID, SERVICE_NAME, SERVICE_VERSION } from "./config.js";
import { auditOfferCopy, simulateOfferEconomics, stressTestSensitivity } from "./offerEngine.js";

const READONLY_ANNOTATIONS = {
  readOnlyHint: true,
  destructiveHint: false,
  idempotentHint: true,
  openWorldHint: false,
};

export const MCP_TOOLS = [
  {
    name: "analyze_offer_economics",
    description:
      "Compare baseline single-unit economics against a flat percentage discount and a value-stacked bundle. Returns contribution margin, Break-Even ROAS, max allowable CPA, SaaS LTV/CAC payback, and Base USDC vs Stripe fee savings.",
    annotations: READONLY_ANNOTATIONS,
    inputSchema: {
      type: "object",
      additionalProperties: false,
      required: ["price", "cogs"],
      properties: {
        price: { type: "number", description: "Unit retail price in USD (e.g. 79)." },
        cogs: { type: "number", description: "Unit COGS in USD (e.g. 22)." },
        shipping: { type: "number", description: "Single-unit fulfillment/shipping cost in USD (default 8)." },
        discountPct: { type: "number", description: "Flat discount percentage to compare (default 25)." },
        bonusCost: { type: "number", description: "COGS of low-cost bonus gift in bundle (default 3)." },
        bundleQty: { type: "integer", description: "Units in value-stack bundle (default 2)." },
        bundleShipping: { type: "number", description: "Combined shipping cost for bundle (default shipping + 4)." },
        paymentRail: {
          type: "string",
          enum: ["stripe", "paypal", "paddle", "gumroad", "base_usdc"],
          description: "Checkout payment rail (default stripe).",
        },
        monthlyChurnPct: { type: "number", description: "Optional SaaS monthly churn % (0 for one-time)." },
        cac: { type: "number", description: "Target customer acquisition cost in USD (default 28)." },
      },
    },
  },
  {
    name: "stress_test_offer_sensitivity",
    description:
      "Run a 25-point sensitivity sweep across 0-40% discounts, 1x-4x bundles, and all 5 payment rails to identify the profit-maximizing bundle quantity and the discount danger threshold where Break-Even ROAS exceeds 2.5x.",
    annotations: READONLY_ANNOTATIONS,
    inputSchema: {
      type: "object",
      additionalProperties: false,
      required: ["price", "cogs"],
      properties: {
        price: { type: "number", description: "Unit retail price in USD." },
        cogs: { type: "number", description: "Unit COGS in USD." },
        shipping: { type: "number", description: "Single-unit shipping in USD." },
        bonusCost: { type: "number", description: "Bonus gift COGS in USD." },
        bundleShipping: { type: "number", description: "Combined bundle shipping in USD." },
        paymentRail: {
          type: "string",
          enum: ["stripe", "paypal", "paddle", "gumroad", "base_usdc"],
          description: "Primary payment rail.",
        },
      },
    },
  },
  {
    name: "audit_offer_copy",
    description:
      "Score landing-page, ad, or X offer copy (0-100) across Stakes Hook, Opening 180-char Proof, Labor Illusion, Causal Tension, and Anti-Slop Name Test.",
    annotations: READONLY_ANNOTATIONS,
    inputSchema: {
      type: "object",
      additionalProperties: false,
      required: ["text"],
      properties: {
        text: { type: "string", description: "Offer headline, landing copy, or social post to score." },
        threshold: { type: "number", description: "Minimum passing score 0-100 (default 60)." },
      },
    },
  },
  {
    name: "compare_payment_rail_margins",
    description:
      "Compare contribution profit and annual fee drag across Base USDC (0%), Stripe, PayPal, Paddle, and Gumroad for a given price and monthly volume.",
    annotations: READONLY_ANNOTATIONS,
    inputSchema: {
      type: "object",
      additionalProperties: false,
      required: ["price"],
      properties: {
        price: { type: "number", description: "Ticket price in USD (e.g. 29 or 59)." },
        cogs: { type: "number", description: "Unit COGS in USD (default 0 for digital products)." },
        shipping: { type: "number", description: "Shipping cost in USD (default 0)." },
      },
    },
  },
];

export async function handleMcpRequest(body) {
  if (!body || typeof body !== "object") {
    return { jsonrpc: "2.0", id: null, error: { code: -32600, message: "Invalid JSON-RPC request" } };
  }

  const { id = null, method, params = {} } = body;

  if (method === "initialize") {
    return {
      jsonrpc: "2.0",
      id,
      result: {
        protocolVersion: "2025-03-26",
        capabilities: { tools: { listChanged: false } },
        serverInfo: { name: SERVICE_NAME, title: SERVICE_ID, version: SERVICE_VERSION },
      },
    };
  }

  if (method === "notifications/initialized" || method === "ping") {
    return { jsonrpc: "2.0", id, result: {} };
  }

  if (method === "tools/list") {
    return { jsonrpc: "2.0", id, result: { tools: MCP_TOOLS } };
  }

  if (method === "tools/call") {
    const toolName = params?.name;
    const args = params?.arguments || {};

    try {
      let payload;
      if (toolName === "analyze_offer_economics") {
        payload = simulateOfferEconomics(args);
      } else if (toolName === "stress_test_offer_sensitivity") {
        payload = stressTestSensitivity(args);
      } else if (toolName === "audit_offer_copy") {
        payload = auditOfferCopy(args);
      } else if (toolName === "compare_payment_rail_margins") {
        const res = stressTestSensitivity({
          price: args.price,
          cogs: args.cogs ?? 0,
          shipping: args.shipping ?? 0,
          bonusCost: 0,
          bundleQty: 1,
          bundleShipping: 0,
        });
        payload = res.ok
          ? { ok: true, price: res.inputs.price, railComparison: res.stressTest.railComparison }
          : res;
      } else {
        return { jsonrpc: "2.0", id, error: { code: -32601, message: `Unknown tool: ${toolName}` } };
      }

      return {
        jsonrpc: "2.0",
        id,
        result: {
          content: [{ type: "text", text: JSON.stringify(payload, null, 2) }],
          isError: payload?.ok === false,
        },
      };
    } catch (err) {
      return {
        jsonrpc: "2.0",
        id,
        result: {
          content: [{ type: "text", text: JSON.stringify({ ok: false, error: err?.message || "Tool error" }) }],
          isError: true,
        },
      };
    }
  }

  return { jsonrpc: "2.0", id, error: { code: -32601, message: `Unsupported method: ${method}` } };
}
