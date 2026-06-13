import { useState } from 'react';
import { useAppState } from '../context/useAppState';
import { X } from 'lucide-react';
import { getTodayString } from '../utils/date';

const TransactionForm = ({ editingTransaction, onClose }) => {
  const { state, dispatch, addToast } = useAppState();

  const [title, setTitle] = useState(editingTransaction?.title ?? '');
  const [amount, setAmount] = useState(editingTransaction?.amount?.toString() ?? '');
  const [type, setType] = useState(editingTransaction?.type ?? 'expense');
  const [category, setCategory] = useState(editingTransaction?.category ?? '');
  const [date, setDate] = useState(editingTransaction?.date ?? getTodayString());
  const [description, setDescription] = useState(editingTransaction?.description ?? '');

  const filteredCategories = state.categories.filter((c) => c.type === type);
  const activeCategory =
    filteredCategories.find((c) => c.name === category)?.name ||
    filteredCategories[0]?.name ||
    '';

  const handleTypeChange = (newType) => {
    setType(newType);
    const cats = state.categories.filter((c) => c.type === newType);
    if (!cats.find((c) => c.name === category)) {
      setCategory(cats[0]?.name ?? '');
    }
  };

  const handleSubmit = (e) => {
    e.preventDefault();

    if (!title.trim()) {
      addToast('Please enter a title', 'error');
      return;
    }
    if (!amount || Number(amount) <= 0) {
      addToast('Please enter a valid amount greater than 0', 'error');
      return;
    }
    if (!activeCategory) {
      addToast('Please select a category', 'error');
      return;
    }
    if (!date) {
      addToast('Please select a date', 'error');
      return;
    }

    const newId = editingTransaction?.id ?? crypto.randomUUID();
    const payload = {
      id: newId,
      title: title.trim(),
      amount: parseFloat(amount),
      type,
      category: activeCategory,
      date,
      description: description.trim(),
    };

    if (editingTransaction) {
      dispatch({ type: 'EDIT_TRANSACTION', payload });
      addToast('Transaction updated successfully');
    } else {
      dispatch({ type: 'ADD_TRANSACTION', payload });
      addToast('Transaction added successfully');

      if (type === 'income' && parseFloat(amount) >= 1000) {
        import('canvas-confetti').then((confetti) => {
          confetti.default({ particleCount: 100, spread: 70, origin: { y: 0.6 } });
        });
      }
    }

    onClose();
  };

  return (
    <div
      className="glass-panel animate-scale-in"
      style={{
        maxWidth: '500px',
        width: '100%',
        padding: '28px',
        background: 'var(--bg-glass)',
        position: 'relative',
      }}
    >
      <button
        type="button"
        onClick={onClose}
        aria-label="Close modal"
        style={{
          position: 'absolute',
          top: '20px',
          right: '20px',
          background: 'none',
          border: 'none',
          color: 'var(--text-secondary)',
          cursor: 'pointer',
          padding: '4px',
          borderRadius: '50%',
        }}
      >
        <X size={20} />
      </button>

      <h3 style={{ fontSize: '1.4rem', fontWeight: 700, marginBottom: '24px', color: 'var(--text-primary)' }}>
        {editingTransaction ? 'Edit Transaction' : 'Add Transaction'}
      </h3>

      <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
        <div className="type-tabs">
          <button
            type="button"
            onClick={() => handleTypeChange('expense')}
            className={`type-tab ${type === 'expense' ? 'type-tab-active expense-tab' : ''}`}
            style={type === 'expense' ? { background: 'var(--danger)', boxShadow: 'var(--danger-glow)' } : undefined}
          >
            Expense
          </button>
          <button
            type="button"
            onClick={() => handleTypeChange('income')}
            className={`type-tab ${type === 'income' ? 'type-tab-active income-tab' : ''}`}
            style={type === 'income' ? { background: 'var(--success)', boxShadow: 'var(--success-glow)' } : undefined}
          >
            Income
          </button>
        </div>

        <div className="form-field">
          <label className="form-label">Title</label>
          <input
            type="text"
            placeholder="e.g. Grocery Shop"
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            className="glass-input"
          />
        </div>

        <div className="form-row">
          <div className="form-field">
            <label className="form-label">Amount</label>
            <input
              type="number"
              step="any"
              placeholder="0.00"
              value={amount}
              onChange={(e) => setAmount(e.target.value)}
              className="glass-input"
            />
          </div>
          <div className="form-field">
            <label className="form-label">Date</label>
            <input
              type="date"
              value={date}
              onChange={(e) => setDate(e.target.value)}
              className="glass-input"
            />
          </div>
        </div>

        <div className="form-field">
          <label className="form-label">Category</label>
          <select
            value={activeCategory}
            onChange={(e) => setCategory(e.target.value)}
            className="glass-input select-chevron"
          >
            {filteredCategories.map((c) => (
              <option key={c.id} value={c.name}>{c.name}</option>
            ))}
          </select>
        </div>

        <div className="form-field">
          <label className="form-label">Description (Optional)</label>
          <textarea
            placeholder="Add some details..."
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            className="glass-input"
            rows={3}
            style={{ resize: 'none', fontFamily: 'var(--font-primary)' }}
          />
        </div>

        <button type="submit" className="btn btn-primary" style={{ padding: '14px', fontSize: '1rem', marginTop: '10px' }}>
          {editingTransaction ? 'Update' : 'Add'} Transaction
        </button>
      </form>
    </div>
  );
};

const TransactionModal = ({ isOpen, onClose, editingTransaction }) => {
  if (!isOpen) return null;

  return (
    <div
      style={{
        position: 'fixed',
        inset: 0,
        backgroundColor: 'rgba(0, 0, 0, 0.6)',
        backdropFilter: 'blur(8px)',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        zIndex: 9000,
        padding: '20px',
      }}
    >
      <TransactionForm
        key={editingTransaction?.id ?? 'new'}
        editingTransaction={editingTransaction}
        onClose={onClose}
      />
    </div>
  );
};

export default TransactionModal;
