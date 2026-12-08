export const CURRENCY_CONFIG = {
  USD: { code: 'USD', symbol: '$', locale: 'en-US', label: 'USD ($)' },
  EUR: { code: 'EUR', symbol: '€', locale: 'de-DE', label: 'EUR (€)' },
  GBP: { code: 'GBP', symbol: '£', locale: 'en-GB', label: 'GBP (£)' },
  INR: { code: 'INR', symbol: '₹', locale: 'en-IN', label: 'INR (₹)' }
};

export function formatCurrency(amount, currencyCode = 'USD') {
  const cfg = CURRENCY_CONFIG[currencyCode] || CURRENCY_CONFIG.USD;
  const safeValue = Number.isFinite(Number(amount)) ? Number(amount) : 0;
  try {
    return new Intl.NumberFormat(cfg.locale, {
      style: 'currency',
      currency: cfg.code,
      maximumFractionDigits: Math.abs(safeValue) >= 1000 && Number.isInteger(safeValue) ? 0 : 2
    }).format(safeValue);
  } catch {
    return `${cfg.symbol}${safeValue.toFixed(2)}`;
  }
}

export function getMonthKey(dateInput = new Date()) {
  const d = typeof dateInput === 'string' ? new Date(`${dateInput}T00:00:00`) : new Date(dateInput);
  if (Number.isNaN(d.getTime())) {
    const now = new Date();
    return `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}`;
  }
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}`;
}

export function getRecentMonths(count = 6) {
  const result = [];
  const now = new Date();
  for (let i = count - 1; i >= 0; i--) {
    const d = new Date(now.getFullYear(), now.getMonth() - i, 1);
    const key = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}`;
    const shortLabel = d.toLocaleDateString('en-US', { month: 'short' });
    const fullLabel = d.toLocaleDateString('en-US', { month: 'long', year: 'numeric' });
    result.push({ key, shortLabel, fullLabel });
  }
  return result;
}

export function formatDateDisplay(isoDate) {
  if (!isoDate) return '';
  const d = new Date(`${isoDate}T00:00:00`);
  if (Number.isNaN(d.getTime())) return isoDate;
  return d.toLocaleDateString('en-US', {
    month: 'short',
    day: 'numeric',
    year: 'numeric'
  });
}

export function formatMonthLabel(monthKey) {
  const [year, month] = monthKey.split('-').map(Number);
  if (!year || !month) return monthKey;
  const d = new Date(year, month - 1, 1);
  return d.toLocaleDateString('en-US', { month: 'long', year: 'numeric' });
}

export function monthsBetweenNowAnd(targetIsoDate) {
  if (!targetIsoDate) return 1;
  const now = new Date();
  const target = new Date(`${targetIsoDate}T00:00:00`);
  if (Number.isNaN(target.getTime())) return 1;
  const diffMonths =
    (target.getFullYear() - now.getFullYear()) * 12 + (target.getMonth() - now.getMonth());
  return Math.max(1, diffMonths);
}

export function exportTransactionsCSV(transactions, currencyCode = 'USD') {
  const headers = [
    'ID',
    'Date',
    'Type',
    'Title',
    'Category',
    `Amount (${currencyCode})`,
    'Payment Method',
    'Recurring',
    'Notes'
  ];

  const escapeCsv = (val) => {
    const str = String(val ?? '');
    if (str.includes(',') || str.includes('"') || str.includes('\n')) {
      return `"${str.replace(/"/g, '""')}"`;
    }
    return str;
  };

  const rows = transactions.map((tx) => [
    tx.id,
    tx.date,
    tx.type,
    tx.title,
    tx.category,
    Number(tx.amount).toFixed(2),
    tx.paymentMethod || 'Bank Transfer',
    tx.recurring ? 'Yes' : 'No',
    tx.notes || ''
  ]);

  const csvContent = [headers, ...rows].map((row) => row.map(escapeCsv).join(',')).join('\n');
  const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.setAttribute('download', `smart-finance-transactions-${new Date().toISOString().slice(0, 10)}.csv`);
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);
}
