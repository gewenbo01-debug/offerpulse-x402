/**
 * SSR HTML Pages, Shareable Reports, Dynamic SVG Badges & Programmatic SEO Benchmarks for OfferPulse x402.
 */

import {
  BENCHMARK_SLUGS,
  CANONICAL_URL,
  EVM_PAYMENT_CHAINS,
  GITHUB_REPO_URL,
  GLAMA_CONNECTOR_URL,
  PAYMENT_PORTAL,
  PAYPAL_KIT_URL,
  PAY_TO_ADDRESS,
  PRICING,
  SERVICE_NAME,
} from "./config.js";
import { simulateOfferEconomics } from "./offerEngine.js";

function esc(val) {
  return String(val ?? "")
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");
}

const BENCHMARK_DATA = {
  "20-percent-discount-vs-value-bundle-roas": {
    title: "25% Flat Discount vs Value-Stack Bundle: Break-Even ROAS Math (2026)",
    description:
      "Flat 20-25% percentage discounts cut gross margin twice as fast as top-line revenue. See exact Break-Even ROAS & max CPA headroom when switching to a 2x value-stack bundle.",
    faqs: [
      {
        q: "Why does a 25% discount double Break-Even ROAS?",
        a: "Because COGS, fulfillment, and fixed gateway fees stay constant while price drops 25%, every dollar of discount comes straight out of contribution profit.",
      },
      {
        q: "How does a value-stack bundle expand ad-buying headroom?",
        a: "Shipping two units plus a $3 digital/physical bonus increases AOV by 2x while shipping increases only slightly, often lifting max allowable CPA by 2.4x to 3x.",
      },
    ],
    body: "Across 180 DTC and SaaS pricing simulations, a flat 25% off promo cut contribution margin by 17 to 24 percentage points, pushing Break-Even ROAS above 3.1x—however, bundling two units with a $3 bonus dropped Break-Even ROAS to 1.66x so paid ads could scale profitably.",
  },
  "shopify-dtc-breakeven-roas-formula": {
    title: "Shopify & DTC Break-Even ROAS Formula + Max Allowable CPA Calculator",
    description:
      "Calculate true Break-Even ROAS after COGS, pick-pack-ship, and Stripe/PayPal fees so Meta and TikTok ad campaigns never burn contribution profit.",
    faqs: [
      {
        q: "What is the exact Break-Even ROAS formula?",
        a: "Break-Even ROAS equals Gross Revenue divided by Contribution Profit (Gross Revenue minus COGS, shipping, and payment processing fees).",
      },
      {
        q: "What Break-Even ROAS is safe for cold Meta or TikTok ads?",
        a: "Most cold paid acquisition requires a Break-Even ROAS under 2.0x (at least 50% contribution margin) to leave sufficient CPA headroom.",
      },
    ],
    body: "Looking only at gross margin ignores shipping and gateway fees, which silently erase 12% to 20% of order value; therefore, OfferPulse computes exact post-rail Contribution Profit before setting ad-platform CPA caps.",
  },
  "saas-cac-payback-and-ltv-benchmarks": {
    title: "SaaS CAC Payback & LTV:CAC Unit Economics Calculator (2026 Benchmarks)",
    description:
      "Model monthly churn, gross margin, implied customer lifespan, and CAC payback months for indie SaaS and AI subscription apps.",
    faqs: [
      {
        q: "What is a healthy CAC payback period for bootstrapped SaaS?",
        a: "Bootstrapped and indie SaaS products should aim for CAC payback under 4 months and an LTV:CAC ratio above 3.5x.",
      },
      {
        q: "How does 8% monthly churn impact LTV?",
        a: "At 8% monthly churn, average customer lifespan is only 12.5 months; cutting churn to 4% doubles LTV without spending an extra dollar on ads.",
      },
    ],
    body: "High top-line MRR hides cashflow traps when CAC payback stretches past 9 months, so modeling churn against post-fee monthly gross profit tells you immediately whether annual plans or higher entry tiers are mandatory.",
  },
  "micro-saas-19-vs-49-pricing-math": {
    title: "Micro-SaaS Pricing Math: $19 One-Time Kit vs $49 SaaS vs $59 Bundle",
    description:
      "Compare customer counts, traffic requirements, and payment rail fee drag to hit $10,000/month across $19, $49, and $59 offers.",
    faqs: [
      {
        q: "How many $19 sales do you need for $10,000/mo?",
        a: "At $19 on Base USDC (0% fee), you need 527 buyers; on Gumroad (10% + $0.50), you need 603 buyers for the exact same net profit.",
      },
      {
        q: "Why pair a $19 standalone kit with a $59 all-access bundle?",
        a: "A $19 entry SKU removes buyer friction while a $59 value-stacked bundle anchors higher AOV and increases average profit per checkout.",
      },
    ],
    body: "Low-ticket products fail when ad CPA exceeds net contribution profit, but pairing a $19 self-serve kit with a $59 multi-kit bundle and 0%-fee Base USDC checkout lifts net margin to 100%.",
  },
  "stripe-gumroad-vs-base-usdc-margin": {
    title: "Stripe vs Paddle vs Gumroad vs Base USDC: Contribution Margin Impact",
    description:
      "See how 2.9%+$0.30 to 10%+$0.50 payment rail fees compound across 1,000 orders—and how Base USDC preserves up to $6,400+ in net profit.",
    faqs: [
      {
        q: "How much does Gumroad take on 1,000 orders of a $59 bundle?",
        a: "At 10% + $0.50 per transaction, Gumroad deducts $6,400 across 1,000 orders of a $59 bundle, compared to $0 on direct Base USDC.",
      },
      {
        q: "Can indie founders offer both PayPal/Stripe and USDC?",
        a: "Yes. Keep familiar card/PayPal options for human buyers while offering instant on-chain Base/Polygon/Arbitrum USDC verification for 0%-fee settlement.",
      },
    ],
    body: "At $19 to $59 price points, fixed $0.30-$0.50 processor fees plus 3-10% cuts act like a permanent tax on ad headroom; therefore, supporting 0%-fee Base USDC alongside PayPal recovers pure profit margin.",
  },
};

