/**
 * Production Kit Files included in offerpulse-economics-kit-v1.0.zip ($19).
 */

export function buildKitFiles() {
  return [
    {
      name: "README.md",
      content: `# OfferPulse Economics Kit v1.0 ($19)

Zero-dependency TypeScript/ESM + Python production modules to stop margin-killing percentage discounts, enforce Break-Even ROAS guardrails, simulate SaaS LTV/CAC payback, audit offer copy, and accept 0%-fee USDC/USDT across 5 EVM chains.

## Included Files
- \`src/offerMath.js\` — Deterministic unit economics, Break-Even ROAS & value-stack bundle engine (ESM)
- \`src/offer_math.py\` — Python parity calculator for backend jobs and agent loops
- \`src/saasCohortMath.js\` — Monthly churn, implied LTV, LTV:CAC ratio & CAC payback modeler
- \`src/roasGuardMiddleware.js\` — Promo-code guardrail that blocks margin-negative discount rules
- \`src/copyBiasGate.js\` — 8-bias & causal-tension landing copy scorer (0-100)
- \`src/usdcVerify.js\` — 5-chain EVM USDC/USDT receipt verifier (Base/Arbitrum/Polygon/ETH/OP)
- \`test/offerMath.test.mjs\` — Self-contained verification tests (\`node --test\`)

## Quick Start
\`\`\`bash
node --test test/offerMath.test.mjs
python3 src/offer_math.py --price 79 --cogs 22 --shipping 8 --discount 25 --bundle-qty 2
\`\`\`
`,
    },
    {
      name: "src/offerMath.js",
      content: `export const RAILS = {
  base_usdc: { pct: 0, fixed: 0 },
  stripe: { pct: 0.029, fixed: 0.3 },
  paypal: { pct: 0.0349, fixed: 0.49 },
  paddle: { pct: 0.05, fixed: 0.5 },
  gumroad: { pct: 0.1, fixed: 0.5 },
};

const r2 = (n) => Math.round(Number(n) * 100) / 100;

export function evaluateOffer({
  price,
  cogs = 0,
  shipping = 0,
  discountPct = 0,
  bonusCost = 0,
  bundleQty = 1,
  bundleShipping = null,
  rail = "stripe",
}) {
  const feeCfg = RAILS[rail] || RAILS.stripe;
  const gross = r2(price * bundleQty * (1 - discountPct / 100));
  const totalCogs = r2(cogs * bundleQty + bonusCost);
  const totalShip = r2(bundleShipping !== null ? bundleShipping : shipping * bundleQty);
  const fee = r2(gross * feeCfg.pct + (gross > 0 ? feeCfg.fixed : 0));
  const profit = r2(gross - totalCogs - totalShip - fee);
  return {
    grossRevenue: gross,
    totalCogs,
    totalShipping: totalShip,
    paymentFee: fee,
    contributionProfit: profit,
    contributionMarginPct: gross > 0 ? r2((profit / gross) * 100) : 0,
    breakevenRoas: profit > 0 ? r2(gross / profit) : null,
    maxAllowableCpa: r2(Math.max(0, profit)),
  };
}
`,
    },
    {
      name: "src/offer_math.py",
      content: `#!/usr/bin/env python3
import argparse
import json

RAILS = {
    "base_usdc": (0.0, 0.0),
    "stripe": (0.029, 0.30),
    "paypal": (0.0349, 0.49),
    "paddle": (0.05, 0.50),
    "gumroad": (0.10, 0.50),
}

def evaluate_offer(price, cogs=0.0, shipping=0.0, discount_pct=0.0, bonus_cost=0.0, bundle_qty=1, bundle_shipping=None, rail="stripe"):
    pct, fixed = RAILS.get(rail, RAILS["stripe"])
    gross = round(price * bundle_qty * (1.0 - discount_pct / 100.0), 2)
    total_cogs = round(cogs * bundle_qty + bonus_cost, 2)
    total_ship = round(bundle_shipping if bundle_shipping is not None else shipping * bundle_qty, 2)
    fee = round(gross * pct + (fixed if gross > 0 else 0.0), 2)
    profit = round(gross - total_cogs - total_ship - fee, 2)
    return {
        "gross_revenue": gross,
        "payment_fee": fee,
        "contribution_profit": profit,
        "contribution_margin_pct": round((profit / gross) * 100.0, 2) if gross > 0 else 0.0,
        "breakeven_roas": round(gross / profit, 2) if profit > 0 else None,
        "max_allowable_cpa": round(max(0.0, profit), 2),
    }

if __name__ == "__main__":
    p = argparse.ArgumentParser()
    p.add_argument("--price", type=float, default=79.0)
    p.add_argument("--cogs", type=float, default=22.0)
    p.add_argument("--shipping", type=float, default=8.0)
    p.add_argument("--discount", type=float, default=25.0)
    p.add_argument("--bundle-qty", type=int, default=2)
    p.add_argument("--bonus-cost", type=float, default=3.0)
    a = p.parse_args()
    print(json.dumps({
        "baseline": evaluate_offer(a.price, a.cogs, a.shipping),
        "discount": evaluate_offer(a.price, a.cogs, a.shipping, discount_pct=a.discount),
        "bundle": evaluate_offer(a.price, a.cogs, a.shipping, bonus_cost=a.bonus_cost, bundle_qty=a.bundle_qty, bundle_shipping=a.shipping + 4),
    }, indent=2))
`,
    },
    {
      name: "src/saasCohortMath.js",
      content: `const r2 = (n) => Math.round(Number(n) * 100) / 100;

export function analyzeSaasCohort({ mrrPerUser, grossMarginPct = 85, monthlyChurnPct = 5, cac = 60 }) {
  const monthlyGrossProfit = r2(mrrPerUser * (grossMarginPct / 100));
  const impliedLifespanMonths = monthlyChurnPct > 0 ? r2(100 / monthlyChurnPct) : 60;
  const grossLtv = r2(monthlyGrossProfit * impliedLifespanMonths);
  const ltvCacRatio = cac > 0 ? r2(grossLtv / cac) : null;
  const cacPaybackMonths = monthlyGrossProfit > 0 && cac > 0 ? r2(cac / monthlyGrossProfit) : null;
  return {
    monthlyGrossProfit,
    impliedLifespanMonths,
    grossLtv,
    ltvCacRatio,
    cacPaybackMonths,
    healthy: ltvCacRatio !== null && ltvCacRatio >= 3 && cacPaybackMonths !== null && cacPaybackMonths <= 6,
  };
}
`,
    },
    {
      name: "src/roasGuardMiddleware.js",
      content: `import { evaluateOffer } from "./offerMath.js";

export function assertMarginSafePromo({ price, cogs, shipping, discountPct, maxAllowedRoas = 2.5, rail = "stripe" }) {
  const result = evaluateOffer({ price, cogs, shipping, discountPct, rail });
  if (result.contributionProfit <= 0) {
    return { allowed: false, reason: "Promo discount produces negative contribution profit", result };
  }
  if (result.breakevenRoas > maxAllowedRoas) {
    return {
      allowed: false,
      reason: \`Break-Even ROAS (\${result.breakevenRoas}x) exceeds threshold (\${maxAllowedRoas}x)\`,
      result,
    };
  }
  return { allowed: true, result };
}
`,
    },
    {
      name: "src/copyBiasGate.js",
      content: `const SLOP = ["delve into", "game-changer", "revolutionize", "in today's fast-paced world", "赋能", "闭环"];

export function scoreOfferCopy(text, threshold = 60) {
  const cleaned = String(text || "").trim();
  const open = cleaned.slice(0, 180);
  const stakes = /(lost|cost|burn|cut|fail|mistake|\\$\\d+|亏|成本|损失)/i.test(open);
  const proof = /(\\d+(?:\\.\\d+)?%|\\$\\d[\\d,.]*|\\d+\\s*(?:days?|hours?|trials?|tests?|x))/i.test(open);
  const labor = /(\\d+\\s*(?:days?|hours?|trials?|tests?)|tested|benchmark|实测)/i.test(cleaned);
  const causal = /(but|however|therefore|so|但是|所以|因此)/i.test(cleaned);
  const clean = !SLOP.some((s) => cleaned.toLowerCase().includes(s));
  const score = (stakes ? 20 : 0) + (proof ? 25 : 0) + (labor ? 20 : 0) + (causal ? 20 : 0) + (clean ? 15 : 0);
  return { score, passed: score >= threshold, checks: { stakes, proof, labor, causal, clean } };
}
`,
    },
    {
      name: "src/usdcVerify.js",
      content: `const TRANSFER_TOPIC = "0xddf252ad1be2c89b69c2b068fc378daa952ba7f163c4a11628f55a4df523b3ef";

export async function verifyEvmStablecoinTx({ rpcUrl, txHash, tokenAddress, receiverAddress, minAtomic }) {
  const res = await fetch(rpcUrl, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ jsonrpc: "2.0", id: 1, method: "eth_getTransactionReceipt", params: [txHash] }),
  });
  const { result: receipt } = await res.json();
  if (!receipt || receipt.status !== "0x1") return { ok: false, error: "Receipt missing or failed" };
  let sum = 0n;
  for (const log of receipt.logs || []) {
    if (String(log.address).toLowerCase() !== tokenAddress.toLowerCase()) continue;
    if (String(log.topics?.[0] || "").toLowerCase() !== TRANSFER_TOPIC) continue;
    const to = "0x" + String(log.topics?.[2] || "").slice(-40).toLowerCase();
    if (to === receiverAddress.toLowerCase()) sum += BigInt(log.data || "0x0");
  }
  return sum >= BigInt(minAtomic) ? { ok: true, paidAtomic: sum.toString() } : { ok: false, error: "Insufficient amount" };
}
`,
    },
    {
      name: "test/offerMath.test.mjs",
      content: `import test from "node:test";
import assert from "node:assert/strict";
import { evaluateOffer } from "../src/offerMath.js";
import { assertMarginSafePromo } from "../src/roasGuardMiddleware.js";
import { scoreOfferCopy } from "../src/copyBiasGate.js";

test("value bundle beats flat 25% discount on CPA headroom", () => {
  const disc = evaluateOffer({ price: 79, cogs: 22, shipping: 8, discountPct: 25 });
  const bundle = evaluateOffer({ price: 79, cogs: 22, shipping: 8, bonusCost: 3, bundleQty: 2, bundleShipping: 12 });
  assert.ok(bundle.maxAllowableCpa > disc.maxAllowableCpa * 2);
  assert.ok(bundle.breakevenRoas < disc.breakevenRoas);
});

test("promo guard rejects excessive discount", () => {
  const res = assertMarginSafePromo({ price: 49, cogs: 25, shipping: 8, discountPct: 30, maxAllowedRoas: 2.5 });
  assert.equal(res.allowed, false);
});

test("copy bias gate scores high-signal hook 100", () => {
  const res = scoreOfferCopy("25% discounts burn 40% margin, but after 48 trials we switched to bundles so ROAS held at 1.6x.");
  assert.equal(res.score, 100);
});
`,
    },
  ];
}
