/**
 * Deterministic Unit Economics, Break-Even ROAS, Bundle Optimizer & Copy Bias Engine.
 */

import crypto from "node:crypto";
import { PAYMENT_RAILS } from "./config.js";

const SLOP_PHRASES = [
  "在这个快速发展的时代",
  "毋庸置疑",
  "总而言之",
  "不仅如此",
  "让我们拭目以待",
  "干货满满",
  "建议收藏",
  "赋能",
  "抓手",
  "闭环",
  "颠覆性",
  "史诗级",
  "delve into",
  "in today's fast-paced world",
  "game-changer",
  "revolutionize",
];

const STAKES_RE = /(亏|赔|踩坑|失误|血亏|淘汰|封号|下架|冻结|失败|教训|成本|代价|烧掉|损失|\$\d+|¥\d+|mistake|lost|cost|fail|ban|burn|drain|leak|cut)/i;
const PROOF_RE = /(\d+(?:\.\d+)?%|\$\d[\d,.]*|¥\d[\d,.]*|\d+[kKwW万亿]+|\d+\s*(?:次|条|天|小时|分钟|Star|stars|ms|fps|ROAS|days?|hours?|trials?|tests?|x))/i;
const LABOR_RE = /(\d+\s*(?:天|小时|分钟|次|轮|条|个|家|版|days?|hours?|trials?|tests?|iterations?)|实测|复盘|拆解|对比|audit|tested|benchmark)/i;
const LINEAR_RE = /(然后|接着|紧接着|and then)/gi;
const CAUSAL_RE = /(但是|然而|却|所以|因此|结果|but|however|therefore|so)/gi;

function round2(val) {
  return Math.round(Number(val) * 100) / 100;
}

function toFiniteNumber(val, fallback) {
  if (val === undefined || val === null || val === "") return fallback;
  const num = Number(val);
  return Number.isFinite(num) ? num : fallback;
}

export function validateOfferInput(raw = {}) {
  const price = toFiniteNumber(raw.price, 79);
  const cogs = toFiniteNumber(raw.cogs, 22);
  const shipping = toFiniteNumber(raw.shipping, 8);
  const discountPct = toFiniteNumber(raw.discountPct ?? raw.discount, 25);
  const bonusCost = toFiniteNumber(raw.bonusCost, 3);
  const bundleQty = Math.round(toFiniteNumber(raw.bundleQty, 2));
  const bundleShipping = toFiniteNumber(raw.bundleShipping, shipping + 4);
  const paymentRail = String(raw.paymentRail || "stripe").toLowerCase();
  const monthlyChurnPct = toFiniteNumber(raw.monthlyChurnPct, 0);
  const cac = toFiniteNumber(raw.cac, 28);
  const targetMonthlyProfit = toFiniteNumber(raw.targetMonthlyProfit, 10000);

  if (price <= 0 || price > 1_000_000) return { ok: false, error: "price must be between 0 and 1,000,000" };
  if (cogs < 0 || shipping < 0 || bonusCost < 0 || bundleShipping < 0 || cac < 0) {
    return { ok: false, error: "costs cannot be negative" };
  }
  if (discountPct < 0 || discountPct >= 95) return { ok: false, error: "discountPct must be in [0, 95)" };
  if (bundleQty < 1 || bundleQty > 50) return { ok: false, error: "bundleQty must be between 1 and 50" };
  if (monthlyChurnPct < 0 || monthlyChurnPct >= 100) return { ok: false, error: "monthlyChurnPct must be in [0, 100)" };
  if (!PAYMENT_RAILS[paymentRail]) {
    return { ok: false, error: `paymentRail must be one of: ${Object.keys(PAYMENT_RAILS).join(", ")}` };
  }

  return {
    ok: true,
    params: {
      price,
      cogs,
      shipping,
      discountPct,
      bonusCost,
      bundleQty,
      bundleShipping,
      paymentRail,
      monthlyChurnPct,
      cac,
      targetMonthlyProfit,
    },
  };
}

