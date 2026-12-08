import React, { useState } from 'react';
import { formatCurrency } from '../utils/formatters';

export function CashFlowChart({ data, currency }) {
  const [hoveredIdx, setHoveredIdx] = useState(null);

  const maxVal = Math.max(
    100,
    ...data.flatMap((d) => [d.income, d.expense])
  );
  const chartHeight = 190;
  const chartWidth = 560;
  const padLeft = 56;
  const padRight = 16;
  const padTop = 16;
  const padBottom = 32;
  const plotWidth = chartWidth - padLeft - padRight;
  const plotHeight = chartHeight - padTop - padBottom;

  const groupWidth = plotWidth / Math.max(1, data.length);
  const barWidth = Math.min(22, groupWidth * 0.28);
  const gap = 6;

  const yTicks = [0, 0.25, 0.5, 0.75, 1];

  return (
    <div className="chart-wrapper">
      <svg
        viewBox={`0 0 ${chartWidth} ${chartHeight}`}
        className="svg-chart"
        role="img"
        aria-label="6-month income versus expenses bar chart"
      >
        {yTicks.map((ratio) => {
          const y = padTop + plotHeight * (1 - ratio);
          const tickVal = Math.round(maxVal * ratio);
          return (
            <g key={ratio}>
              <line
                x1={padLeft}
                y1={y}
                x2={chartWidth - padRight}
                y2={y}
                className="chart-grid-line"
              />
              <text x={padLeft - 8} y={y + 4} textAnchor="end" className="chart-axis-text">
                {tickVal >= 1000 ? `${(tickVal / 1000).toFixed(1)}k` : tickVal}
              </text>
            </g>
          );
        })}

        {data.map((item, idx) => {
          const cx = padLeft + groupWidth * idx + groupWidth / 2;
          const incH = (item.income / maxVal) * plotHeight;
          const expH = (item.expense / maxVal) * plotHeight;
          const incY = padTop + plotHeight - incH;
          const expY = padTop + plotHeight - expH;
          const isHovered = hoveredIdx === idx;

          return (
            <g
              key={item.key}
              onMouseEnter={() => setHoveredIdx(idx)}
              onMouseLeave={() => setHoveredIdx(null)}
              className="chart-bar-group"
            >
              {isHovered && (
                <rect
                  x={padLeft + groupWidth * idx + 4}
                  y={padTop}
                  width={groupWidth - 8}
                  height={plotHeight}
                  rx="8"
                  className="chart-hover-band"
                />
              )}

              <rect
                x={cx - barWidth - gap / 2}
                y={incY}
                width={barWidth}
                height={Math.max(2, incH)}
                rx="5"
                className="bar-income"
              />

              <rect
                x={cx + gap / 2}
                y={expY}
                width={barWidth}
                height={Math.max(2, expH)}
                rx="5"
                className="bar-expense"
              />

              <text
                x={cx}
                y={chartHeight - 10}
                textAnchor="middle"
                className={`chart-axis-text ${isHovered ? 'is-active' : ''}`}
              >
                {item.shortLabel}
              </text>
            </g>
          );
        })}
      </svg>

      <div className="chart-footer-row">
        <div className="chart-legend">
          <span className="legend-item">
            <span className="legend-dot income" /> Income
          </span>
          <span className="legend-item">
            <span className="legend-dot expense" /> Expenses
          </span>
        </div>

        <div className="chart-readout">
          {hoveredIdx !== null && data[hoveredIdx] ? (
            <span>
              <strong>{data[hoveredIdx].fullLabel}:</strong>{' '}
              <span className="text-income">+{formatCurrency(data[hoveredIdx].income, currency)}</span>{' '}
              /{' '}
              <span className="text-expense">-{formatCurrency(data[hoveredIdx].expense, currency)}</span>
            </span>
          ) : (
            <span className="muted-text">Hover any month to inspect totals</span>
          )}
        </div>
      </div>
    </div>
  );
}

