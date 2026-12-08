import React, { useMemo, useState } from 'react';
import { useFinance } from '../context/FinanceContext';
import {
  EXPENSE_CATEGORIES,
  INCOME_CATEGORIES,
  PAYMENT_METHODS
} from '../data/seedData';
import {
  exportTransactionsCSV,
  formatCurrency,
  formatDateDisplay
} from '../utils/formatters';
import { Icon } from '../components/Icon';

export function HistoryPage({ onNavigate }) {
  const { state, dispatch, notify } = useFinance();

  const [search, setSearch] = useState('');
  const [typeFilter, setTypeFilter] = useState('all');
  const [categoryFilter, setCategoryFilter] = useState('all');
  const [methodFilter, setMethodFilter] = useState('all');
  const [dateFrom, setDateFrom] = useState('');
  const [dateTo, setDateTo] = useState('');
  const [sortBy, setSortBy] = useState('newest');
  const [visibleCount, setVisibleCount] = useState(12);
  const [editingTx, setEditingTx] = useState(null);

  const allCategories = useMemo(() => {
    const map = new Map();
    [...INCOME_CATEGORIES, ...EXPENSE_CATEGORIES].forEach((c) => map.set(c.id, c.label));
    return Array.from(map.entries()).map(([id, label]) => ({ id, label }));
  }, []);

  const filteredTransactions = useMemo(() => {
    const query = search.trim().toLowerCase();

    const filtered = state.transactions.filter((tx) => {
      if (typeFilter !== 'all' && tx.type !== typeFilter) return false;
      if (categoryFilter !== 'all' && tx.category !== categoryFilter) return false;
      if (methodFilter !== 'all' && tx.paymentMethod !== methodFilter) return false;
      if (dateFrom && tx.date < dateFrom) return false;
      if (dateTo && tx.date > dateTo) return false;
      if (query) {
        const hay = `${tx.title} ${tx.category} ${tx.notes || ''} ${tx.paymentMethod || ''}`.toLowerCase();
        if (!hay.includes(query)) return false;
      }
      return true;
    });

    return filtered.sort((a, b) => {
      if (sortBy === 'newest') return b.date.localeCompare(a.date);
      if (sortBy === 'oldest') return a.date.localeCompare(b.date);
      if (sortBy === 'highest') return Number(b.amount) - Number(a.amount);
      if (sortBy === 'lowest') return Number(a.amount) - Number(b.amount);
      return 0;
    });
  }, [state.transactions, search, typeFilter, categoryFilter, methodFilter, dateFrom, dateTo, sortBy]);

  const filteredSummary = useMemo(() => {
    let income = 0;
    let expense = 0;
    for (const tx of filteredTransactions) {
      if (tx.type === 'income') income += Number(tx.amount) || 0;
      else expense += Number(tx.amount) || 0;
    }
    return { income, expense, net: income - expense };
  }, [filteredTransactions]);

  const visibleTransactions = filteredTransactions.slice(0, visibleCount);

  const handleResetFilters = () => {
    setSearch('');
    setTypeFilter('all');
    setCategoryFilter('all');
    setMethodFilter('all');
    setDateFrom('');
    setDateTo('');
    setSortBy('newest');
  };

  const handleExport = () => {
    if (!filteredTransactions.length) {
      notify('No matching transactions to export', 'error');
      return;
    }
    exportTransactionsCSV(filteredTransactions, state.currency);
    notify(`Exported ${filteredTransactions.length} transactions to CSV`);
  };

  const handleSaveEdit = (e) => {
    e.preventDefault();
    if (!editingTx) return;
    const amt = Number(editingTx.amount);
    if (!editingTx.title.trim() || !Number.isFinite(amt) || amt <= 0) {
      notify('Provide a valid title and positive amount', 'error');
      return;
    }
    dispatch({
      type: 'UPDATE_TRANSACTION',
      payload: {
        ...editingTx,
        title: editingTx.title.trim(),
        amount: amt
      }
    });
    setEditingTx(null);
    notify('Transaction updated');
  };

  const handleDelete = (tx) => {
    dispatch({ type: 'DELETE_TRANSACTION', payload: tx.id });
    notify(`Deleted "${tx.title}"`, 'info');
  };

  return (
    <div className="page-stack">
      <div className="page-header-bar">
        <div>
          <span className="section-kicker">Complete Ledger</span>
          <h1 className="page-title">Transaction History</h1>
        </div>

        <div className="page-header-controls">
          <button type="button" className="btn btn-outline" onClick={handleExport}>
            <Icon name="download" size={16} />
            <span>Export CSV</span>
          </button>
          <button
            type="button"
            className="btn btn-primary"
            onClick={() => onNavigate('tracker')}
          >
            <Icon name="plus" size={16} />
            <span>New Entry</span>
          </button>
        </div>
      </div>

      <section className="card filter-panel" aria-label="Transaction Filters">
        <div className="filter-grid">
          <div className="form-field search-field">
            <label htmlFor="hist-search">Search</label>
            <div className="input-with-icon">
              <Icon name="search" size={16} className="input-lead-icon" />
              <input
                id="hist-search"
                type="search"
                className="input-control input-with-pad"
                placeholder="Search title, category, notes..."
                value={search}
                onChange={(e) => setSearch(e.target.value)}
              />
            </div>
          </div>

          <div className="form-field">
            <label htmlFor="hist-type">Type</label>
            <select
              id="hist-type"
              className="input-control"
              value={typeFilter}
              onChange={(e) => setTypeFilter(e.target.value)}
            >
              <option value="all">All Types</option>
              <option value="income">Income Only</option>
              <option value="expense">Expense Only</option>
            </select>
          </div>

          <div className="form-field">
            <label htmlFor="hist-cat">Category</label>
            <select
              id="hist-cat"
              className="input-control"
              value={categoryFilter}
              onChange={(e) => setCategoryFilter(e.target.value)}
            >
              <option value="all">All Categories</option>
              {allCategories.map((c) => (
                <option key={c.id} value={c.id}>
                  {c.label}
                </option>
              ))}
            </select>
          </div>

          <div className="form-field">
            <label htmlFor="hist-method">Method</label>
            <select
              id="hist-method"
              className="input-control"
              value={methodFilter}
              onChange={(e) => setMethodFilter(e.target.value)}
            >
              <option value="all">All Methods</option>
              {PAYMENT_METHODS.map((m) => (
                <option key={m} value={m}>
                  {m}
                </option>
              ))}
            </select>
          </div>

          <div className="form-field">
            <label htmlFor="hist-from">From Date</label>
            <input
              id="hist-from"
              type="date"
              className="input-control"
              value={dateFrom}
              onChange={(e) => setDateFrom(e.target.value)}
            />
          </div>

          <div className="form-field">
            <label htmlFor="hist-to">To Date</label>
            <input
              id="hist-to"
              type="date"
              className="input-control"
              value={dateTo}
              onChange={(e) => setDateTo(e.target.value)}
            />
          </div>

          <div className="form-field">
            <label htmlFor="hist-sort">Sort By</label>
            <select
              id="hist-sort"
              className="input-control"
              value={sortBy}
              onChange={(e) => setSortBy(e.target.value)}
            >
              <option value="newest">Newest First</option>
              <option value="oldest">Oldest First</option>
              <option value="highest">Highest Amount</option>
              <option value="lowest">Lowest Amount</option>
            </select>
          </div>

          <div className="form-field filter-reset-wrap">
            <button
              type="button"
              className="btn btn-secondary btn-full"
              onClick={handleResetFilters}
            >
              Reset Filters
            </button>
          </div>
        </div>

        <div className="filtered-summary-bar">
          <span>
            Showing <strong>{filteredTransactions.length}</strong> of{' '}
            {state.transactions.length} transactions
          </span>
          <div className="filtered-totals">
            <span>
              Inflow:{' '}
              <strong className="mono text-income">
                +{formatCurrency(filteredSummary.income, state.currency)}
              </strong>
            </span>
            <span>
              Outflow:{' '}
              <strong className="mono text-expense">
                -{formatCurrency(filteredSummary.expense, state.currency)}
              </strong>
            </span>
            <span>
              Net:{' '}
              <strong
                className={`mono ${
                  filteredSummary.net >= 0 ? 'text-income' : 'text-expense'
                }`}
              >
                {formatCurrency(filteredSummary.net, state.currency)}
              </strong>
            </span>
          </div>
        </div>
      </section>

      <section className="card ledger-card">
        {visibleTransactions.length === 0 ? (
          <div className="empty-state">
            <h3>No matching transactions</h3>
            <p className="muted-text">Try clearing filters or log a new income/expense.</p>
          </div>
        ) : (
          <>
            <div className="table-scroll">
              <table className="ledger-table">
                <thead>
                  <tr>
                    <th>Date</th>
                    <th>Description</th>
                    <th>Category</th>
                    <th>Method</th>
                    <th className="text-right">Amount</th>
                    <th className="text-right">Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {visibleTransactions.map((tx) => (
                    <tr key={tx.id}>
                      <td className="mono nowrap">{formatDateDisplay(tx.date)}</td>
                      <td>
                        <div className="table-title-cell">
                          <strong>{tx.title}</strong>
                          {tx.notes && <small className="muted-text">{tx.notes}</small>}
                        </div>
                      </td>
                      <td>
                        <span className="badge badge-neutral">{tx.category}</span>
                      </td>
                      <td>{tx.paymentMethod || 'Bank Transfer'}</td>
                      <td
                        className={`mono text-right nowrap ${
                          tx.type === 'income' ? 'text-income' : 'text-expense'
                        }`}
                      >
                        {tx.type === 'income' ? '+' : '-'}
                        {formatCurrency(tx.amount, state.currency)}
                      </td>
                      <td className="text-right nowrap">
                        <div className="row-actions row-actions-end">
                          <button
                            type="button"
                            className="icon-btn-sm"
                            onClick={() => setEditingTx({ ...tx, amount: String(tx.amount) })}
                            aria-label={`Edit ${tx.title}`}
                            title="Edit"
                          >
                            <Icon name="edit" size={14} />
                          </button>
                          <button
                            type="button"
                            className="icon-btn-sm is-danger"
                            onClick={() => handleDelete(tx)}
                            aria-label={`Delete ${tx.title}`}
                            title="Delete"
                          >
                            <Icon name="trash" size={14} />
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            {filteredTransactions.length > visibleCount && (
              <div className="load-more-row">
                <button
                  type="button"
                  className="btn btn-outline"
                  onClick={() => setVisibleCount((prev) => prev + 12)}
                >
                  Load More ({filteredTransactions.length - visibleCount} remaining)
                </button>
              </div>
            )}
          </>
        )}
      </section>

      {editingTx && (
        <div className="modal-backdrop" role="dialog" aria-modal="true" aria-label="Edit Transaction">
          <div className="modal-card card">
            <div className="card-header">
              <h2>Edit Transaction</h2>
              <button
                type="button"
                className="icon-btn"
                onClick={() => setEditingTx(null)}
                aria-label="Close modal"
              >
                <Icon name="x" size={18} />
              </button>
            </div>

            <form onSubmit={handleSaveEdit} className="form-stack">
              <div className="form-field">
                <label htmlFor="edit-title">Title</label>
                <input
                  id="edit-title"
                  type="text"
                  className="input-control"
                  value={editingTx.title}
                  onChange={(e) => setEditingTx({ ...editingTx, title: e.target.value })}
                />
              </div>

              <div className="form-row-2">
                <div className="form-field">
                  <label htmlFor="edit-amount">Amount ({state.currency})</label>
                  <input
                    id="edit-amount"
                    type="number"
                    step="any"
                    min="0"
                    className="input-control mono"
                    value={editingTx.amount}
                    onChange={(e) => setEditingTx({ ...editingTx, amount: e.target.value })}
                  />
                </div>
                <div className="form-field">
                  <label htmlFor="edit-date">Date</label>
                  <input
                    id="edit-date"
                    type="date"
                    className="input-control"
                    value={editingTx.date}
                    onChange={(e) => setEditingTx({ ...editingTx, date: e.target.value })}
                  />
                </div>
              </div>

              <div className="form-row-2">
                <div className="form-field">
                  <label htmlFor="edit-category">Category</label>
                  <select
                    id="edit-category"
                    className="input-control"
                    value={editingTx.category}
                    onChange={(e) => setEditingTx({ ...editingTx, category: e.target.value })}
                  >
                    {(editingTx.type === 'income' ? INCOME_CATEGORIES : EXPENSE_CATEGORIES).map(
                      (c) => (
                        <option key={c.id} value={c.id}>
                          {c.label}
                        </option>
                      )
                    )}
                  </select>
                </div>
                <div className="form-field">
                  <label htmlFor="edit-method">Payment Method</label>
                  <select
                    id="edit-method"
                    className="input-control"
                    value={editingTx.paymentMethod || 'Bank Transfer'}
                    onChange={(e) =>
                      setEditingTx({ ...editingTx, paymentMethod: e.target.value })
                    }
                  >
                    {PAYMENT_METHODS.map((m) => (
                      <option key={m} value={m}>
                        {m}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              <div className="form-field">
                <label htmlFor="edit-notes">Notes</label>
                <input
                  id="edit-notes"
                  type="text"
                  className="input-control"
                  value={editingTx.notes || ''}
                  onChange={(e) => setEditingTx({ ...editingTx, notes: e.target.value })}
                />
              </div>

              <div className="modal-actions">
                <button
                  type="button"
                  className="btn btn-outline"
                  onClick={() => setEditingTx(null)}
                >
                  Cancel
                </button>
                <button type="submit" className="btn btn-primary">
                  Save Changes
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
