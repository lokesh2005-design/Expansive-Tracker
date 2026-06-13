import { useState } from 'react';
import { useAppState } from '../context/useAppState';
import { LayoutDashboard, BarChart3, Settings, Menu, X, Landmark, PiggyBank } from 'lucide-react';
import { formatCurrency } from '../utils/currency';
import { filterCurrentMonth } from '../utils/date';

const getInitials = (name) => {
  const parts = name.trim().split(/\s+/);
  if (parts.length >= 2) return `${parts[0][0]}${parts[1][0]}`.toUpperCase();
  return name.slice(0, 2).toUpperCase();
};

const Sidebar = ({ activeTab, setActiveTab }) => {
  const { state } = useAppState();
  const [isOpen, setIsOpen] = useState(false);

  const monthTransactions = filterCurrentMonth(state.transactions);
  const totalIncome = monthTransactions
    .filter((t) => t.type === 'income')
    .reduce((sum, t) => sum + Number(t.amount), 0);
  const totalExpense = monthTransactions
    .filter((t) => t.type === 'expense')
    .reduce((sum, t) => sum + Number(t.amount), 0);
  const balance = totalIncome - totalExpense;

  const userName = state.settings.userName || 'User';
  const initials = getInitials(userName);

  const menuItems = [
    { id: 'dashboard', name: 'Dashboard', icon: LayoutDashboard },
    { id: 'analytics', name: 'Analytics', icon: BarChart3 },
    { id: 'budget', name: 'Budgets & Goals', icon: PiggyBank },
    { id: 'settings', name: 'Settings', icon: Settings },
  ];

  return (
    <>
      <div className="mobile-header glass-panel">
        <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
          <Landmark size={24} style={{ color: 'var(--primary)' }} />
          <span className="brand-logo">
            Expense<span className="brand-logo-accent">Tracker</span>
          </span>
        </div>
        <button
          type="button"
          onClick={() => setIsOpen(!isOpen)}
          className="mobile-menu-btn"
          aria-label={isOpen ? 'Close menu' : 'Open menu'}
          aria-expanded={isOpen}
        >
          {isOpen ? <X size={24} /> : <Menu size={24} />}
        </button>
      </div>

      <div
        className="sidebar-overlay"
        style={{ display: isOpen ? 'block' : 'none' }}
        onClick={() => setIsOpen(false)}
        aria-hidden="true"
      />

      <nav className={`sidebar glass-panel ${isOpen ? 'open' : ''}`} aria-label="Main navigation">
        <div style={{ display: 'flex', alignItems: 'center', gap: '12px', marginBottom: '36px' }}>
          <div className="sidebar-logo-icon">
            <Landmark size={24} />
          </div>
          <span className="brand-logo">
            Expense<span className="brand-logo-accent">Tracker</span>
          </span>
        </div>

        <div className="sidebar-profile glass-panel">
          <div style={{ display: 'flex', alignItems: 'center', gap: '12px', marginBottom: '12px' }}>
            <div className="sidebar-avatar">{initials}</div>
            <div>
              <div style={{ fontSize: '0.9rem', fontWeight: 600, color: 'var(--text-primary)' }}>{userName}</div>
              <div style={{ fontSize: '0.75rem', color: 'var(--text-secondary)' }}>This month</div>
            </div>
          </div>
          <div className="sidebar-balance-row">
            <span style={{ fontSize: '0.75rem', color: 'var(--text-secondary)' }}>Net Balance</span>
            <span
              style={{
                fontSize: '0.9rem',
                fontWeight: 700,
                color: balance >= 0 ? 'var(--success)' : 'var(--danger)',
              }}
            >
              {formatCurrency(balance, state.settings.currency)}
            </span>
          </div>
        </div>

        <div style={{ display: 'flex', flexDirection: 'column', gap: '8px', flex: 1 }}>
          {menuItems.map((item) => {
            const Icon = item.icon;
            const isActive = activeTab === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => {
                  setActiveTab(item.id);
                  setIsOpen(false);
                }}
                className={`nav-item ${isActive ? 'nav-item-active' : ''}`}
                aria-current={isActive ? 'page' : undefined}
              >
                <Icon size={20} />
                <span>{item.name}</span>
              </button>
            );
          })}
        </div>

        <div className="sidebar-footer">ExpenseTracker v1.0.0</div>
      </nav>
    </>
  );
};

export default Sidebar;
