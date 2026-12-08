import React, { useMemo, useState } from 'react';
import { useFinance } from '../context/FinanceContext';
import { EXPENSE_CATEGORIES } from '../data/seedData';
import {
  formatCurrency,
  formatDateDisplay,
  formatMonthLabel,
  getMonthKey,
  getRecentMonths
} from '../utils/formatters';
import { CashFlowChart, CategoryDonutChart, ProgressRing } from '../components/Charts';
import { Icon } from '../components/Icon';

export function DashboardPage({ onNavigate }) {
  const { state, summary } = useFinance();
  const recentMonths = useMemo(() => getRecentMonths(6), []);
  const [selectedMonth, setSelectedMonth] = useState(summary.currentMonthKey);

  const monthStats = useMemo(() => {
    let income = 0;
    let expense = 0;
    const categoryMap = {};

    for (const tx of state.transactions) {
      if (getMonthKey(tx.date) !== selectedMonth) continue;
      const amt = Number(tx.amount) || 0;
      if (tx.type === 'income') {
        income += amt;
      } else {
        expense += amt;
        categoryMap[tx.category] = (categoryMap[tx.category] || 0) + amt;
      }
    }

    const breakdown = Object.entries(categoryMap)
      .map(([category, amount]) => {
        const meta = EXPENSE_CATEGORIES.find((c) => c.id === category);
        return {
          category,
          amount,
          color: meta ? meta.color : '#64748b'
        };
      })
      .sort((a, b) => b.amount - a.amount);

    const savingsRate = income > 0 ? Math.max(0, Math.round(((income - expense) / income) * 100)) : 0;

    return {
      income,
      expense,
      net: income - expense,
      savingsRate,
      breakdown,
      categoryMap
    };
  }, [state.transactions, selectedMonth]);

  const cashFlowSeries = useMemo(() => {
    return recentMonths.map((m) => {
      let income = 0;
      let expense = 0;
      for (const tx of state.transactions) {
        if (getMonthKey(tx.date) === m.key) {
          if (tx.type === 'income') income += Number(tx.amount) || 0;
          else expense += Number(tx.amount) || 0;
        }
      }
      return { ...m, income, expense };
    });
  }, [state.transactions, recentMonths]);

  const budgetAlerts = useMemo(() => {
    const monthBudgets = state.budgets[selectedMonth] || [];
    return monthBudgets
      .map((b) => {
        const spent = monthStats.categoryMap[b.category] || 0;
        const pct = b.limit > 0 ? (spent / b.limit) * 100 : 0;
        return { ...b, spent, pct };
      })
      .filter((item) => item.pct >= 85)
      .sort((a, b) => b.pct - a.pct);
  }, [state.budgets, selectedMonth, monthStats.categoryMap]);

  const recentTransactions = useMemo(() => {
    return [...state.transactions]
      .sort((a, b) => b.date.localeCompare(a.date))
      .slice(0, 5);
  }, [state.transactions]);

  return (
    <div className="page-stack">
      <div className="page-header-bar">
        <div>
          <span className="section-kicker">Financial Overview</span>
          <h1 className="page-title">Dashboard</h1>
        </div>

        <div className="page-header-controls">
          <label className="sr-only" htmlFor="dash-month-select">
            Select Month
          </label>
          <select
            id="dash-month-select"
            className="input-control"
            value={selectedMonth}
            onChange={(e) => setSelectedMonth(e.target.value)}
          >
            {recentMonths.map((m) => (
              <option key={m.key} value={m.key}>
                {m.fullLabel}
              </option>
            ))}
          </select>

          <button
            type="button"
            className="btn btn-primary"
            onClick={() => onNavigate('tracker')}
          >
            <Icon name="plus" size={16} />
            <span>Add Entry</span>
          </button>
        </div>
      </div>

      {budgetAlerts.length > 0 && (
        <div className="alert-banner" role="status">
          <Icon name="alert" size={20} />
          <div className="alert-banner-text">
            <strong>Budget Watch ({formatMonthLabel(selectedMonth)}):</strong>{' '}
            {budgetAlerts.map((a, idx) => (
              <span key={a.id}>
                {a.category} at {Math.round(a.pct)}%
                {idx < budgetAlerts.length - 1 ? ', ' : '.'}
              </span>
            ))}
          </div>
          <button
            type="button"
            className="btn btn-sm btn-outline"
            onClick={() => onNavigate('budgets')}
          >
            Review Budgets
          </button>
        </div>
      )}

      <section className="kpi-grid" aria-label="Key Financial Metrics">
        <article className="card kpi-card">
          <div className="kpi-top">
            <span className="kpi-label">Total Net Balance</span>
            <span className="kpi-icon-badge is-primary">
              <Icon name="wallet" size={18} />
            </span>
          </div>
          <strong className="kpi-value mono">
            {formatCurrency(summary.netBalance, state.currency)}
          </strong>
          <span className="kpi-footnote">Across all recorded history</span>
        </article>

        <article className="card kpi-card">
          <div className="kpi-top">
            <span className="kpi-label">Monthly Income</span>
            <span className="kpi-icon-badge is-income">
              <Icon name="trendingUp" size={18} />
            </span>
          </div>
          <strong className="kpi-value mono text-income">
            +{formatCurrency(monthStats.income, state.currency)}
          </strong>
          <span className="kpi-footnote">{formatMonthLabel(selectedMonth)}</span>
        </article>

        <article className="card kpi-card">
          <div className="kpi-top">
            <span className="kpi-label">Monthly Expenses</span>
            <span className="kpi-icon-badge is-expense">
              <Icon name="trendingDown" size={18} />
            </span>
          </div>
          <strong className="kpi-value mono text-expense">
            -{formatCurrency(monthStats.expense, state.currency)}
          </strong>
          <span className="kpi-footnote">
            Net flow:{' '}
            <span className={monthStats.net >= 0 ? 'text-income' : 'text-expense'}>
              {formatCurrency(monthStats.net, state.currency)}
            </span>
          </span>
        </article>

        <article className="card kpi-card kpi-card-ring">
          <div>
            <span className="kpi-label">Monthly Savings Rate</span>
            <strong className="kpi-value mono">{monthStats.savingsRate}%</strong>
            <span className="kpi-footnote">Target benchmark: 20%+</span>
          </div>
          <ProgressRing
            percent={monthStats.savingsRate}
            color={monthStats.savingsRate >= 20 ? '#059669' : '#d97706'}
          />
        </article>
      </section>

      <section className="dashboard-charts-grid">
        <article className="card">
          <div className="card-header">
            <div>
              <h2>6-Month Cash Flow</h2>
              <p className="muted-text">Monthly income vs. spending trajectory</p>
            </div>
          </div>
          <CashFlowChart data={cashFlowSeries} currency={state.currency} />
        </article>

        <article className="card">
          <div className="card-header">
            <div>
              <h2>Spending Breakdown</h2>
              <p className="muted-text">{formatMonthLabel(selectedMonth)}</p>
            </div>
          </div>
          <CategoryDonutChart
            items={monthStats.breakdown}
            total={monthStats.expense}
            currency={state.currency}
          />
        </article>
      </section>

      <section className="dashboard-bottom-grid">
        <article className="card">
          <div className="card-header">
            <div>
              <h2>Recent Transactions</h2>
              <p className="muted-text">Latest activity across accounts</p>
            </div>
            <button
              type="button"
              className="text-link-btn"
              onClick={() => onNavigate('history')}
            >
              <span>View All</span>
              <Icon name="arrowRight" size={15} />
            </button>
          </div>

          {recentTransactions.length === 0 ? (
            <p className="muted-text">No transactions recorded yet.</p>
          ) : (
            <ul className="compact-tx-list">
              {recentTransactions.map((tx) => (
                <li key={tx.id} className="compact-tx-row">
                  <div className="compact-tx-info">
                    <span className={`tx-type-dot ${tx.type}`} />
                    <div>
                      <strong>{tx.title}</strong>
                      <small className="muted-text">
                        {tx.category} &bull; {formatDateDisplay(tx.date)}
                      </small>
                    </div>
                  </div>
                  <span
                    className={`mono tx-amount ${
                      tx.type === 'income' ? 'text-income' : 'text-expense'
                    }`}
                  >
                    {tx.type === 'income' ? '+' : '-'}
                    {formatCurrency(tx.amount, state.currency)}
                  </span>
                </li>
              ))}
            </ul>
          )}
        </article>

        <article className="card">
          <div className="card-header">
            <div>
              <h2>Savings Goals Progress</h2>
              <p className="muted-text">
                {formatCurrency(summary.totalSavedGoals, state.currency)} saved of{' '}
                {formatCurrency(summary.totalTargetGoals, state.currency)}
              </p>
            </div>
            <button
              type="button"
              className="text-link-btn"
              onClick={() => onNavigate('goals')}
            >
              <span>Manage Goals</span>
              <Icon name="arrowRight" size={15} />
            </button>
          </div>

          {state.goals.length === 0 ? (
            <p className="muted-text">Create your first savings goal to track progress here.</p>
          ) : (
            <div className="goal-preview-stack">
              {state.goals.slice(0, 3).map((g) => {
                const pct =
                  g.targetAmount > 0
                    ? Math.min(100, Math.round((g.savedAmount / g.targetAmount) * 100))
                    : 0;
                return (
                  <div key={g.id} className="goal-preview-row">
                    <div className="goal-preview-head">
                      <span>{g.name}</span>
                      <span className="mono">
                        {formatCurrency(g.savedAmount, state.currency)} /{' '}
                        {formatCurrency(g.targetAmount, state.currency)}
                      </span>
                    </div>
                    <div className="progress-track">
                      <div
                        className="progress-fill"
                        style={{ width: `${pct}%`, backgroundColor: g.color || '#059669' }}
                      />
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </article>
      </section>
    </div>
  );
}
