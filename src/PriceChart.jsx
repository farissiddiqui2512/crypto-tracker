import { useMemo } from "react";
import {
  ResponsiveContainer,
  LineChart,
  Line,
  XAxis,
  YAxis,
  Tooltip,
  CartesianGrid,
} from "recharts";

function PriceChart({ data, label = "Price", currency = "USD" }) {
  const rows = useMemo(() => {
    if (!data?.prices) return [];
    return data.prices.map(([t, p]) => ({
      time: new Date(t).toLocaleDateString(),
      price: Number(p),
    }));
  }, [data]);

  if (!rows.length) return <div className="subtitle">Chart data unavailable.</div>;

  return (
    <div className="chartWrap">
      <ResponsiveContainer width="100%" height="100%">
        <LineChart data={rows}>
          <CartesianGrid strokeDasharray="3 3" />
          <XAxis dataKey="time" />
          <YAxis
            domain={["auto", "auto"]}
            tickFormatter={(v) => v.toLocaleString()}
          />
          <Tooltip
            formatter={(v) => [`${v.toLocaleString()} ${currency}`, label]}
          />
          <Line type="monotone" dataKey="price" dot={false} />
        </LineChart>
      </ResponsiveContainer>
    </div>
  );
}

export default PriceChart;
