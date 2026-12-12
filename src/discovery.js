/**
 * Machine-readable discovery documents: x402, MCP, A2A Agent Card, OpenAPI, llms.txt, robots.txt & sitemap.xml.
 */

import {
  BENCHMARK_SLUGS,
  CANONICAL_URL,
  PAY_TO_ADDRESS,
  PRICING,
  SERVICE_ID,
  SERVICE_NAME,
  SERVICE_VERSION,
} from "./config.js";
import { buildPaymentRequiredBody } from "./x402.js";

export function buildX402Discovery(baseUrl = CANONICAL_URL) {
  const paidChallenge = buildPaymentRequiredBody({
    amountAtomic: PRICING.stressTestAtomic,
    resourceUrl: `${baseUrl}/api/offer-stress-test`,
    description:
      "25-point Offer Math & Break-Even ROAS sensitivity matrix across discounts, value bundles, and 5 payment rails ($0.01 Base USDC).",
    routePath: "/api/offer-stress-test",
  });

  return {
    x402Version: 2,
    service: SERVICE_NAME,
    serviceId: SERVICE_ID,
    version: SERVICE_VERSION,
    payTo: PAY_TO_ADDRESS,
    network: "eip155:8453",
    resources: [
      `${baseUrl}/api/offer-stress-test`,
      `${baseUrl}/api/copy-audit`,
    ],
    endpoints: [
      { path: "/api/offer-stress-test", method: "GET", priceUsd: "0.01", amountAtomic: PRICING.stressTestAtomic },
      { path: "/api/copy-audit", method: "GET", priceUsd: "0.005", amountAtomic: PRICING.copyAuditAtomic },
    ],
    freeEndpoints: ["/api/health", "/api/sample/offer-audit", "/api/simulate", "/api/copy-score", "/api/kit-manifest", "/mcp"],
    sampleUrl: `${baseUrl}/api/sample/offer-audit`,
    accepts: paidChallenge.accepts,
    extensions: paidChallenge.extensions,
    mcp: `${baseUrl}/mcp`,
    agentCard: `${baseUrl}/.well-known/agent-card.json`,
    openapi: `${baseUrl}/openapi.json`,
    llms: `${baseUrl}/llms.txt`,
  };
}

export function buildMcpDiscovery(baseUrl = CANONICAL_URL) {
  return {
    $schema: "https://static.modelcontextprotocol.io/schemas/2025-12-11/server.schema.json",
    name: SERVICE_ID,
    title: SERVICE_NAME,
    version: SERVICE_VERSION,
    description:
      "Deterministic Unit Economics, Break-Even ROAS, Value-Stack Bundle Optimizer & Copy Bias Gate.",
    url: baseUrl,
    remotes: [{ type: "streamable-http", url: `${baseUrl}/mcp` }],
  };
}

export function buildAgentCard(baseUrl = CANONICAL_URL) {
  return {
    name: SERVICE_NAME,
    description:
      "Autonomous Offer Math & Conversion Economics Engine. Models flat discounts vs value-stacked bundles, Break-Even ROAS, SaaS LTV/CAC payback, payment rail margin drag, and landing-page cognitive bias scores.",
    url: `${baseUrl}/api/offer-stress-test`,
    version: SERVICE_VERSION,
    provider: { organization: "Psyverse", url: "https://psyverse.fun" },
    documentationUrl: `${baseUrl}/llms.txt`,
    capabilities: { streaming: false, pushNotifications: false },
    defaultInputModes: ["application/json", "text/plain"],
    defaultOutputModes: ["application/json"],
    skills: [
      {
        id: "offer-economics-and-roas-oracle",
        name: "Offer Math, Break-Even ROAS & Copy Bias Audit",
        description:
          "Compare flat discounts vs value-stacked bundles, compute Break-Even ROAS, LTV/CAC payback, and audit offer copy (0-100).",
        tags: ["unit-economics", "breakeven-roas", "pricing", "saas", "base-usdc"],
        examples: [
          "price=79&cogs=22&shipping=8&discountPct=25&bundleQty=2",
          "price=49&cogs=4&shipping=0&monthlyChurnPct=5&cac=60",
        ],
      },
    ],
    payment: {
      protocol: "x402",
      priceUsd: PRICING.stressTestUsd,
      network: "eip155:8453",
      asset: "USDC",
      payTo: PAY_TO_ADDRESS,
    },
  };
}

