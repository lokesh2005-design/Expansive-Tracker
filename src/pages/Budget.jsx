import { useState } from 'react';
import { useAppState } from '../context/useAppState';
import { Target, Settings2, AlertTriangle } from 'lucide-react';
import PageHeader from '../components/ui/PageHeader';
import Card from '../components/ui/Card';
import Button from '../components/ui/Button';
import ProgressBar from '../components/ui/ProgressBar';
import { formatCurrency } from '../utils/currency';
import { filterCurrentMonth, getMonthName } from '../utils/date';

const Budget = () => {
  const { state, dispatch, addToast } = useAppState();
  const currency = state.settings.currency;

  const [monthlyLimit, setMonthlyLimit] = useState(state.budget.monthlyLimit.toString());
  const [categoryLimits, setCategoryLimits] = useState({ ...state.budget.categoryLimits });

  const monthTransactions = filterCurrentMonth(state.transactions);
  const totalExpense = monthTransactions
    .filter((t) => t.type === 'expense')
    .reduce((sum, t) => sum + Number(t.amount), 0);

  const budgetPercent = (totalExpense / state.budget.monthlyLimit) * 100;
  const overBudget = totalExpense > state.budget.monthlyLimit;
  const expenseCategories = state.categories.filter((c) => c.type === 'expense');

  const handleSaveBudget = (e) => {
    e.preventDefault();
    if (!monthlyLimit || Number(monthlyLimit) <= 0) {
      addToast('Please enter a valid monthly limit', 'error');
      return;
    }
    dispatch({
      type: 'UPDATE_BUDGET',
      payload: { monthlyLimit: parseFloat(monthlyLimit), categoryLimits },
    });
    addToast('Budgets and limits updated successfully!');
  };

  const handleCategoryLimitChange = (catName, value) => {
    setCategoryLimits({
      ...categoryLimits,
      [catName]: value === '' ? 0 : parseFloat(value),
    });
  };

  return (
    <div className="page-container">
      <PageHeader
        title="Budget & Savings Goals"
        subtitle={`Establish limits and track spending for ${getMonthName()}.`}
      />

      <div className="budget-grid">
        <div style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
          <Card>
            <h3 className="section-title">
              <Target size={20} style={{ color: 'var(--primary)' }} />
              Overall Budget Status
            </h3>

            <div style={{ display: 'flex', flexDirection: 'column', gap: '24px' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-end' }}>
                <div>
                  <span className="form-label">Spent this month</span>
                  <h2
                    style={{
                      fontSize: 'var(--text-3xl)',
                      fontWeight: 800,
                      color: overBudget ? 'var(--danger)' : 'var(--text-primary)',
                      marginTop: '4px',
                    }}
                  >
                    {formatCurrency(totalExpense, currency)}
                  </h2>
                </div>
                <div style={{ textAlign: 'right' }}>
                  <span className="form-label">Budget goal limit</span>
                  <h3 style={{ fontSize: '1.3rem', fontWeight: 700, color: 'var(--text-secondary)', marginTop: '4px' }}>
                    {formatCurrency(state.budget.monthlyLimit, currency)}
                  </h3>
                </div>
              </div>

              <div>
                <ProgressBar percent={budgetPercent} gradient overBudget={overBudget} height={12} />
                <div className="progress-labels">
                  <span>{budgetPercent.toFixed(0)}% Used</span>
                  <span>
                    {overBudget
                      ? `Exceeded by ${formatCurrency(totalExpense - state.budget.monthlyLimit, currency)}`
                      : `${formatCurrency(state.budget.monthlyLimit - totalExpense, currency)} remaining`}
                  </span>
                </div>
              </div>

              {overBudget && (
                <div className="alert-banner">
                  <AlertTriangle size={20} />
                  <span>
                    <strong>Warning:</strong> You have exceeded your monthly spending limit.
                  </span>
                </div>
              )}
            </div>
          </Card>

          <Card>
            <h3 className="section-title">Category Budgets</h3>
            <div className="category-breakdown">
              {expenseCategories.map((cat) => {
                const limit = state.budget.categoryLimits[cat.name] || 0;
                const spent = monthTransactions
                  .filter((t) => t.type === 'expense' && t.category === cat.name)
                  .reduce((sum, t) => sum + Number(t.amount), 0);

                if (limit === 0 && spent === 0) return null;

                const percent = limit > 0 ? (spent / limit) * 100 : 0;
                const catOver = spent > limit && limit > 0;

                return (
                  <div key={cat.id} className="category-breakdown-item">
                    <div className="category-breakdown-header">
                      <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                        <div className="category-dot" style={{ backgroundColor: cat.color, width: 10, height: 10 }} />
                        <span style={{ fontWeight: 600 }}>{cat.name}</span>
                      </div>
                      <span style={{ color: 'var(--text-secondary)' }}>
                        {formatCurrency(spent, currency)} / {limit > 0 ? formatCurrency(limit, currency) : 'No Limit'}
                      </span>
                    </div>
                    {limit > 0 && (
                      <>
                        <ProgressBar percent={percent} color={catOver ? 'var(--danger)' : cat.color} height={8} overBudget={catOver} />
                        <div className="progress-labels-sm">
                          <span>{percent.toFixed(0)}% Used</span>
                          {catOver && <span style={{ color: 'var(--danger)' }}>Over Budget</span>}
                        </div>
                      </>
                    )}
                  </div>
                );
              })}
            </div>
          </Card>
        </div>

        <Card>
          <h3 className="section-title">
            <Settings2 size={20} style={{ color: 'var(--primary)' }} />
            Configure Limits
          </h3>
          <form onSubmit={handleSaveBudget} className="quick-add-form">
            <div className="form-field">
              <label className="form-label">Overall Monthly Budget</label>
              <input
                type="number"
                value={monthlyLimit}
                onChange={(e) => setMonthlyLimit(e.target.value)}
                className="glass-input"
                placeholder="e.g. 2000"
              />
            </div>

            <div className="form-divider">
              <h4 className="form-section-title">Category Specific Budgets</h4>
              <div className="category-limit-list">
                {expenseCategories.map((cat) => (
                  <div key={cat.id} className="category-limit-row">
                    <div style={{ display: 'flex', alignItems: 'center', gap: '8px', flex: 1 }}>
                      <div className="category-dot" style={{ backgroundColor: cat.color }} />
                      <span style={{ fontSize: 'var(--text-sm)' }}>{cat.name}</span>
                    </div>
                    <input
                      type="number"
                      value={categoryLimits[cat.name] || ''}
                      onChange={(e) => handleCategoryLimitChange(cat.name, e.target.value)}
                      className="glass-input category-limit-input"
                      placeholder="No Limit"
                    />
                  </div>
                ))}
              </div>
            </div>

            <Button type="submit" variant="primary" className="w-full">Apply Limits</Button>
          </form>
        </Card>
      </div>
    </div>
  );
};

export default Budget;
