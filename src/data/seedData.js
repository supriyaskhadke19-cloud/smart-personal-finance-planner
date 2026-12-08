export const INCOME_CATEGORIES = [
  { id: 'Salary', label: 'Salary', color: '#059669' },
  { id: 'Freelance', label: 'Freelance', color: '#0ea5e9' },
  { id: 'Investments', label: 'Investments', color: '#6366f1' },
  { id: 'Rental', label: 'Rental Income', color: '#14b8a6' },
  { id: 'Bonus', label: 'Bonus & Gifts', color: '#8b5cf6' }
];

export const EXPENSE_CATEGORIES = [
  { id: 'Housing', label: 'Housing & Rent', color: '#4f46e5' },
  { id: 'Groceries', label: 'Groceries', color: '#059669' },
  { id: 'Dining', label: 'Dining & Coffee', color: '#f59e0b' },
  { id: 'Transport', label: 'Transport', color: '#0ea5e9' },
  { id: 'Utilities', label: 'Utilities & Bills', color: '#06b6d4' },
  { id: 'Healthcare', label: 'Healthcare', color: '#ec4899' },
  { id: 'Entertainment', label: 'Entertainment', color: '#8b5cf6' },
  { id: 'Shopping', label: 'Shopping', color: '#f97316' },
  { id: 'Education', label: 'Education', color: '#14b8a6' },
  { id: 'Savings Transfer', label: 'Savings Transfer', color: '#10b981' }
];

export const PAYMENT_METHODS = [
  'Bank Transfer',
  'Debit Card',
  'Credit Card',
  'Digital Wallet',
  'Cash'
];

export const QUICK_TEMPLATES = [
  { title: 'Monthly Salary', amount: 4800, type: 'income', category: 'Salary', paymentMethod: 'Bank Transfer', recurring: true },
  { title: 'Weekly Groceries', amount: 115, type: 'expense', category: 'Groceries', paymentMethod: 'Debit Card', recurring: false },
  { title: 'Specialty Coffee', amount: 6.5, type: 'expense', category: 'Dining', paymentMethod: 'Digital Wallet', recurring: false },
  { title: 'Freelance Milestone', amount: 750, type: 'income', category: 'Freelance', paymentMethod: 'Bank Transfer', recurring: false }
];