export function buildOpenApiSpec(baseUrl = CANONICAL_URL) {
  return {
    openapi: "3.1.0",
    info: {
      title: `${SERVICE_NAME} API`,
      version: SERVICE_VERSION,
      description:
        "Zero-dependency Unit Economics, Break-Even ROAS, Value-Stack Bundle Optimizer & Copy Bias Gate.",
      "x-guidance":
        "Use FREE GET /api/sample/offer-audit or GET /api/simulate first. Use PAID GET/POST /api/offer-stress-test ($0.01 Base USDC) or GET/POST /api/copy-audit ($0.005 Base USDC) via x402.",
      contact: {
        name: "Psyverse (gewenbo.eth)",
        url: PAY_TO_ADDRESS ? "https://psyverse.fun/payment" : CANONICAL_URL,
        email: "libertarianweb3@gmail.com",
      },
    },
    servers: [{ url: baseUrl }],
    paths: {
      "/api/health": {
        get: {
          operationId: "healthCheck",
          summary: "Health check",
          security: [],
          responses: { 200: { description: "Service healthy", content: { "application/json": { schema: { type: "object" } } } } },
        },
      },
      "/api/sample/offer-audit": {
        get: {
          operationId: "sampleOfferAudit",
          summary: "Free live sample Offer Math & Bundle vs Discount comparison",
          security: [],
          responses: { 200: { description: "Unit economics report", content: { "application/json": { schema: { type: "object" } } } } },
        },
      },
      "/api/simulate": {
        get: {
          operationId: "simulateOffer",
          summary: "Free interactive Offer Math & Break-Even ROAS comparison",
          security: [],
          parameters: [
            { name: "price", in: "query", schema: { type: "number", default: 79 } },
            { name: "cogs", in: "query", schema: { type: "number", default: 22 } },
            { name: "shipping", in: "query", schema: { type: "number", default: 8 } },
            { name: "discountPct", in: "query", schema: { type: "number", default: 25 } },
            { name: "bundleQty", in: "query", schema: { type: "integer", default: 2 } },
            { name: "paymentRail", in: "query", schema: { type: "string", default: "stripe" } },
          ],
          responses: { 200: { description: "Offer simulation result", content: { "application/json": { schema: { type: "object" } } } } },
        },
      },
      "/api/copy-score": {
        post: {
          operationId: "copyScoreFree",
          summary: "Free deterministic 8-bias & causal-tension offer copy audit",
          security: [],
          requestBody: {
            required: false,
            content: {
              "application/json": {
                schema: {
                  type: "object",
                  properties: {
                    text: { type: "string", default: "Flat 25% off burns 44% margin, but after 48 trials we bundled 2x units." },
                  },
                },
              },
            },
          },
          responses: { 200: { description: "Copy conversion scorecard", content: { "application/json": { schema: { type: "object" } } } } },
        },
      },
      "/api/offer-stress-test": {
        get: {
          operationId: "offerStressTestGet",
          summary: "Paid ($0.01 Base USDC x402) 25-Point Offer Sensitivity & 5-Rail Margin Stress Test",
          "x-payment-info": {
            protocols: [{ x402: { network: "eip155:8453", asset: "USDC" } }],
            price: { mode: "fixed", amount: "0.01", currency: "USD" },
          },
          parameters: [
            { name: "price", in: "query", schema: { type: "number", default: 79 } },
            { name: "cogs", in: "query", schema: { type: "number", default: 22 } },
            { name: "shipping", in: "query", schema: { type: "number", default: 8 } },
            { name: "discountPct", in: "query", schema: { type: "number", default: 25 } },
            { name: "bundleQty", in: "query", schema: { type: "integer", default: 2 } },
          ],
          responses: {
            200: { description: "Sensitivity grid and optimal bundle output", content: { "application/json": { schema: { type: "object" } } } },
            402: { description: "x402 Payment Required ($0.01 Base USDC)" },
          },
        },
        post: {
          operationId: "offerStressTestPost",
          summary: "Paid ($0.01 Base USDC x402) 25-Point Offer Sensitivity Stress Test (POST)",
          "x-payment-info": {
            protocols: [{ x402: { network: "eip155:8453", asset: "USDC" } }],
            price: { mode: "fixed", amount: "0.01", currency: "USD" },
          },
          requestBody: {
            required: false,
            content: {
              "application/json": {
                schema: {
                  type: "object",
                  properties: {
                    price: { type: "number", default: 79 },
                    cogs: { type: "number", default: 22 },
                    shipping: { type: "number", default: 8 },
                    discountPct: { type: "number", default: 25 },
                    bundleQty: { type: "integer", default: 2 },
                  },
                },
              },
            },
          },
          responses: {
            200: { description: "Sensitivity grid and optimal bundle output", content: { "application/json": { schema: { type: "object" } } } },
            402: { description: "x402 Payment Required ($0.01 Base USDC)" },
          },
        },
      },
      "/api/copy-audit": {
        get: {
          operationId: "copyAuditGet",
          summary: "Paid ($0.005 Base USDC x402) Offer Copy Conversion & Bias Audit",
          "x-payment-info": {
            protocols: [{ x402: { network: "eip155:8453", asset: "USDC" } }],
            price: { mode: "fixed", amount: "0.005", currency: "USD" },
          },
          parameters: [{ name: "text", in: "query", schema: { type: "string", default: "Flat 25% off burns 44% margin." } }],
          responses: {
            200: { description: "Copy conversion audit", content: { "application/json": { schema: { type: "object" } } } },
            402: { description: "x402 Payment Required ($0.005 Base USDC)" },
          },
        },
        post: {
          operationId: "copyAuditPost",
          summary: "Paid ($0.005 Base USDC x402) Offer Copy Conversion & Bias Audit (POST)",
          "x-payment-info": {
            protocols: [{ x402: { network: "eip155:8453", asset: "USDC" } }],
            price: { mode: "fixed", amount: "0.005", currency: "USD" },
          },
          requestBody: {
            required: false,
            content: {
              "application/json": {
                schema: {
                  type: "object",
                  properties: {
                    text: { type: "string", default: "Flat 25% off burns 44% margin." },
                  },
                },
              },
            },
          },
          responses: {
            200: { description: "Copy conversion audit", content: { "application/json": { schema: { type: "object" } } } },
            402: { description: "x402 Payment Required ($0.005 Base USDC)" },
          },
        },
      },
      "/api/kit-manifest": {
        get: {
          operationId: "getKitManifest",
          summary: "Inspect $19 OfferPulse Economics Kit file manifest",
          security: [],
          responses: { 200: { description: "Manifest JSON", content: { "application/json": { schema: { type: "object" } } } } },
        },
      },
      "/api/verify-tx": {
        post: {
          operationId: "verifyKitTx",
          summary: "Verify 5-chain USDC/USDT tx hash to unlock $19 Economics Kit ZIP",
          security: [],
          requestBody: {
            required: true,
            content: {
              "application/json": {
                schema: {
                  type: "object",
                  required: ["txHash"],
                  properties: {
                    chain: { type: "string", default: "base" },
                    txHash: { type: "string" },
                  },
                },
              },
            },
          },
          responses: { 200: { description: "License token and download URL", content: { "application/json": { schema: { type: "object" } } } } },
        },
      },
      "/mcp": {
        post: {
          operationId: "mcpRpc",
          summary: "Streamable HTTP MCP server (4 read-only annotated tools)",
          security: [],
          responses: { 200: { description: "JSON-RPC response", content: { "application/json": { schema: { type: "object" } } } } },
        },
      },
    },
  };
}