export function CategoryDonutChart({ items, total, currency }) {
  const [activeIndex, setActiveIndex] = useState(null);

  const size = 190;
  const strokeWidth = 26;
  const radius = (size - strokeWidth) / 2;
  const circumference = 2 * Math.PI * radius;

  let cumulativePercent = 0;

  if (!items.length || total <= 0) {
    return (
      <div className="empty-chart-box">
        <p className="muted-text">No expenses recorded for this month yet.</p>
      </div>
    );
  }

  const activeItem = activeIndex !== null ? items[activeIndex] : null;

  return (
    <div className="donut-layout">
      <div className="donut-svg-box">
        <svg viewBox={`0 0 ${size} ${size}`} className="donut-svg" role="img" aria-label="Spending by category donut chart">
          <circle
            cx={size / 2}
            cy={size / 2}
            r={radius}
            fill="none"
            strokeWidth={strokeWidth}
            className="donut-track"
          />
          {items.map((item, idx) => {
            const fraction = item.amount / total;
            const dashLength = fraction * circumference;
            const dashOffset = -cumulativePercent * circumference;
            cumulativePercent += fraction;
            const isActive = activeIndex === idx;

            return (
              <circle
                key={item.category}
                cx={size / 2}
                cy={size / 2}
                r={radius}
                fill="none"
                stroke={item.color}
                strokeWidth={isActive ? strokeWidth + 4 : strokeWidth}
                strokeDasharray={`${Math.max(0, dashLength - 2)} ${circumference}`}
                strokeDashoffset={dashOffset}
                transform={`rotate(-90 ${size / 2} ${size / 2})`}
                className="donut-segment"
                onMouseEnter={() => setActiveIndex(idx)}
                onMouseLeave={() => setActiveIndex(null)}
              />
            );
          })}
        </svg>

        <div className="donut-center">
          <span className="donut-center-label">
            {activeItem ? activeItem.category : 'Total Spent'}
          </span>
          <strong className="donut-center-value mono">
            {formatCurrency(activeItem ? activeItem.amount : total, currency)}
          </strong>
          {activeItem && (
            <span className="donut-center-pct">
              {Math.round((activeItem.amount / total) * 100)}%
            </span>
          )}
        </div>
      </div>

      <ul className="donut-legend-list">
        {items.slice(0, 6).map((item, idx) => {
          const pct = Math.round((item.amount / total) * 100);
          return (
            <li
              key={item.category}
              className={`donut-legend-row ${activeIndex === idx ? 'is-active' : ''}`}
              onMouseEnter={() => setActiveIndex(idx)}
              onMouseLeave={() => setActiveIndex(null)}
            >
              <span className="donut-legend-left">
                <span className="legend-dot" style={{ backgroundColor: item.color }} />
                <span>{item.category}</span>
              </span>
              <span className="donut-legend-right mono">
                {formatCurrency(item.amount, currency)} <small>({pct}%)</small>
              </span>
            </li>
          );
        })}
      </ul>
    </div>
  );
}

export function ProgressRing({ percent, color = '#059669', size = 68, stroke = 7 }) {
  const clamped = Math.max(0, Math.min(100, percent));
  const radius = (size - stroke) / 2;
  const circumference = 2 * Math.PI * radius;
  const offset = circumference - (clamped / 100) * circumference;

  return (
    <div className="progress-ring" style={{ width: size, height: size }}>
      <svg width={size} height={size} viewBox={`0 0 ${size} ${size}`}>
        <circle
          cx={size / 2}
          cy={size / 2}
          r={radius}
          fill="none"
          strokeWidth={stroke}
          className="ring-track"
        />
        <circle
          cx={size / 2}
          cy={size / 2}
          r={radius}
          fill="none"
          stroke={color}
          strokeWidth={stroke}
          strokeLinecap="round"
          strokeDasharray={circumference}
          strokeDashoffset={offset}
          transform={`rotate(-90 ${size / 2} ${size / 2})`}
          className="ring-fill"
        />
      </svg>
      <span className="ring-label mono">{Math.round(clamped)}%</span>
    </div>
  );
}
