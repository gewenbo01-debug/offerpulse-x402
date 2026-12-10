/**
 * Unified HTTP Router for OfferPulse x402 (Vercel Serverless + Node HTTP).
 */

import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { CANONICAL_URL, PRICING, SERVICE_ID, SERVICE_VERSION } from "./config.js";
import {
  buildAgentCard,
  buildLlmsTxt,
  buildMcpDiscovery,
  buildOpenApiSpec,
  buildRobotsTxt,
  buildSitemapXml,
  buildX402Discovery,
} from "./discovery.js";
import { handleMcpRequest } from "./mcp.js";
import { auditOfferCopy, simulateOfferEconomics, stressTestSensitivity, validateOfferInput } from "./offerEngine.js";
import { renderBadgeSvg, renderBenchmarkPage, renderHomePage, renderReportPage } from "./pages.js";
import { buildZipBuffer, getKitManifest, verifyOnChainStablecoinOrder, verifyOrderToken } from "./txVerifier.js";
import { verifyAndSettleX402 } from "./x402.js";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const ICON_PATH = path.resolve(__dirname, "../public/icon.svg");
const OG_IMAGE_PATH = path.resolve(__dirname, "../public/og.png");

function corsHeaders(extra = {}) {
  return {
    "Access-Control-Allow-Origin": "*",
    "Access-Control-Allow-Methods": "GET, HEAD, POST, OPTIONS",
    "Access-Control-Allow-Headers": "Content-Type, PAYMENT-SIGNATURE, X-PAYMENT, Authorization, Mcp-Session-Id",
    "Access-Control-Expose-Headers": "PAYMENT-REQUIRED, PAYMENT-RESPONSE, X-PAYMENT-RESPONSE",
    ...extra,
  };
}

function sendJson(res, status, data, extraHeaders = {}, isHead = false) {
  res.writeHead(status, corsHeaders({ "Content-Type": "application/json; charset=utf-8", ...extraHeaders }));
  res.end(isHead ? undefined : JSON.stringify(data, null, 2));
}

function sendText(res, status, text, contentType = "text/plain; charset=utf-8", isHead = false) {
  res.writeHead(status, corsHeaders({ "Content-Type": contentType }));
  res.end(isHead ? undefined : text);
}

async function readJsonBody(req) {
  if (req.body && typeof req.body === "object") return req.body;
  const chunks = [];
  for await (const chunk of req) chunks.push(chunk);
  const raw = Buffer.concat(chunks).toString("utf8").trim();
  if (!raw) return {};
  return JSON.parse(raw);
}

function getBaseUrl(req) {
  const host = req.headers["x-forwarded-host"] || req.headers.host;
  if (!host) return CANONICAL_URL;
  const proto =
    req.headers["x-forwarded-proto"] ||
    (String(host).startsWith("127.0.0.1") || String(host).startsWith("localhost") ? "http" : "https");
  return `${proto}://${host}`;
}

