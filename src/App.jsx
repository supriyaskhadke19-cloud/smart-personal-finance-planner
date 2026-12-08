import React, { useEffect, useState } from 'react';
import { FinanceProvider, useFinance } from './context/FinanceContext';
import { Navbar, NAV_ITEMS } from './components/Navbar';
import { HomePage } from './pages/HomePage';
import { DashboardPage } from './pages/DashboardPage';
import { TrackerPage } from './pages/TrackerPage';
import { BudgetPage } from './pages/BudgetPage';
import { GoalsPage } from './pages/GoalsPage';
import { HistoryPage } from './pages/HistoryPage';
import { ContactPage } from './pages/ContactPage';
import { Icon } from './components/Icon';

const VALID_PAGES = new Set(NAV_ITEMS.map((item) => item.id));

function getInitialPage() {
  const hash = window.location.hash.replace('#', '').trim();
  return VALID_PAGES.has(hash) ? hash : 'home';
}

function ToastRack() {
  const { toasts, dismissToast } = useFinance();
  if (!toasts.length) return null;

  return (
    <div className="toast-rack" aria-live="polite" aria-atomic="true">
      {toasts.map((toast) => (
        <div key={toast.id} className={`toast-item is-${toast.variant}`}>
          <Icon
            name={
              toast.variant === 'error'
                ? 'alert'
                : toast.variant === 'info'
                ? 'sparkles'
                : 'check'
            }
            size={16}
          />
          <span>{toast.message}</span>
          <button
            type="button"
            className="toast-close"
            onClick={() => dismissToast(toast.id)}
            aria-label="Dismiss notification"
          >
            <Icon name="x" size={14} />
          </button>
        </div>
      ))}
    </div>
  );
}

function AppShell() {
  const [activePage, setActivePage] = useState(getInitialPage);

  useEffect(() => {
    const onHashChange = () => {
      const next = window.location.hash.replace('#', '').trim();
      if (VALID_PAGES.has(next)) {
        setActivePage(next);
      }
    };
    window.addEventListener('hashchange', onHashChange);
    return () => window.removeEventListener('hashchange', onHashChange);
  }, []);

  const handleNavigate = (pageId) => {
    if (!VALID_PAGES.has(pageId)) return;
    setActivePage(pageId);
    window.location.hash = pageId;
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const renderPage = () => {
    switch (activePage) {
      case 'home':
        return <HomePage onNavigate={handleNavigate} />;
      case 'dashboard':
        return <DashboardPage onNavigate={handleNavigate} />;
      case 'tracker':
        return <TrackerPage onNavigate={handleNavigate} />;
      case 'budgets':
        return <BudgetPage onNavigate={handleNavigate} />;
      case 'goals':
        return <GoalsPage onNavigate={handleNavigate} />;
      case 'history':
        return <HistoryPage onNavigate={handleNavigate} />;
      case 'contact':
        return <ContactPage onNavigate={handleNavigate} />;
      default:
        return <HomePage onNavigate={handleNavigate} />;
    }
  };

  return (
    <div className="app-shell">
      <Navbar activePage={activePage} onNavigate={handleNavigate} />

      <main className="main-content">
        <div className="container">{renderPage()}</div>
      </main>

      <footer className="site-footer">
        <div className="container footer-inner">
          <div className="footer-brand">
            <strong>Smart Personal Finance Planner</strong>
            <p className="muted-text">
              Built with HTML5, CSS3, ES6 JavaScript & React Hooks. Private local-first storage.
            </p>
          </div>
          <nav className="footer-links" aria-label="Footer Navigation">
            {NAV_ITEMS.map((item) => (
              <button
                key={item.id}
                type="button"
                className="footer-link-btn"
                onClick={() => handleNavigate(item.id)}
              >
                {item.label}
              </button>
            ))}
          </nav>
        </div>
      </footer>

      <nav className="mobile-bottom-bar" aria-label="Quick Mobile Navigation">
        {['home', 'dashboard', 'tracker', 'budgets', 'goals'].map((id) => {
          const item = NAV_ITEMS.find((n) => n.id === id);
          return (
            <button
              key={id}
              type="button"
              onClick={() => handleNavigate(id)}
              className={`bottom-tab ${activePage === id ? 'is-active' : ''}`}
            >
              <Icon name={item.icon} size={18} />
              <span>{item.id === 'tracker' ? 'Add' : item.label.split(' ')[0]}</span>
            </button>
          );
        })}
      </nav>

      <ToastRack />
    </div>
  );
}

export default function App() {
  return (
    <FinanceProvider>
      <AppShell />
    </FinanceProvider>
  );
}
