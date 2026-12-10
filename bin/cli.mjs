#!/usr/bin/env node
/**
 * OfferPulse x402 CLI & Local stdio MCP Server.
 * Usage:
 *   npx -y github:gewenbo01-debug/offerpulse-x402 --stdio
 *   npx -y github:gewenbo01-debug/offerpulse-x402 --simulate --price 79 --cogs 22 --shipping 8 --discount 25
 *   npx -y github:gewenbo01-debug/offerpulse-x402 --audit-copy "25% discounts burn 44% profit..."
 */

import readline from "node:readline";
import { handleMcpRequest } from "../src/mcp.js";
import { auditOfferCopy, stressTestSensitivity } from "../src/offerEngine.js";

function parseArgs(argv) {
  const out = { stdio: false, auditCopy: "", price: 79, cogs: 22, shipping: 8, discount: 25, bundleQty: 2, bonusCost: 3, rail: "stripe" };
  for (let i = 0; i < argv.length; i++) {
    const a = argv[i];
    if (a === "--stdio") out.stdio = true;
    else if (a === "--audit-copy" && argv[i + 1]) out.auditCopy = argv[++i];
    else if (a === "--price" && argv[i + 1]) out.price = Number(argv[++i]);
    else if (a === "--cogs" && argv[i + 1]) out.cogs = Number(argv[++i]);
    else if (a === "--shipping" && argv[i + 1]) out.shipping = Number(argv[++i]);
    else if (a === "--discount" && argv[i + 1]) out.discount = Number(argv[++i]);
    else if (a === "--bundle-qty" && argv[i + 1]) out.bundleQty = Number(argv[++i]);
    else if (a === "--bonus-cost" && argv[i + 1]) out.bonusCost = Number(argv[++i]);
    else if (a === "--rail" && argv[i + 1]) out.rail = argv[++i];
  }
  return out;
}

const args = parseArgs(process.argv.slice(2));

if (args.stdio) {
  const rl = readline.createInterface({ input: process.stdin, crlfDelay: Infinity });
  rl.on("line", async (line) => {
    const trimmed = line.trim();
    if (!trimmed) return;
    try {
      const req = JSON.parse(trimmed);
      const res = await handleMcpRequest(req);
      process.stdout.write(`${JSON.stringify(res)}\n`);
    } catch (err) {
      process.stdout.write(
        `${JSON.stringify({ jsonrpc: "2.0", id: null, error: { code: -32700, message: err.message } })}\n`
      );
    }
  });
} else if (args.auditCopy) {
  const res = auditOfferCopy({ text: args.auditCopy });
  console.log(JSON.stringify(res, null, 2));
  process.exit(res.ok ? 0 : 1);
} else {
  const res = stressTestSensitivity({
    price: args.price,
    cogs: args.cogs,
    shipping: args.shipping,
    discountPct: args.discount,
    bundleQty: args.bundleQty,
    bonusCost: args.bonusCost,
    paymentRail: args.rail,
  });
  console.log(JSON.stringify(res, null, 2));
  process.exit(res.ok ? 0 : 1);
}
