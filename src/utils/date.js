export const isCurrentMonth = (dateStr) => {
  const d = new Date(dateStr);
  const now = new Date();
  return d.getMonth() === now.getMonth() && d.getFullYear() === now.getFullYear();
};

export const filterCurrentMonth = (transactions) =>
  transactions.filter((t) => isCurrentMonth(t.date));

export const getTodayString = () => new Date().toISOString().split('T')[0];

export const getMonthName = () =>
  new Date().toLocaleString('default', { month: 'long', year: 'numeric' });
