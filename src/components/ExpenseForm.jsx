import { useState } from 'react';
import { formatDate } from '../formatters';

export default function ExpenseForm({ categories, expenseDate, onExpenseDateChange, onAdd }) {
  const [amount, setAmount] = useState('');
  const [description, setDescription] = useState('');
  const [categoryId, setCategoryId] = useState('');
  const [errors, setErrors] = useState({});
  const [submitting, setSubmitting] = useState(false);
  const [success, setSuccess] = useState('');

  async function handleSubmit(event) {
    event.preventDefault();
    setSubmitting(true);
    setErrors({});
    setSuccess('');

    try {
      await onAdd({
        category_id: categoryId,
        amount,
        description: description || null,
        expense_date: expenseDate,
      });

      setAmount('');
      setDescription('');
      setCategoryId('');
      setSuccess(`Expense added for ${formatDate(expenseDate)}.`);
    } catch (err) {
      if (err.status === 422) {
        setErrors(err.errors);
      } else {
        setErrors({ form: [err.message] });
      }
    } finally {
      setSubmitting(false);
    }
  }

  const fieldError = (name) =>
    errors[name] && <small id={`${name}-error`} className="field-error" role="alert">{errors[name][0]}</small>;

  return (
    <section className="entry-panel" aria-labelledby="entry-heading">
      <div className="section-heading">
        <h2 id="entry-heading">New expense</h2>
        <p>Record the details of your spending.</p>
      </div>

      <form className="expense-form" onSubmit={handleSubmit} onChange={() => setSuccess('')} aria-busy={submitting}>
        {errors.form && (
          <p className="field-error form-error" role="alert">{errors.form[0]}</p>
        )}

        <div className="field">
          <label htmlFor="amount">Amount</label>
          <div className="amount-input">
            <span aria-hidden="true">PHP</span>
            <input
              id="amount"
              name="amount"
              type="number"
              inputMode="decimal"
              step="0.01"
              placeholder="0.00"
              value={amount}
              aria-label="Amount in Philippine pesos"
              aria-invalid={Boolean(errors.amount)}
              aria-describedby={errors.amount ? 'amount-error' : undefined}
              onChange={(event) => setAmount(event.target.value)}
            />
          </div>
          {fieldError('amount')}
        </div>

        <div className="field">
          <label htmlFor="category">Category</label>
          <select
            id="category"
            name="category_id"
            value={categoryId}
            aria-invalid={Boolean(errors.category_id)}
            aria-describedby={errors.category_id ? 'category_id-error' : undefined}
            onChange={(event) => setCategoryId(event.target.value)}
          >
            <option value="">Choose a category</option>
            {categories.map((category) => (
              <option key={category.id} value={category.id}>{category.name}</option>
            ))}
          </select>
          {fieldError('category_id')}
        </div>

        <div className="field">
          <label htmlFor="description">Description <span className="optional-label">Optional</span></label>
          <input
            id="description"
            name="description"
            type="text"
            placeholder="What was this for?"
            value={description}
            aria-invalid={Boolean(errors.description)}
            aria-describedby={errors.description ? 'description-error' : undefined}
            onChange={(event) => setDescription(event.target.value)}
          />
          {fieldError('description')}
        </div>

        <div className="field">
          <label htmlFor="expense-date">Expense date</label>
          <input
            id="expense-date"
            name="expense_date"
            type="date"
            required
            value={expenseDate}
            aria-invalid={Boolean(errors.expense_date)}
            aria-describedby={`expense-date-help${errors.expense_date ? ' expense_date-error' : ''}`}
            onChange={(event) => onExpenseDateChange(event.target.value)}
          />
          <small id="expense-date-help" className="field-hint">Changing this date also updates your ledger.</small>
          {fieldError('expense_date')}
        </div>

        <button className="submit" type="submit" disabled={submitting}>
          <span aria-hidden="true" className="button-plus">+</span>
          {submitting ? 'Saving…' : 'Add expense'}
        </button>
        <p className="form-feedback" role="status">{success}</p>
      </form>
    </section>
  );
}