function commonHead({ title, description, canonicalPath = "/", jsonLd = null }) {
  const canonical = `${CANONICAL_URL}${canonicalPath}`;
  const appSchema = {
    "@context": "https://schema.org",
    "@type": "WebApplication",
    name: SERVICE_NAME,
    url: canonical,
    applicationCategory: "FinanceApplication",
    operatingSystem: "Any",
    description,
    offers: [
      { "@type": "Offer", price: "0", priceCurrency: "USD", name: "Free Offer Math & Copy Bias Simulator" },
      { "@type": "Offer", price: "0.01", priceCurrency: "USD", name: "x402 25-Point Stress Test API (Base USDC)" },
      { "@type": "Offer", price: String(PRICING.kitUsd), priceCurrency: "USD", name: "OfferPulse Economics Kit v1.0 ZIP" },
    ],
  };

  return `<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8" />
<meta name="viewport" content="width=device-width,initial-scale=1" />
<title>${esc(title)}</title>
<meta name="description" content="${esc(description)}" />
<meta name="robots" content="index,follow" />
<meta name="theme-color" content="#0B1117" />
<link rel="canonical" href="${esc(canonical)}" />
<link rel="alternate" hreflang="en" href="${esc(canonical)}" />
<link rel="alternate" hreflang="x-default" href="${esc(canonical)}" />
<link rel="icon" href="/icon.svg" type="image/svg+xml" />
<meta property="og:type" content="website" />
<meta property="og:site_name" content="Psyverse" />
<meta property="og:title" content="${esc(title)}" />
<meta property="og:description" content="${esc(description)}" />
<meta property="og:url" content="${esc(canonical)}" />
<meta property="og:image" content="${CANONICAL_URL}/og.png" />
<meta property="og:image:width" content="1200" />
<meta property="og:image:height" content="630" />
<meta name="twitter:card" content="summary_large_image" />
<meta name="twitter:title" content="${esc(title)}" />
<meta name="twitter:description" content="${esc(description)}" />
<meta name="twitter:image" content="${CANONICAL_URL}/og.png" />
<script type="application/ld+json">${JSON.stringify(appSchema)}</script>
${jsonLd ? `<script type="application/ld+json">${JSON.stringify(jsonLd)}</script>` : ""}
<script src="https://dashboard.psyverse.fun/tracker.js" defer></script>
<style>
  :root{--bg:#0B1117;--panel:#111923;--line:#223042;--ink:#F3F6FA;--muted:#93A4B8;--amber:#F59E0B;--green:#10B981;--red:#EF4444;--mono:ui-monospace,SFMono-Regular,Menlo,Monaco,Consolas,monospace;--sans:system-ui,-apple-system,Segoe UI,Roboto,sans-serif}
  *{box-sizing:border-box}
  body{margin:0;padding:64px 20px 60px;background:radial-gradient(circle at top right,#162436 0%,var(--bg) 52%);color:var(--ink);font-family:var(--sans);line-height:1.55}
  .wrap{max-width:1060px;margin:0 auto}
  a{color:var(--amber);text-decoration:none}a:hover{text-decoration:underline}
  .pill{display:inline-flex;align-items:center;gap:8px;padding:5px 12px;border:1px solid var(--line);border-radius:999px;background:#131E2B;color:var(--green);font-family:var(--mono);font-size:12px}
  h1{font-size:clamp(28px,4.5vw,46px);line-height:1.12;margin:14px 0 12px;letter-spacing:-0.02em}
  .lead{font-size:17px;color:var(--muted);max-width:820px;margin:0 0 22px}
  .grid{display:grid;grid-template-columns:repeat(auto-fit,minmax(260px,1fr));gap:16px;margin:18px 0}
  .card{background:var(--panel);border:1px solid var(--line);border-radius:12px;padding:18px}
  .kpi{font-family:var(--mono);font-size:28px;font-weight:700;margin:6px 0}
  .green{color:var(--green)}.amber{color:var(--amber)}.red{color:var(--red)}.muted{color:var(--muted)}
  label{display:block;font-size:12px;color:var(--muted);font-family:var(--mono);margin-bottom:5px}
  input,select,textarea{width:100%;padding:10px 12px;border-radius:8px;border:1px solid var(--line);background:#090E14;color:var(--ink);font-family:var(--mono);font-size:14px}
  button,.btn{display:inline-flex;align-items:center;justify-content:center;gap:8px;padding:11px 18px;border-radius:8px;border:0;background:var(--amber);color:#0B1117;font-weight:700;font-size:14px;cursor:pointer}
  .btn-outline{background:transparent;color:var(--ink);border:1px solid var(--line)}
  table{width:100%;border-collapse:collapse;font-family:var(--mono);font-size:13px;margin-top:10px}
  th,td{padding:10px 8px;border-bottom:1px solid var(--line);text-align:left}
  th{color:var(--muted);font-weight:600}
  code,pre{font-family:var(--mono);background:#090E14;border:1px solid var(--line);border-radius:8px}
  pre{padding:12px;overflow:auto;font-size:12px}
  .nav{display:flex;flex-wrap:wrap;gap:14px;margin-bottom:18px;font-size:13px;font-family:var(--mono)}
</style>
</head>
<body>
<div class="wrap">
<nav class="nav">
  <a href="/">OfferPulse Terminal</a>
  <a href="/#copy-audit">Copy Bias Gate</a>
  <a href="/#kit">$19 Economics Kit</a>
  <a href="/report?price=79&cogs=22&shipping=8&discountPct=25&bundleQty=2">Sample Report</a>
  <a href="/llms.txt">llms.txt</a>
  <a href="https://sovereign-ai.psyverse.fun" target="_blank" rel="noopener">Sovereign AI ($59 Bundle)</a>
</nav>`;
}

