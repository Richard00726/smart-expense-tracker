import React, { useState, useMemo, useRef } from 'react';
import { createPortal } from 'react-dom';
import { ListFilter, Trash2, FileX, Edit2, ChevronLeft, ChevronRight, X, Copy, Check, ChevronDown } from 'lucide-react';
import TransactionForm from './TransactionForm';
import { getCurrency, updateTransactionDetails } from '../services/api';

const DETAIL_CATEGORY_OPTIONS = [
  'Food & Groceries',
  'Shopping and orders',
  'Bills & Recharge',
  'Travel',
  'Healthcare',
  'Rent & Housing',
  'Fuel & Vehicle',
  'Subscriptions & OTT',
  'Education & Learning',
  'Personal Care & Fitness',
  'Gifts & Donations',
  'Jewellery',
  'Entertainment',
  'Loan & EMI',
  'Credit Card Bill',
  'Investments & SIP',
  'ATM',
  'Bank Transfer',
  'Personal Payments',
  'General UPI',
  'Salary',
  'Refund & Cashback',
  'Interest & Investments',
  'Reimbursement',
  'Rental / Business Income',
  'Daily Expense',
  'Other Income'
];

const cleanPayeeString = (str) => {
  if (!str) return '';
  let s = str.trim();

  // 1. Loan Collection / EMI Repayment
  if (/loan\s*coll/i.test(s) || /loan\s*recovery/i.test(s) || /loan\s*emi/i.test(s) || /loan\s*repay/i.test(s)) {
    const acMatch = s.match(/-?(\d{8,16})/);
    if (acMatch) {
      return `Loan Collection (A/c ${acMatch[1]})`;
    }
    return 'Loan Collection';
  }

  // 2. TMB M-Bank BillPay (Mobile Recharge, Electricity, etc.)
  if (/billpay/i.test(s)) {
    if (/airtel/i.test(s)) return 'Airtel Mobile Recharge';
    if (/jio/i.test(s)) return 'Jio Mobile Recharge';
    if (/vi\b|vodafone/i.test(s)) return 'Vi Mobile Recharge';
    if (/tamil\s*nadu\s*power|tneb|electricity/i.test(s)) return 'TNEB Electricity Bill';
    const bpMatch = s.match(/BillPay\/([^/]+)/i);
    if (bpMatch && bpMatch[1]) return bpMatch[1].trim();
    return 'Bill Payment';
  }

  // 3. TMB M-Bank Transfers
  if (/mbank/i.test(s)) {
    if (/self/i.test(s)) {
      const byMatch = s.match(/(?:by|to)\s+([A-Za-z\s]+?)(?:\/|\.|\s+Self|$)/i);
      const name = byMatch ? byMatch[1].trim() : '';
      return name ? `Self Transfer (${name})` : 'Self Transfer';
    }
    const toMatch = s.match(/(?:Tr To|To|IMPSP2A To)\s+([A-Za-z\s\.]+?)(?:\/|\d{10,}|$)/i);
    if (toMatch && toMatch[1]) {
      const cleanName = toMatch[1].replace(/s\/o/i, '').trim();
      if (cleanName.length > 2) return `Transfer to ${cleanName}`;
    }
    const fromMatch = s.match(/Tr by\s+([A-Za-z\s\.]+?)(?:\/|\.|$)/i);
    if (fromMatch && fromMatch[1]) {
      return `Transfer from ${fromMatch[1].trim()}`;
    }
    return 'Bank Transfer';
  }

  // 4. Bank Savings Interest Credit
  if (/int\.pd|interest\s*credit|sb\s*int/i.test(s)) {
    const datesMatch = s.match(/Int\.Pd[:\s]*([\d-]+(?:\s+to\s+[\d-]+)?)/i);
    return datesMatch ? `Bank Interest (${datesMatch[1].trim()})` : 'Bank Savings Interest';
  }

  // 5. Monthly Salary
  if (/salary\s*for/i.test(s) || /payroll/i.test(s)) {
    const monthMatch = s.match(/MONTH\s+OF\s+([A-Za-z0-9]+)/i);
    return monthMatch ? `Salary Credit (${monthMatch[1].toUpperCase()})` : 'Monthly Salary Credit';
  }

  // 6. Reimbursements & Travel Claims
  if (/^reim\s+for/i.test(s)) {
    const dateMatch = s.match(/DATE\s+OF\s+(\d{4})(\d{2})(\d{2})/i);
    if (dateMatch) {
      return `Bank Reimbursement (${dateMatch[3]}/${dateMatch[2]}/${dateMatch[1]})`;
    }
    return 'Bank Reimbursement';
  }
  if (/ta\s*bill/i.test(s)) return 'Travel Allowance (TA) Claim';
  if (/health\s*checkup/i.test(s)) return 'Annual Health Checkup';

  // 7. Credit Card Bill
  if (/^Cr\s*Crd\s*bill/i.test(s) || /credit\s*card\s*bill/i.test(s)) {
    const monthMatch = s.match(/bill\s+([A-Za-z0-9]+)/i);
    return monthMatch ? `Credit Card Bill (${monthMatch[1].replace(/[^A-Za-z0-9]/g, '')})` : 'Credit Card Bill Payment';
  }

  // 8. ATM Cash Withdrawal
  if (/^ATM\/CASH/i.test(s) || /cash\s*wdl/i.test(s)) return 'ATM Cash Withdrawal';

  // 9. Jewellery Shops
  if (/lalithaa\s*jewel/i.test(s)) return 'Lalithaa Jewellery';
  if (/g\s*r\s*thanga|grt\s*jewel/i.test(s)) return 'GRT Thangamaligai';
  if (/tanishq/i.test(s)) return 'Tanishq Jewellery';
  if (/malabar/i.test(s)) return 'Malabar Gold & Diamonds';
  if (/kalyan/i.test(s)) return 'Kalyan Jewellers';

  // 10. Clean UPI Payees
  if (s.toUpperCase().startsWith('UPI/') || s.toUpperCase().startsWith('UPI-')) {
    const parts = s.split(/[/\\-]/).map(p => p.trim()).filter(Boolean);
    for (let i = 1; i < parts.length; i++) {
      const part = parts[i];
      if (
        part &&
        !/^\d+$/.test(part) &&
        part.length > 2 &&
        !['UPI', 'CR', 'DR', 'YESB', 'HDFC', 'ICIC', 'SBIN', 'PYTM', 'OKAXIS', 'OKICICI', 'OKSBI', 'UTIB', 'IDIB', 'TMBL', 'IPOS', 'PAY', 'SENDING MONEY', 'SENDING MONE', 'PAYMENT'].includes(part.toUpperCase())
      ) {
        return part;
      }
    }
  }

  return s;
};

