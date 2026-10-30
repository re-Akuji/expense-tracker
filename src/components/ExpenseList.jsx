function formatMoney(value) {
  const amount = Number(value || 0).toLocaleString('en-PH', {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  });
  return `PHP ${amount}`;
}

function formatDate(value) {
  if (!value) return '';
  const date = new Date(`${value}T00:00:00`);
  if (Number.isNaN(date.getTime())) return value;
  return date.toLocaleDateString('en-PH', {
    month: 'short',
    day: 'numeric',
    year: 'numeric',
  });
}

function pillClass(name) {
  const key = (name || '').toLowerCase();
  if (key.includes('food')) return 'pill-food';
  if (key.includes('grocer')) return 'pill-groceries';
  if (key.includes('transport')) return 'pill-transport';
  if (key.includes('util')) return 'pill-utilities';
  return 'pill-default';
}

export default function ExpenseList({ expenses, expenseDate, onDelete }) {
  if (expenses.length === 0) {
    return (
      <section className="panel empty">
        <strong>No expenses for this date</strong>
        <p>Add an entry for {formatDate(expenseDate)} or choose another date.</p>
      </section>
    );
  }

  return (
    <section className="panel">
      <div className="panel-header">
        <h2>Expenses for {formatDate(expenseDate)}</h2>
        <span className="panel-count">{expenses.length} recorded</span>
      </div>
      <ul className="expense-list">
        {expenses.map((expense) => (
          <li className="expense-item" key={expense.id}>
            <div className="expense-copy">
              <strong>{expense.description ?? 'No description'}</strong>
              <div className="expense-meta">
                <span className={`pill ${pillClass(expense.category?.name)}`}>
                  {expense.category?.name ?? 'Uncategorized'}
                </span>
                <span>{formatDate(expense.expense_date)}</span>
              </div>
            </div>
            <div className="expense-actions">
              <span className="amount">{formatMoney(expense.amount)}</span>
              <button className="delete" type="button" onClick={() => onDelete(expense.id)}>
                Delete
              </button>
            </div>
          </li>
        ))}
      </ul>
    </section>
  );
}
