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
      `${baseUrl}/api/simulate`,
      `${baseUrl}/api/sample/offer-audit`,
    ],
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
    },
    servers: [{ url: baseUrl }],
    paths: {
      "/api/health": {
        get: { summary: "Health check", responses: { 200: { description: "Service healthy" } } },
      },
      "/api/sample/offer-audit": {
        get: {
          summary: "Free live sample Offer Math & Bundle vs Discount comparison",
          responses: { 200: { description: "Unit economics report" } },
        },
      },
      "/api/simulate": {
        get: {
          summary: "Free interactive Offer Math & Break-Even ROAS comparison",
          parameters: [
            { name: "price", in: "query", schema: { type: "number", default: 79 } },
            { name: "cogs", in: "query", schema: { type: "number", default: 22 } },
            { name: "shipping", in: "query", schema: { type: "number", default: 8 } },
            { name: "discountPct", in: "query", schema: { type: "number", default: 25 } },
            { name: "bundleQty", in: "query", schema: { type: "integer", default: 2 } },
            { name: "paymentRail", in: "query", schema: { type: "string", default: "stripe" } },
          ],
          responses: { 200: { description: "Offer simulation result" } },
        },
      },
      "/api/copy-score": {
        post: {
          summary: "Free deterministic 8-bias & causal-tension offer copy audit",
          responses: { 200: { description: "Copy conversion scorecard" } },
        },
      },
      "/api/offer-stress-test": {
        get: {
          summary: "Paid ($0.01 Base USDC x402) 25-Point Offer Sensitivity & 5-Rail Margin Stress Test",
          parameters: [
            { name: "price", in: "query", schema: { type: "number", default: 79 } },
            { name: "cogs", in: "query", schema: { type: "number", default: 22 } },
            { name: "shipping", in: "query", schema: { type: "number", default: 8 } },
            { name: "discountPct", in: "query", schema: { type: "number", default: 25 } },
            { name: "bundleQty", in: "query", schema: { type: "integer", default: 2 } },
          ],
          responses: {
            200: { description: "Sensitivity grid and optimal bundle output" },
            402: { description: "x402 Payment Required ($0.01 Base USDC)" },
          },
        },
        post: {
          summary: "Paid ($0.01 Base USDC x402) 25-Point Offer Sensitivity Stress Test (POST)",
          responses: {
            200: { description: "Sensitivity grid and optimal bundle output" },
            402: { description: "x402 Payment Required ($0.01 Base USDC)" },
          },
        },
      },
      "/api/copy-audit": {
        get: {
          summary: "Paid ($0.005 Base USDC x402) Offer Copy Conversion & Bias Audit",
          parameters: [{ name: "text", in: "query", schema: { type: "string" } }],
          responses: {
            200: { description: "Copy conversion audit" },
            402: { description: "x402 Payment Required ($0.005 Base USDC)" },
          },
        },
        post: {
          summary: "Paid ($0.005 Base USDC x402) Offer Copy Conversion & Bias Audit (POST)",
          responses: {
            200: { description: "Copy conversion audit" },
            402: { description: "x402 Payment Required ($0.005 Base USDC)" },
          },
        },
      },
      "/api/kit-manifest": {
        get: { summary: "Inspect $19 OfferPulse Economics Kit file manifest", responses: { 200: { description: "Manifest JSON" } } },
      },
      "/api/verify-tx": {
        post: { summary: "Verify 5-chain USDC/USDT tx hash to unlock $19 Economics Kit ZIP", responses: { 200: { description: "License token and download URL" } } },
      },
      "/mcp": {
        post: { summary: "Streamable HTTP MCP server (4 read-only annotated tools)", responses: { 200: { description: "JSON-RPC response" } } },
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
