import React, {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useReducer,
  useState
} from 'react';
import { createSeedData } from '../data/seedData';
import { getMonthKey } from '../utils/formatters';

const STORAGE_KEY = 'smart_finance_planner_v1';

const FinanceContext = createContext(null);

function loadInitialState() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (raw) {
      const parsed = JSON.parse(raw);
      if (parsed && Array.isArray(parsed.transactions) && Array.isArray(parsed.goals)) {
        return {
          ...createSeedData(),
          ...parsed
        };
      }
    }
  } catch {
    // Fallback to seed data if storage is unavailable or corrupted
  }
  return createSeedData();
}

function financeReducer(state, action) {
  switch (action.type) {
    case 'ADD_TRANSACTION': {
      const tx = {
        ...action.payload,
        id: `tx-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
        amount: Number(action.payload.amount)
      };
      return {
        ...state,
        transactions: [tx, ...state.transactions]
      };
    }

    case 'UPDATE_TRANSACTION': {
      return {
        ...state,
        transactions: state.transactions.map((tx) =>
          tx.id === action.payload.id
            ? { ...tx, ...action.payload, amount: Number(action.payload.amount) }
            : tx
        )
      };
    }

    case 'DELETE_TRANSACTION': {
      return {
        ...state,
        transactions: state.transactions.filter((tx) => tx.id !== action.payload)
      };
    }

    case 'UPSERT_BUDGET': {
      const { monthKey, category, limit } = action.payload;
      const monthBudgets = state.budgets[monthKey] || [];
      const exists = monthBudgets.some((b) => b.category === category);
      const updatedMonthBudgets = exists
        ? monthBudgets.map((b) =>
            b.category === category ? { ...b, limit: Number(limit) } : b
          )
        : [
            ...monthBudgets,
            {
              id: `bd-${Date.now()}-${Math.random().toString(36).slice(2, 5)}`,
              category,
              limit: Number(limit)
            }
          ];
      return {
        ...state,
        budgets: {
          ...state.budgets,
          [monthKey]: updatedMonthBudgets
        }
      };
    }

    case 'DELETE_BUDGET': {
      const { monthKey, id } = action.payload;
      const monthBudgets = state.budgets[monthKey] || [];
      return {
        ...state,
        budgets: {
          ...state.budgets,
          [monthKey]: monthBudgets.filter((b) => b.id !== id)
        }
      };
    }

    case 'COPY_BUDGETS': {
      const { fromMonthKey, toMonthKey } = action.payload;
      const source = state.budgets[fromMonthKey] || [];
      const cloned = source.map((b, idx) => ({
        ...b,
        id: `bd-${Date.now()}-${idx}`
      }));
      return {
        ...state,
        budgets: {
          ...state.budgets,
          [toMonthKey]: cloned
        }
      };
    }

    case 'ADD_GOAL': {
      const goal = {
        ...action.payload,
        id: `goal-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
        targetAmount: Number(action.payload.targetAmount),
        savedAmount: Number(action.payload.savedAmount || 0)
      };
      return {
        ...state,
        goals: [goal, ...state.goals]
      };
    }

    case 'UPDATE_GOAL': {
      return {
        ...state,
        goals: state.goals.map((g) =>
          g.id === action.payload.id
            ? {
                ...g,
                ...action.payload,
                targetAmount: Number(action.payload.targetAmount),
                savedAmount: Number(action.payload.savedAmount)
              }
            : g
        )
      };
    }

    case 'CONTRIBUTE_GOAL': {
      const { id, amount } = action.payload;
      return {
        ...state,
        goals: state.goals.map((g) =>
          g.id === id
            ? { ...g, savedAmount: Math.max(0, Number(g.savedAmount) + Number(amount)) }
            : g
        )
      };
    }

    case 'DELETE_GOAL': {
      return {
        ...state,
        goals: state.goals.filter((g) => g.id !== action.payload)
      };
    }

    case 'ADD_INQUIRY': {
      const inquiry = {
        ...action.payload,
        id: `inq-${Date.now()}`,
        createdAt: new Date().toISOString()
      };
      return {
        ...state,
        inquiries: [inquiry, ...(state.inquiries || [])]
      };
    }

    case 'SET_CURRENCY': {
      return { ...state, currency: action.payload };
    }

    case 'SET_THEME': {
      return { ...state, theme: action.payload };
    }

    case 'RESET_DEMO': {
      const seed = createSeedData();
      return {
        ...seed,
        theme: state.theme,
        currency: state.currency
      };
    }

    case 'CLEAR_ALL': {
      return {
        ...state,
        transactions: [],
        budgets: {},
        goals: [],
        inquiries: []
      };
    }

    default:
      return state;
  }
}

export function FinanceProvider({ children }) {
  const [state, dispatch] = useReducer(financeReducer, undefined, loadInitialState);
  const [toasts, setToasts] = useState([]);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    } catch {
      // Ignore storage quota errors
    }
  }, [state]);

  useEffect(() => {
    document.documentElement.setAttribute('data-theme', state.theme || 'light');
  }, [state.theme]);

  const notify = useCallback((message, variant = 'success') => {
    const id = `${Date.now()}-${Math.random().toString(36).slice(2, 6)}`;
    setToasts((prev) => [...prev, { id, message, variant }]);
    window.setTimeout(() => {
      setToasts((prev) => prev.filter((t) => t.id !== id));
    }, 3400);
  }, []);

  const dismissToast = useCallback((id) => {
    setToasts((prev) => prev.filter((t) => t.id !== id));
  }, []);

  const currentMonthKey = getMonthKey(new Date());

  const summary = useMemo(() => {
    let totalIncome = 0;
    let totalExpense = 0;
    let monthIncome = 0;
    let monthExpense = 0;

    for (const tx of state.transactions) {
      const amt = Number(tx.amount) || 0;
      const isCurrentMonth = getMonthKey(tx.date) === currentMonthKey;
      if (tx.type === 'income') {
        totalIncome += amt;
        if (isCurrentMonth) monthIncome += amt;
      } else {
        totalExpense += amt;
        if (isCurrentMonth) monthExpense += amt;
      }
    }

    const netBalance = totalIncome - totalExpense;
    const monthNet = monthIncome - monthExpense;
    const savingsRate =
      monthIncome > 0 ? Math.max(0, Math.round(((monthIncome - monthExpense) / monthIncome) * 100)) : 0;
    const totalSavedGoals = state.goals.reduce((acc, g) => acc + (Number(g.savedAmount) || 0), 0);
    const totalTargetGoals = state.goals.reduce((acc, g) => acc + (Number(g.targetAmount) || 0), 0);

    return {
      totalIncome,
      totalExpense,
      netBalance,
      monthIncome,
      monthExpense,
      monthNet,
      savingsRate,
      totalSavedGoals,
      totalTargetGoals,
      currentMonthKey
    };
  }, [state.transactions, state.goals, currentMonthKey]);

  const value = useMemo(
    () => ({
      state,
      dispatch,
      summary,
      toasts,
      notify,
      dismissToast
    }),
    [state, summary, toasts, notify, dismissToast]
  );

  return <FinanceContext.Provider value={value}>{children}</FinanceContext.Provider>;
}

export function useFinance() {
  const ctx = useContext(FinanceContext);
  if (!ctx) {
    throw new Error('useFinance must be used inside FinanceProvider');
  }
  return ctx;
}
