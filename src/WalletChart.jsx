import React, { useMemo } from "react";

function WalletChart({ history }) {
  const points = useMemo(() => {
    if (!history || history.length === 0) return [];
    const minBal = Math.min(...history.map((p) => p.balance));
    const maxBal = Math.max(...history.map((p) => p.balance));
    const range = maxBal - minBal || 1;

    return history.map((p, idx) => {
      const x = (idx / Math.max(history.length - 1, 1)) * 100;
      const y = 100 - ((p.balance - minBal) / range) * 100;
      return { x, y, balance: p.balance };
    });
  }, [history]);

  if (!history || history.length < 2) {
    return <div className="chart-empty">Make some trades to see the chart.</div>;
  }

  const pathD = points
    .map((p, i) => `${i === 0 ? "M" : "L"} ${p.x},${p.y}`)
    .join(" ");

  return (
    <div className="chart-wrapper">
      <svg viewBox="0 0 100 100" preserveAspectRatio="none">
        <defs>
          <linearGradient id="lineGradient" x1="0" x2="1" y1="0" y2="0">
            <stop offset="0%" stopColor="#4f46e5" />
            <stop offset="100%" stopColor="#22c55e" />
          </linearGradient>
        </defs>
        <path
          d={pathD}
          fill="none"
          stroke="url(#lineGradient)"
          strokeWidth="1.5"
        />
        {points.map((p, i) => (
          <circle
            key={i}
            cx={p.x}
            cy={p.y}
            r="1.2"
            fill="#fff"
            stroke="#4f46e5"
            strokeWidth="0.6"
          />
        ))}
      </svg>
      <div className="chart-legend">
        <span>Start: ${history[0].balance.toFixed(2)}</span>
        <span>Now: ${history[history.length - 1].balance.toFixed(2)}</span>
      </div>
    </div>
  );
}

export default WalletChart;