export function buildLlmsTxt(baseUrl = CANONICAL_URL) {
  return `# ${SERVICE_NAME}

> Deterministic Unit Economics, Break-Even ROAS, Value-Stack Bundle Optimizer & Copy Bias Gate.

## Endpoints
- Free sample: ${baseUrl}/api/sample/offer-audit
- Free simulation: ${baseUrl}/api/simulate?price=79&cogs=22&shipping=8&discountPct=25&bundleQty=2
- Paid x402 stress test ($0.01 Base USDC): ${baseUrl}/api/offer-stress-test
- Paid x402 copy audit ($0.005 Base USDC): ${baseUrl}/api/copy-audit
- MCP Streamable HTTP: ${baseUrl}/mcp
- Digital Kit ($19 USDC/USDT on 5 EVM chains or PayPal): ${baseUrl}/#kit

## Benchmarks
${BENCHMARK_SLUGS.map((s) => `- ${baseUrl}/benchmarks/${s}`).join("\n")}
`;
}

export function buildRobotsTxt(baseUrl = CANONICAL_URL) {
  return `User-agent: *\nAllow: /\n\nSitemap: ${baseUrl}/sitemap.xml\n`;
}

export function buildSitemapXml(baseUrl = CANONICAL_URL) {
  const urls = ["/", "/report", ...BENCHMARK_SLUGS.map((s) => `/benchmarks/${s}`)];
  const entries = urls
    .map(
      (u) =>
        `  <url><loc>${baseUrl}${u}</loc><changefreq>weekly</changefreq><priority>${u === "/" ? "1.0" : "0.8"}</priority></url>`
    )
    .join("\n");
  return `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${entries}\n</urlset>\n`;
}
