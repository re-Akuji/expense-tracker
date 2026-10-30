import { useCallback, useEffect, useState } from 'react';
import ExpenseForm from './components/ExpenseForm';
import ExpenseList from './components/ExpenseList';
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

function formatDate(value) {
  if (!value) return '';
  const date = new Date(`${value}T00:00:00`);

  return date.toLocaleDateString('en-PH', {
    month: 'short',
    day: 'numeric',
    year: 'numeric',
  });
}

function formatMoney(value) {
  const amount = Number(value || 0).toLocaleString('en-PH', {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  });
  return `PHP ${amount}`;
}

export default function App() {
  const [expenseResult, setExpenseResult] = useState({ date: null, items: [] });
  const [categories, setCategories] = useState([]);
  const [expenseDate, setExpenseDate] = useState(getLocalDate);
  const [error, setError] = useState(null);

  const handleExpenseDateChange = useCallback((date) => {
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

  return (
    <main className="app">
      <header className="hero">
        <p className="eyebrow">Personal ledger</p>
        <h1>Expense Tracker</h1>
        <p className="lede">
          Track spending by day and choose a date to review past expenses.
        </p>
      </header>

      {error && (
        <p role="alert" className="banner banner-error">
          {error}
        </p>
      )}

      <section className="summary" aria-label="Spending summary">
        <article className="summary-card primary">
          <span className="summary-label">Total for {formatDate(expenseDate)}</span>
          <strong className="summary-value">{formatMoney(total)}</strong>
        </article>
        <article className="summary-card">
          <span className="summary-label">Entries</span>
          <strong className="summary-value">{expenses.length}</strong>
        </article>
      </section>

      <ExpenseForm
        categories={categories}
        expenseDate={expenseDate}
        onExpenseDateChange={handleExpenseDateChange}
        onAdd={handleAdd}
      />

      {loading ? (
        <p className="status">Loading expenses…</p>
      ) : (
        <ExpenseList expenses={expenses} expenseDate={expenseDate} onDelete={handleDelete} />
      )}
    </main>
  );
}
