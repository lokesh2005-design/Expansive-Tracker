import { useAppState } from '../context/useAppState';
import {
  PieChart, Pie, Cell, ResponsiveContainer, BarChart, Bar,
  XAxis, YAxis, Tooltip, Legend, AreaChart, Area,
} from 'recharts';
import { TrendingUp, Award, DollarSign } from 'lucide-react';
import PageHeader from '../components/ui/PageHeader';
import Card from '../components/ui/Card';
import KpiCard from '../components/ui/KpiCard';
import EmptyState from '../components/ui/EmptyState';
import { formatCurrency } from '../utils/currency';
import { filterCurrentMonth, getMonthName } from '../utils/date';

const ChartTooltip = ({ active, payload, label, currency }) => {
  if (!active || !payload?.length) return null;
  return (
    <div className="chart-tooltip">
      <p className="chart-tooltip-label">{label}</p>
      {payload.map((entry) => (
        <p key={entry.name} style={{ color: entry.color }}>
          {entry.name}: {formatCurrency(entry.value, currency)}
        </p>
      ))}
    </div>
  );
};

const Analytics = () => {
  const { state } = useAppState();
  const currency = state.settings.currency;
  const monthTransactions = filterCurrentMonth(state.transactions);

  const expenseCategories = state.categories.filter((c) => c.type === 'expense');
  const pieData = expenseCategories
    .map((cat) => {
      const total = monthTransactions
        .filter((t) => t.type === 'expense' && t.category === cat.name)
        .reduce((sum, t) => sum + Number(t.amount), 0);
      return { name: cat.name, value: total, color: cat.color };
    })
    .filter((d) => d.value > 0);

  const uniqueDates = [...new Set(monthTransactions.map((t) => t.date))]
    .sort((a, b) => new Date(a) - new Date(b))
    .slice(-7);

  const barData = uniqueDates.map((date) => ({
    date,
    Income: monthTransactions
      .filter((t) => t.type === 'income' && t.date === date)
      .reduce((sum, t) => sum + Number(t.amount), 0),
    Expense: monthTransactions
      .filter((t) => t.type === 'expense' && t.date === date)
      .reduce((sum, t) => sum + Number(t.amount), 0),
  }));

  const sortedTransactions = [...monthTransactions].sort(
    (a, b) => new Date(a.date) - new Date(b.date)
  );
  const balanceTrendData = sortedTransactions.reduce((acc, t) => {
    const prev = acc.length > 0 ? acc[acc.length - 1].Balance : 0;
    const next = t.type === 'income' ? prev + t.amount : prev - t.amount;
    acc.push({ date: t.date, Balance: next });
    return acc;
  }, []);

  const totalIncome = monthTransactions
    .filter((t) => t.type === 'income')
    .reduce((sum, t) => sum + Number(t.amount), 0);
  const totalExpense = monthTransactions
    .filter((t) => t.type === 'expense')
    .reduce((sum, t) => sum + Number(t.amount), 0);
  const balance = totalIncome - totalExpense;
  const topExpense = pieData.length > 0 ? [...pieData].sort((a, b) => b.value - a.value)[0] : null;

  const hasData = monthTransactions.length > 0;

  return (
    <div className="page-container">
      <PageHeader
        title="Financial Analytics"
        subtitle={`Deep dive into your ${getMonthName()} income and spending.`}
      />

      {!hasData ? (
        <EmptyState
          icon={<TrendingUp size={32} />}
          title="No Data Yet"
          description="Add transactions to see charts and insights for this month."
        />
      ) : (
        <>
          <div className="kpi-grid">
            <KpiCard
              label="Net Savings Flow"
              value={formatCurrency(balance, currency)}
              valueColor={balance >= 0 ? 'var(--success)' : 'var(--danger)'}
              icon={
                <div style={{ background: 'rgba(99, 102, 241, 0.15)', color: 'var(--primary)' }}>
                  <TrendingUp size={24} />
                </div>
              }
            />
            <KpiCard
              label="Top Expense Category"
              value={topExpense ? topExpense.name : 'N/A'}
              icon={
                <div style={{ background: 'rgba(239, 68, 68, 0.15)', color: 'var(--danger)' }}>
                  <Award size={24} />
                </div>
              }
            />
            <KpiCard
              label="Total Income Stream"
              value={formatCurrency(totalIncome, currency)}
              valueColor="var(--success)"
              icon={
                <div style={{ background: 'rgba(16, 185, 129, 0.15)', color: 'var(--success)' }}>
                  <DollarSign size={24} />
                </div>
              }
            />
          </div>

          <div className="charts-main-grid">
            <Card className="chart-card">
              <h3 className="section-title">Income vs Expense Flow</h3>
              {barData.length === 0 ? (
                <div className="chart-empty">Not enough activity to map trends.</div>
              ) : (
                <div className="chart-area">
                  <ResponsiveContainer width="100%" height="100%">
                    <BarChart data={barData} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
                      <XAxis dataKey="date" stroke="var(--text-muted)" fontSize={11} tickLine={false} />
                      <YAxis stroke="var(--text-muted)" fontSize={11} tickLine={false} />
                      <Tooltip content={<ChartTooltip currency={currency} />} />
                      <Legend verticalAlign="top" height={36} iconType="circle" />
                      <Bar dataKey="Income" fill="var(--chart-income)" radius={[4, 4, 0, 0]} />
                      <Bar dataKey="Expense" fill="var(--chart-expense)" radius={[4, 4, 0, 0]} />
                    </BarChart>
                  </ResponsiveContainer>
                </div>
              )}
            </Card>

            <Card className="chart-card">
              <h3 className="section-title">Expense Categorization</h3>
              {pieData.length === 0 ? (
                <div className="chart-empty">No expenses recorded this month.</div>
              ) : (
                <>
                  <div className="chart-area chart-area-sm">
                    <ResponsiveContainer width="100%" height="100%">
                      <PieChart>
                        <Pie
                          data={pieData}
                          cx="50%"
                          cy="50%"
                          innerRadius={55}
                          outerRadius={75}
                          paddingAngle={4}
                          dataKey="value"
                        >
                          {pieData.map((entry, index) => (
                            <Cell key={`cell-${index}`} fill={entry.color} />
                          ))}
                        </Pie>
                        <Tooltip
                          formatter={(val) => formatCurrency(val, currency)}
                          contentStyle={{
                            background: 'var(--bg-glass)',
                            borderColor: 'var(--border-glass)',
                            borderRadius: '12px',
                            color: 'var(--text-primary)',
                          }}
                        />
                      </PieChart>
                    </ResponsiveContainer>
                  </div>
                  <div className="pie-legend">
                    {pieData.map((entry, i) => (
                      <div key={i} className="pie-legend-item">
                        <span className="category-dot" style={{ backgroundColor: entry.color }} />
                        <span style={{ color: 'var(--text-secondary)' }}>{entry.name}</span>
                      </div>
                    ))}
                  </div>
                </>
              )}
            </Card>
          </div>

          <Card className="chart-card">
            <h3 className="section-title">Balance Progression Trend</h3>
            {balanceTrendData.length === 0 ? (
              <div className="chart-empty">Not enough data to calculate trend.</div>
            ) : (
              <div className="chart-area">
                <ResponsiveContainer width="100%" height="100%">
                  <AreaChart data={balanceTrendData} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
                    <defs>
                      <linearGradient id="colorBalance" x1="0" y1="0" x2="0" y2="1">
                        <stop offset="5%" stopColor="var(--chart-balance)" stopOpacity={0.3} />
                        <stop offset="95%" stopColor="var(--chart-balance)" stopOpacity={0} />
                      </linearGradient>
                    </defs>
                    <XAxis dataKey="date" stroke="var(--text-muted)" fontSize={11} tickLine={false} />
                    <YAxis stroke="var(--text-muted)" fontSize={11} tickLine={false} />
                    <Tooltip content={<ChartTooltip currency={currency} />} />
                    <Area
                      type="monotone"
                      dataKey="Balance"
                      stroke="var(--chart-balance)"
                      strokeWidth={2.5}
                      fillOpacity={1}
                      fill="url(#colorBalance)"
                    />
                  </AreaChart>
                </ResponsiveContainer>
              </div>
            )}
          </Card>
        </>
      )}
    </div>
  );
};

export default Analytics;