export const getCleanPayee = (tx) => {
  if (tx.counterparty && !tx.counterparty.startsWith('Loan Coll.') && !tx.counterparty.startsWith('MBank/')) {
    return cleanPayeeString(tx.counterparty);
  }
  if (tx.note) return cleanPayeeString(tx.note);
  if (tx.counterparty) return cleanPayeeString(tx.counterparty);
  return tx.wallet === 'Cash' ? 'Cash Transaction' : 'Bank Transaction';
};

const getCategoryStyle = (category) => {
  const cat = (category || '').toLowerCase();
  if (cat.includes('loan') || cat.includes('emi')) {
    return {
      background: 'rgba(225, 29, 72, 0.12)',
      color: '#e11d48',
      border: '1px solid rgba(225, 29, 72, 0.25)'
    };
  }
  if (cat === 'salary' || cat === 'income') {
    return {
      background: 'var(--success-bg)',
      color: 'var(--success)',
      border: '1px solid var(--success-border)'
    };
  }
  if (cat === 'atm') {
    return {
      background: 'rgba(245, 158, 11, 0.12)',
      color: '#f59e0b',
      border: '1px solid rgba(245, 158, 11, 0.25)'
    };
  }
  if (cat.includes('jewel') || cat.includes('gold')) {
    return {
      background: 'rgba(202, 138, 4, 0.12)',
      color: '#ca8a04',
      border: '1px solid rgba(202, 138, 4, 0.25)'
    };
  }
  if (cat.includes('credit card') || cat.includes('crd bill') || cat.includes('cc bill')) {
    return {
      background: 'rgba(13, 148, 136, 0.12)',
      color: '#0d9488',
      border: '1px solid rgba(13, 148, 136, 0.25)'
    };
  }
  if (cat.includes('rent') || cat.includes('housing') || cat.includes('society')) {
    return {
      background: 'rgba(99, 102, 241, 0.12)',
      color: '#6366f1',
      border: '1px solid rgba(99, 102, 241, 0.25)'
    };
  }
  if (cat.includes('invest') || cat.includes('sip') || cat.includes('mutual fund')) {
    return {
      background: 'rgba(5, 150, 105, 0.12)',
      color: '#059669',
      border: '1px solid rgba(5, 150, 105, 0.25)'
    };
  }
  if (cat.includes('subscri') || cat.includes('ott') || cat.includes('netflix') || cat.includes('prime')) {
    return {
      background: 'rgba(139, 92, 246, 0.12)',
      color: '#8b5cf6',
      border: '1px solid rgba(139, 92, 246, 0.25)'
    };
  }
  if (cat.includes('fuel') || cat.includes('petrol') || cat.includes('vehicle') || cat.includes('diesel')) {
    return {
      background: 'rgba(37, 99, 235, 0.12)',
      color: '#2563eb',
      border: '1px solid rgba(37, 99, 235, 0.25)'
    };
  }
  if (cat.includes('educat') || cat.includes('learn') || cat.includes('course') || cat.includes('fee')) {
    return {
      background: 'rgba(2, 132, 199, 0.12)',
      color: '#0284c7',
      border: '1px solid rgba(2, 132, 199, 0.25)'
    };
  }
  if (cat.includes('personal') || cat.includes('care') || cat.includes('fitness') || cat.includes('gym') || cat.includes('salon')) {
    return {
      background: 'rgba(249, 115, 22, 0.12)',
      color: '#f97316',
      border: '1px solid rgba(249, 115, 22, 0.25)'
    };
  }
  if (cat.includes('gift') || cat.includes('donat') || cat.includes('charity')) {
    return {
      background: 'rgba(244, 63, 94, 0.12)',
      color: '#f43f5e',
      border: '1px solid rgba(244, 63, 94, 0.25)'
    };
  }
  if (cat === 'travel' || cat.includes('rail') || cat.includes('flight') || cat.includes('irctc')) {
    return {
      background: 'rgba(124, 58, 237, 0.12)',
      color: '#7c3aed',
      border: '1px solid rgba(124, 58, 237, 0.25)'
    };
  }
  if (cat.includes('bill') || cat.includes('recharge')) {
    return {
      background: 'rgba(8, 145, 178, 0.12)',
      color: '#0891b2',
      border: '1px solid rgba(8, 145, 178, 0.25)'
    };
  }
  if (cat.includes('food') || cat.includes('grocer')) {
    return {
      background: 'rgba(234, 88, 12, 0.12)',
      color: '#ea580c',
      border: '1px solid rgba(234, 88, 12, 0.25)'
    };
  }
  if (cat.includes('shop') || cat.includes('order')) {
    return {
      background: 'rgba(219, 39, 119, 0.12)',
      color: '#db2777',
      border: '1px solid rgba(219, 39, 119, 0.25)'
    };
  }
  if (cat.includes('entertain')) {
    return {
      background: 'rgba(162, 28, 175, 0.12)',
      color: '#a21caf',
      border: '1px solid rgba(162, 28, 175, 0.25)'
    };
  }
  if (cat.includes('health') || cat.includes('medic')) {
    return {
      background: 'rgba(220, 38, 38, 0.12)',
      color: '#dc2626',
      border: '1px solid rgba(220, 38, 38, 0.25)'
    };
  }
  if (cat.includes('reim')) {
    return {
      background: 'rgba(14, 116, 144, 0.12)',
      color: '#0e7490',
      border: '1px solid rgba(14, 116, 144, 0.25)'
    };
  }
  if (cat.includes('refund') || cat.includes('cashback')) {
    return {
      background: 'rgba(16, 185, 129, 0.12)',
      color: '#10b981',
      border: '1px solid rgba(16, 185, 129, 0.25)'
    };
  }
  if (cat.includes('interest')) {
    return {
      background: 'rgba(6, 182, 212, 0.12)',
      color: '#06b6d4',
      border: '1px solid rgba(6, 182, 212, 0.25)'
    };
  }
  if (cat.includes('rental') || cat.includes('business')) {
    return {
      background: 'rgba(147, 51, 234, 0.12)',
      color: '#9333ea',
      border: '1px solid rgba(147, 51, 234, 0.25)'
    };
  }
  if (cat.includes('other income')) {
    return {
      background: 'rgba(100, 116, 139, 0.12)',
      color: '#64748b',
      border: '1px solid rgba(100, 116, 139, 0.25)'
    };
  }
  if (cat.includes('daily expense')) {
    return {
      background: 'rgba(37, 99, 235, 0.12)',
      color: '#2563eb',
      border: '1px solid rgba(37, 99, 235, 0.25)'
    };
  }
  if (cat === 'bank transfer') {
    return {
      background: 'rgba(139, 92, 246, 0.12)',
      color: '#8b5cf6',
      border: '1px solid rgba(139, 92, 246, 0.25)'
    };
  }
  if (cat.includes('upi')) {
    return {
      background: 'rgba(20, 184, 166, 0.12)',
      color: '#0d9488',
      border: '1px solid rgba(20, 184, 166, 0.25)'
    };
  }
  return {
    background: 'var(--badge-bg)',
    color: 'var(--badge-text)',
    border: '1px solid var(--badge-border)'
  };
};

