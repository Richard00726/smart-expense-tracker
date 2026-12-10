import React, { useState, useEffect, useRef } from 'react';
import { createPortal } from 'react-dom';
import { PlusCircle, MinusCircle, PartyPopper, AlertCircle, Edit2, ChevronDown } from 'lucide-react';
import { createTransaction, updateTransaction, getCurrency } from '../services/api';

const TransactionForm = ({ onTransactionComplete, type, onTypeChange, hideToggle, editData, onCancel, fixedWallet }) => {
  const [wallet, setWallet] = useState(fixedWallet || 'Cash');
  const [amount, setAmount] = useState('');
  const [category, setCategory] = useState('');
  const [customCategory, setCustomCategory] = useState('');
  const [note, setNote] = useState('');
  const [date, setDate] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [toast, setToast] = useState(null);
  const [categoryOpen, setCategoryOpen] = useState(false);
  const categoryDropdownRef = useRef(null);
  const isSubmittingRef = React.useRef(false);

  useEffect(() => {
    const handleOutsideClick = (e) => {
      if (categoryDropdownRef.current && !categoryDropdownRef.current.contains(e.target)) {
        setCategoryOpen(false);
      }
    };
    document.addEventListener('mousedown', handleOutsideClick);
    return () => document.removeEventListener('mousedown', handleOutsideClick);
  }, []);

  const incomeCategories = [
    'UPI Received',
    'Salary',
    'Bank Transfer',
    'Credit Card Bill',
    'Refund & Cashback',
    'Interest & Investments',
    'Reimbursement',
    'Rental / Business Income',
    'Other Income',
    'Other'
  ];

  const expenseCategories = [
    'Food & Groceries',
    'Rent & Housing',
    'Bills & Recharge',
    'Shopping and orders',
    'Fuel & Vehicle',
    'Credit Card Bill',
    'Investments & SIP',
    'Subscriptions & OTT',
    'Education & Learning',
    'Personal Care & Fitness',
    'Gifts & Donations',
    'Jewellery',
    'Travel',
    'Healthcare',
    'Entertainment',
    'Loan & EMI',
    'ATM',
    'Daily Expense',
    'Bank Transfer',
    'UPI Transfer',
    'Other'
  ];

  const categories = type === 'credit' ? incomeCategories : expenseCategories;
  const allKnownCategories = [
    ...new Set([...incomeCategories, ...expenseCategories])
  ];

  useEffect(() => {
    if (editData) {
      setWallet(editData.wallet || fixedWallet || 'Cash');
      setAmount(editData.amount || '');
      
      if (editData.category) {
        if (allKnownCategories.includes(editData.category)) {
          setCategory(editData.category);
          setCustomCategory('');
        } else {
          setCategory('Other');
          setCustomCategory(editData.category);
        }
      } else {
        setCategory('');
        setCustomCategory('');
      }

      setNote(editData.note || '');
      if (editData.date) {
        // Format to YYYY-MM-DDTHH:mm for datetime-local
        const d = new Date(editData.date);
        const pad = (n) => n.toString().padStart(2, '0');
        const formattedDate = `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}T${pad(d.getHours())}:${pad(d.getMinutes())}`;
        setDate(formattedDate);
      }
    }
  }, [editData]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (loading || isSubmittingRef.current) return;

    if (!amount || amount <= 0) {
      setError('Please enter a valid amount');
      return;
    }
    if (type === 'debit') {
      if (!category) {
        setError('Please select a category');
        return;
      }
      if (category === 'Other' && !customCategory.trim()) {
        setError('Please enter a custom category');
        return;
      }
    } else {
      if (category === 'Other' && !customCategory.trim()) {
        setError('Please enter a custom category');
        return;
      }
    }

    isSubmittingRef.current = true;
    setLoading(true);
    setError('');

    try {
      const finalCategory = category === 'Other' ? customCategory.trim() : (category || undefined);

      const payload = {
        wallet,
        type,
        amount: Number(amount),
        category: finalCategory,
        note,
        date: date ? new Date(date).toISOString() : undefined
      };

      if (editData) {
        await updateTransaction(editData._id, payload);
      } else {
        await createTransaction(payload);
      }

      // Reset form if not editing
      if (!editData) {
        setAmount('');
        setNote('');
        setDate('');
        setCategory('');
        setCustomCategory('');
      }

      // Notify parent to refresh data
      if (onTransactionComplete) {
        onTransactionComplete();
      }

      // Show toast
      setToast({
        message: editData ? 'Transaction updated successfully' : (type === 'credit' ? 'Money added successfully' : 'Expense recorded successfully'),
        type: editData ? 'success' : (type === 'credit' ? 'success' : 'expense')
      });
      setTimeout(() => setToast(null), 3500);

    } catch (err) {
      setError(err.response?.data?.error || 'Failed to process transaction');
    } finally {
      isSubmittingRef.current = false;
      setLoading(false);
    }
  };

  return (
    <div className="form-card glass animate-fade-in">
      <h3>
        {editData ? (
          <><Edit2 size={20} className="text-accent-primary" /> Edit Transaction</>
        ) : type === 'debit' ? (
          <><MinusCircle size={20} className="text-danger" /> Spend Money</>
        ) : (
          <><PlusCircle size={20} className="text-success" /> Add Money</>
        )}
      </h3>

      {!hideToggle && !editData && (
        <div style={{ display: 'flex', gap: '1rem', marginBottom: '1.5rem' }}>
          <button
            type="button"
            className={`btn ${type === 'debit' ? 'btn-danger' : ''}`}
            style={{ flex: 1, background: type === 'debit' ? 'var(--danger)' : 'var(--empty-state-bg)', color: type === 'debit' ? 'white' : 'var(--text-primary)' }}
            onClick={() => onTypeChange('debit')}
          >
            Spend
          </button>
          <button
            type="button"
            className={`btn ${type === 'credit' ? 'btn-success' : ''}`}
            style={{ flex: 1, background: type === 'credit' ? 'var(--success)' : 'var(--empty-state-bg)', color: type === 'credit' ? 'white' : 'var(--text-primary)' }}
            onClick={() => onTypeChange('credit')}
          >
            Add
          </button>
        </div>
      )}

      <form onSubmit={handleSubmit}>
      {!fixedWallet && (
        <div className="form-group">
          <label className="form-label">Wallet</label>
          <select
            className="form-control"
            value={wallet}
            onChange={(e) => setWallet(e.target.value)}
            disabled={editData && editData.wallet === 'UPI'}
          >
            <option value="Cash">Cash</option>
            <option value="UPI">UPI</option>
          </select>
        </div>
      )}

        <div className="form-group">
          <label className="form-label">Amount ({getCurrency()})</label>
          <input
            type="number"
            className="form-control"
            placeholder="0.00"
            value={amount}
            onChange={(e) => setAmount(e.target.value)}
          />
        </div>

        <div className="form-group" ref={categoryDropdownRef} style={{ position: 'relative' }}>
          <label className="form-label">Category {type === 'credit' && '(Optional)'}</label>
          <button
            type="button"
            className="form-control"
            onClick={() => setCategoryOpen(prev => !prev)}
            style={{
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'space-between',
              textAlign: 'left',
              cursor: 'pointer',
              color: category ? 'var(--text-primary)' : 'var(--text-muted)'
            }}
          >
            <span style={{ overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
              {category || `Select Category ${type === 'credit' ? '(Optional)' : ''}`}
            </span>
            <ChevronDown size={16} style={{ flexShrink: 0, transform: categoryOpen ? 'rotate(180deg)' : 'none', transition: 'transform 0.15s ease' }} />
          </button>

          {categoryOpen && (
            <div
              style={{
                position: 'absolute',
                top: 'calc(100% + 4px)',
                left: 0,
                right: 0,
                maxHeight: '215px',
                overflowY: 'auto',
                background: 'var(--card-bg, #fff)',
                border: '1px solid var(--card-border, #e2e8f0)',
                borderRadius: '10px',
                boxShadow: '0 10px 28px rgba(0,0,0,0.14)',
                zIndex: 60,
                padding: '4px'
              }}
            >
              <button
                type="button"
                onClick={() => { setCategory(''); setCategoryOpen(false); }}
                style={{
                  width: '100%',
                  textAlign: 'left',
                  padding: '0.45rem 0.7rem',
                  fontSize: '0.82rem',
                  border: 'none',
                  borderRadius: '7px',
                  background: !category ? 'var(--empty-state-bg)' : 'transparent',
                  color: 'var(--text-muted)',
                  cursor: 'pointer'
                }}
              >
                Select Category {type === 'credit' ? '(Optional)' : ''}
              </button>
              {categories.map(cat => {
                const isSelected = category === cat;
                return (
                  <button
                    key={cat}
                    type="button"
                    onClick={() => { setCategory(cat); setCategoryOpen(false); }}
                    style={{
                      width: '100%',
                      textAlign: 'left',
                      padding: '0.45rem 0.7rem',
                      fontSize: '0.84rem',
                      fontWeight: isSelected ? 700 : 500,
                      border: 'none',
                      borderRadius: '7px',
                      background: isSelected ? 'rgba(59, 130, 246, 0.12)' : 'transparent',
                      color: isSelected ? 'var(--accent-primary, #2563eb)' : 'var(--text-primary)',
                      cursor: 'pointer',
                      display: 'block'
                    }}
                  >
                    {cat}
                  </button>
                );
              })}
            </div>
          )}

          {category === 'Other' && (
            <input
              type="text"
              className="form-control"
              placeholder="Enter custom category"
              value={customCategory}
              onChange={(e) => setCustomCategory(e.target.value)}
              style={{ marginTop: '0.75rem' }}
              autoFocus
            />
          )}
        </div>

        <div className="form-group">
          <label className="form-label">Note (Optional)</label>
          <input
            type="text"
            className="form-control"
            placeholder="What was this for?"
            value={note}
            onChange={(e) => setNote(e.target.value)}
          />
        </div>

        <div className="form-group">
          <label className="form-label">Date & Time (Optional)</label>
          <input
            type="datetime-local"
            className="form-control"
            value={date}
            onChange={(e) => setDate(e.target.value)}
          />
          <small style={{ color: 'var(--text-secondary)', fontSize: '0.75rem', marginTop: '0.25rem', display: 'block' }}>
            Leave blank to use current date & time
          </small>
        </div>

        {error && (
          <div style={{ color: 'var(--danger)', marginBottom: '1rem', fontSize: '0.875rem' }}>
            {error}
          </div>
        )}

        <div style={{ display: 'flex', gap: '0.75rem', flexWrap: 'wrap' }}>
          {editData && (
            <button
              type="button"
              className="btn"
              style={{ flex: 1, background: 'var(--empty-state-bg)', color: 'var(--text-primary)' }}
              onClick={onCancel}
              disabled={loading}
            >
              Cancel
            </button>
          )}
          <button
            type="submit"
            className="btn btn-primary"
            style={{ flex: editData ? 1 : 'unset', width: editData ? 'auto' : '100%' }}
            disabled={loading}
          >
            {loading ? 'Processing...' : editData ? 'Save Changes' : (type === 'debit' ? 'Record Expense' : 'Add Balance')}
          </button>
        </div>
      </form>

      {toast && createPortal(
        <>
          <div className={`toast-overlay ${toast.type}`}></div>
          <div className={`toast-notification ${toast.type}`}>
            {toast.type === 'error' ? <AlertCircle size={20} /> : <PartyPopper size={20} />}
            <span>{toast.message}</span>
          </div>
        </>,
        document.body
      )}
    </div>
  );
};

export default TransactionForm;
