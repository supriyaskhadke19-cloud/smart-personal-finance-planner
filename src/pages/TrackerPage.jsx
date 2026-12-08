import React, { useMemo, useState } from 'react';
import { useFinance } from '../context/FinanceContext';
import {
  EXPENSE_CATEGORIES,
  INCOME_CATEGORIES,
  PAYMENT_METHODS,
  QUICK_TEMPLATES
} from '../data/seedData';
import { formatCurrency, formatDateDisplay } from '../utils/formatters';
import { Icon } from '../components/Icon';

const initialForm = {
  type: 'expense',
  title: '',
  amount: '',
  category: 'Groceries',
  date: new Date().toISOString().slice(0, 10),
  paymentMethod: 'Debit Card',
  recurring: false,
  notes: ''
};

export function TrackerPage({ onNavigate }) {
  const { state, dispatch, summary, notify } = useFinance();
  const [form, setForm] = useState(initialForm);
  const [editingId, setEditingId] = useState(null);
  const [errors, setErrors] = useState({});

  const activeCategories = form.type === 'income' ? INCOME_CATEGORIES : EXPENSE_CATEGORIES;

  const handleTypeSwitch = (nextType) => {
    const defaultCat =
      nextType === 'income' ? INCOME_CATEGORIES[0].id : EXPENSE_CATEGORIES[0].id;
    setForm((prev) => ({ ...prev, type: nextType, category: defaultCat }));
    setErrors((prev) => ({ ...prev, category: undefined }));
  };

  const validate = () => {
    const nextErrors = {};
    if (!form.title.trim()) nextErrors.title = 'Please enter a description.';
    const amt = Number(form.amount);
    if (!Number.isFinite(amt) || amt <= 0) {
      nextErrors.amount = 'Enter an amount greater than 0.';
    }
    if (!form.date) nextErrors.date = 'Choose a valid date.';
    if (!form.category) nextErrors.category = 'Select a category.';
    setErrors(nextErrors);
    return Object.keys(nextErrors).length === 0;
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!validate()) return;

    if (editingId) {
      dispatch({
        type: 'UPDATE_TRANSACTION',
        payload: { ...form, id: editingId, title: form.title.trim() }
      });
      notify('Transaction updated successfully');
      setEditingId(null);
    } else {
      dispatch({
        type: 'ADD_TRANSACTION',
        payload: { ...form, title: form.title.trim() }
      });
      notify(
        `${form.type === 'income' ? 'Income' : 'Expense'} "${form.title.trim()}" added`
      );
    }

    setForm((prev) => ({
      ...initialForm,
      type: prev.type,
      category: prev.type === 'income' ? INCOME_CATEGORIES[0].id : EXPENSE_CATEGORIES[0].id
    }));
    setErrors({});
  };

  const handleTemplateApply = (tpl) => {
    setEditingId(null);
    setForm({
      type: tpl.type,
      title: tpl.title,
      amount: String(tpl.amount),
      category: tpl.category,
      date: new Date().toISOString().slice(0, 10),
      paymentMethod: tpl.paymentMethod,
      recurring: tpl.recurring,
      notes: 'Quick-added from template'
    });
    setErrors({});
  };

  const handleEdit = (tx) => {
    setEditingId(tx.id);
    setForm({
      type: tx.type,
      title: tx.title,
      amount: String(tx.amount),
      category: tx.category,
      date: tx.date,
      paymentMethod: tx.paymentMethod || 'Bank Transfer',
      recurring: Boolean(tx.recurring),
      notes: tx.notes || ''
    });
    setErrors({});
  };

  const handleDelete = (tx) => {
    dispatch({ type: 'DELETE_TRANSACTION', payload: tx.id });
    if (editingId === tx.id) {
      setEditingId(null);
      setForm(initialForm);
    }
    notify(`Deleted "${tx.title}"`, 'info');
  };

  const recentEntries = useMemo(() => {
    return [...state.transactions]
      .sort((a, b) => b.date.localeCompare(a.date))
      .slice(0, 8);
  }, [state.transactions]);

  return (
    <div className="page-stack">
      <div className="page-header-bar">
        <div>
          <span className="section-kicker">Cash Flow Entry</span>
          <h1 className="page-title">Income & Expense Tracker</h1>
        </div>
        <div className="summary-pill-strip">
          <span className="summary-pill">
            Month Inflow:{' '}
            <strong className="mono text-income">
              +{formatCurrency(summary.monthIncome, state.currency)}
            </strong>
          </span>
          <span className="summary-pill">
            Month Outflow:{' '}
            <strong className="mono text-expense">
              -{formatCurrency(summary.monthExpense, state.currency)}
            </strong>
          </span>
        </div>
      </div>

      <div className="tracker-grid">
        <section className="card">
          <div className="card-header">
            <div>
              <h2>{editingId ? 'Edit Transaction' : 'Log New Transaction'}</h2>
              <p className="muted-text">
                Updates your Dashboard and Monthly Budget progress immediately.
              </p>
            </div>
            {editingId && (
              <button
                type="button"
                className="btn btn-sm btn-outline"
                onClick={() => {
                  setEditingId(null);
                  setForm(initialForm);
                  setErrors({});
                }}
              >
                Cancel Edit
              </button>
            )}
          </div>

          <div className="quick-templates-row" aria-label="Quick transaction presets">
            <span className="muted-text small-label">Quick fill:</span>
            {QUICK_TEMPLATES.map((tpl) => (
              <button
                key={tpl.title}
                type="button"
                className="chip-btn"
                onClick={() => handleTemplateApply(tpl)}
              >
                {tpl.type === 'income' ? '+' : '-'} {tpl.title}
              </button>
            ))}
          </div>

          <form onSubmit={handleSubmit} className="form-stack" noValidate>
            <div className="segmented-control" role="group" aria-label="Transaction Type">
              <button
                type="button"
                className={`segment-btn ${form.type === 'expense' ? 'is-active is-expense' : ''}`}
                onClick={() => handleTypeSwitch('expense')}
              >
                <Icon name="trendingDown" size={16} />
                <span>Expense</span>
              </button>
              <button
                type="button"
                className={`segment-btn ${form.type === 'income' ? 'is-active is-income' : ''}`}
                onClick={() => handleTypeSwitch('income')}
              >
                <Icon name="trendingUp" size={16} />
                <span>Income</span>
              </button>
            </div>

            <div className="form-row-2">
              <div className="form-field">
                <label htmlFor="tx-title">Title / Description</label>
                <input
                  id="tx-title"
                  type="text"
                  className={`input-control ${errors.title ? 'has-error' : ''}`}
                  placeholder={
                    form.type === 'income' ? 'e.g., Client Retainer' : 'e.g., Trader Joe’s Groceries'
                  }
                  value={form.title}
                  onChange={(e) => setForm({ ...form, title: e.target.value })}
                />
                {errors.title && <span className="field-error">{errors.title}</span>}
              </div>

              <div className="form-field">
                <label htmlFor="tx-amount">Amount ({state.currency})</label>
                <input
                  id="tx-amount"
                  type="number"
                  step="any"
                  min="0"
                  className={`input-control mono ${errors.amount ? 'has-error' : ''}`}
                  placeholder="0.00"
                  value={form.amount}
                  onChange={(e) => setForm({ ...form, amount: e.target.value })}
                />
                {errors.amount && <span className="field-error">{errors.amount}</span>}
              </div>
            </div>

            <div className="form-row-3">
              <div className="form-field">
                <label htmlFor="tx-category">Category</label>
                <select
                  id="tx-category"
                  className="input-control"
                  value={form.category}
                  onChange={(e) => setForm({ ...form, category: e.target.value })}
                >
                  {activeCategories.map((c) => (
                    <option key={c.id} value={c.id}>
                      {c.label}
                    </option>
                  ))}
                </select>
              </div>

              <div className="form-field">
                <label htmlFor="tx-date">Date</label>
                <input
                  id="tx-date"
                  type="date"
                  className={`input-control ${errors.date ? 'has-error' : ''}`}
                  value={form.date}
                  onChange={(e) => setForm({ ...form, date: e.target.value })}
                />
                {errors.date && <span className="field-error">{errors.date}</span>}
              </div>

              <div className="form-field">
                <label htmlFor="tx-method">Payment Method</label>
                <select
                  id="tx-method"
                  className="input-control"
                  value={form.paymentMethod}
                  onChange={(e) => setForm({ ...form, paymentMethod: e.target.value })}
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
              <label htmlFor="tx-notes">Notes (Optional)</label>
              <input
                id="tx-notes"
                type="text"
                className="input-control"
                placeholder="Add invoice #, store, or reminder"
                value={form.notes}
                onChange={(e) => setForm({ ...form, notes: e.target.value })}
              />
            </div>

            <label className="checkbox-row">
              <input
                type="checkbox"
                checked={form.recurring}
                onChange={(e) => setForm({ ...form, recurring: e.target.checked })}
              />
              <span>Mark as recurring monthly entry</span>
            </label>

            <button type="submit" className="btn btn-primary btn-lg btn-full">
              <Icon name={editingId ? 'check' : 'plus'} size={18} />
              <span>{editingId ? 'Save Changes' : `Add ${form.type === 'income' ? 'Income' : 'Expense'}`}</span>
            </button>
          </form>
        </section>

        <section className="card">
          <div className="card-header">
            <div>
              <h2>Latest Logged Entries</h2>
              <p className="muted-text">Click edit to modify any record</p>
            </div>
            <button
              type="button"
              className="text-link-btn"
              onClick={() => onNavigate('history')}
            >
              <span>Full History</span>
              <Icon name="arrowRight" size={15} />
            </button>
          </div>

          {recentEntries.length === 0 ? (
            <div className="empty-state">
              <p className="muted-text">No transactions yet. Log your first entry on the left!</p>
            </div>
          ) : (
            <ul className="entry-feed">
              {recentEntries.map((tx) => (
                <li key={tx.id} className="entry-card-row">
                  <div className="entry-main">
                    <div className="entry-title-row">
                      <strong>{tx.title}</strong>
                      {tx.recurring && <span className="badge badge-neutral">Recurring</span>}
                    </div>
                    <small className="muted-text">
                      {tx.category} &bull; {tx.paymentMethod} &bull; {formatDateDisplay(tx.date)}
                    </small>
                  </div>

                  <div className="entry-right">
                    <span
                      className={`mono entry-amt ${
                        tx.type === 'income' ? 'text-income' : 'text-expense'
                      }`}
                    >
                      {tx.type === 'income' ? '+' : '-'}
                      {formatCurrency(tx.amount, state.currency)}
                    </span>

                    <div className="row-actions">
                      <button
                        type="button"
                        className="icon-btn-sm"
                        onClick={() => handleEdit(tx)}
                        aria-label={`Edit ${tx.title}`}
                        title="Edit"
                      >
                        <Icon name="edit" size={15} />
                      </button>
                      <button
                        type="button"
                        className="icon-btn-sm is-danger"
                        onClick={() => handleDelete(tx)}
                        aria-label={`Delete ${tx.title}`}
                        title="Delete"
                      >
                        <Icon name="trash" size={15} />
                      </button>
                    </div>
                  </div>
                </li>
              ))}
            </ul>
          )}
        </section>
      </div>
    </div>
  );
}
