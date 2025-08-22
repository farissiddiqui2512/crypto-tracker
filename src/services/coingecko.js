const API_BASE = "https://api.coingecko.com/api/v3";

const headers = () => ({
  "x-cg-demo-api-key": import.meta.env.VITE_CG_KEY
});

// Top markets list
export async function getMarkets({ vsCurrency = "usd", page = 1, perPage = 50 } = {}) {
  const url = new URL(`${API_BASE}/coins/markets`);
  url.searchParams.set("vs_currency", vsCurrency);
  url.searchParams.set("order", "market_cap_desc");
  url.searchParams.set("per_page", String(perPage));
  url.searchParams.set("page", String(page));
  url.searchParams.set("sparkline", "false");
  url.searchParams.set("price_change_percentage", "1h,24h,7d");
  const res = await fetch(url, { headers: headers() });
  if (!res.ok) throw new Error(`HTTP ${res.status}`);
  return res.json();
}

// Price history for chart
export async function getMarketChart(id, days = 7, vsCurrency = "usd") {
  const url = new URL(`${API_BASE}/coins/${id}/market_chart`);
  url.searchParams.set("vs_currency", vsCurrency);
  url.searchParams.set("days", String(days));
  const res = await fetch(url, { headers: headers() });
  if (!res.ok) throw new Error(`HTTP ${res.status}`);
  return res.json();
}
