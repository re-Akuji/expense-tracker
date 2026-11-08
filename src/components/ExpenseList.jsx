import { useState } from 'react';
import { formatDate, formatMoney } from '../formatters';

function ExpenseRow({ expense, onDelete }) {
  const [deleting, setDeleting] = useState(false);

  async function handleDelete() {
    setDeleting(true);
    try {
      await onDelete(expense.id);
    } finally {
      setDeleting(false);
    }
  }

  const description = expense.description || 'No description';
  const category = expense.category?.name || 'Uncategorized';

  return (
    <tr className="transaction-row" role="row">
      <td className="transaction-date" role="cell"><time dateTime={expense.expense_date}>{formatDate(expense.expense_date, { year: undefined })}</time></td>
      <td className="transaction-description" role="cell"><span className={!expense.description ? 'description-placeholder' : undefined}>{description}</span></td>
      <td className="transaction-category" role="cell"><span className="category-label">{category}</span></td>
      <td className="transaction-amount" role="cell">{formatMoney(expense.amount)}</td>
      <td className="transaction-action" role="cell">
        <button
          className="delete"
          type="button"
          onClick={handleDelete}
          disabled={deleting}
          aria-label={`${deleting ? 'Deleting' : 'Delete'} ${description}, ${category}, ${formatMoney(expense.amount)}`}
          title={deleting ? 'Deleting expense…' : 'Delete expense'}
        >
          <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
            <path d="M4 7h16M9 7V4h6v3M6 7l1 13h10l1-13M10 10v7M14 10v7" />
          </svg>
        </button>
      </td>
    </tr>
  );
}

export default function ExpenseList({ expenses, expenseDate, loading, total, onDelete, onAddFirst }) {
  return (
    <section className="history-panel" aria-labelledby="history-heading" aria-busy={loading}>
      <div className="section-heading history-heading">
        <div>
          <h2 id="history-heading">Transaction history</h2>
          <p>Your expenses for <time dateTime={expenseDate}>{formatDate(expenseDate)}</time></p>
        </div>
        <span className="view-label">Daily view</span>
      </div>

      <table className="transaction-table" role="table">
        <caption className="sr-only">Expenses for {formatDate(expenseDate)}. All amounts in Philippine pesos.</caption>
        <colgroup>
          <col className="date-column" />
          <col className="description-column" />
          <col className="category-column" />
          <col className="amount-column" />
          <col className="action-column" />
        </colgroup>
        <thead role="rowgroup">
          <tr role="row">
            <th scope="col" role="columnheader">Date</th>
            <th scope="col" role="columnheader">Description</th>
            <th scope="col" role="columnheader">Category</th>
            <th scope="col" role="columnheader" className="amount-heading">Amount</th>
            <th scope="col" role="columnheader"><span className="sr-only">Actions</span></th>
          </tr>
        </thead>
        <tbody role="rowgroup">
          {loading ? (
            <tr role="row"><td colSpan="5" role="cell"><p className="table-status" role="status">Loading expenses…</p></td></tr>
          ) : expenses.length === 0 ? (
            <tr role="row">
              <td colSpan="5" role="cell">
                <div className="empty-state">
                  <span className="empty-state-label">A fresh page</span>
                  <h3>No expenses recorded</h3>
                  <p>Add your first expense for {formatDate(expenseDate)},<br className="desktop-break" /> or select another date to review your spending.</p>
                  <button className="text-button" type="button" onClick={onAddFirst}>
                    Record an expense <span aria-hidden="true">↗</span>
                  </button>
                </div>
              </td>
            </tr>
          ) : expenses.map((expense) => (
            <ExpenseRow key={expense.id} expense={expense} onDelete={onDelete} />
          ))}
        </tbody>
        {!loading && expenses.length > 0 && (
          <tfoot role="rowgroup">
            <tr role="row">
              <th scope="row" colSpan="3" role="rowheader">Daily total <span>{expenses.length} {expenses.length === 1 ? 'entry' : 'entries'}</span></th>
              <td className="transaction-amount" role="cell">{formatMoney(total)}</td>
              <td className="total-action" role="cell" />
            </tr>
          </tfoot>
        )}
      </table>
    </section>
  );
}
