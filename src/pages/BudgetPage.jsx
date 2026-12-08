import React, { useMemo, useState } from 'react';
import { useFinance } from '../context/FinanceContext';
import { EXPENSE_CATEGORIES } from '../data/seedData';
import {
  formatCurrency,
  formatMonthLabel,
  getMonthKey,
  getRecentMonths
} from '../utils/formatters';
import { Icon } from '../components/Icon';

export function BudgetPage({ onNavigate }) {
  const { state, dispatch, summary, notify } = useFinance();
  const months = useMemo(() => getRecentMonths(6), []);
  const [selectedMonth, setSelectedMonth] = useState(summary.currentMonthKey);
  const [newCategory, setNewCategory] = useState('Healthcare');
  const [newLimit, setNewLimit] = useState('250');

  const monthBudgets = state.budgets[selectedMonth] || [];

  const spentByCategory = useMemo(() => {
    const map = {};
    for (const tx of state.transactions) {
      if (tx.type === 'expense' && getMonthKey(tx.date) === selectedMonth) {
        map[tx.category] = (map[tx.category] || 0) + Number(tx.amount || 0);
      }
    }
    return map;
  }, [state.transactions, selectedMonth]);

  const totals = useMemo(() => {
    const totalAllocated = monthBudgets.reduce((acc, b) => acc + Number(b.limit || 0), 0);
    const totalSpentInBudgets = monthBudgets.reduce(
      (acc, b) => acc + (spentByCategory[b.category] || 0),
      0
    );
    const pct = totalAllocated > 0 ? Math.round((totalSpentInBudgets / totalAllocated) * 100) : 0;
    return {
      totalAllocated,
      totalSpentInBudgets,
      remaining: totalAllocated - totalSpentInBudgets,
      pct
    };
  }, [monthBudgets, spentByCategory]);

  const unbudgetedCategories = useMemo(() => {
    const existing = new Set(monthBudgets.map((b) => b.category));
    return EXPENSE_CATEGORIES.filter((c) => !existing.has(c.id));
  }, [monthBudgets]);

  const handleUpdateLimit = (category, value) => {
    const num = Math.max(0, Number(value) || 0);
    dispatch({
      type: 'UPSERT_BUDGET',
      payload: { monthKey: selectedMonth, category, limit: num }
    });
  };

  const handleAddBudget = (e) => {
    e.preventDefault();
    const limitNum = Number(newLimit);
    if (!newCategory || !Number.isFinite(limitNum) || limitNum <= 0) {
      notify('Enter a valid positive budget limit', 'error');
      return;
    }
    dispatch({
      type: 'UPSERT_BUDGET',
      payload: { monthKey: selectedMonth, category: newCategory, limit: limitNum }
    });
    notify(`Budget added for ${newCategory}`);
    const nextAvail = unbudgetedCategories.find((c) => c.id !== newCategory);
    if (nextAvail) setNewCategory(nextAvail.id);
    setNewLimit('200');
  };

  const handleDeleteBudget = (id, category) => {
    dispatch({
      type: 'DELETE_BUDGET',
      payload: { monthKey: selectedMonth, id }
    });
    notify(`Removed budget for ${category}`, 'info');
  };

  const handleCopyPreviousMonth = () => {
    const idx = months.findIndex((m) => m.key === selectedMonth);
    const prevKey = idx > 0 ? months[idx - 1].key : null;
    if (!prevKey || !(state.budgets[prevKey] || []).length) {
      notify('No previous month budget template available to copy', 'error');
      return;
    }
    dispatch({
      type: 'COPY_BUDGETS',
      payload: { fromMonthKey: prevKey, toMonthKey: selectedMonth }
    });
    notify(`Copied budgets from ${formatMonthLabel(prevKey)}`);
  };

  return (
    <div className="page-stack">
      <div className="page-header-bar">
        <div>
          <span className="section-kicker">Spending Guardrails</span>
          <h1 className="page-title">Monthly Budget Planner</h1>
        </div>

        <div className="page-header-controls">
          <select
            aria-label="Select budget month"
            className="input-control"
            value={selectedMonth}
            onChange={(e) => setSelectedMonth(e.target.value)}
          >
            {months.map((m) => (
              <option key={m.key} value={m.key}>
                {m.fullLabel}
              </option>
            ))}
          </select>

          <button
            type="button"
            className="btn btn-outline"
            onClick={handleCopyPreviousMonth}
          >
            Copy Previous Month
          </button>
        </div>
      </div>

      <section className="card budget-overview-card">
        <div className="budget-overview-metrics">
          <div>
            <span className="kpi-label">Total Planned Limit</span>
            <strong className="kpi-value mono">
              {formatCurrency(totals.totalAllocated, state.currency)}
            </strong>
          </div>
          <div>
            <span className="kpi-label">Actual Spent</span>
            <strong className="kpi-value mono text-expense">
              {formatCurrency(totals.totalSpentInBudgets, state.currency)}
            </strong>
          </div>
          <div>
            <span className="kpi-label">Remaining Room</span>
            <strong
              className={`kpi-value mono ${
                totals.remaining >= 0 ? 'text-income' : 'text-expense'
              }`}
            >
              {formatCurrency(totals.remaining, state.currency)}
            </strong>
          </div>
        </div>

        <div className="budget-master-bar">
          <div className="rule-row-head">
            <span>Overall Budget Utilization ({formatMonthLabel(selectedMonth)})</span>
            <strong className="mono">{totals.pct}%</strong>
          </div>
          <div className="progress-track progress-track-lg">
            <div
              className={`progress-fill ${
                totals.pct > 100
                  ? 'is-danger'
                  : totals.pct >= 85
                  ? 'is-warning'
                  : 'is-primary'
              }`}
              style={{ width: `${Math.min(100, totals.pct)}%` }}
            />
          </div>
        </div>
      </section>

      <div className="budget-layout">
        <section className="budget-cards-grid" aria-label="Category Budgets">
          {monthBudgets.length === 0 ? (
            <div className="card empty-state">
              <h3>No budgets set for {formatMonthLabel(selectedMonth)}</h3>
              <p className="muted-text">
                Add a category limit using the form or copy last month’s plan.
              </p>
            </div>
          ) : (
            monthBudgets.map((b) => {
              const spent = spentByCategory[b.category] || 0;
              const pct = b.limit > 0 ? Math.round((spent / b.limit) * 100) : 0;
              const remaining = b.limit - spent;
              const catMeta = EXPENSE_CATEGORIES.find((c) => c.id === b.category);
              const status =
                pct > 100
                  ? { label: 'Over Budget', cls: 'badge-danger' }
                  : pct >= 85
                  ? { label: 'Near Limit', cls: 'badge-warning' }
                  : { label: 'On Track', cls: 'badge-success' };

              return (
                <article key={b.id} className="card budget-category-card">
                  <div className="budget-card-head">
                    <div className="budget-cat-title">
                      <span
                        className="legend-dot"
                        style={{ backgroundColor: catMeta?.color || '#059669' }}
                      />
                      <h3>{b.category}</h3>
                    </div>
                    <div className="budget-card-actions">
                      <span className={`badge ${status.cls}`}>{status.label}</span>
                      <button
                        type="button"
                        className="icon-btn-sm is-danger"
                        onClick={() => handleDeleteBudget(b.id, b.category)}
                        aria-label={`Remove ${b.category} budget`}
                        title="Remove category budget"
                      >
                        <Icon name="trash" size={14} />
                      </button>
                    </div>
                  </div>

                  <div className="budget-numbers-row">
                    <span>
                      Spent: <strong className="mono">{formatCurrency(spent, state.currency)}</strong>
                    </span>
                    <span className="mono">
                      {remaining >= 0
                        ? `${formatCurrency(remaining, state.currency)} left`
                        : `${formatCurrency(Math.abs(remaining), state.currency)} over`}
                    </span>
                  </div>

                  <div className="progress-track">
                    <div
                      className={`progress-fill ${
                        pct > 100 ? 'is-danger' : pct >= 85 ? 'is-warning' : 'is-primary'
                      }`}
                      style={{ width: `${Math.min(100, pct)}%` }}
                    />
                  </div>

                  <div className="budget-limit-editor">
                    <label htmlFor={`limit-${b.id}`}>Monthly Cap ({state.currency})</label>
                    <div className="limit-input-wrap">
                      <input
                        id={`limit-${b.id}`}
                        type="number"
                        min="0"
                        step="any"
                        className="input-control input-sm mono"
                        value={b.limit}
                        onChange={(e) => handleUpdateLimit(b.category, e.target.value)}
                      />
                      <span className="mono pct-tag">{pct}%</span>
                    </div>
                  </div>
                </article>
              );
            })
          )}
        </section>

        <aside className="card budget-side-panel">
          <h2>Add Category Budget</h2>
          <p className="muted-text">
            Set a monthly spending limit for another expense category.
          </p>

          {unbudgetedCategories.length === 0 ? (
            <p className="muted-text">All expense categories already have budgets this month!</p>
          ) : (
            <form onSubmit={handleAddBudget} className="form-stack">
              <div className="form-field">
                <label htmlFor="new-budget-cat">Category</label>
                <select
                  id="new-budget-cat"
                  className="input-control"
                  value={
                    unbudgetedCategories.some((c) => c.id === newCategory)
                      ? newCategory
                      : unbudgetedCategories[0].id
                  }
                  onChange={(e) => setNewCategory(e.target.value)}
                >
                  {unbudgetedCategories.map((c) => (
                    <option key={c.id} value={c.id}>
                      {c.label}
                    </option>
                  ))}
                </select>
              </div>

              <div className="form-field">
                <label htmlFor="new-budget-limit">Monthly Limit ({state.currency})</label>
                <input
                  id="new-budget-limit"
                  type="number"
                  min="1"
                  step="any"
                  className="input-control mono"
                  value={newLimit}
                  onChange={(e) => setNewLimit(e.target.value)}
                />
              </div>

              <button type="submit" className="btn btn-primary btn-full">
                <Icon name="plus" size={16} />
                <span>Add Budget Category</span>
              </button>
            </form>
          )}

          <div className="side-tip-box">
            <strong>Tip</strong>
            <p className="muted-text">
              Need to record an expense under one of these categories?
            </p>
            <button
              type="button"
              className="btn btn-secondary btn-sm btn-full"
              onClick={() => onNavigate('tracker')}
            >
              Go to Expense Tracker
            </button>
          </div>
        </aside>
      </div>
    </div>
  );
}
