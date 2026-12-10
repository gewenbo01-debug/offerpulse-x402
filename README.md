# OfferPulse x402 · Deterministic Offer Math & Break-Even ROAS Oracle

[![Indexed on TensorBlock MCP Index](https://mcp-index.tensorblock.co/v1/servers/github-gewenbo01-debug-offerpulse-x402-1baf099f/badge.svg)](https://www.tensorblock.co/mcp/servers/github-gewenbo01-debug-offerpulse-x402-1baf099f)

Stop burning ad-buying headroom with flat percentage discounts. OfferPulse simulates baseline single-unit economics, flat discounts, value-stacked bundles, SaaS LTV/CAC payback, 5 payment rails (`Base USDC 0%`, `Stripe`, `PayPal`, `Paddle`, `Gumroad`), and scores offer copy (0–100) across 8 conversion biases.

## Links

- **Live:** [offerpulse.psyverse.fun](https://offerpulse.psyverse.fun)
- **Glama MCP:** [glama.ai/mcp/connectors/io.github.gewenbo01-debug/offerpulse-x402](https://glama.ai/mcp/connectors/io.github.gewenbo01-debug/offerpulse-x402)
- **GitHub:** [github.com/gewenbo01-debug/offerpulse-x402](https://github.com/gewenbo01-debug/offerpulse-x402)
- **MCP Endpoint:** `https://offerpulse.psyverse.fun/mcp`
- **Sovereign AI Hub ($59 All-Kit Bundle):** [sovereign-ai.psyverse.fun](https://sovereign-ai.psyverse.fun)

## Local stdio MCP / CLI

```bash
npx -y github:gewenbo01-debug/offerpulse-x402 --stdio
npx -y github:gewenbo01-debug/offerpulse-x402 --simulate --price 79 --cogs 22 --shipping 8 --discount 25
npx -y github:gewenbo01-debug/offerpulse-x402 --audit-copy "25% discounts burn 44% profit, but after 48 audits we switched to bundles so ROAS dropped to 1.66x."
```

## Endpoints

- `GET /api/simulate` — Free unit economics & bundle comparison
- `POST /api/copy-score` — Free 8-bias & causal-tension copy scorer
- `GET/POST /api/offer-stress-test` — `$0.01` Base USDC (x402) 25-point sensitivity & rail drag matrix
- `GET/POST /api/copy-audit` — `$0.005` Base USDC (x402) copy audit
- `POST /mcp` — Streamable HTTP MCP server (4 read-only annotated tools)
- `POST /api/verify-tx` — 5-chain USDC/USDT verification for the `$19` `offerpulse-economics-kit-v1.0.zip`

## About

Part of the [Psyverse](https://psyverse.fun) portfolio by [Gewenbo](https://psyverse.fun).