export async function routeRequest(req, res, deps = {}) {
  const rawMethod = String(req.method || "GET").toUpperCase();
  if (rawMethod === "OPTIONS") {
    res.writeHead(204, corsHeaders());
    return res.end();
  }
  const isHead = rawMethod === "HEAD";
  const method = isHead ? "GET" : rawMethod;
  const fetchFn = deps.fetchFn || fetch;
  const baseUrl = getBaseUrl(req);
  const urlObj = new URL(req.url || "/", baseUrl);
  const pathname = urlObj.pathname;
  const query = Object.fromEntries(urlObj.searchParams.entries());

  if (pathname === "/icon.svg" && method === "GET") {
    return sendText(res, 200, fs.readFileSync(ICON_PATH, "utf8"), "image/svg+xml; charset=utf-8", isHead);
  }
  if (pathname === "/og.png" && method === "GET" && fs.existsSync(OG_IMAGE_PATH)) {
    res.writeHead(200, corsHeaders({ "Content-Type": "image/png" }));
    return res.end(isHead ? undefined : fs.readFileSync(OG_IMAGE_PATH));
  }
  if (pathname === "/api/health" && method === "GET") {
    return sendJson(res, 200, { ok: true, service: SERVICE_ID, version: SERVICE_VERSION }, {}, isHead);
  }
  if ((pathname === "/.well-known/x402.json" || pathname === "/.well-known/x402" || pathname === "/api/x402/catalog") && method === "GET") {
    return sendJson(res, 200, buildX402Discovery(baseUrl), {}, isHead);
  }
  if (pathname === "/.well-known/mcp.json" && method === "GET") {
    return sendJson(res, 200, buildMcpDiscovery(baseUrl), {}, isHead);
  }
  if ((pathname === "/.well-known/agent-card.json" || pathname === "/.well-known/agent.json") && method === "GET") {
    return sendJson(res, 200, buildAgentCard(baseUrl), {}, isHead);
  }
  if (pathname === "/openapi.json" && method === "GET") {
    return sendJson(res, 200, buildOpenApiSpec(baseUrl), {}, isHead);
  }
  if (pathname === "/llms.txt" && method === "GET") {
    return sendText(res, 200, buildLlmsTxt(baseUrl), "text/plain; charset=utf-8", isHead);
  }
  if (pathname === "/robots.txt" && method === "GET") {
    return sendText(res, 200, buildRobotsTxt(baseUrl), "text/plain; charset=utf-8", isHead);
  }
  if (pathname === "/sitemap.xml" && method === "GET") {
    return sendText(res, 200, buildSitemapXml(baseUrl), "application/xml; charset=utf-8", isHead);
  }
  if (pathname === "/api/kit-manifest" && method === "GET") {
    return sendJson(res, 200, { ok: true, ...getKitManifest() }, {}, isHead);
  }
  if (pathname === "/api/sample/offer-audit" && method === "GET") {
    const sample = stressTestSensitivity({
      price: 79,
      cogs: 22,
      shipping: 8,
      discountPct: 25,
      bonusCost: 3,
      bundleQty: 2,
      bundleShipping: 12,
      paymentRail: "stripe",
      cac: 28,
    });
    return sendJson(res, 200, sample, {}, isHead);
  }
  if (pathname === "/api/simulate" && (method === "GET" || method === "POST")) {
    let params = query;
    if (method === "POST") {
      try {
        params = { ...query, ...(await readJsonBody(req)) };
      } catch {
        return sendJson(res, 400, { ok: false, error: "Invalid JSON body" });
      }
    }
    const result = simulateOfferEconomics(params);
    return sendJson(res, result.ok ? 200 : 400, result, {}, isHead);
  }
  if (pathname === "/api/copy-score" && (method === "GET" || method === "POST")) {
    let params = query;
    if (method === "POST") {
      try {
        params = { ...query, ...(await readJsonBody(req)) };
      } catch {
        return sendJson(res, 400, { ok: false, error: "Invalid JSON body" });
      }
    }
    const result = auditOfferCopy(params);
    return sendJson(res, result.ok ? 200 : 400, result, {}, isHead);
  }

  if (pathname === "/api/offer-stress-test" && (method === "GET" || method === "POST")) {
    let bodyObj = {};
    if (method === "POST") {
      try {
        bodyObj = await readJsonBody(req);
      } catch {
        bodyObj = {};
      }
    }
    const params = { ...query, ...bodyObj };
    const gate = await verifyAndSettleX402({
      headers: req.headers,
      amountAtomic: PRICING.stressTestAtomic,
      resourceUrl: `${baseUrl}/api/offer-stress-test`,
      description: "25-point Offer Math, Discount Death-Spiral & 5-Rail Margin Stress Test ($0.01 Base USDC).",
      routePath: "/api/offer-stress-test",
      preVerifyFn: () => validateOfferInput(params),
      fetchFn,
    });
    if (!gate.paid) return sendJson(res, gate.status, gate.body, gate.headers, isHead);
    const result = stressTestSensitivity(params);
    return sendJson(res, 200, { ...result, payment: { payer: gate.payer, transaction: gate.transaction } }, gate.headers, isHead);
  }

  if (pathname === "/api/copy-audit" && (method === "GET" || method === "POST")) {
    let bodyObj = {};
    if (method === "POST") {
      try {
        bodyObj = await readJsonBody(req);
      } catch {
        bodyObj = {};
      }
    }
    const params = { ...query, ...bodyObj };
    const gate = await verifyAndSettleX402({
      headers: req.headers,
      amountAtomic: PRICING.copyAuditAtomic,
      resourceUrl: `${baseUrl}/api/copy-audit`,
      description: "Deterministic 8-Bias & South Park Causal Tension Offer Copy Audit ($0.005 Base USDC).",
      routePath: "/api/copy-audit",
      preVerifyFn: () =>
        String(params.text || "").trim() ? { ok: true } : { ok: false, status: 400, error: "text parameter is required" },
      fetchFn,
    });
    if (!gate.paid) return sendJson(res, gate.status, gate.body, gate.headers, isHead);
    const result = auditOfferCopy(params);
    return sendJson(res, 200, { ...result, payment: { payer: gate.payer, transaction: gate.transaction } }, gate.headers, isHead);
  }

  if (pathname === "/api/verify-tx" && method === "POST") {
    let body;
    try {
      body = await readJsonBody(req);
    } catch {
      return sendJson(res, 400, { ok: false, error: "Invalid JSON body" });
    }
    const resObj = await verifyOnChainStablecoinOrder({ chain: body.chain, txHash: body.txHash }, { fetchFn });
    return sendJson(res, resObj.ok ? 200 : 400, resObj);
  }

  if (pathname === "/api/download-kit" && method === "GET") {
    const claims = verifyOrderToken(query.token);
    if (!claims) return sendJson(res, 401, { ok: false, error: "Invalid or expired kit license token" });
    const zipBuf = buildZipBuffer();
    res.writeHead(
      200,
      corsHeaders({
        "Content-Type": "application/zip",
        "Content-Disposition": 'attachment; filename="offerpulse-economics-kit-v1.0.zip"',
        "Content-Length": String(zipBuf.length),
      })
    );
    return res.end(isHead ? undefined : zipBuf);
  }

  if (pathname === "/mcp" && method === "POST") {
    let body;
    try {
      body = await readJsonBody(req);
    } catch {
      return sendJson(res, 400, { jsonrpc: "2.0", id: null, error: { code: -32700, message: "Parse error" } });
    }
    const rpcRes = await handleMcpRequest(body);
    return sendJson(res, 200, rpcRes);
  }

  if (pathname === "/badge.svg" && method === "GET") {
    return sendText(res, 200, renderBadgeSvg(query), "image/svg+xml; charset=utf-8", isHead);
  }
  if (pathname === "/report" && method === "GET") {
    return sendText(res, 200, renderReportPage(query), "text/html; charset=utf-8", isHead);
  }
  if ((pathname.startsWith("/benchmarks/") || pathname.startsWith("/guides/")) && method === "GET") {
    const slug = pathname.replace(/^\/(?:benchmarks|guides)\//, "").replace(/\/$/, "");
    const html = renderBenchmarkPage(slug);
    if (html) return sendText(res, 200, html, "text/html; charset=utf-8", isHead);
  }
  if (pathname === "/" && method === "GET") {
    return sendText(res, 200, renderHomePage(), "text/html; charset=utf-8", isHead);
  }

  return sendJson(res, 404, { ok: false, error: "Not found", path: pathname }, {}, isHead);
}
