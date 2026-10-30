import { useState } from 'react';

export default function ExpenseForm({ categories, expenseDate, onExpenseDateChange, onAdd }) {
  const [amount, setAmount] = useState('');
  const [description, setDescription] = useState('');
  const [categoryId, setCategoryId] = useState('');
  const [errors, setErrors] = useState({});
  const [submitting, setSubmitting] = useState(false);

  async function handleSubmit(event) {
    event.preventDefault();
    setSubmitting(true);
    setErrors({});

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
    errors[name] && <small className="field-error">{errors[name][0]}</small>;

  return (
    <form className="expense-form" onSubmit={handleSubmit}>
      {errors.form && (
        <p className="field-error form-error" role="alert">
          {errors.form[0]}
        </p>
      )}

      <div className="field">
        <label htmlFor="category">Category</label>
        <select
          id="category"
          value={categoryId}
          onChange={(e) => setCategoryId(e.target.value)}
        >
          <option value="">Choose a category</option>
          {categories.map((c) => (
            <option key={c.id} value={c.id}>
              {c.name}
            </option>
          ))}
        </select>
        {fieldError('category_id')}
      </div>

      <div className="field">
        <label htmlFor="amount">Amount</label>
        <input
          id="amount"
          type="number"
          step="0.01"
          placeholder="0.00"
          value={amount}
          onChange={(e) => setAmount(e.target.value)}
        />
        {fieldError('amount')}
      </div>

      <div className="field field-wide">
        <label htmlFor="description">Description</label>
        <input
          id="description"
          type="text"
          placeholder="What was this for? (optional)"
          value={description}
          onChange={(e) => setDescription(e.target.value)}
        />
        {fieldError('description')}
      </div>

      <div className="field field-wide">
        <label htmlFor="expense-date">Date to view or record</label>
        <input
          id="expense-date"
          type="date"
          required
          value={expenseDate}
          aria-describedby="expense-date-help"
          onChange={(e) => onExpenseDateChange(e.target.value)}
        />
        <small id="expense-date-help" className="field-hint">
          The total and list below show expenses for this date.
        </small>
        {fieldError('expense_date')}
      </div>

      <button className="submit" type="submit" disabled={submitting}>
        {submitting ? 'Saving…' : 'Add expense'}
      </button>
    </form>
  );
}
