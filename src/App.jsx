import { useEffect, useMemo, useState } from "react";
import { getMarkets, getMarketChart } from "./services/coingecko";
import PriceChart from "./PriceChart";

export default function App() {
  const [coins, setCoins] = useState([]);
  const [search, setSearch] = useState("");
  const [vsCurrency, setVsCurrency] = useState("usd"); // you can switch to "pkr" too
  const [loading, setLoading] = useState(false);
  const [err, setErr] = useState("");
  const [selected, setSelected] = useState(null);
  const [days, setDays] = useState(7);

  async function load() {
    try {
      setErr("");
      setLoading(true);
      const rows = await getMarkets({ vsCurrency, page: 1, perPage: 50 });
      setCoins(rows);
      if (!selected && rows.length) setSelected(rows[0]); // first coin default
    } catch (e) {
      setErr(e.message || "Failed to load data");
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    load();
    const id = setInterval(load, 30000); // auto-refresh every 30s
    return () => clearInterval(id);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [vsCurrency]);

  // Client-side search (by name & symbol)
  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    if (!q) return coins;
    return coins.filter(c =>
      c.name.toLowerCase().includes(q) || c.symbol.toLowerCase().includes(q)
    );
  }, [coins, search]);

  const [chartData, setChartData] = useState(null);
  const [chartLoading, setChartLoading] = useState(false);

  async function loadChart(coin, d = days) {
    try {
      setChartLoading(true);
      const res = await getMarketChart(coin.id, d, vsCurrency);
      setChartData(res);
    } catch (e) {
      setErr(e.message || "Chart error");
    } finally {
      setChartLoading(false);
    }
  }

  useEffect(() => {
    if (selected) loadChart(selected, days);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [selected, days, vsCurrency]);

  return (
    <div className="container">
      <div className="card">
        <div className="header">
          <div>
            <h2 style={{ margin: 0 }}>💹 Crypto Price Tracker</h2>
            <div className="subtitle">Live top coins, search, and 7-day chart</div>
          </div>

          <div style={{ display:"flex", gap:8, alignItems:"center" }}>
            <input
              placeholder="Search coin (e.g., bitcoin, eth)"
              value={search}
              onChange={(e)=> setSearch(e.target.value)}
            />
            <select value={vsCurrency} onChange={(e)=> setVsCurrency(e.target.value)}>
              <option value="usd">USD</option>
              <option value="pkr">PKR</option>
              <option value="inr">INR</option>
            </select>
          </div>
        </div>

        {err && <div className="error">Error: {err}</div>}
        {loading ? (
          <div className="subtitle">Loading latest prices…</div>
        ) : (
          <table className="table">
            <thead>
              <tr>
                <th>#</th>
                <th>Coin</th>
                <th>Price ({vsCurrency.toUpperCase()})</th>
                <th>1h</th>
                <th>24h</th>
                <th>7d</th>
                <th>Market Cap</th>
              </tr>
            </thead>
            <tbody>
              {filtered.map((c, i) => (
                <tr
                  key={c.id}
                  className="row"
                  onClick={() => setSelected(c)}
                  title="Click to see chart"
                >
                  <td>{c.market_cap_rank}</td>
                  <td>
                    <div style={{ display:"flex", alignItems:"center", gap:8 }}>
                      <img src={c.image} alt={c.symbol} width="20" height="20" />
                      <div>
                        <div style={{ fontWeight:600 }}>{c.name} <span className="subtitle">({c.symbol.toUpperCase()})</span></div>
                      </div>
                    </div>
                  </td>
                  <td>{formatCurrency(c.current_price, vsCurrency)}</td>
                  <td>{changeBadge(c.price_change_percentage_1h_in_currency)}</td>
                  <td>{changeBadge(c.price_change_percentage_24h_in_currency)}</td>
                  <td>{changeBadge(c.price_change_percentage_7d_in_currency)}</td>
                  <td>{formatCompact(c.market_cap)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>

      {selected && (
        <div className="card" style={{ marginTop:16 }}>
          <div className="header">
            <div>
              <h3 style={{ margin: 0 }}>{selected.name} — last {days}d</h3>
              <div className="subtitle">Click different range below</div>
            </div>
            <div className="footer">
              {[1,7,30,90,180,365].map(d => (
                <button
                  key={d}
                  className={d===days ? "active" : ""}
                  onClick={() => setDays(d)}
                >
                  {d}d
                </button>
              ))}
            </div>
          </div>
          {chartLoading ? <div className="subtitle">Loading chart…</div> :
            <PriceChart data={chartData} label={`${selected.name} price`} currency={vsCurrency.toUpperCase()} />
          }
        </div>
      )}
    </div>
  );
}

function changeBadge(v) {
  if (v == null) return <span className="badge">—</span>;
  const fixed = Number(v).toFixed(2);
  const cls = v >= 0 ? "badge up" : "badge down";
  const sign = v >= 0 ? "▲" : "▼";
  return <span className={cls}>{sign} {fixed}%</span>;
}

function formatCompact(num) {
  try {
    return Intl.NumberFormat(undefined, { notation:"compact" }).format(num);
  } catch {
    return num?.toLocaleString?.() ?? num;
  }
}

function formatCurrency(num, vs) {
  const map = { usd: "USD", inr: "INR", pkr: "PKR" };
  const code = map[vs] || vs.toUpperCase();
  try {
    return new Intl.NumberFormat(undefined, { style: "currency", currency: code }).format(num);
  } catch {
    return `${num?.toLocaleString?.() ?? num} ${code}`;
  }
}