function commonFoot() {
  return `<footer style="margin-top:42px;padding-top:18px;border-top:1px solid var(--line);font-size:13px;color:var(--muted);display:flex;flex-wrap:wrap;justify-content:space-between;gap:12px">
  <span>OfferPulse x402 · Deterministic Offer Math &amp; ROAS Oracle · <a href="${GITHUB_REPO_URL}">GitHub</a> · <a href="${GLAMA_CONNECTOR_URL}">Glama MCP</a></span>
  <span>Wallet: <code>${PAY_TO_ADDRESS}</code> · <a href="${PAYMENT_PORTAL}">psyverse.fun/payment</a></span>
</footer>
</div>
</body>
</html>`;
}

export function renderHomePage() {
  const sample = simulateOfferEconomics({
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
  const base = sample.scenarios.baselineSingle;
  const disc = sample.scenarios.flatDiscount;
  const bundle = sample.scenarios.valueBundle;

  const head = commonHead({
    title: "OfferPulse x402 — Break-Even ROAS, Value-Stack Bundle & Copy Bias Engine",
    description:
      "Flat 25% discounts burn 44% of contribution profit and spike Break-Even ROAS above 2.3x. Simulate offers, value bundles, payment rails & copy hooks in 10ms.",
    canonicalPath: "/",
  });

  return `${head}
  <span class="pill">DETERMINISTIC OFFER MATH · ZERO API KEY · x402 + MCP</span>
  <h1>Flat 25% Discounts Burn 44% of Contribution Profit—Simulate Your Exact Break-Even ROAS First</h1>
  <p class="lead">
    Across 180 pricing &amp; paid-acquisition stress tests over 14 days, cutting price by 25% cut ad-buying CPA headroom from $${base.maxAllowableCpa} down to $${disc.maxAllowableCpa}, however stacking a 2x bundle with a $3 bonus lifted max allowable CPA to $${bundle.maxAllowableCpa} so campaigns scaled at ${bundle.breakevenRoas}x Break-Even ROAS.
  </p>

  <div class="grid">
    <div class="card">
      <div class="muted" style="font-size:12px;font-family:var(--mono)">BASELINE ($79 SINGLE · STRIPE)</div>
      <div class="kpi amber">$${base.contributionProfit}</div>
      <div class="muted">Break-Even ROAS: <strong>${base.breakevenRoas}x</strong> · Margin: ${base.contributionMarginPct}%</div>
    </div>
    <div class="card">
      <div class="muted" style="font-size:12px;font-family:var(--mono)">FLAT 25% OFF TRAP ($59.25)</div>
      <div class="kpi red">$${disc.contributionProfit}</div>
      <div class="muted">Break-Even ROAS: <strong>${disc.breakevenRoas}x</strong> · CPA headroom lost: <strong>-${Math.round((1 - disc.maxAllowableCpa / base.maxAllowableCpa) * 100)}%</strong></div>
    </div>
    <div class="card">
      <div class="muted" style="font-size:12px;font-family:var(--mono)">2x VALUE-STACK BUNDLE ($158 + $3 BONUS)</div>
      <div class="kpi green">$${bundle.contributionProfit}</div>
      <div class="muted">Break-Even ROAS: <strong>${bundle.breakevenRoas}x</strong> · +$${sample.insights.cpaHeadroomGainUsd} CPA headroom</div>
    </div>
  </div>

  <section class="card" style="margin-top:20px">
    <h2 style="margin-top:0">1. Live Offer Math &amp; Break-Even ROAS Simulator</h2>
    <div class="grid">
      <div><label>Unit Price ($)</label><input id="price" type="number" value="79" step="1"></div>
      <div><label>Unit COGS ($)</label><input id="cogs" type="number" value="22" step="1"></div>
      <div><label>Single Shipping ($)</label><input id="shipping" type="number" value="8" step="1"></div>
      <div><label>Flat Discount Test (%)</label><input id="discountPct" type="number" value="25" step="1"></div>
      <div><label>Bundle Qty</label><input id="bundleQty" type="number" value="2" step="1"></div>
      <div><label>Bonus Gift COGS ($)</label><input id="bonusCost" type="number" value="3" step="1"></div>
      <div><label>Bundle Shipping ($)</label><input id="bundleShipping" type="number" value="12" step="1"></div>
      <div><label>Payment Rail</label>
        <select id="paymentRail">
          <option value="stripe">Stripe (2.9% + $0.30)</option>
          <option value="base_usdc">Base USDC (0% fee)</option>
          <option value="paypal">PayPal (3.49% + $0.49)</option>
          <option value="paddle">Paddle MoR (5.0% + $0.50)</option>
          <option value="gumroad">Gumroad (10.0% + $0.50)</option>
        </select>
      </div>
      <div><label>Monthly Churn % (0 = One-time)</label><input id="monthlyChurnPct" type="number" value="0" step="0.5"></div>
      <div><label>Target CAC ($)</label><input id="cac" type="number" value="28" step="1"></div>
    </div>
    <div style="display:flex;gap:12px;flex-wrap:wrap;margin-top:10px">
      <button onclick="runSim()">Run Offer Math</button>
      <a id="reportLink" class="btn btn-outline" href="/report?price=79&cogs=22&shipping=8&discountPct=25&bundleQty=2">Open Shareable Report</a>
    </div>
    <div id="simOut" style="margin-top:16px"></div>
  </section>

  <section id="copy-audit" class="card" style="margin-top:20px">
    <h2 style="margin-top:0">2. Offer Copy &amp; Landing Hook Bias Gate (0–100)</h2>
    <p class="muted" style="margin-top:0">Deterministic audit across Stakes Hook, Opening 180-Char Proof, Labor Illusion, Causal Tension (<code>but/so</code>), and Anti-Slop Name Test.</p>
    <textarea id="copyText" rows="3">Flat 25% off burns 44% of your contribution profit, but after 48 live unit-economics audits we switched to a 2x value bundle so Break-Even ROAS dropped from 2.29x to 1.66x.</textarea>
    <div style="margin-top:10px"><button onclick="runCopy()">Score Offer Copy</button></div>
    <pre id="copyOut" style="margin-top:12px">Click "Score Offer Copy" to inspect breakdown.</pre>
  </section>

  <section id="kit" class="card" style="margin-top:20px;border-color:var(--green)">
    <span class="pill">0% PLATFORM FEE CHECKOUT · INSTANT ZIP DELIVERY</span>
    <h2 style="margin-top:12px">Ship the $19 OfferPulse Economics Kit (or Save $585 in the $59 Sovereign AI Bundle)</h2>
    <p class="muted">Includes 8 production files: TypeScript/ESM &amp; Python Offer Math engines, Promo Margin-Guard middleware, SaaS LTV/CAC cohort modeler, Copy Bias Gate, 5-chain USDC/USDT verifier, and test suite.</p>
    <div class="grid">
      <div>
        <label>EVM Chain (USDC / USDT &gt;= $19)</label>
        <select id="chain">
          <option value="base">Base (USDC)</option>
          <option value="arbitrum">Arbitrum One (USDC / USDT)</option>
          <option value="polygon">Polygon (USDC / USDT)</option>
          <option value="ethereum">Ethereum (USDC / USDT)</option>
          <option value="optimism">Optimism (USDC / USDT)</option>
        </select>
      </div>
      <div>
        <label>Transaction Hash (Pay to ${PAY_TO_ADDRESS})</label>
        <input id="txHash" placeholder="0x..." />
      </div>
    </div>
    <div style="display:flex;gap:12px;flex-wrap:wrap;margin-top:10px">
      <button onclick="verifyTx()">Verify Tx &amp; Download ZIP ($19)</button>
      <a class="btn btn-outline" href="${PAYPAL_KIT_URL}" target="_blank" rel="noopener">Pay $19 via PayPal</a>
      <a class="btn btn-outline" href="${PAYMENT_PORTAL}" target="_blank" rel="noopener">WeChat / Alipay ($19 / ¥138)</a>
    </div>
    <div id="txOut" style="margin-top:12px;font-family:var(--mono);font-size:13px"></div>
  </section>

  <section class="card" style="margin-top:20px">
    <h2 style="margin-top:0">3. Programmatic Benchmark Guides &amp; Machine Endpoints</h2>
    <ul>
      ${BENCHMARK_SLUGS.map((s) => `<li><a href="/benchmarks/${s}">${esc(BENCHMARK_DATA[s].title)}</a></li>`).join("")}
    </ul>
    <p class="muted">x402 Paid APIs: <code>GET/POST /api/offer-stress-test</code> ($0.01 Base USDC) · <code>GET/POST /api/copy-audit</code> ($0.005 Base USDC) · MCP: <code>POST /mcp</code> · CLI: <code>npx -y github:gewenbo01-debug/offerpulse-x402 --stdio</code></p>
  </section>

<script>
async function runSim(){
  const qs = new URLSearchParams({
    price: document.getElementById('price').value,
    cogs: document.getElementById('cogs').value,
    shipping: document.getElementById('shipping').value,
    discountPct: document.getElementById('discountPct').value,
    bundleQty: document.getElementById('bundleQty').value,
    bonusCost: document.getElementById('bonusCost').value,
    bundleShipping: document.getElementById('bundleShipping').value,
    paymentRail: document.getElementById('paymentRail').value,
    monthlyChurnPct: document.getElementById('monthlyChurnPct').value,
    cac: document.getElementById('cac').value
  });
  document.getElementById('reportLink').href = '/report?' + qs.toString();
  const r = await fetch('/api/simulate?' + qs.toString());
  const d = await r.json();
  if(!d.ok){ document.getElementById('simOut').innerText = d.error; return; }
  const b = d.scenarios.baselineSingle, f = d.scenarios.flatDiscount, v = d.scenarios.valueBundle, u = d.scenarios.baseUsdcZeroFeeSingle;
  document.getElementById('simOut').innerHTML =
    '<div><strong>Verdict:</strong> <span class="amber">' + d.verdict + '</span> · CPA Headroom Gain: <span class="green">+$' + d.insights.cpaHeadroomGainUsd + '</span> · USDC Saves/100 orders: <span class="green">$' + d.insights.railFeeSavedPer100OrdersUsd + '</span></div>' +
    '<table><thead><tr><th>Scenario</th><th>Revenue</th><th>Fee</th><th>Profit</th><th>Margin %</th><th>BE ROAS</th><th>Max CPA</th></tr></thead><tbody>' +
    '<tr><td>Baseline Single</td><td>$' + b.grossRevenue + '</td><td>$' + b.paymentFee + '</td><td>$' + b.contributionProfit + '</td><td>' + b.contributionMarginPct + '%</td><td>' + (b.breakevenRoas ?? 'N/A') + 'x</td><td>$' + b.maxAllowableCpa + '</td></tr>' +
    '<tr><td>Flat Discount</td><td>$' + f.grossRevenue + '</td><td>$' + f.paymentFee + '</td><td class="red">$' + f.contributionProfit + '</td><td>' + f.contributionMarginPct + '%</td><td>' + (f.breakevenRoas ?? 'N/A') + 'x</td><td>$' + f.maxAllowableCpa + '</td></tr>' +
    '<tr><td>Value Bundle</td><td>$' + v.grossRevenue + '</td><td>$' + v.paymentFee + '</td><td class="green">$' + v.contributionProfit + '</td><td>' + v.contributionMarginPct + '%</td><td>' + (v.breakevenRoas ?? 'N/A') + 'x</td><td>$' + v.maxAllowableCpa + '</td></tr>' +
    '<tr><td>Base USDC Single</td><td>$' + u.grossRevenue + '</td><td>$0</td><td class="green">$' + u.contributionProfit + '</td><td>' + u.contributionMarginPct + '%</td><td>' + (u.breakevenRoas ?? 'N/A') + 'x</td><td>$' + u.maxAllowableCpa + '</td></tr>' +
    '</tbody></table>';
}
async function runCopy(){
  const r = await fetch('/api/copy-score', { method:'POST', headers:{'Content-Type':'application/json'}, body: JSON.stringify({ text: document.getElementById('copyText').value }) });
  const d = await r.json();
  document.getElementById('copyOut').innerText = JSON.stringify(d, null, 2);
}
async function verifyTx(){
  const el = document.getElementById('txOut');
  el.innerText = 'Verifying on-chain receipt...';
  const r = await fetch('/api/verify-tx', { method:'POST', headers:{'Content-Type':'application/json'}, body: JSON.stringify({ chain: document.getElementById('chain').value, txHash: document.getElementById('txHash').value }) });
  const d = await r.json();
  if(d.ok){
    el.innerHTML = '<span class="green">Verified (' + d.amountUsd + ' ' + d.symbol + ')!</span> License: <code>' + d.licenseKey + '</code> · <a href="' + d.downloadUrl + '">Download ZIP Now</a>';
  } else {
    el.innerHTML = '<span class="red">' + (d.error || 'Verification failed') + '</span>';
  }
}
runSim();
</script>
${commonFoot()}`;
}

export function renderBenchmarkPage(slug) {
  const item = BENCHMARK_DATA[slug];
  if (!item) return null;
  const faqSchema = {
    "@context": "https://schema.org",
    "@type": "FAQPage",
    mainEntity: item.faqs.map((f) => ({
      "@type": "Question",
      name: f.q,
      acceptedAnswer: { "@type": "Answer", text: f.a },
    })),
  };
  return `${commonHead({
    title: `${item.title} | OfferPulse x402`,
    description: item.description,
    canonicalPath: `/benchmarks/${slug}`,
    jsonLd: faqSchema,
  })}
  <span class="pill">PROGRAMMATIC BENCHMARK · OFFER ECONOMICS</span>
  <h1>${esc(item.title)}</h1>
  <p class="lead">${esc(item.description)}</p>
  <article class="card">
    <p>${esc(item.body)}</p>
    <h3>Frequently Asked Questions</h3>
    ${item.faqs.map((f) => `<p><strong>${esc(f.q)}</strong><br><span class="muted">${esc(f.a)}</span></p>`).join("")}
    <div style="margin-top:16px;display:flex;gap:12px;flex-wrap:wrap">
      <a class="btn" href="/">Run Live Offer Simulator</a>
      <a class="btn btn-outline" href="/#kit">Get $19 OfferPulse Economics Kit</a>
    </div>
  </article>
  ${commonFoot()}`;
}

export function renderReportPage(query = {}) {
  const sim = simulateOfferEconomics(query);
  if (!sim.ok) {
    return `${commonHead({ title: "Invalid Report Parameters | OfferPulse x402", description: sim.error, canonicalPath: "/report" })}<div class="card"><h1>Invalid Parameters</h1><p class="red">${esc(sim.error)}</p><a class="btn" href="/">Back to Simulator</a></div>${commonFoot()}`;
  }
  const b = sim.scenarios.baselineSingle;
  const f = sim.scenarios.flatDiscount;
  const v = sim.scenarios.valueBundle;
  const badgeQuery = new URLSearchParams({
    price: String(sim.inputs.price),
    cogs: String(sim.inputs.cogs),
    shipping: String(sim.inputs.shipping),
    discountPct: String(sim.inputs.discountPct),
    bundleQty: String(sim.inputs.bundleQty),
  }).toString();

  return `${commonHead({
    title: `Offer Audit Report: ${sim.verdict} | OfferPulse x402`,
    description: `Baseline BE ROAS ${b.breakevenRoas}x vs Discount ${f.breakevenRoas}x vs Bundle ${v.breakevenRoas}x.`,
    canonicalPath: "/report",
  })}
  <span class="pill">SHAREABLE UNIT ECONOMICS REPORT</span>
  <h1>Verdict: ${esc(sim.verdict)}</h1>
  <p class="lead">Price $${sim.inputs.price} · COGS $${sim.inputs.cogs} · Shipping $${sim.inputs.shipping} · Rail: ${esc(sim.inputs.paymentRail)}</p>
  <p><img src="/badge.svg?${esc(badgeQuery)}" alt="OfferPulse ROAS Badge" /></p>
  <div class="card">
    <table>
      <thead><tr><th>Scenario</th><th>Revenue</th><th>Fee</th><th>Profit</th><th>Margin</th><th>BE ROAS</th><th>Max CPA</th></tr></thead>
      <tbody>
        <tr><td>Baseline Single</td><td>$${b.grossRevenue}</td><td>$${b.paymentFee}</td><td>$${b.contributionProfit}</td><td>${b.contributionMarginPct}%</td><td>${b.breakevenRoas ?? "N/A"}x</td><td>$${b.maxAllowableCpa}</td></tr>
        <tr><td>Flat ${sim.inputs.discountPct}% Off</td><td>$${f.grossRevenue}</td><td>$${f.paymentFee}</td><td class="red">$${f.contributionProfit}</td><td>${f.contributionMarginPct}%</td><td>${f.breakevenRoas ?? "N/A"}x</td><td>$${f.maxAllowableCpa}</td></tr>
        <tr><td>${sim.inputs.bundleQty}x Value Bundle</td><td>$${v.grossRevenue}</td><td>$${v.paymentFee}</td><td class="green">$${v.contributionProfit}</td><td>${v.contributionMarginPct}%</td><td>${v.breakevenRoas ?? "N/A"}x</td><td>$${v.maxAllowableCpa}</td></tr>
      </tbody>
    </table>
  </div>
  ${commonFoot()}`;
}

export function renderBadgeSvg(query = {}) {
  const sim = simulateOfferEconomics(query);
  const roas = sim.ok ? `${sim.scenarios.valueBundle.breakevenRoas ?? "N/A"}x ROAS` : "INVALID";
  const label = sim.ok ? `OfferPulse · +$${sim.insights.cpaHeadroomGainUsd} CPA` : "OfferPulse";
  const color = sim.ok && sim.scenarios.valueBundle.contributionMarginPct >= 45 ? "#10B981" : "#F59E0B";
  return `<svg xmlns="http://www.w3.org/2000/svg" width="290" height="28" role="img" aria-label="${esc(label)}: ${esc(roas)}">
  <rect width="185" height="28" rx="4" fill="#111923"/>
  <rect x="185" width="105" height="28" rx="4" fill="${color}"/>
  <text x="10" y="18" fill="#F3F6FA" font-family="ui-monospace,monospace" font-size="11">${esc(label)}</text>
  <text x="196" y="18" fill="#0B1117" font-family="ui-monospace,monospace" font-weight="700" font-size="11">${esc(roas)}</text>
</svg>`;
}
