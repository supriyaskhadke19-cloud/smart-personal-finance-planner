import React, { useState } from 'react';
import { useFinance } from '../context/FinanceContext';
import { formatCurrency } from '../utils/formatters';
import { Icon } from '../components/Icon';

export function HomePage({ onNavigate }) {
  const { state, summary } = useFinance();
  const [monthlyTakeHome, setMonthlyTakeHome] = useState(5500);

  const needsAlloc = monthlyTakeHome * 0.5;
  const wantsAlloc = monthlyTakeHome * 0.3;
  const savingsAlloc = monthlyTakeHome * 0.2;

  const features = [
    {
      icon: 'dashboard',
      title: 'Live Financial Command Center',
      desc: 'Monitor net balance, monthly cash flow, category breakdowns, and savings velocity in one crisp view.',
      page: 'dashboard',
      cta: 'Explore Dashboard'
    },
    {
      icon: 'wallet',
      title: 'Effortless Income & Expense Log',
      desc: 'Capture transactions in seconds with smart categories, payment methods, recurring flags, and quick presets.',
      page: 'tracker',
      cta: 'Log Entry'
    },
    {
      icon: 'budget',
      title: 'Adaptive Monthly Budgets',
      desc: 'Set spending caps per category and watch progress bars react automatically as expenses come in.',
      page: 'budgets',
      cta: 'Plan Budgets'
    },
    {
      icon: 'target',
      title: 'Milestone Savings Goals',
      desc: 'Track emergency funds, travel, or investing targets with monthly contribution forecasts.',
      page: 'goals',
      cta: 'View Goals'
    }
  ];

  return (
    <div className="page-stack">
      <section className="hero-card">
        <div className="hero-content">
          <div className="hero-eyebrow">
            <Icon name="sparkles" size={15} />
            <span>Smart Personal Finance Planner</span>
          </div>
          <h1 className="hero-title">
            Take command of every dollar with clarity and calm.
          </h1>
          <p className="hero-subtitle">
            Plan realistic monthly budgets, track daily income and expenses, accelerate your
            savings milestones, and export clean ledgers — all stored privately on your device.
          </p>

          <div className="hero-cta-row">
            <button
              type="button"
              className="btn btn-primary btn-lg"
              onClick={() => onNavigate('dashboard')}
            >
              <span>Open Live Dashboard</span>
              <Icon name="arrowRight" size={18} />
            </button>
            <button
              type="button"
              className="btn btn-secondary btn-lg"
              onClick={() => onNavigate('tracker')}
            >
              <Icon name="plus" size={18} />
              <span>Record Transaction</span>
            </button>
          </div>

          <div className="hero-trust-row">
            <span className="trust-pill">
              <Icon name="shield" size={15} /> 100% Local Privacy
            </span>
            <span className="trust-pill">
              <Icon name="check" size={15} /> Real-Time Budget Sync
            </span>
            <span className="trust-pill">
              <Icon name="download" size={15} /> One-Click CSV Export
            </span>
          </div>
        </div>

        <aside className="hero-preview-panel" aria-label="Live Account Snapshot">
          <div className="preview-header">
            <div>
              <span className="preview-label">Live Snapshot</span>
              <h2 className="preview-title">Your Current Month</h2>
            </div>
            <span className="badge badge-success">Active</span>
          </div>

          <div className="preview-balance-box">
            <span>Net Worth Balance</span>
            <strong className="mono">{formatCurrency(summary.netBalance, state.currency)}</strong>
          </div>

          <div className="preview-metrics-grid">
            <div className="preview-mini-stat">
              <span className="mini-stat-label">
                <Icon name="trendingUp" size={14} /> Month Income
              </span>
              <strong className="mono text-income">
                +{formatCurrency(summary.monthIncome, state.currency)}
              </strong>
            </div>
            <div className="preview-mini-stat">
              <span className="mini-stat-label">
                <Icon name="trendingDown" size={14} /> Month Spent
              </span>
              <strong className="mono text-expense">
                -{formatCurrency(summary.monthExpense, state.currency)}
              </strong>
            </div>
            <div className="preview-mini-stat">
              <span className="mini-stat-label">
                <Icon name="target" size={14} /> Saved in Goals
              </span>
              <strong className="mono">
                {formatCurrency(summary.totalSavedGoals, state.currency)}
              </strong>
            </div>
            <div className="preview-mini-stat">
              <span className="mini-stat-label">
                <Icon name="sparkles" size={14} /> Savings Rate
              </span>
              <strong className="mono">{summary.savingsRate}%</strong>
            </div>
          </div>

          <button
            type="button"
            className="btn btn-outline btn-full"
            onClick={() => onNavigate('history')}
          >
            Inspect {state.transactions.length} Logged Transactions
          </button>
        </aside>
      </section>

      <section aria-labelledby="features-heading">
        <div className="section-heading-row">
          <div>
            <span className="section-kicker">Core Toolkit</span>
            <h2 id="features-heading" className="section-title">
              Everything required to master personal cash flow
            </h2>
          </div>
        </div>

        <div className="features-grid">
          {features.map((feat) => (
            <article key={feat.title} className="card feature-card">
              <div className="feature-icon-box">
                <Icon name={feat.icon} size={22} />
              </div>
              <h3>{feat.title}</h3>
              <p className="muted-text">{feat.desc}</p>
              <button
                type="button"
                className="text-link-btn"
                onClick={() => onNavigate(feat.page)}
              >
                <span>{feat.cta}</span>
                <Icon name="arrowRight" size={15} />
              </button>
            </article>
          ))}
        </div>
      </section>

      <section className="card planner-spotlight" aria-labelledby="rule-heading">
        <div className="spotlight-left">
          <span className="section-kicker">Interactive Preview</span>
          <h2 id="rule-heading" className="section-title">
            50 / 30 / 20 Smart Budget Simulator
          </h2>
          <p className="muted-text">
            Drag the slider or type your monthly after-tax income to preview a balanced
            allocation across essential needs, lifestyle wants, and future savings.
          </p>

          <div className="slider-control-group">
            <div className="slider-label-row">
              <label htmlFor="takehome-range">Monthly Take-Home Income</label>
              <strong className="mono">{formatCurrency(monthlyTakeHome, state.currency)}</strong>
            </div>
            <input
              id="takehome-range"
              type="range"
              min="1000"
              max="20000"
              step="100"
              value={monthlyTakeHome}
              onChange={(e) => setMonthlyTakeHome(Number(e.target.value))}
              className="range-input"
            />
          </div>

          <button
            type="button"
            className="btn btn-primary"
            onClick={() => onNavigate('budgets')}
          >
            Customize My Monthly Budgets
          </button>
        </div>

        <div className="spotlight-bars">
          <div className="rule-row">
            <div className="rule-row-head">
              <span>50% Essentials & Needs</span>
              <strong className="mono">{formatCurrency(needsAlloc, state.currency)}</strong>
            </div>
            <div className="progress-track">
              <div className="progress-fill is-primary" style={{ width: '50%' }} />
            </div>
            <small className="muted-text">Housing, groceries, utilities, transit, healthcare</small>
          </div>

          <div className="rule-row">
            <div className="rule-row-head">
              <span>30% Lifestyle & Wants</span>
              <strong className="mono">{formatCurrency(wantsAlloc, state.currency)}</strong>
            </div>
            <div className="progress-track">
              <div className="progress-fill is-info" style={{ width: '30%' }} />
            </div>
            <small className="muted-text">Dining out, entertainment, hobbies, shopping</small>
          </div>

          <div className="rule-row">
            <div className="rule-row-head">
              <span>20% Savings & Goals</span>
              <strong className="mono">{formatCurrency(savingsAlloc, state.currency)}</strong>
            </div>
            <div className="progress-track">
              <div className="progress-fill is-indigo" style={{ width: '20%' }} />
            </div>
            <small className="muted-text">Emergency reserve, investments, goal milestones</small>
          </div>
        </div>
      </section>
    </div>
  );
}
