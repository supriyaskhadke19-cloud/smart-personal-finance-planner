import React, { useState } from 'react';
import { useFinance } from '../context/FinanceContext';
import { CURRENCY_CONFIG } from '../utils/formatters';
import { Icon } from './Icon';

export const NAV_ITEMS = [
  { id: 'home', label: 'Home', icon: 'home' },
  { id: 'dashboard', label: 'Dashboard', icon: 'dashboard' },
  { id: 'tracker', label: 'Income & Expense', icon: 'wallet' },
  { id: 'budgets', label: 'Budget Planner', icon: 'budget' },
  { id: 'goals', label: 'Savings Goals', icon: 'target' },
  { id: 'history', label: 'Transactions', icon: 'history' },
  { id: 'contact', label: 'Contact', icon: 'mail' }
];

export function Navbar({ activePage, onNavigate }) {
  const { state, dispatch, notify } = useFinance();
  const [mobileOpen, setMobileOpen] = useState(false);

  const handleNavClick = (id) => {
    onNavigate(id);
    setMobileOpen(false);
  };

  const toggleTheme = () => {
    const next = state.theme === 'dark' ? 'light' : 'dark';
    dispatch({ type: 'SET_THEME', payload: next });
  };

  const handleCurrencyChange = (e) => {
    dispatch({ type: 'SET_CURRENCY', payload: e.target.value });
    notify(`Currency switched to ${e.target.value}`, 'info');
  };

  const handleResetDemo = () => {
    dispatch({ type: 'RESET_DEMO' });
    notify('Sample financial data restored', 'success');
    setMobileOpen(false);
  };

  return (
    <header className="site-header">
      <div className="container header-inner">
        <button
          type="button"
          className="brand-button"
          onClick={() => handleNavClick('home')}
          aria-label="Go to Smart Personal Finance Planner Home"
        >
          <span className="brand-mark">
            <Icon name="wallet" size={20} />
          </span>
          <span className="brand-text">
            <strong>Smart Finance</strong>
            <small>Personal Planner</small>
          </span>
        </button>

        <nav className="desktop-nav" aria-label="Primary Navigation">
          {NAV_ITEMS.map((item) => (
            <button
              key={item.id}
              type="button"
              onClick={() => handleNavClick(item.id)}
              className={`nav-pill ${activePage === item.id ? 'is-active' : ''}`}
              aria-current={activePage === item.id ? 'page' : undefined}
            >
              <Icon name={item.icon} size={15} />
              <span>{item.label}</span>
            </button>
          ))}
        </nav>

        <div className="header-actions">
          <label className="sr-only" htmlFor="currency-select">
            Currency
          </label>
          <select
            id="currency-select"
            className="select-compact"
            value={state.currency}
            onChange={handleCurrencyChange}
            title="Display currency"
          >
            {Object.values(CURRENCY_CONFIG).map((c) => (
              <option key={c.code} value={c.code}>
                {c.code} ({c.symbol})
              </option>
            ))}
          </select>

          <button
            type="button"
            className="icon-btn"
            onClick={toggleTheme}
            aria-label={`Switch to ${state.theme === 'dark' ? 'light' : 'dark'} theme`}
            title={`Switch to ${state.theme === 'dark' ? 'light' : 'dark'} theme`}
          >
            <Icon name={state.theme === 'dark' ? 'sun' : 'moon'} size={18} />
          </button>

          <button
            type="button"
            className="icon-btn hide-mobile"
            onClick={handleResetDemo}
            aria-label="Reset sample demo data"
            title="Restore sample demo data"
          >
            <Icon name="refresh" size={17} />
          </button>

          <button
            type="button"
            className="icon-btn mobile-menu-toggle"
            onClick={() => setMobileOpen((prev) => !prev)}
            aria-label="Toggle navigation menu"
            aria-expanded={mobileOpen}
          >
            <Icon name={mobileOpen ? 'x' : 'menu'} size={20} />
          </button>
        </div>
      </div>

      {mobileOpen && (
        <div className="mobile-drawer" role="dialog" aria-label="Mobile Navigation">
          <nav className="mobile-nav-list">
            {NAV_ITEMS.map((item) => (
              <button
                key={item.id}
                type="button"
                onClick={() => handleNavClick(item.id)}
                className={`mobile-nav-item ${activePage === item.id ? 'is-active' : ''}`}
              >
                <Icon name={item.icon} size={18} />
                <span>{item.label}</span>
              </button>
            ))}
          </nav>
          <div className="mobile-drawer-footer">
            <button type="button" className="btn btn-outline btn-full" onClick={handleResetDemo}>
              <Icon name="refresh" size={16} />
              Restore Sample Data
            </button>
          </div>
        </div>
      )}
    </header>
  );
}
