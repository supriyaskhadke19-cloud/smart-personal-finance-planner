import React, { useMemo, useState } from 'react';
import { useFinance } from '../context/FinanceContext';
import {
  formatCurrency,
  formatDateDisplay,
  monthsBetweenNowAnd
} from '../utils/formatters';
import { ProgressRing } from '../components/Charts';
import { Icon } from '../components/Icon';

const GOAL_COLORS = ['#059669', '#0ea5e9', '#6366f1', '#14b8a6', '#f59e0b', '#ec4899'];

const emptyGoalForm = {
  name: '',
  category: 'Security',
  targetAmount: '',
  savedAmount: '0',
  targetDate: '',
  priority: 'High',
  color: '#059669'
};

export function GoalsPage() {
  const { state, dispatch, summary, notify } = useFinance();
  const [form, setForm] = useState(emptyGoalForm);
  const [showForm, setShowForm] = useState(false);
  const [contributeMap, setContributeMap] = useState({});
  const [error, setError] = useState('');

  const overallPercent = useMemo(() => {
    if (summary.totalTargetGoals <= 0) return 0;
    return Math.min(100, Math.round((summary.totalSavedGoals / summary.totalTargetGoals) * 100));
  }, [summary.totalSavedGoals, summary.totalTargetGoals]);

  const handleCreateGoal = (e) => {
    e.preventDefault();
    const target = Number(form.targetAmount);
    const saved = Number(form.savedAmount || 0);
    if (!form.name.trim()) {
      setError('Please enter a goal name.');
      return;
    }
    if (!Number.isFinite(target) || target <= 0) {
      setError('Target amount must be greater than 0.');
      return;
    }
    if (!form.targetDate) {
      setError('Please select a target date.');
      return;
    }

    dispatch({
      type: 'ADD_GOAL',
      payload: {
        ...form,
        name: form.name.trim(),
        targetAmount: target,
        savedAmount: Math.max(0, saved)
      }
    });
    notify(`Created savings goal "${form.name.trim()}"`);
    setForm(emptyGoalForm);
    setError('');
    setShowForm(false);
  };

  const handleContribute = (goal, customAmount) => {
    const amount = Number(customAmount ?? contributeMap[goal.id]);
    if (!Number.isFinite(amount) || amount <= 0) {
      notify('Enter a positive deposit amount', 'error');
      return;
    }
    dispatch({
      type: 'CONTRIBUTE_GOAL',
      payload: { id: goal.id, amount }
    });
    setContributeMap((prev) => ({ ...prev, [goal.id]: '' }));
    notify(`Added ${formatCurrency(amount, state.currency)} to ${goal.name}`);
  };

  const handleDeleteGoal = (goal) => {
    dispatch({ type: 'DELETE_GOAL', payload: goal.id });
    notify(`Deleted goal "${goal.name}"`, 'info');
  };

  return (
    <div className="page-stack">
      <div className="page-header-bar">
        <div>
          <span className="section-kicker">Future Milestones</span>
          <h1 className="page-title">Savings Goals</h1>
        </div>

        <button
          type="button"
          className="btn btn-primary"
          onClick={() => setShowForm((prev) => !prev)}
        >
          <Icon name={showForm ? 'x' : 'plus'} size={16} />
          <span>{showForm ? 'Close Form' : 'New Savings Goal'}</span>
        </button>
      </div>

      <section className="kpi-grid">
        <article className="card kpi-card">
          <span className="kpi-label">Active Goals</span>
          <strong className="kpi-value mono">{state.goals.length}</strong>
          <span className="kpi-footnote">Tracked milestones</span>
        </article>
        <article className="card kpi-card">
          <span className="kpi-label">Total Saved</span>
          <strong className="kpi-value mono text-income">
            {formatCurrency(summary.totalSavedGoals, state.currency)}
          </strong>
          <span className="kpi-footnote">Committed across goals</span>
        </article>
        <article className="card kpi-card">
          <span className="kpi-label">Combined Target</span>
          <strong className="kpi-value mono">
            {formatCurrency(summary.totalTargetGoals, state.currency)}
          </strong>
          <span className="kpi-footnote">
            Remaining:{' '}
            {formatCurrency(
              Math.max(0, summary.totalTargetGoals - summary.totalSavedGoals),
              state.currency
            )}
          </span>
        </article>
        <article className="card kpi-card kpi-card-ring">
          <div>
            <span className="kpi-label">Overall Completion</span>
            <strong className="kpi-value mono">{overallPercent}%</strong>
            <span className="kpi-footnote">Across all active goals</span>
          </div>
          <ProgressRing percent={overallPercent} color="#4f46e5" />
        </article>
      </section>

      {showForm && (
        <section className="card">
          <div className="card-header">
            <div>
              <h2>Create a New Savings Goal</h2>
              <p className="muted-text">Define your target, deadline, and starting deposit.</p>
            </div>
          </div>

          <form onSubmit={handleCreateGoal} className="form-stack">
            {error && <div className="field-error">{error}</div>}
            <div className="form-row-3">
              <div className="form-field">
                <label htmlFor="goal-name">Goal Name</label>
                <input
                  id="goal-name"
                  type="text"
                  className="input-control"
                  placeholder="e.g., Down Payment Fund"
                  value={form.name}
                  onChange={(e) => setForm({ ...form, name: e.target.value })}
                />
              </div>

              <div className="form-field">
                <label htmlFor="goal-category">Category</label>
                <select
                  id="goal-category"
                  className="input-control"
                  value={form.category}
                  onChange={(e) => setForm({ ...form, category: e.target.value })}
                >
                  <option value="Security">Emergency / Security</option>
                  <option value="Travel">Travel</option>
                  <option value="Home">Home & Living</option>
                  <option value="Tech">Tech & Gear</option>
                  <option value="Investing">Investing</option>
                  <option value="Education">Education</option>
                </select>
              </div>

              <div className="form-field">
                <label htmlFor="goal-priority">Priority</label>
                <select
                  id="goal-priority"
                  className="input-control"
                  value={form.priority}
                  onChange={(e) => setForm({ ...form, priority: e.target.value })}
                >
                  <option value="High">High</option>
                  <option value="Medium">Medium</option>
                  <option value="Low">Low</option>
                </select>
              </div>
            </div>

            <div className="form-row-3">
              <div className="form-field">
                <label htmlFor="goal-target">Target Amount ({state.currency})</label>
                <input
                  id="goal-target"
                  type="number"
                  min="1"
                  step="any"
                  className="input-control mono"
                  placeholder="5000"
                  value={form.targetAmount}
                  onChange={(e) => setForm({ ...form, targetAmount: e.target.value })}
                />
              </div>

              <div className="form-field">
                <label htmlFor="goal-saved">Initial Deposit ({state.currency})</label>
                <input
                  id="goal-saved"
                  type="number"
                  min="0"
                  step="any"
                  className="input-control mono"
                  value={form.savedAmount}
                  onChange={(e) => setForm({ ...form, savedAmount: e.target.value })}
                />
              </div>

              <div className="form-field">
                <label htmlFor="goal-date">Target Date</label>
                <input
                  id="goal-date"
                  type="date"
                  className="input-control"
                  value={form.targetDate}
                  onChange={(e) => setForm({ ...form, targetDate: e.target.value })}
                />
              </div>
            </div>

            <div className="color-picker-row">
              <span>Accent Color:</span>
              {GOAL_COLORS.map((clr) => (
                <button
                  key={clr}
                  type="button"
                  className={`color-swatch ${form.color === clr ? 'is-selected' : ''}`}
                  style={{ backgroundColor: clr }}
                  onClick={() => setForm({ ...form, color: clr })}
                  aria-label={`Select color ${clr}`}
                />
              ))}
            </div>

            <div>
              <button type="submit" className="btn btn-primary">
                <Icon name="check" size={16} />
                <span>Save Goal</span>
              </button>
            </div>
          </form>
        </section>
      )}

      <section className="goals-grid">
        {state.goals.length === 0 ? (
          <div className="card empty-state">
            <h3>No savings goals yet</h3>
            <p className="muted-text">
              Click “New Savings Goal” above to start planning your first milestone.
            </p>
          </div>
        ) : (
          state.goals.map((goal) => {
            const pct =
              goal.targetAmount > 0
                ? Math.min(100, Math.round((goal.savedAmount / goal.targetAmount) * 100))
                : 0;
            const remaining = Math.max(0, goal.targetAmount - goal.savedAmount);
            const monthsLeft = monthsBetweenNowAnd(goal.targetDate);
            const monthlyNeeded = remaining > 0 ? remaining / monthsLeft : 0;
            const completed = goal.savedAmount >= goal.targetAmount;

            return (
              <article key={goal.id} className="card goal-card">
                <div className="goal-card-top">
                  <div>
                    <div className="goal-badges-row">
                      <span className="badge badge-neutral">{goal.category}</span>
                      <span
                        className={`badge ${
                          goal.priority === 'High'
                            ? 'badge-warning'
                            : 'badge-neutral'
                        }`}
                      >
                        {goal.priority} Priority
                      </span>
                      {completed && <span className="badge badge-success">Goal Achieved!</span>}
                    </div>
                    <h2 className="goal-title">{goal.name}</h2>
                    <small className="muted-text">
                      Target Date: {formatDateDisplay(goal.targetDate)}
                    </small>
                  </div>

                  <div className="goal-ring-actions">
                    <ProgressRing percent={pct} color={goal.color || '#059669'} size={64} stroke={6} />
                    <button
                      type="button"
                      className="icon-btn-sm is-danger"
                      onClick={() => handleDeleteGoal(goal)}
                      aria-label={`Delete ${goal.name}`}
                      title="Delete Goal"
                    >
                      <Icon name="trash" size={14} />
                    </button>
                  </div>
                </div>

                <div className="goal-amounts-box">
                  <div>
                    <small className="muted-text">Saved</small>
                    <strong className="mono">{formatCurrency(goal.savedAmount, state.currency)}</strong>
                  </div>
                  <div>
                    <small className="muted-text">Target</small>
                    <strong className="mono">{formatCurrency(goal.targetAmount, state.currency)}</strong>
                  </div>
                  <div>
                    <small className="muted-text">Monthly Pace</small>
                    <strong className="mono">
                      {completed ? 'Complete' : `${formatCurrency(monthlyNeeded, state.currency)}/mo`}
                    </strong>
                  </div>
                </div>

                {!completed && (
                  <div className="goal-contribute-box">
                    <div className="quick-chip-deposits">
                      {[50, 100, 250].map((preset) => (
                        <button
                          key={preset}
                          type="button"
                          className="chip-btn"
                          onClick={() => handleContribute(goal, preset)}
                        >
                          +{formatCurrency(preset, state.currency)}
                        </button>
                      ))}
                    </div>

                    <div className="contribute-input-row">
                      <input
                        type="number"
                        min="1"
                        step="any"
                        className="input-control input-sm mono"
                        placeholder="Custom amount"
                        aria-label={`Contribute amount to ${goal.name}`}
                        value={contributeMap[goal.id] || ''}
                        onChange={(e) =>
                          setContributeMap((prev) => ({
                            ...prev,
                            [goal.id]: e.target.value
                          }))
                        }
                      />
                      <button
                        type="button"
                        className="btn btn-primary btn-sm"
                        onClick={() => handleContribute(goal)}
                      >
                        Deposit
                      </button>
                    </div>
                  </div>
                )}
              </article>
            );
          })
        )}
      </section>
    </div>
  );
}