function makeIsoDate(monthsAgo, day) {
  const now = new Date();
  const target = new Date(now.getFullYear(), now.getMonth() - monthsAgo, 1);
  const maxDay = new Date(target.getFullYear(), target.getMonth() + 1, 0).getDate();
  const safeDay = Math.min(day, maxDay);
  const y = target.getFullYear();
  const m = String(target.getMonth() + 1).padStart(2, '0');
  const d = String(safeDay).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

function makeFutureDate(monthsAhead, day = 15) {
  const now = new Date();
  const target = new Date(now.getFullYear(), now.getMonth() + monthsAhead, day);
  return target.toISOString().slice(0, 10);
}

export function createSeedData() {
  const now = new Date();
  const currentMonthKey = `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}`;
  const prevDate = new Date(now.getFullYear(), now.getMonth() - 1, 1);
  const prevMonthKey = `${prevDate.getFullYear()}-${String(prevDate.getMonth() + 1).padStart(2, '0')}`;

  const transactions = [
    // Current month
    {
      id: 'tx-101',
      title: 'Primary Tech Salary',
      amount: 5200,
      type: 'income',
      category: 'Salary',
      date: makeIsoDate(0, 1),
      paymentMethod: 'Bank Transfer',
      recurring: true,
      notes: 'Monthly net paycheck deposit'
    },
    {
      id: 'tx-102',
      title: 'Apartment Rent',
      amount: 1450,
      type: 'expense',
      category: 'Housing',
      date: makeIsoDate(0, 2),
      paymentMethod: 'Bank Transfer',
      recurring: true,
      notes: 'Monthly lease payment'
    },
    {
      id: 'tx-103',
      title: 'Fresh Market Groceries',
      amount: 218.4,
      type: 'expense',
      category: 'Groceries',
      date: makeIsoDate(0, 4),
      paymentMethod: 'Debit Card',
      recurring: false,
      notes: 'Weekly produce and pantry restock'
    },
    {
      id: 'tx-104',
      title: 'UI Design Consulting',
      amount: 950,
      type: 'income',
      category: 'Freelance',
      date: makeIsoDate(0, 5),
      paymentMethod: 'Bank Transfer',
      recurring: false,
      notes: 'Design sprint retainer invoice #204'
    },
    {
      id: 'tx-105',
      title: 'Fiber Internet & Electric',
      amount: 164.5,
      type: 'expense',
      category: 'Utilities',
      date: makeIsoDate(0, 6),
      paymentMethod: 'Debit Card',
      recurring: true,
      notes: 'Auto-pay utility bundle'
    },
    {
      id: 'tx-106',
      title: 'City Metro & Fuel',
      amount: 92,
      type: 'expense',
      category: 'Transport',
      date: makeIsoDate(0, 7),
      paymentMethod: 'Digital Wallet',
      recurring: false,
      notes: 'Monthly transit pass and gas'
    },
    {
      id: 'tx-107',
      title: 'Bistro Dinner & Coffee',
      amount: 84.75,
      type: 'expense',
      category: 'Dining',
      date: makeIsoDate(0, 8),
      paymentMethod: 'Credit Card',
      recurring: false,
      notes: 'Weekend dinner with friends'
    },
    {
      id: 'tx-108',
      title: 'Streaming & Cloud Apps',
      amount: 48,
      type: 'expense',
      category: 'Entertainment',
      date: makeIsoDate(0, 9),
      paymentMethod: 'Credit Card',
      recurring: true,
      notes: 'Music, movies, and cloud storage'
    },
    {
      id: 'tx-109',
      title: 'Dividend Payout',
      amount: 185,
      type: 'income',
      category: 'Investments',
      date: makeIsoDate(0, 10),
      paymentMethod: 'Bank Transfer',
      recurring: false,
      notes: 'Quarterly index ETF distribution'
    },
    {
      id: 'tx-110',
      title: 'Running Shoes & Gear',
      amount: 138,
      type: 'expense',
      category: 'Shopping',
      date: makeIsoDate(0, 11),
      paymentMethod: 'Credit Card',
      recurring: false,
      notes: 'Fitness apparel upgrade'
    },

    // 1 month ago
    {
      id: 'tx-201',
      title: 'Primary Tech Salary',
      amount: 5200,
      type: 'income',
      category: 'Salary',
      date: makeIsoDate(1, 1),
      paymentMethod: 'Bank Transfer',
      recurring: true,
      notes: 'Monthly net paycheck'
    },
    {
      id: 'tx-202',
      title: 'Apartment Rent',
      amount: 1450,
      type: 'expense',
      category: 'Housing',
      date: makeIsoDate(1, 2),
      paymentMethod: 'Bank Transfer',
      recurring: true,
      notes: ''
    },
    {
      id: 'tx-203',
      title: 'Groceries & Household',
      amount: 495,
      type: 'expense',
      category: 'Groceries',
      date: makeIsoDate(1, 9),
      paymentMethod: 'Debit Card',
      recurring: false,
      notes: ''
    },
    {
      id: 'tx-204',
      title: 'Utilities & Mobile',
      amount: 178,
      type: 'expense',
      category: 'Utilities',
      date: makeIsoDate(1, 12),
      paymentMethod: 'Debit Card',
      recurring: true,
      notes: ''
    },
    {
      id: 'tx-205',
      title: 'Restaurants & Cafes',
      amount: 245,
      type: 'expense',
      category: 'Dining',
      date: makeIsoDate(1, 18),
      paymentMethod: 'Credit Card',
      recurring: false,
      notes: ''
    },
    {
      id: 'tx-206',
      title: 'Online Course Subscription',
      amount: 120,
      type: 'expense',
      category: 'Education',
      date: makeIsoDate(1, 21),
      paymentMethod: 'Credit Card',
      recurring: false,
      notes: 'System design workshop'
    },

    // 2 months ago
    {
      id: 'tx-301',
      title: 'Primary Tech Salary',
      amount: 5100,
      type: 'income',
      category: 'Salary',
      date: makeIsoDate(2, 1),
      paymentMethod: 'Bank Transfer',
      recurring: true,
      notes: ''
    },
    {
      id: 'tx-302',
      title: 'Freelance Audit',
      amount: 650,
      type: 'income',
      category: 'Freelance',
      date: makeIsoDate(2, 14),
      paymentMethod: 'Bank Transfer',
      recurring: false,
      notes: ''
    },
    {
      id: 'tx-303',
      title: 'Apartment Rent',
      amount: 1450,
      type: 'expense',
      category: 'Housing',
      date: makeIsoDate(2, 2),
      paymentMethod: 'Bank Transfer',
      recurring: true,
      notes: ''
    },
    {
      id: 'tx-304',
      title: 'Monthly Groceries',
      amount: 460,
      type: 'expense',
      category: 'Groceries',
      date: makeIsoDate(2, 10),
      paymentMethod: 'Debit Card',
      recurring: false,
      notes: ''
    },
    {
      id: 'tx-305',
      title: 'Dental Checkup',
      amount: 210,
      type: 'expense',
      category: 'Healthcare',
      date: makeIsoDate(2, 19),
      paymentMethod: 'Debit Card',
      recurring: false,
      notes: ''
    },

    // 3 months ago
    {
      id: 'tx-401',
      title: 'Primary Tech Salary',
      amount: 5100,
      type: 'income',
      category: 'Salary',
      date: makeIsoDate(3, 1),
      paymentMethod: 'Bank Transfer',
      recurring: true,
      notes: ''
    },
    {
      id: 'tx-402',
      title: 'Housing & Utilities',
      amount: 1620,
      type: 'expense',
      category: 'Housing',
      date: makeIsoDate(3, 3),
      paymentMethod: 'Bank Transfer',
      recurring: true,
      notes: ''
    },
    {
      id: 'tx-403',
      title: 'Groceries & Dining',
      amount: 680,
      type: 'expense',
      category: 'Groceries',
      date: makeIsoDate(3, 15),
      paymentMethod: 'Credit Card',
      recurring: false,
      notes: ''
    },

    // 4 months ago
    {
      id: 'tx-501',
      title: 'Primary Tech Salary',
      amount: 5000,
      type: 'income',
      category: 'Salary',
      date: makeIsoDate(4, 1),
      paymentMethod: 'Bank Transfer',
      recurring: true,
      notes: ''
    },
    {
      id: 'tx-502',
      title: 'Performance Bonus',
      amount: 850,
      type: 'income',
      category: 'Bonus',
      date: makeIsoDate(4, 16),
      paymentMethod: 'Bank Transfer',
      recurring: false,
      notes: ''
    },
    {
      id: 'tx-503',
      title: 'Rent & Essentials',
      amount: 2450,
      type: 'expense',
      category: 'Housing',
      date: makeIsoDate(4, 4),
      paymentMethod: 'Bank Transfer',
      recurring: false,
      notes: ''
    },

    // 5 months ago
    {
      id: 'tx-601',
      title: 'Primary Tech Salary',
      amount: 5000,
      type: 'income',
      category: 'Salary',
      date: makeIsoDate(5, 1),
      paymentMethod: 'Bank Transfer',
      recurring: true,
      notes: ''
    },
    {
      id: 'tx-602',
      title: 'Rent & Living Expenses',
      amount: 2790,
      type: 'expense',
      category: 'Housing',
      date: makeIsoDate(5, 5),
      paymentMethod: 'Bank Transfer',
      recurring: false,
      notes: ''
    }
  ];

  const budgets = {
    [currentMonthKey]: [
      { id: 'bd-1', category: 'Housing', limit: 1500 },
      { id: 'bd-2', category: 'Groceries', limit: 500 },
      { id: 'bd-3', category: 'Dining', limit: 220 },
      { id: 'bd-4', category: 'Transport', limit: 180 },
      { id: 'bd-5', category: 'Utilities', limit: 200 },
      { id: 'bd-6', category: 'Entertainment', limit: 120 },
      { id: 'bd-7', category: 'Shopping', limit: 150 }
    ],
    [prevMonthKey]: [
      { id: 'bd-p1', category: 'Housing', limit: 1500 },
      { id: 'bd-p2', category: 'Groceries', limit: 480 },
      { id: 'bd-p3', category: 'Dining', limit: 250 },
      { id: 'bd-p4', category: 'Utilities', limit: 200 },
      { id: 'bd-p5', category: 'Education', limit: 150 }
    ]
  };

  const goals = [
    {
      id: 'goal-1',
      name: '6-Month Emergency Fund',
      category: 'Security',
      targetAmount: 15000,
      savedAmount: 10850,
      targetDate: makeFutureDate(8, 15),
      priority: 'High',
      color: '#059669'
    },
    {
      id: 'goal-2',
      name: 'Kyoto Autumn Trip',
      category: 'Travel',
      targetAmount: 4200,
      savedAmount: 2750,
      targetDate: makeFutureDate(5, 10),
      priority: 'Medium',
      color: '#0ea5e9'
    },
    {
      id: 'goal-3',
      name: 'Home Studio Workstation',
      category: 'Tech',
      targetAmount: 2600,
      savedAmount: 1950,
      targetDate: makeFutureDate(3, 20),
      priority: 'Medium',
      color: '#6366f1'
    },
    {
      id: 'goal-4',
      name: 'Index Portfolio Milestone',
      category: 'Investing',
      targetAmount: 10000,
      savedAmount: 4400,
      targetDate: makeFutureDate(12, 1),
      priority: 'High',
      color: '#14b8a6'
    }
  ];

  return {
    transactions,
    budgets,
    goals,
    currency: 'USD',
    theme: 'light',
    inquiries: []
  };
}

export const FAQ_ITEMS = [
  {
    q: 'Where is my personal financial data stored?',
    a: 'All transactions, monthly budgets, and savings goals are stored locally in your browser via localStorage. Nothing is transmitted to external servers, keeping your data private and fast.'
  },
  {
    q: 'How do Monthly Budgets sync with my Expenses?',
    a: 'Every expense logged in the Income & Expense Tracker automatically updates the matching category progress bar inside your Monthly Budget Planner for that exact month.'
  },
  {
    q: 'Can I export my Transaction History for spreadsheets or tax prep?',
    a: 'Yes! Visit the Transaction History page, apply any date or category filter you want, and click "Export CSV" to download a clean spreadsheet-ready CSV file.'
  },
  {
    q: 'How does the 50/30/20 rule helper work?',
    a: 'The 50/30/20 framework allocates 50% of take-home income to Needs (housing, groceries, utilities), 30% to Wants (dining, travel, entertainment), and 20% to Savings & Debt payoff.'
  }
];
