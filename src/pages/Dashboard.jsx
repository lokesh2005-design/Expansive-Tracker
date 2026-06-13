import { useState } from 'react';
import { useAppState } from '../context/useAppState';
import DynamicIcon from '../components/DynamicIcon';
import HeroBanner from '../components/HeroBanner';
import Card from '../components/ui/Card';
import KpiCard from '../components/ui/KpiCard';
import ProgressBar from '../components/ui/ProgressBar';
import EmptyState from '../components/ui/EmptyState';
import Button from '../components/ui/Button';
import {
  Search, Filter, Trash2, Edit3, ArrowUpRight, ArrowDownRight,
  TrendingUp, Calendar, SlidersHorizontal, PlusCircle, Receipt,
} from 'lucide-react';
import { formatCurrency, formatSignedCurrency } from '../utils/currency';
import { filterCurrentMonth, getTodayString } from '../utils/date';

const Dashboard = ({ onAddClick, onEditClick, onDeleteClick }) => {
  const { state, dispatch, addToast } = useAppState();
  const currency = state.settings.currency;

  const [search, setSearch] = useState('');
  const [typeFilter, setTypeFilter] = useState('all');
  const [categoryFilter, setCategoryFilter] = useState('all');
  const [sortBy, setSortBy] = useState('date-desc');
  const [dateRange, setDateRange] = useState('all');

  const [quickTitle, setQuickTitle] = useState('');
  const [quickAmount, setQuickAmount] = useState('');
  const expenseCategories = state.categories.filter((c) => c.type === 'expense');
  const [quickCategory, setQuickCategory] = useState(expenseCategories[0]?.name || '');

  const monthTransactions = filterCurrentMonth(state.transactions);

  const totalIncome = monthTransactions
    .filter((t) => t.type === 'income')
    .reduce((sum, t) => sum + Number(t.amount), 0);

  const totalExpense = monthTransactions
    .filter((t) => t.type === 'expense')
    .reduce((sum, t) => sum + Number(t.amount), 0);

  const balance = totalIncome - totalExpense;
  const savingsRate = totalIncome > 0 ? ((totalIncome - totalExpense) / totalIncome) * 100 : 0;

  const activeQuickCategory = quickCategory || expenseCategories[0]?.name || '';

  const handleQuickAdd = (e) => {
    e.preventDefault();
    if (!quickTitle.trim()) {
      addToast('Please enter a title', 'error');
      return;
    }
    if (!quickAmount || Number(quickAmount) <= 0) {
      addToast('Please enter a valid amount', 'error');
      return;
    }

    dispatch({
      type: 'ADD_TRANSACTION',
      payload: {
        id: Date.now().toString(),
        title: quickTitle.trim(),
        amount: parseFloat(quickAmount),
        type: 'expense',
        category: activeQuickCategory,
        date: getTodayString(),
        description: 'Quick expense added from Dashboard',
      },
    });
    addToast('Quick transaction added!');
    setQuickTitle('');
    setQuickAmount('');
  };

  const filteredTransactions = state.transactions
    .filter((t) => {
      const matchesSearch =
        t.title.toLowerCase().includes(search.toLowerCase()) ||
        (t.description && t.description.toLowerCase().includes(search.toLowerCase()));
      const matchesType = typeFilter === 'all' || t.type === typeFilter;
      const matchesCategory = categoryFilter === 'all' || t.category === categoryFilter;

      let matchesDate = true;
      if (dateRange !== 'all') {
        const transDate = new Date(t.date);
        const today = new Date();
        today.setHours(0, 0, 0, 0);
        if (dateRange === 'today') {
          matchesDate = transDate.toDateString() === today.toDateString();
        } else if (dateRange === 'week') {
          const oneWeekAgo = new Date(today);
          oneWeekAgo.setDate(oneWeekAgo.getDate() - 7);
          matchesDate = transDate >= oneWeekAgo;
        } else if (dateRange === 'month') {
          matchesDate = filterCurrentMonth([t]).length > 0;
        }
      }

      return matchesSearch && matchesType && matchesCategory && matchesDate;
    })
    .sort((a, b) => {
      if (sortBy === 'date-desc') return new Date(b.date) - new Date(a.date);
      if (sortBy === 'date-asc') return new Date(a.date) - new Date(b.date);
      if (sortBy === 'amount-desc') return b.amount - a.amount;
      if (sortBy === 'amount-asc') return a.amount - b.amount;
      return 0;
    });

  return (
    <div className="page-container">
      <HeroBanner onAddClick={onAddClick} />

      <div className="kpi-grid">
        <KpiCard
          label="Net Balance"
          value={formatCurrency(balance, currency)}
          subtitle="This month's income minus expenses"
          gradientClass="grad-balance"
          icon={
            <div style={{ background: 'var(--primary-glow)', color: 'var(--primary)' }}>
              <TrendingUp size={16} />
            </div>
          }
        />
        <KpiCard
          label="Total Income"
          value={formatCurrency(totalIncome, currency)}
          subtitle="Earnings this month"
          gradientClass="grad-income"
          valueColor="var(--success)"
          icon={
            <div style={{ background: 'rgba(16, 185, 129, 0.15)', color: 'var(--success)' }}>
              <ArrowUpRight size={16} />
            </div>
          }
        />
        <KpiCard
          label="Total Expenses"
          value={formatCurrency(totalExpense, currency)}
          subtitle="Spending this month"
          gradientClass="grad-expense"
          valueColor="var(--danger)"
          icon={
            <div style={{ background: 'rgba(239, 68, 68, 0.15)', color: 'var(--danger)' }}>
              <ArrowDownRight size={16} />
            </div>
          }
        />
        <KpiCard
          label="Savings Overview"
          gradientClass=""
          badge={
            <span
              style={{
                fontSize: '0.8rem',
                fontWeight: 700,
                padding: '2px 8px',
                borderRadius: '10px',
                background: savingsRate >= 20 ? 'rgba(16, 185, 129, 0.15)' : 'rgba(239, 68, 68, 0.15)',
                color: savingsRate >= 20 ? 'var(--success)' : 'var(--danger)',
              }}
            >
              {savingsRate >= 0 ? `${savingsRate.toFixed(1)}%` : '0%'} Rate
            </span>
          }
          subtitle="Keeping expenses below income flow"
        >
          <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.8rem', color: 'var(--text-secondary)' }}>
              <span>Savings Goal Progress</span>
              <span>Goal: 20%</span>
            </div>
            <ProgressBar percent={savingsRate} gradient height={8} />
          </div>
        </KpiCard>
      </div>

      <div className="dashboard-layout">
        <div style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
          <Card>
            <h3 className="section-title">Transaction Management</h3>

            <div className="filter-bar">
              <div className="filter-row">
                <div className="search-input-wrap">
                  <Search size={18} className="search-icon" />
                  <input
                    type="search"
                    placeholder="Search transactions..."
                    value={search}
                    onChange={(e) => setSearch(e.target.value)}
                    className="glass-input search-input"
                    aria-label="Search transactions"
                  />
                </div>
                <div className="type-tabs">
                  {['all', 'income', 'expense'].map((t) => (
                    <button
                      key={t}
                      type="button"
                      onClick={() => setTypeFilter(t)}
                      className={`type-tab ${typeFilter === t ? 'type-tab-active' : ''}`}
                    >
                      {t}
                    </button>
                  ))}
                </div>
              </div>

              <div className="filter-row-secondary">
                <div className="filter-group">
                  <Filter size={16} style={{ color: 'var(--text-secondary)' }} />
                  <select
                    value={categoryFilter}
                    onChange={(e) => setCategoryFilter(e.target.value)}
                    className="glass-input filter-select"
                    aria-label="Filter by category"
                  >
                    <option value="all">All Categories</option>
                    {state.categories.map((c) => (
                      <option key={c.id} value={c.name}>{c.name}</option>
                    ))}
                  </select>
                </div>
                <div className="filter-group">
                  <Calendar size={16} style={{ color: 'var(--text-secondary)' }} />
                  <select
                    value={dateRange}
                    onChange={(e) => setDateRange(e.target.value)}
                    className="glass-input filter-select"
                    aria-label="Filter by date range"
                  >
                    <option value="all">All Time</option>
                    <option value="today">Today</option>
                    <option value="week">Past 7 Days</option>
                    <option value="month">This Month</option>
                  </select>
                </div>
                <div className="filter-group filter-sort">
                  <SlidersHorizontal size={16} style={{ color: 'var(--text-secondary)' }} />
                  <select
                    value={sortBy}
                    onChange={(e) => setSortBy(e.target.value)}
                    className="glass-input filter-select"
                    aria-label="Sort transactions"
                  >
                    <option value="date-desc">Newest First</option>
                    <option value="date-asc">Oldest First</option>
                    <option value="amount-desc">Highest Amount</option>
                    <option value="amount-asc">Lowest Amount</option>
                  </select>
                </div>
              </div>
            </div>

            {filteredTransactions.length === 0 ? (
              <EmptyState
                icon={<Receipt size={32} />}
                title="No Transactions Found"
                description="Try adjusting your filters, or add your first transaction to get started."
                action={
                  <Button variant="primary" onClick={onAddClick} style={{ marginTop: '8px' }}>
                    Add Transaction
                  </Button>
                }
              />
            ) : (
              <div className="transaction-list">
                {filteredTransactions.map((t) => {
                  const catData = state.categories.find((c) => c.name === t.category);
                  const iconColor = catData ? catData.color : 'var(--text-secondary)';
                  const iconName = catData ? catData.icon : 'HelpCircle';

                  return (
                    <div key={t.id} className="transaction-item glass-panel">
                      <div className="transaction-info">
                        <div className="transaction-icon" style={{ backgroundColor: `${iconColor}1a`, color: iconColor }}>
                          <DynamicIcon name={iconName} size={20} />
                        </div>
                        <div className="transaction-details">
                          <h4 className="transaction-title">{t.title}</h4>
                          <div className="transaction-meta">
                            <span style={{ color: iconColor, fontWeight: 600 }}>{t.category}</span>
                            <span>•</span>
                            <span>{t.date}</span>
                            {t.description && (
                              <>
                                <span>•</span>
                                <span className="transaction-desc">{t.description}</span>
                              </>
                            )}
                          </div>
                        </div>
                      </div>
                      <div className="transaction-actions">
                        <span
                          className="transaction-amount"
                          style={{ color: t.type === 'income' ? 'var(--success)' : 'var(--danger)' }}
                        >
                          {formatSignedCurrency(t.amount, currency, t.type)}
                        </span>
                        <div className="transaction-btns">
                          <button
                            type="button"
                            onClick={() => onEditClick(t)}
                            className="icon-btn"
                            aria-label={`Edit ${t.title}`}
                          >
                            <Edit3 size={15} />
                          </button>
                          <button
                            type="button"
                            onClick={() => onDeleteClick(t.id)}
                            className="icon-btn icon-btn-danger"
                            aria-label={`Delete ${t.title}`}
                          >
                            <Trash2 size={15} />
                          </button>
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </Card>
        </div>

        <div style={{ display: 'flex', flexDirection: 'column', gap: '24px' }}>
          <Card>
            <h3 className="section-title">
              <PlusCircle size={18} style={{ color: 'var(--primary)' }} />
              Quick Add Expense
            </h3>
            <form onSubmit={handleQuickAdd} className="quick-add-form">
              <div className="form-field">
                <label className="form-label">Title</label>
                <input
                  type="text"
                  placeholder="e.g. Coffee"
                  value={quickTitle}
                  onChange={(e) => setQuickTitle(e.target.value)}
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
                    value={quickAmount}
                    onChange={(e) => setQuickAmount(e.target.value)}
                    className="glass-input"
                  />
                </div>
                <div className="form-field">
                  <label className="form-label">Category</label>
                  <select
                    value={activeQuickCategory}
                    onChange={(e) => setQuickCategory(e.target.value)}
                    className="glass-input"
                  >
                    {state.categories.filter((c) => c.type === 'expense').map((c) => (
                      <option key={c.id} value={c.name}>{c.name}</option>
                    ))}
                  </select>
                </div>
              </div>
              <Button type="submit" variant="primary" className="w-full">Add Expense</Button>
            </form>
          </Card>

          <Card>
            <h3 className="section-title">Top Expense Categories</h3>
            <div className="category-breakdown">
              {state.categories.filter((c) => c.type === 'expense').map((cat) => {
                const total = monthTransactions
                  .filter((t) => t.type === 'expense' && t.category === cat.name)
                  .reduce((sum, t) => sum + Number(t.amount), 0);
                const percent = totalExpense > 0 ? (total / totalExpense) * 100 : 0;
                if (total === 0) return null;

                return (
                  <div key={cat.id} className="category-breakdown-item">
                    <div className="category-breakdown-header">
                      <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                        <div className="category-dot" style={{ backgroundColor: cat.color }} />
                        <span style={{ fontWeight: 500 }}>{cat.name}</span>
                      </div>
                      <span style={{ color: 'var(--text-secondary)' }}>
                        {formatCurrency(total, currency)} ({percent.toFixed(0)}%)
                      </span>
                    </div>
                    <ProgressBar percent={percent} color={cat.color} height={6} />
                  </div>
                );
              })}
              {totalExpense === 0 && (
                <p className="muted-center">No expense data this month</p>
              )}
            </div>
          </Card>
        </div>
      </div>
    </div>
  );
};

export default Dashboard;
