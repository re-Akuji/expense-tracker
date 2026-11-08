import { useCallback, useEffect, useState } from 'react';
import ExpenseForm from './components/ExpenseForm';
import ExpenseList from './components/ExpenseList';
import { formatAmount, formatDate } from './formatters';
import {
  getExpenses,
  getCategories,
  createExpense,
  deleteExpense,
} from './services/api';

function getLocalDate() {
  const date = new Date();
  const month = String(date.getMonth() + 1).padStart(2, '0');
  const day = String(date.getDate()).padStart(2, '0');

  return `${date.getFullYear()}-${month}-${day}`;
}

export default function App() {
  const [expenseResult, setExpenseResult] = useState({ date: null, items: [] });
  const [categories, setCategories] = useState([]);
  const [expenseDate, setExpenseDate] = useState(getLocalDate);
  const [error, setError] = useState(null);

  const handleExpenseDateChange = useCallback((date) => {
    if (!date) return;
    setExpenseDate(date);
    setError(null);
  }, []);

  useEffect(() => {
    let ignore = false;

    getExpenses(expenseDate)
      .then((expenseData) => {
        if (!ignore) setExpenseResult({ date: expenseDate, items: expenseData });
      })
      .catch((err) => {
        if (!ignore) {
          setError(err.message);
          setExpenseResult({ date: expenseDate, items: [] });
        }
      });

    return () => {
      ignore = true;
    };
  }, [expenseDate]);

  useEffect(() => {
    let ignore = false;

    getCategories()
      .then((categoryData) => {
        if (!ignore) setCategories(categoryData);
      })
      .catch((err) => {
        if (!ignore) setError(err.message);
      });

    return () => {
      ignore = true;
    };
  }, []);

  useEffect(() => {
    const now = new Date();
    const nextMidnight = new Date(now);
    nextMidnight.setHours(24, 0, 0, 0);

    const timeout = window.setTimeout(() => {
      handleExpenseDateChange(getLocalDate());
    }, nextMidnight.getTime() - now.getTime());

    return () => window.clearTimeout(timeout);
  }, [expenseDate, handleExpenseDateChange]);

  async function handleAdd(payload) {
    const created = await createExpense(payload);
    setExpenseResult((current) =>
      current.date === payload.expense_date
        ? { ...current, items: [created, ...current.items] }
        : current,
    );
    setError(null);
  }

  async function handleDelete(id) {
    try {
      await deleteExpense(id);
      setExpenseResult((current) => ({
        ...current,
        items: current.items.filter((expense) => expense.id !== id),
      }));
      setError(null);
    } catch (err) {
      setError(err.message);
    }
  }

  const loading = expenseResult.date !== expenseDate;
  const expenses = loading ? [] : expenseResult.items;
  const total = expenses.reduce((sum, expense) => sum + Number(expense.amount), 0);

  function focusExpenseForm() {
    document.getElementById('amount')?.focus();
  }

  return (
    <div className="app">
      <a className="skip-link" href="#main-content">Skip to content</a>
      <header className="app-header">
        <div className="header-inner">
          <div className="brand">
            <svg className="brand-mark" width="28" height="28" viewBox="0 0 28 28" fill="none" aria-hidden="true">
              <rect width="28" height="28" rx="5" fill="currentColor" />
              <path d="M9 7v14M13 9h7M13 14h7M13 19h4" stroke="white" strokeWidth="1.5" />
            </svg>
            <span>Expense Tracker</span>
          </div>
          <span className="header-divider" aria-hidden="true" />
          <span className="workspace-name">Personal ledger</span>
          <span className="currency-label"><span>PHP</span> Philippine peso</span>
        </div>
      </header>

      <main id="main-content" className="main-content">
        <div className="page-heading">
          <p className="eyebrow">Day by day</p>
          <h1>Spending overview</h1>
          <p className="page-description">A clear view of what you spend, one day at a time.</p>
        </div>

        {error && (
          <p role="alert" className="banner banner-error">{error}</p>
        )}

        <section className="summary" aria-label="Spending summary">
          <div className="summary-total" aria-live="polite" aria-busy={loading}>
            <span className="summary-label">Total expenses</span>
            <p className="summary-value">
              <span className="summary-currency">PHP</span>
              <strong>{loading ? '—' : formatAmount(total)}</strong>
            </p>
            <span className="summary-caption">For {formatDate(expenseDate)}</span>
          </div>
          <div className="summary-entries" aria-busy={loading}>
            <span className="summary-label">Entries</span>
            <strong className="entry-value">{loading ? '—' : expenses.length}</strong>
            <span className="summary-caption">{expenses.length === 1 ? 'Expense recorded' : 'Expenses recorded'}</span>
          </div>
          <div className="date-filter">
            <label className="summary-label" htmlFor="view-date">Selected date</label>
            <div className="date-controls">
              <input
                id="view-date"
                type="date"
                required
                value={expenseDate}
                aria-describedby="view-date-help"
                onChange={(event) => handleExpenseDateChange(event.target.value)}
              />
              <button
                className="button-secondary"
                type="button"
                onClick={() => handleExpenseDateChange(getLocalDate())}
                disabled={expenseDate === getLocalDate()}
              >
                Today
              </button>
            </div>
            <span id="view-date-help" className="summary-caption">Choose a day to view or record expenses.</span>
          </div>
        </section>

        <div className="ledger-workspace">
          <ExpenseForm
            categories={categories}
            expenseDate={expenseDate}
            onExpenseDateChange={handleExpenseDateChange}
            onAdd={handleAdd}
          />
          <ExpenseList
            expenses={expenses}
            expenseDate={expenseDate}
            loading={loading}
            total={total}
            onDelete={handleDelete}
            onAddFirst={focusExpenseForm}
          />
        </div>

        <footer className="app-footer">
          <span>Personal ledger</span>
          <span>All amounts in Philippine pesos (PHP)</span>
        </footer>
      </main>
    </div>
  );
}
