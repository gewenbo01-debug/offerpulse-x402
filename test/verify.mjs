import test from "node:test";
import assert from "node:assert/strict";
import http from "node:http";
import { spawnSync } from "node:child_process";
import { PAY_TO_ADDRESS } from "../src/config.js";
import { routeRequest } from "../src/router.js";
import { buildZipBuffer, verifyOnChainStablecoinOrder } from "../src/txVerifier.js";

function createMockFetch() {
  return async (url, init = {}) => {
    const body = init.body ? JSON.parse(init.body) : {};
    if (String(url).includes("/verify")) {
      return new Response(JSON.stringify({ isValid: true, payer: "0x1111111111111111111111111111111111111111" }), { status: 200 });
    }
    if (String(url).includes("/settle")) {
      return new Response(JSON.stringify({ success: true, transaction: "0x" + "a".repeat(64), payer: "0x1111111111111111111111111111111111111111" }), { status: 200 });
    }
    if (body.method === "eth_getTransactionReceipt") {
      // Arbitrum USDT >= $19 (19_000_000)
      const usdtContract = "0xFd086bC7CD5C481DCC9C85ebE478A1C0b69FCbb9";
      const toTopic = "0x000000000000000000000000" + PAY_TO_ADDRESS.slice(2).toLowerCase();
      const fromTopic = "0x000000000000000000000000" + "22".repeat(20);
      const transferTopic = "0xddf252ad1be2c89b69c2b068fc378daa952ba7f163c4a11628f55a4df523b3ef";
      return new Response(
        JSON.stringify({
          jsonrpc: "2.0",
          id: 1,
          result: {
            status: "0x1",
            from: "0x" + "22".repeat(20),
            logs: [
              {
                address: usdtContract,
                topics: [transferTopic, fromTopic, toTopic],
                data: "0x" + (19_000_000n).toString(16).padStart(64, "0"),
              },
            ],
          },
        }),
        { status: 200 }
      );
    }
    return new Response("{}", { status: 404 });
  };
}

async function withServer(fn) {
  const mockFetch = createMockFetch();
  const server = http.createServer((req, res) => routeRequest(req, res, { fetchFn: mockFetch }));
  await new Promise((resolve) => server.listen(0, "127.0.0.1", resolve));
  const { port } = server.address();
  const baseUrl = `http://127.0.0.1:${port}`;
  try {
    await fn(baseUrl);
  } finally {
    await new Promise((resolve) => server.close(resolve));
  }
}

test("discovery, SSR pages, HEAD routes & sample API work", async () => {
  await withServer(async (base) => {
    for (const path of [
      "/",
      "/api/health",
      "/.well-known/x402.json",
      "/.well-known/mcp.json",
      "/.well-known/agent-card.json",
      "/openapi.json",
      "/llms.txt",
      "/robots.txt",
      "/sitemap.xml",
      "/icon.svg",
      "/badge.svg",
      "/report",
      "/benchmarks/20-percent-discount-vs-value-bundle-roas",
      "/api/sample/offer-audit",
      "/api/simulate?price=79&cogs=22&shipping=8&discountPct=25&bundleQty=2",
      "/api/kit-manifest",
    ]) {
      const r = await fetch(`${base}${path}`);
      assert.equal(r.status, 200, `${path} expected 200`);
    }
    const headHome = await fetch(`${base}/`, { method: "HEAD" });
    assert.equal(headHome.status, 200);
    const headMap = await fetch(`${base}/sitemap.xml`, { method: "HEAD" });
    assert.equal(headMap.status, 200);
  });
});

test("x402 paid endpoints return 402-first and settle on valid payment", async () => {
  await withServer(async (base) => {
    for (const endpoint of ["/api/offer-stress-test", "/api/copy-audit"]) {
      const unauth = await fetch(`${base}${endpoint}`);
      assert.equal(unauth.status, 402);
      assert.ok(unauth.headers.get("payment-required"));
    }

    const fakeSig = Buffer.from(JSON.stringify({ x402Version: 2, payload: { sig: "0x123" } })).toString("base64");
    const paid = await fetch(`${base}/api/offer-stress-test?price=79&cogs=22&shipping=8`, {
      headers: { "PAYMENT-SIGNATURE": fakeSig },
    });
    assert.equal(paid.status, 200);
    const body = await paid.json();
    assert.equal(body.ok, true);
    assert.ok(body.stressTest.discountCurve.length === 7);
    assert.ok(paid.headers.get("payment-response"));
  });
});

test("Arbitrum USDT tx verification & ZIP kit download succeed", async () => {
  const txHash = "0x" + "b".repeat(64);
  const res = await verifyOnChainStablecoinOrder({ chain: "arbitrum", txHash }, { fetchFn: createMockFetch() });
  assert.equal(res.ok, true);
  assert.equal(res.symbol, "USDT");
  assert.equal(res.amountUsd, 19);

  await withServer(async (base) => {
    const dl = await fetch(`${base}${res.downloadUrl}`);
    assert.equal(dl.status, 200);
    const buf = Buffer.from(await dl.arrayBuffer());
    assert.equal(buf.slice(0, 2).toString(), "PK");
    assert.ok(buf.length > 1500);
  });
  assert.ok(buildZipBuffer().length > 1500);
});

test("MCP Streamable HTTP & stdio CLI round-trip succeed", async () => {
  await withServer(async (base) => {
    const listRes = await fetch(`${base}/mcp`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ jsonrpc: "2.0", id: 1, method: "tools/list", params: {} }),
    });
    assert.equal(listRes.status, 200);
    const listJson = await listRes.json();
    assert.equal(listJson.result.tools.length, 4);
    assert.equal(listJson.result.tools[0].annotations.readOnlyHint, true);

    const callRes = await fetch(`${base}/mcp`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        jsonrpc: "2.0",
        id: 2,
        method: "tools/call",
        params: { name: "analyze_offer_economics", arguments: { price: 79, cogs: 22, shipping: 8 } },
      }),
    });
    const callJson = await callRes.json();
    assert.equal(callJson.result.isError, false);
  });

  const cli = spawnSync("node", ["bin/cli.mjs", "--stdio"], {
    input: `${JSON.stringify({ jsonrpc: "2.0", id: 9, method: "tools/list", params: {} })}\n`,
    encoding: "utf8",
  });
  assert.equal(cli.status, 0);
  const parsed = JSON.parse(cli.stdout.trim());
  assert.equal(parsed.result.tools.length, 4);
});