export function evaluateOfferScenario({
  price,
  cogs,
  shipping,
  discountPct = 0,
  bonusCost = 0,
  bundleQty = 1,
  bundleShipping = null,
  paymentRail = "stripe",
  cac = 0,
  monthlyChurnPct = 0,
  targetMonthlyProfit = 10000,
}) {
  const rail = PAYMENT_RAILS[paymentRail] || PAYMENT_RAILS.stripe;
  const grossRevenue = round2(price * bundleQty * (1 - discountPct / 100));
  const totalCogs = round2(cogs * bundleQty + bonusCost);
  const totalShipping = round2(bundleShipping !== null ? bundleShipping : shipping * bundleQty);
  const paymentFee = round2(grossRevenue * rail.pct + (grossRevenue > 0 ? rail.fixed : 0));

  const contributionProfit = round2(grossRevenue - totalCogs - totalShipping - paymentFee);
  const contributionMarginPct = grossRevenue > 0 ? round2((contributionProfit / grossRevenue) * 100) : 0;
  const breakevenRoas = contributionProfit > 0 ? round2(grossRevenue / contributionProfit) : null;
  const maxAllowableCpa = round2(Math.max(0, contributionProfit));
  const netAfterCac = round2(contributionProfit - cac);

  let saas = null;
  if (monthlyChurnPct > 0) {
    const impliedLtvMonths = round2(100 / monthlyChurnPct);
    const grossLtv = round2(contributionProfit * impliedLtvMonths);
    const ltvCacRatio = cac > 0 ? round2(grossLtv / cac) : null;
    const cacPaybackMonths = contributionProfit > 0 && cac > 0 ? round2(cac / contributionProfit) : null;
    saas = { impliedLtvMonths, grossLtv, ltvCacRatio, cacPaybackMonths };
  }

  const ordersForTarget =
    contributionProfit > 0 ? Math.ceil(targetMonthlyProfit / contributionProfit) : null;

  return {
    grossRevenue,
    totalCogsAndBonus: totalCogs,
    totalShipping,
    paymentRail,
    paymentFee,
    contributionProfit,
    contributionMarginPct,
    breakevenRoas,
    maxAllowableCpa,
    netAfterCac,
    ordersForTarget,
    saas,
  };
}

export function simulateOfferEconomics(raw = {}) {
  const parsed = validateOfferInput(raw);
  if (!parsed.ok) return parsed;
  const p = parsed.params;

  const baselineSingle = evaluateOfferScenario({
    price: p.price,
    cogs: p.cogs,
    shipping: p.shipping,
    paymentRail: p.paymentRail,
    cac: p.cac,
    monthlyChurnPct: p.monthlyChurnPct,
    targetMonthlyProfit: p.targetMonthlyProfit,
  });

  const flatDiscount = evaluateOfferScenario({
    price: p.price,
    cogs: p.cogs,
    shipping: p.shipping,
    discountPct: p.discountPct,
    paymentRail: p.paymentRail,
    cac: p.cac,
    monthlyChurnPct: p.monthlyChurnPct,
    targetMonthlyProfit: p.targetMonthlyProfit,
  });

  const valueBundle = evaluateOfferScenario({
    price: p.price,
    cogs: p.cogs,
    shipping: p.shipping,
    bonusCost: p.bonusCost,
    bundleQty: p.bundleQty,
    bundleShipping: p.bundleShipping,
    paymentRail: p.paymentRail,
    cac: p.cac,
    monthlyChurnPct: p.monthlyChurnPct,
    targetMonthlyProfit: p.targetMonthlyProfit,
  });

  const baseUsdcBaseline = evaluateOfferScenario({
    price: p.price,
    cogs: p.cogs,
    shipping: p.shipping,
    paymentRail: "base_usdc",
    cac: p.cac,
    monthlyChurnPct: p.monthlyChurnPct,
    targetMonthlyProfit: p.targetMonthlyProfit,
  });

  let verdict = "SCALE_READY";
  if (flatDiscount.contributionProfit <= 0) {
    verdict = "DISCOUNT_DEATH_SPIRAL";
  } else if (baselineSingle.contributionMarginPct < 35) {
    verdict = "MARGIN_TRAP";
  } else if (valueBundle.contributionProfit > baselineSingle.contributionProfit * 1.45) {
    verdict = "BUNDLE_RECOMMENDED";
  }

  const cpaHeadroomGain = round2(valueBundle.maxAllowableCpa - flatDiscount.maxAllowableCpa);
  const roasRelief =
    flatDiscount.breakevenRoas && valueBundle.breakevenRoas
      ? round2(flatDiscount.breakevenRoas - valueBundle.breakevenRoas)
      : null;

  const result = {
    ok: true,
    inputs: p,
    verdict,
    scenarios: {
      baselineSingle,
      flatDiscount,
      valueBundle,
      baseUsdcZeroFeeSingle: baseUsdcBaseline,
    },
    insights: {
      cpaHeadroomGainUsd: cpaHeadroomGain,
      breakevenRoasRelief: roasRelief,
      railFeeSavedPer100OrdersUsd: round2((baselineSingle.paymentFee - baseUsdcBaseline.paymentFee) * 100),
      discountMarginErosionPct: round2(
        baselineSingle.contributionMarginPct - flatDiscount.contributionMarginPct
      ),
    },
  };

  const hash = crypto.createHash("sha256").update(JSON.stringify(result)).digest("hex");
  return { ...result, audit_receipt: { facts_hash: `sha256:${hash}`, deterministic: true } };
}