export const getRefNo = (tx) => {
  if (tx.refNo) return tx.refNo;
  if (!tx.note) return null;
  const match = tx.note.match(/UPI\/(\d+)\//i);
  return match ? match[1] : null;
};

export const getDisplayTime = (tx) => {
  if (!tx || !tx.date) return null;
  const d = new Date(tx.date || tx.txnDate);
  if (isNaN(d.getTime())) return null;

  // If date in UTC is strictly 00:00:00 or 18:30:00 (dummy midnight placeholder),
  // use createdAt (the actual time when fetched into the application) so we never show fake 05:30 am
  const isDummyTime = (d.getUTCHours() === 0 && d.getUTCMinutes() === 0 && d.getUTCSeconds() === 0) ||
                      (d.getUTCHours() === 18 && d.getUTCMinutes() === 30 && d.getUTCSeconds() === 0);

  if (isDummyTime) {
    if (tx.createdAt) {
      const cDate = new Date(tx.createdAt);
      if (!isNaN(cDate.getTime())) {
        return cDate.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
      }
    }
    return null;
  }

  return d.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
};

const TransactionsTable = ({ 
  transactions, 
  loading, 
  onDelete, 
  onEditComplete, 
  title = "Recent Transactions", 
  badge,
  hideCategory = false, 
  hideActions = false, 
  hideWallet = false,
  hideRef = false,
  hidePayee = false,
  filterElement,
  isBankSyncTable = false
}) => {
  const [deletingId, setDeletingId] = useState(null);
  const [editingTx, setEditingTx] = useState(null);
  const [selectedTx, setSelectedTx] = useState(null);
  const [copiedRef, setCopiedRef] = useState(false);
  const [detailCategory, setDetailCategory] = useState('');
  const [detailDescription, setDetailDescription] = useState('');
  const [detailCatOpen, setDetailCatOpen] = useState(false);
  const [savingDetails, setSavingDetails] = useState(false);
  const [detailsSaved, setDetailsSaved] = useState(false);

  const openTxDetails = (tx) => {
    setCopiedRef(false);
    setDetailCatOpen(false);
    setDetailsSaved(false);
    setDetailCategory(tx.category || 'General UPI');
    setDetailDescription(tx.aiDescription || '');
    setSelectedTx(tx);
  };

  const handleSaveTxDetails = async () => {
    if (!selectedTx || savingDetails) return;
    const id = selectedTx._id || selectedTx.id;
    setSavingDetails(true);
    try {
      const res = await updateTransactionDetails(id, {
        category: detailCategory,
        aiDescription: detailDescription
      });
      const updated = res.data?.transaction || { ...selectedTx, category: detailCategory, aiDescription: detailDescription };
      setSelectedTx(updated);
      setDetailsSaved(true);
      setDetailCatOpen(false);
      if (onEditComplete) onEditComplete();
      setTimeout(() => setDetailsSaved(false), 2000);
    } catch (err) {
      console.error('Failed to save transaction details:', err);
    } finally {
      setSavingDetails(false);
    }
  };
  const [confirmDeleteId, setConfirmDeleteId] = useState(null);
  const [currentPage, setCurrentPage] = useState(1);
  const [rowsPerPage, setRowsPerPage] = useState(8);
  const isDeletingRef = useRef(false);

  const sortedTransactions = useMemo(() => {
    if (!Array.isArray(transactions)) return [];
    return [...transactions].sort((a, b) => {
      const timeA = new Date(a.date || a.txnDate).getTime();
      const timeB = new Date(b.date || b.txnDate).getTime();
      if (timeB !== timeA) return timeB - timeA;
      const createdA = a.createdAt ? new Date(a.createdAt).getTime() : 0;
      const createdB = b.createdAt ? new Date(b.createdAt).getTime() : 0;
      return createdB - createdA;
    });
  }, [transactions]);

  const totalEntries = sortedTransactions.length;
  const totalPages = Math.max(1, Math.ceil(totalEntries / rowsPerPage));
  const validPage = Math.min(Math.max(1, currentPage), totalPages);
  const startIndex = (validPage - 1) * rowsPerPage;
  const endIndex = Math.min(startIndex + rowsPerPage, totalEntries);
  const paginatedTransactions = useMemo(() => {
    return sortedTransactions.slice(startIndex, endIndex);
  }, [sortedTransactions, startIndex, endIndex]);

  const hasAnyRef = sortedTransactions.some(tx => Boolean(getRefNo(tx)));
  const shouldHideRef = hideRef || !hasAnyRef;
  const isSingleWallet = sortedTransactions.length > 0 && sortedTransactions.every(tx => tx.wallet === sortedTransactions[0]?.wallet);
  const shouldHideWallet = hideWallet || (isSingleWallet && (title.includes('Cash') || title.includes('UPI')));
  const shouldHideCategory = hideCategory;

  const requestDelete = (id) => {
    if (isDeletingRef.current) return;
    setConfirmDeleteId(id);
  };

  const confirmDelete = async () => {
    if (confirmDeleteId && !isDeletingRef.current) {
      isDeletingRef.current = true;
      const idToDelete = confirmDeleteId;
      setDeletingId(idToDelete);
      try {
        await onDelete(idToDelete);
      } finally {
        isDeletingRef.current = false;
        setDeletingId(null);
        setConfirmDeleteId(null);
      }
    }
  };

  const cancelDelete = () => {
    if (isDeletingRef.current) return;
    setConfirmDeleteId(null);
  };

  if (loading) {
    return (
      <div className="data-card glass">
        <div className="empty-state">Loading transactions...</div>
      </div>
    );
  }

  return (
    <div className="activity-card data-card">
      <div className="activity-header data-header">
        <div className="activity-title-group" style={{ display: 'flex', alignItems: 'center', gap: '0.65rem', flexWrap: 'wrap' }}>
          <div className="activity-title" style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
            <ListFilter size={18} strokeWidth={2} />
            <span>{title}</span>
          </div>
          {badge && (
            <span className="activity-badge">
              {badge}
            </span>
          )}
        </div>
        {filterElement && <div className="filter-wrapper">{filterElement}</div>}
      </div>
      
      {transactions.length === 0 ? (
        <div className="empty-state">
          <div className="empty-state-icon-wrapper">
            <FileX size={48} className="empty-state-icon" />
          </div>
          <h3>No Transactions Found</h3>
          <p>Add some money or record an expense to get started.</p>
        </div>
      ) : (
        <>
          {isBankSyncTable ? (
        /* Read-Only Bank Statement Table Layout (Official Bank Records) */
        <div className="table-container transaction-table-container desktop-table-view">
          <table style={{ borderCollapse: 'separate', borderSpacing: 0, width: '100%', tableLayout: 'fixed' }}>
            <colgroup>
              <col style={{ width: '14%' }} />
              <col style={{ width: '23%' }} />
              <col style={{ width: '25%' }} />
              <col style={{ width: '16%' }} />
              <col style={{ width: '9%' }} />
              <col style={{ width: '13%' }} />
            </colgroup>
            <thead style={{ position: 'sticky', top: 0, zIndex: 20 }}>
              <tr>
                <th style={{ whiteSpace: 'nowrap', position: 'sticky', top: 0, zIndex: 20, background: 'var(--table-header)', padding: '0.68rem 0.65rem', fontSize: '0.72rem' }}>Date</th>
                <th style={{ position: 'sticky', top: 0, zIndex: 20, background: 'var(--table-header)', padding: '0.68rem 0.65rem', fontSize: '0.72rem' }}>Payee</th>
                <th style={{ position: 'sticky', top: 0, zIndex: 20, background: 'var(--table-header)', padding: '0.68rem 0.65rem', fontSize: '0.72rem' }}>Description</th>
                <th style={{ whiteSpace: 'nowrap', position: 'sticky', top: 0, zIndex: 20, background: 'var(--table-header)', padding: '0.68rem 0.65rem', fontSize: '0.72rem' }}>Category</th>
                <th style={{ textAlign: 'center', whiteSpace: 'nowrap', position: 'sticky', top: 0, zIndex: 20, background: 'var(--table-header)', padding: '0.68rem 0.5rem', fontSize: '0.72rem' }}>Type</th>
                <th style={{ textAlign: 'right', whiteSpace: 'nowrap', position: 'sticky', top: 0, zIndex: 20, background: 'var(--table-header)', padding: '0.68rem 0.65rem', fontSize: '0.72rem' }}>Amount</th>
              </tr>
            </thead>
            <tbody>
              {paginatedTransactions.map((tx) => {
                const cleanPayee = getCleanPayee(tx) || tx.counterparty || tx.note || 'Bank Transaction';
                return (
                <tr
                  key={tx._id || tx.id}
                  className="animate-fade-in"
                  onClick={() => openTxDetails(tx)}
                  style={{ cursor: 'pointer' }}
                  title="Click to view full transaction details"
                >
                  <td style={{ whiteSpace: 'nowrap', fontWeight: '600', padding: '0.7rem 0.65rem', fontSize: '0.82rem' }}>
                    <div>
                      {new Date(tx.date || tx.txnDate).toLocaleDateString([], { 
                        year: 'numeric', 
                        month: 'short', 
                        day: 'numeric'
                      })}
                    </div>
                    {getDisplayTime(tx) && (
                      <div className="payee-subtitle" style={{ marginTop: '2px', fontSize: '0.72rem' }}>
                        {getDisplayTime(tx)}
                      </div>
                    )}
                  </td>
                  <td style={{ padding: '0.7rem 0.65rem', overflowWrap: 'anywhere' }}>
                    <span className="payee-title" style={{ fontSize: '0.84rem', display: 'block', lineHeight: 1.35 }}>
                      {cleanPayee}
                    </span>
                    {getRefNo(tx) && (
                      <span className="payee-subtitle" style={{ fontSize: '0.71rem', display: 'block', marginTop: '2px', color: 'var(--text-muted)', fontFamily: 'monospace' }}>
                        UTR: {getRefNo(tx)}
                      </span>
                    )}
                  </td>
                  <td style={{ padding: '0.7rem 0.65rem', overflowWrap: 'anywhere' }}>
                    {tx.aiDescription ? (
                      <span className="payee-subtitle" style={{ color: 'var(--text-secondary)', fontSize: '0.76rem', lineHeight: 1.35, display: 'block' }}>
                        {tx.aiDescription}
                      </span>
                    ) : (
                      <span style={{ color: 'var(--text-muted)', fontSize: '0.8rem' }}>—</span>
                    )}
                  </td>
                  <td style={{ whiteSpace: 'nowrap', padding: '0.7rem 0.65rem' }}>
                    <span className="badge-category" style={{ ...getCategoryStyle(tx.category), fontSize: '0.74rem', padding: '0.22rem 0.55rem' }}>
                      {tx.category || 'Daily Expense'}
                    </span>
                  </td>
                  <td style={{ textAlign: 'center', whiteSpace: 'nowrap', padding: '0.7rem 0.5rem' }}>
                    {tx.type === 'credit' ? (
                      <span className="type-pill type-credit" style={{ fontSize: '0.7rem', padding: '0.2rem 0.5rem' }}>CREDIT</span>
                    ) : (
                      <span className="type-pill type-debit" style={{ fontSize: '0.7rem', padding: '0.2rem 0.5rem' }}>DEBIT</span>
                    )}
                  </td>
                  <td 
                    className={`amount-val ${tx.type === 'credit' ? 'amount-pos' : 'amount-neg'}`}
                    style={{ whiteSpace: 'nowrap', textAlign: 'right', padding: '0.7rem 0.65rem', fontSize: '0.86rem' }}
                  >
                    <span style={{ display: 'inline-block', whiteSpace: 'nowrap' }}>
                      {tx.type === 'credit' ? '+' : '-'}{getCurrency()}{Number(tx.amount).toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
                    </span>
                  </td>
                </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      ) : (
        /* Standard Activity & Manual Table Layout */
        <div className="table-container transaction-table-container desktop-table-view">
          <table style={{ borderCollapse: 'separate', borderSpacing: 0 }}>
            <thead style={{ position: 'sticky', top: 0, zIndex: 20 }}>
              <tr>
                <th style={{ whiteSpace: 'nowrap', position: 'sticky', top: 0, zIndex: 20, background: 'var(--table-header)' }}>Date</th>
                {!shouldHideWallet && <th style={{ whiteSpace: 'nowrap', position: 'sticky', top: 0, zIndex: 20, background: 'var(--table-header)' }}>Wallet</th>}
                {!hidePayee && <th style={{ position: 'sticky', top: 0, zIndex: 20, background: 'var(--table-header)' }}>Payee</th>}
                {!shouldHideCategory && <th style={{ whiteSpace: 'nowrap', position: 'sticky', top: 0, zIndex: 20, background: 'var(--table-header)' }}>Category</th>}
                {!shouldHideRef && <th style={{ whiteSpace: 'nowrap', position: 'sticky', top: 0, zIndex: 20, background: 'var(--table-header)' }}>Ref / UTR</th>}
                <th style={{ textAlign: 'center', whiteSpace: 'nowrap', position: 'sticky', top: 0, zIndex: 20, background: 'var(--table-header)' }}>Type</th>
                <th style={{ textAlign: 'right', whiteSpace: 'nowrap', position: 'sticky', top: 0, zIndex: 20, background: 'var(--table-header)' }}>Amount</th>
                {!hideActions && <th style={{ textAlign: 'center', whiteSpace: 'nowrap', position: 'sticky', top: 0, zIndex: 20, background: 'var(--table-header)' }}>Action</th>}
              </tr>
            </thead>
            <tbody>
              {paginatedTransactions.map((tx) => {
                const payee = getCleanPayee(tx);
                const ref = getRefNo(tx);
                const isBankTx = isBankSyncTable || tx.entryMode === 'bank_sync' || Boolean(tx.bank);
                const displayTime = getDisplayTime(tx);

                return (
                  <tr key={tx._id || tx.id} className="animate-fade-in">
                    <td style={{ whiteSpace: 'nowrap', fontWeight: '600' }}>
                      <div>
                        {new Date(tx.date || tx.txnDate).toLocaleDateString([], { 
                          year: 'numeric', 
                          month: 'short', 
                          day: 'numeric'
                        })}
                      </div>
                      {displayTime && (
                        <div className="payee-subtitle" style={{ marginTop: '2px' }}>
                          {displayTime}
                        </div>
                      )}
                    </td>
                    {!shouldHideWallet && (
                      <td style={{ whiteSpace: 'nowrap' }}>
                        <span className={`badge ${tx.wallet === 'Cash' ? 'badge-cash' : 'badge-upi'}`}>
                          {tx.wallet}
                        </span>
                      </td>
                    )}
                    {!hidePayee && (
                      <td>
                        <span className="payee-title">
                          {payee}
                        </span>
                      </td>
                    )}
                    {!shouldHideCategory && (
                      <td style={{ whiteSpace: 'nowrap' }}>
                        {tx.category ? (
                          <span className="badge-category" style={getCategoryStyle(tx.category)}>
                            {tx.category}
                          </span>
                        ) : (
                          <span style={{ color: 'var(--text-muted)' }}>—</span>
                        )}
                      </td>
                    )}
                    {!shouldHideRef && (
                      <td style={{ whiteSpace: 'nowrap' }}>
                        {ref ? (
                          <span className="ref-code">
                            {ref}
                          </span>
                        ) : (
                          <span style={{ color: 'var(--text-muted)' }}>—</span>
                        )}
                      </td>
                    )}
                    <td style={{ textAlign: 'center', whiteSpace: 'nowrap' }}>
                      {tx.type === 'credit' ? (
                        <span className="type-pill type-credit">
                          CREDIT
                        </span>
                      ) : (
                        <span className="type-pill type-debit">
                          DEBIT
                        </span>
                      )}
                    </td>
                    <td 
                      className={`amount-val ${tx.type === 'credit' ? 'amount-pos' : 'amount-neg'}`}
                      style={{ whiteSpace: 'nowrap', textAlign: 'right' }}
                    >
                      <span style={{ display: 'inline-block', whiteSpace: 'nowrap' }}>
                        {tx.type === 'credit' ? '+' : '-'}{getCurrency()}{Number(tx.amount).toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
                      </span>
                    </td>
                    {!hideActions && (
                      <td style={{ textAlign: 'center' }}>
                        <div style={{ display: 'flex', gap: '0.25rem', justifyContent: 'center' }}>
                          <button 
                            onClick={(e) => { e.stopPropagation(); setEditingTx(tx); }}
                            className="action-btn edit-btn"
                            title="Edit transaction"
                          >
                            <Edit2 size={16} />
                          </button>
                          <button 
                            onClick={(e) => { e.stopPropagation(); requestDelete(tx._id || tx.id); }}
                            disabled={deletingId === (tx._id || tx.id)}
                            className="action-btn delete-btn"
                            title="Delete transaction"
                          >
                            <Trash2 size={16} />
                          </button>
                        </div>
                      </td>
                    )}
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      )}

      {/* Mobile Touch-Friendly Card Feed (Screens <= 768px) */}
      <div className="mobile-tx-feed">
        {paginatedTransactions.map((tx) => {
          const payee = isBankSyncTable ? (tx.counterparty || tx.note || 'Bank Transaction') : getCleanPayee(tx);
          const ref = isBankSyncTable ? tx.refNo : getRefNo(tx);
          const displayTime = getDisplayTime(tx);
          const formattedDate = new Date(tx.date || tx.txnDate).toLocaleDateString([], { 
            month: 'short', 
            day: 'numeric',
            year: 'numeric'
          });

          return (
            <div
              key={tx._id || tx.id}
              className="mobile-tx-card animate-fade-in"
              onClick={isBankSyncTable ? () => openTxDetails(tx) : undefined}
              style={isBankSyncTable ? { cursor: 'pointer' } : undefined}
            >
              <div className="mobile-tx-card-top">
                <div className="mobile-tx-title-area">
                  <span className="mobile-tx-payee">{payee}</span>
                  {isBankSyncTable && (tx.aiDescription || (tx.note && tx.note !== payee)) && (
                    <span className="mobile-tx-note">{tx.aiDescription || tx.note}</span>
                  )}
                </div>
                <div className={`mobile-tx-amount ${tx.type === 'credit' ? 'amount-pos' : 'amount-neg'}`}>
                  {tx.type === 'credit' ? '+' : '-'}{getCurrency()}{Number(tx.amount).toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
                </div>
              </div>

              <div className="mobile-tx-card-bottom">
                <div className="mobile-tx-meta-pills">
                  <span className="mobile-tx-date">{formattedDate}{displayTime ? ` • ${displayTime}` : ''}</span>
                  {!isBankSyncTable && !shouldHideWallet && tx.wallet && (
                    <span className={`badge ${tx.wallet === 'Cash' ? 'badge-cash' : 'badge-upi'}`}>
                      {tx.wallet}
                    </span>
                  )}
                  {!shouldHideCategory && tx.category && (
                    <span className="badge-category" style={getCategoryStyle(tx.category)}>
                      {tx.category}
                    </span>
                  )}
                </div>
                <div className="mobile-tx-meta-right">
                  {!shouldHideRef && ref && (
                    <span className="ref-code" title={`Ref: ${ref}`}>
                      {ref.length > 10 ? `${ref.slice(0, 8)}…` : ref}
                    </span>
                  )}
                  <span className={`type-pill ${tx.type === 'credit' ? 'type-credit' : 'type-debit'}`}>
                    {tx.type ? tx.type.toUpperCase() : 'DEBIT'}
                  </span>
                  {!isBankSyncTable && !hideActions && (
                    <div className="mobile-tx-action-btns">
                      <button
                        type="button"
                        className="table-action-btn edit-btn"
                        onClick={(e) => { e.stopPropagation(); setEditingTx(tx); }}
                        title="Edit"
                        style={{ padding: '3px' }}
                      >
                        <Edit2 size={13} />
                      </button>
                      <button
                        type="button"
                        className="table-action-btn delete-btn"
                        onClick={(e) => { e.stopPropagation(); requestDelete(tx._id || tx.id); }}
                        disabled={deletingId === (tx._id || tx.id)}
                        title="Delete"
                        style={{ padding: '3px' }}
                      >
                        <Trash2 size={13} />
                      </button>
                    </div>
                  )}
                </div>
              </div>
            </div>
          );
        })}
      </div>

      {totalEntries > 0 && (
          <div
            className="pagination-bar"
            style={{
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'space-between',
              padding: '0.75rem 1rem',
              borderTop: '1px solid var(--border)',
              fontSize: '0.82rem',
              color: 'var(--text-secondary)',
              flexWrap: 'wrap',
              gap: '0.75rem',
              background: 'var(--card-bg-subtle, transparent)'
            }}
          >
            <div style={{ color: 'var(--text-secondary)', fontWeight: 500 }}>
              {startIndex + 1}–{endIndex} of {totalEntries} entries
            </div>

            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', flexWrap: 'wrap', gap: '0.75rem' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                <span>Rows</span>
                <select
                  value={rowsPerPage}
                  onChange={(e) => {
                    setRowsPerPage(Number(e.target.value));
                    setCurrentPage(1);
                  }}
                  style={{
                    background: 'var(--card-bg, #1e293b)',
                    color: 'var(--text-primary)',
                    border: '1px solid var(--border)',
                    borderRadius: '6px',
                    padding: '3px 8px',
                    fontSize: '0.82rem',
                    cursor: 'pointer',
                    outline: 'none'
                  }}
                >
                  <option value={8}>8</option>
                  <option value={10}>10</option>
                  <option value={25}>25</option>
                  <option value={50}>50</option>
                  <option value={100}>100</option>
                </select>
              </div>

              <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                <button
                  type="button"
                  onClick={() => setCurrentPage(p => Math.max(1, p - 1))}
                  disabled={validPage <= 1}
                  style={{
                    background: 'transparent',
                    border: '1px solid var(--border)',
                    borderRadius: '6px',
                    width: '28px',
                    height: '28px',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    cursor: validPage <= 1 ? 'not-allowed' : 'pointer',
                    opacity: validPage <= 1 ? 0.35 : 1,
                    color: 'var(--text-primary)'
                  }}
                  title="Previous Page"
                >
                  <ChevronLeft size={16} />
                </button>

                <span style={{ fontWeight: 600, color: 'var(--text-primary)', minWidth: '40px', textAlign: 'center' }}>
                  {validPage} / {totalPages}
                </span>

                <button
                  type="button"
                  onClick={() => setCurrentPage(p => Math.min(totalPages, p + 1))}
                  disabled={validPage >= totalPages}
                  style={{
                    background: 'transparent',
                    border: '1px solid var(--border)',
                    borderRadius: '6px',
                    width: '28px',
                    height: '28px',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    cursor: validPage >= totalPages ? 'not-allowed' : 'pointer',
                    opacity: validPage >= totalPages ? 0.35 : 1,
                    color: 'var(--text-primary)'
                  }}
                  title="Next Page"
                >
                  <ChevronRight size={16} />
                </button>
              </div>
            </div>
          </div>
        )}
      </>
    )}

      {confirmDeleteId && createPortal(
        <div className="modal-overlay">
          <div className="modal-content glass animate-fade-in">
            <h3 style={{ marginBottom: '1rem', color: 'var(--text-primary)', fontSize: '1.25rem', fontWeight: '600' }}>
              Undo Transaction?
            </h3>
            <p style={{ color: 'var(--text-secondary)', marginBottom: '2rem', lineHeight: '1.6' }}>
              No worries! Deleting this will safely reverse the amount back to your wallet balance.
            </p>
            <div style={{ display: 'flex', gap: '0.75rem', justifyContent: 'flex-end', flexWrap: 'wrap' }}>
              <button 
                className="btn" 
                style={{ background: 'var(--empty-state-bg)', color: 'var(--text-primary)' }} 
                onClick={cancelDelete}
                disabled={Boolean(deletingId)}
              >
                Keep it
              </button>
              <button 
                className="btn btn-danger" 
                onClick={confirmDelete}
                disabled={Boolean(deletingId)}
              >
                {deletingId ? 'Undoing...' : 'Yes, Undo it'}
              </button>
            </div>
          </div>
        </div>,
        document.body
      )}

      {selectedTx && createPortal(
        <div
          className="modal-overlay"
          onClick={(e) => { if (e.target === e.currentTarget) setSelectedTx(null); }}
        >
          <div
            className="modal-content glass animate-fade-in"
            style={{
              maxWidth: '470px',
              width: 'calc(100% - 1.5rem)',
              padding: '1.1rem 1.25rem',
              maxHeight: '94dvh',
              overflowY: 'auto'
            }}
          >
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', gap: '0.75rem', marginBottom: '0.8rem' }}>
              <div style={{ minWidth: 0 }}>
                <div style={{ fontSize: '0.66rem', fontWeight: 700, textTransform: 'uppercase', letterSpacing: '0.05em', color: 'var(--text-muted)', marginBottom: '0.15rem' }}>
                  Transaction Details
                </div>
                <h3 style={{ margin: 0, fontSize: '0.95rem', fontWeight: 700, color: 'var(--text-primary)', overflowWrap: 'anywhere' }}>
                  {getCleanPayee(selectedTx) || selectedTx.counterparty || selectedTx.note || 'Transaction'}
                </h3>
              </div>
              <button
                type="button"
                onClick={() => setSelectedTx(null)}
                style={{
                  background: 'var(--empty-state-bg)',
                  border: '1px solid var(--card-border)',
                  borderRadius: '8px',
                  width: '26px',
                  height: '26px',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  color: 'var(--text-secondary)',
                  cursor: 'pointer',
                  flexShrink: 0
                }}
              >
                <X size={14} />
              </button>
            </div>

            <div style={{
              display: 'flex',
              justifyContent: 'space-between',
              alignItems: 'center',
              padding: '0.68rem 0.9rem',
              borderRadius: '11px',
              background: selectedTx.type === 'credit' ? 'rgba(16, 185, 129, 0.08)' : 'rgba(239, 68, 68, 0.08)',
              border: `1px solid ${selectedTx.type === 'credit' ? 'rgba(16, 185, 129, 0.25)' : 'rgba(239, 68, 68, 0.25)'}`,
              marginBottom: '0.8rem'
            }}>
              <div>
                <span className={`type-pill ${selectedTx.type === 'credit' ? 'type-credit' : 'type-debit'}`} style={{ fontSize: '0.65rem', padding: '0.15rem 0.45rem' }}>
                  {selectedTx.type === 'credit' ? 'CREDIT' : 'DEBIT'}
                </span>
                <div style={{ fontSize: '0.72rem', color: 'var(--text-secondary)', marginTop: '0.22rem' }}>
                  {new Date(selectedTx.date || selectedTx.txnDate).toLocaleDateString([], { year: 'numeric', month: 'short', day: 'numeric' })}
                  {getDisplayTime(selectedTx) ? ` • ${getDisplayTime(selectedTx)}` : ''}
                </div>
              </div>
              <div style={{
                fontSize: '1.12rem',
                fontWeight: 800,
                color: selectedTx.type === 'credit' ? '#10b981' : '#ef4444'
              }}>
                {selectedTx.type === 'credit' ? '+' : '-'}{getCurrency()}{Number(selectedTx.amount).toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
              </div>
            </div>

            <div style={{ display: 'flex', flexDirection: 'column', gap: '0.58rem', fontSize: '0.79rem' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: '0.65rem', paddingBottom: '0.45rem', borderBottom: '1px solid var(--card-border)', position: 'relative' }}>
                <span style={{ color: 'var(--text-muted)', fontWeight: 600 }}>Category</span>
                <button
                  type="button"
                  onClick={() => setDetailCatOpen(prev => !prev)}
                  title="Click to change category"
                  style={{
                    background: 'none',
                    border: 'none',
                    padding: 0,
                    cursor: 'pointer',
                    display: 'inline-flex',
                    alignItems: 'center',
                    gap: '0.3rem'
                  }}
                >
                  <span className="badge-category" style={{ ...getCategoryStyle(detailCategory), fontSize: '0.7rem', padding: '0.18rem 0.5rem' }}>
                    {detailCategory || 'General'}
                  </span>
                  <ChevronDown size={13} style={{ color: 'var(--text-muted)', transform: detailCatOpen ? 'rotate(180deg)' : 'none', transition: 'transform 0.15s ease' }} />
                </button>
                {detailCatOpen && (
                  <div
                    style={{
                      position: 'absolute',
                      top: '100%',
                      right: 0,
                      width: '215px',
                      maxHeight: '175px',
                      overflowY: 'auto',
                      background: 'var(--card-bg, #fff)',
                      border: '1px solid var(--card-border, #e2e8f0)',
                      borderRadius: '10px',
                      boxShadow: '0 10px 26px rgba(0,0,0,0.16)',
                      zIndex: 80,
                      padding: '4px'
                    }}
                  >
                    {DETAIL_CATEGORY_OPTIONS.map(cat => {
                      const active = detailCategory === cat;
                      return (
                        <button
                          key={cat}
                          type="button"
                          onClick={() => { setDetailCategory(cat); setDetailCatOpen(false); }}
                          style={{
                            width: '100%',
                            textAlign: 'left',
                            padding: '0.38rem 0.6rem',
                            fontSize: '0.76rem',
                            fontWeight: active ? 700 : 500,
                            border: 'none',
                            borderRadius: '6px',
                            background: active ? 'rgba(59, 130, 246, 0.12)' : 'transparent',
                            color: active ? 'var(--accent-primary, #2563eb)' : 'var(--text-primary)',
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
              </div>

              <div style={{ paddingBottom: '0.45rem', borderBottom: '1px solid var(--card-border)' }}>
                <div style={{ color: 'var(--text-muted)', fontWeight: 600, marginBottom: '0.2rem' }}>Description / Note</div>
                <input
                  type="text"
                  className="form-control"
                  value={detailDescription}
                  onChange={(e) => setDetailDescription(e.target.value)}
                  placeholder="Add a personal note or shop description..."
                  maxLength={120}
                  style={{
                    fontSize: '0.76rem',
                    padding: '0.36rem 0.55rem',
                    borderRadius: '7px',
                    width: '100%',
                    boxSizing: 'border-box'
                  }}
                />
              </div>

              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: '0.65rem', paddingBottom: '0.45rem', borderBottom: '1px solid var(--card-border)' }}>
                <span style={{ color: 'var(--text-muted)', fontWeight: 600 }}>Balance After Txn</span>
                <span style={{ fontWeight: 700, color: '#3b82f6' }}>
                  {selectedTx.balance !== null && selectedTx.balance !== undefined && !isNaN(selectedTx.balance)
                    ? `${getCurrency()}${Number(selectedTx.balance).toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`
                    : '—'}
                </span>
              </div>

              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: '0.65rem', paddingBottom: '0.45rem', borderBottom: '1px solid var(--card-border)' }}>
                <span style={{ color: 'var(--text-muted)', fontWeight: 600 }}>Ref / UTR</span>
                {getRefNo(selectedTx) ? (
                  <div style={{ display: 'inline-flex', alignItems: 'center', gap: '0.35rem' }}>
                    <span className="ref-code" style={{ fontSize: '0.72rem', padding: '0.15rem 0.42rem' }}>{getRefNo(selectedTx)}</span>
                    <button
                      type="button"
                      onClick={() => {
                        navigator.clipboard?.writeText(getRefNo(selectedTx));
                        setCopiedRef(true);
                        setTimeout(() => setCopiedRef(false), 1800);
                      }}
                      title="Copy Ref / UTR"
                      style={{ background: 'none', border: 'none', color: 'var(--text-secondary)', cursor: 'pointer', padding: '2px', display: 'inline-flex' }}
                    >
                      {copiedRef ? <Check size={13} style={{ color: '#10b981' }} /> : <Copy size={13} />}
                    </button>
                  </div>
                ) : (
                  <span style={{ color: 'var(--text-muted)' }}>—</span>
                )}
              </div>

              <div style={{ paddingBottom: '0.45rem', borderBottom: '1px solid var(--card-border)' }}>
                <div style={{ color: 'var(--text-muted)', fontWeight: 600, marginBottom: '0.15rem' }}>Bank Particulars & Raw Payee</div>
                <div style={{ color: 'var(--text-secondary)', fontSize: '0.71rem', fontFamily: 'monospace', overflowWrap: 'anywhere', background: 'var(--empty-state-bg)', padding: '0.35rem 0.5rem', borderRadius: '7px' }}>
                  {selectedTx.note || selectedTx.counterparty || '—'}
                </div>
              </div>

              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: '0.65rem', flexWrap: 'wrap' }}>
                <span style={{ color: 'var(--text-muted)', fontWeight: 600 }}>Wallet & Source</span>
                <span style={{ color: 'var(--text-secondary)', fontWeight: 600, fontSize: '0.74rem' }}>
                  {selectedTx.wallet || 'UPI'}
                  {selectedTx.bank ? ` • ${selectedTx.bank}` : ''}
                  {selectedTx.accountNo ? ` (${selectedTx.accountNo})` : ''}
                  {selectedTx.entryMode === 'auto' ? ' • Auto Sync' : ' • Manual'}
                </span>
              </div>

              {(detailCategory !== (selectedTx.category || 'General UPI') || detailDescription !== (selectedTx.aiDescription || '') || detailsSaved) && (
                <div style={{ display: 'flex', justifyContent: 'flex-end', alignItems: 'center', gap: '0.5rem', paddingTop: '0.25rem' }}>
                  {detailsSaved && (
                    <span style={{ fontSize: '0.74rem', color: '#10b981', fontWeight: 600, display: 'inline-flex', alignItems: 'center', gap: '4px' }}>
                      <Check size={13} /> Saved & remembered
                    </span>
                  )}
                  {(detailCategory !== (selectedTx.category || 'General UPI') || detailDescription !== (selectedTx.aiDescription || '')) && (
                    <button
                      type="button"
                      className="btn btn-primary"
                      disabled={savingDetails}
                      onClick={handleSaveTxDetails}
                      style={{ padding: '0.35rem 0.85rem', fontSize: '0.76rem', borderRadius: '8px' }}
                    >
                      {savingDetails ? 'Saving...' : 'Save Changes'}
                    </button>
                  )}
                </div>
              )}
            </div>
          </div>
        </div>,
        document.body
      )}

      {editingTx && createPortal(
        <div className="modal-overlay">
          <div className="modal-content glass animate-fade-in" style={{ padding: 0, maxWidth: '500px', width: 'calc(100% - 1.5rem)', maxHeight: '90dvh', overflowY: 'auto' }}>
            <TransactionForm 
              editData={editingTx}
              type={editingTx.type}
              hideToggle={true}
              onCancel={() => setEditingTx(null)}
              onTransactionComplete={() => {
                setEditingTx(null);
                if (onEditComplete) onEditComplete();
              }}
            />
          </div>
        </div>,
        document.body
      )}
    </div>
  );
};

export default TransactionsTable;