export function stressTestSensitivity(raw = {}) {
  const sim = simulateOfferEconomics(raw);
  if (!sim.ok) return sim;
  const p = sim.inputs;

  const discountCurve = [0, 10, 15, 20, 25, 30, 40].map((d) => {
    const s = evaluateOfferScenario({
      price: p.price,
      cogs: p.cogs,
      shipping: p.shipping,
      discountPct: d,
      paymentRail: p.paymentRail,
      cac: p.cac,
      monthlyChurnPct: p.monthlyChurnPct,
    });
    return {
      discountPct: d,
      grossRevenue: s.grossRevenue,
      contributionProfit: s.contributionProfit,
      contributionMarginPct: s.contributionMarginPct,
      breakevenRoas: s.breakevenRoas,
      dangerZone: s.breakevenRoas === null || s.breakevenRoas > 2.5,
    };
  });

  const bundleMatrix = [1, 2, 3, 4].map((qty) => {
    const s = evaluateOfferScenario({
      price: p.price,
      cogs: p.cogs,
      shipping: p.shipping,
      bonusCost: qty > 1 ? p.bonusCost : 0,
      bundleQty: qty,
      bundleShipping: qty === 1 ? p.shipping : p.bundleShipping + (qty - 2) * 2,
      paymentRail: p.paymentRail,
      cac: p.cac,
      monthlyChurnPct: p.monthlyChurnPct,
      targetMonthlyProfit: p.targetMonthlyProfit,
    });
    return {
      bundleQty: qty,
      grossRevenue: s.grossRevenue,
      contributionProfit: s.contributionProfit,
      breakevenRoas: s.breakevenRoas,
      maxAllowableCpa: s.maxAllowableCpa,
      ordersForTarget: s.ordersForTarget,
    };
  });

  const railComparison = Object.keys(PAYMENT_RAILS).map((railKey) => {
    const s = evaluateOfferScenario({
      price: p.price,
      cogs: p.cogs,
      shipping: p.shipping,
      bonusCost: p.bonusCost,
      bundleQty: p.bundleQty,
      bundleShipping: p.bundleShipping,
      paymentRail: railKey,
      targetMonthlyProfit: p.targetMonthlyProfit,
    });
    return {
      rail: railKey,
      label: PAYMENT_RAILS[railKey].label,
      paymentFee: s.paymentFee,
      contributionProfit: s.contributionProfit,
      annualFeeDragAt1000OrdersUsd: round2(s.paymentFee * 1000),
    };
  });

  const bestBundle = [...bundleMatrix].sort((a, b) => b.contributionProfit - a.contributionProfit)[0];
  const firstDanger = discountCurve.find((d) => d.dangerZone) || null;

  return {
    ...sim,
    stressTest: {
      discountCurve,
      bundleMatrix,
      railComparison,
      optimalBundleQty: bestBundle.bundleQty,
      optimalBundleProfitUsd: bestBundle.contributionProfit,
      discountDangerThresholdPct: firstDanger ? firstDanger.discountPct : null,
    },
  };
}

export function auditOfferCopy({ text = "", threshold = 60 } = {}) {
  const cleaned = String(text || "").trim();
  if (!cleaned) {
    return { ok: false, error: "text is required to audit offer copy" };
  }
  const opening = cleaned.slice(0, 180);
  const issues = [];

  const hasStakes = STAKES_RE.test(opening);
  const hasProof = PROOF_RE.test(opening);
  const hasLabor = LABOR_RE.test(cleaned);

  const linearHits = (cleaned.match(LINEAR_RE) || []).length;
  const causalHits = (cleaned.match(CAUSAL_RE) || []).length;
  const causalOk = causalHits >= 1 && linearHits <= causalHits + 1;

  const lower = cleaned.toLowerCase();
  const slopHits = SLOP_PHRASES.filter((phrase) => lower.includes(phrase.toLowerCase()));
  const slopOk = slopHits.length === 0;

  let score = 0;
  if (hasStakes) score += 20;
  else issues.push("Opening lacks stakes/cost hook (highlight concrete loss, cost, or mistake).");

  if (hasProof) score += 25;
  else issues.push("Opening 180 chars lack verifiable proof numbers ($, %, hours, or test counts).");

  if (hasLabor) score += 20;
  else issues.push("Missing labor illusion signal (state testing hours, sample size, or trials).");

  if (causalOk) score += 20;
  else issues.push(`Weak narrative tension (linear=${linearHits}, causal=${causalHits}): use 'but/so/therefore'.`);

  if (slopOk) score += 15;
  else issues.push(`AI slop phrases detected: ${slopHits.join(", ")}`);

  const grade = score >= 90 ? "A" : score >= 75 ? "B" : score >= 60 ? "C" : score >= 40 ? "D" : "F";
  return {
    ok: true,
    score,
    grade,
    passed: score >= Number(threshold || 60),
    charCount: cleaned.length,
    withinX280Limit: cleaned.length <= 280,
    checks: {
      stakesHook: hasStakes,
      openingProof: hasProof,
      laborIllusion: hasLabor,
      causalTension: causalOk,
      antiSlopNameTest: slopOk,
    },
    metrics: { linearHits, causalHits, slopHits },
    issues,
  };
}
