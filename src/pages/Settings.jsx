import { useState } from 'react';
import { useAppState } from '../context/useAppState';
import { Download, Upload, Plus, Trash2, Sun, Moon, User } from 'lucide-react';
import PageHeader from '../components/ui/PageHeader';
import Card from '../components/ui/Card';
import Button from '../components/ui/Button';

const iconOptions = [
  'Utensils', 'ShoppingBag', 'Car', 'Film', 'FileText', 'Briefcase',
  'TrendingUp', 'Gift', 'HelpCircle', 'Home', 'Heart', 'HeartPulse', 'Smartphone', 'Coins',
];

const Settings = () => {
  const { state, dispatch, addToast } = useAppState();

  const [newCatName, setNewCatName] = useState('');
  const [newCatColor, setNewCatColor] = useState('#6366f1');
  const [newCatIcon, setNewCatIcon] = useState('HelpCircle');
  const [newCatType, setNewCatType] = useState('expense');
  const [userName, setUserName] = useState(state.settings.userName || 'User');

  const handleThemeToggle = () => {
    const nextTheme = state.settings.theme === 'dark' ? 'light' : 'dark';
    dispatch({ type: 'UPDATE_SETTINGS', payload: { theme: nextTheme } });
    document.documentElement.setAttribute('data-theme', nextTheme);
    addToast(`Theme switched to ${nextTheme} mode`);
  };

  const handleCurrencyChange = (e) => {
    dispatch({ type: 'UPDATE_SETTINGS', payload: { currency: e.target.value } });
    addToast(`Currency switched to ${e.target.value}`);
  };

  const handleSaveProfile = (e) => {
    e.preventDefault();
    if (!userName.trim()) {
      addToast('Name cannot be empty', 'error');
      return;
    }
    dispatch({ type: 'UPDATE_SETTINGS', payload: { userName: userName.trim() } });
    addToast('Profile updated!');
  };

  const handleAddCategory = (e) => {
    e.preventDefault();
    if (!newCatName.trim()) {
      addToast('Category name cannot be empty', 'error');
      return;
    }
    const exists = state.categories.find(
      (c) => c.name.toLowerCase() === newCatName.trim().toLowerCase()
    );
    if (exists) {
      addToast('Category already exists', 'error');
      return;
    }

    dispatch({
      type: 'ADD_CATEGORY',
      payload: {
        id: Date.now().toString(),
        name: newCatName.trim(),
        color: newCatColor,
        icon: newCatIcon,
        type: newCatType,
      },
    });
    addToast('Category added!');
    setNewCatName('');
  };

  const handleDeleteCategory = (name) => {
    dispatch({ type: 'DELETE_CATEGORY', payload: name });
    addToast('Category deleted!');
  };

  const exportToCSV = () => {
    const headers = ['ID', 'Title', 'Amount', 'Type', 'Category', 'Date', 'Description'];
    const rows = state.transactions.map((t) => [
      t.id, t.title, t.amount, t.type, t.category, t.date, t.description || '',
    ]);
    const csvContent =
      'data:text/csv;charset=utf-8,' +
      [headers.join(','), ...rows.map((e) => e.map((val) => `"${String(val).replace(/"/g, '""')}"`).join(','))].join('\n');
    const link = document.createElement('a');
    link.setAttribute('href', encodeURI(csvContent));
    link.setAttribute('download', `ExpenseTracker_Transactions_${new Date().toISOString().split('T')[0]}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    addToast('Transactions CSV exported successfully!');
  };

  const exportBackup = () => {
    const dataStr = 'data:text/json;charset=utf-8,' + encodeURIComponent(JSON.stringify(state));
    const dlAnchorElem = document.createElement('a');
    dlAnchorElem.setAttribute('href', dataStr);
    dlAnchorElem.setAttribute('download', `ExpenseTracker_Backup_${new Date().toISOString().split('T')[0]}.json`);
    dlAnchorElem.click();
    addToast('Settings & transactions backup exported!');
  };

  const handleImportBackup = (e) => {
    const fileReader = new FileReader();
    fileReader.readAsText(e.target.files[0], 'UTF-8');
    fileReader.onload = (event) => {
      try {
        const parsed = JSON.parse(event.target.result);
        if (parsed.transactions && parsed.categories) {
          dispatch({ type: 'IMPORT_DATA', payload: parsed });
          addToast('Backup imported successfully!');
        } else {
          addToast('Invalid backup file format', 'error');
        }
      } catch {
        addToast('Error parsing file', 'error');
      }
    };
  };

  return (
    <div className="page-container">
      <PageHeader
        title="Preferences & Settings"
        subtitle="Configure your profile, display, categories, and data."
      />

      <div className="settings-grid">
        <div style={{ display: 'flex', flexDirection: 'column', gap: '24px' }}>
          <Card>
            <h3 className="section-title">
              <User size={20} style={{ color: 'var(--primary)' }} />
              Profile
            </h3>
            <form onSubmit={handleSaveProfile} className="quick-add-form">
              <div className="form-field">
                <label className="form-label">Display Name</label>
                <input
                  type="text"
                  value={userName}
                  onChange={(e) => setUserName(e.target.value)}
                  className="glass-input"
                  placeholder="Your name"
                />
              </div>
              <Button type="submit" variant="primary">Save Profile</Button>
            </form>
          </Card>

          <Card>
            <h3 className="section-title">UI Preferences</h3>
            <div className="settings-list">
              <div className="settings-row">
                <div>
                  <h4 className="settings-row-title">Visual Theme</h4>
                  <p className="settings-row-desc">Choose light or dark aesthetic mode</p>
                </div>
                <Button variant="outline" onClick={handleThemeToggle}>
                  {state.settings.theme === 'dark' ? (
                    <><Sun size={16} /> Light Mode</>
                  ) : (
                    <><Moon size={16} /> Dark Mode</>
                  )}
                </Button>
              </div>

              <div className="settings-row settings-row-border">
                <div>
                  <h4 className="settings-row-title">Currency Code</h4>
                  <p className="settings-row-desc">Format balance numbers globally</p>
                </div>
                <select
                  value={state.settings.currency}
                  onChange={handleCurrencyChange}
                  className="glass-input settings-select"
                  aria-label="Select currency"
                >
                  <option value="USD">USD ($)</option>
                  <option value="EUR">EUR (€)</option>
                  <option value="INR">INR (₹)</option>
                  <option value="GBP">GBP (£)</option>
                </select>
              </div>
            </div>
          </Card>

          <Card>
            <h3 className="section-title">Data Portability</h3>
            <div className="settings-list">
              <div className="settings-row">
                <div>
                  <h4 className="settings-row-title">CSV Spreadsheet Export</h4>
                  <p className="settings-row-desc">Export transaction records</p>
                </div>
                <Button variant="primary" onClick={exportToCSV}>
                  <Download size={16} /> CSV
                </Button>
              </div>

              <div className="settings-row settings-row-border">
                <div>
                  <h4 className="settings-row-title">JSON State Backup</h4>
                  <p className="settings-row-desc">Export or restore full configuration</p>
                </div>
                <div style={{ display: 'flex', gap: '8px' }}>
                  <Button variant="outline" onClick={exportBackup}>
                    <Download size={14} /> Backup
                  </Button>
                  <label className="btn btn-outline restore-label">
                    <Upload size={14} /> Restore
                    <input type="file" accept=".json" onChange={handleImportBackup} className="hidden-input" aria-label="Import backup file" />
                  </label>
                </div>
              </div>
            </div>
          </Card>
        </div>

        <Card>
          <h3 className="section-title">Category Management</h3>

          <form onSubmit={handleAddCategory} className="quick-add-form" style={{ marginBottom: '24px' }}>
            <div className="form-row">
              <div className="form-field">
                <label className="form-label">Name</label>
                <input
                  type="text"
                  placeholder="Category Name"
                  value={newCatName}
                  onChange={(e) => setNewCatName(e.target.value)}
                  className="glass-input"
                />
              </div>
              <div className="form-field">
                <label className="form-label">Type</label>
                <select
                  value={newCatType}
                  onChange={(e) => setNewCatType(e.target.value)}
                  className="glass-input"
                >
                  <option value="expense">Expense</option>
                  <option value="income">Income</option>
                </select>
              </div>
            </div>

            <div className="form-row">
              <div className="form-field">
                <label className="form-label">Color</label>
                <div style={{ display: 'flex', gap: '8px', alignItems: 'center' }}>
                  <input
                    type="color"
                    value={newCatColor}
                    onChange={(e) => setNewCatColor(e.target.value)}
                    className="color-input"
                    aria-label="Category color"
                  />
                  <span style={{ fontSize: 'var(--text-xs)', color: 'var(--text-secondary)' }}>{newCatColor}</span>
                </div>
              </div>
              <div className="form-field">
                <label className="form-label">Icon</label>
                <select
                  value={newCatIcon}
                  onChange={(e) => setNewCatIcon(e.target.value)}
                  className="glass-input"
                >
                  {iconOptions.map((ico) => (
                    <option key={ico} value={ico}>{ico}</option>
                  ))}
                </select>
              </div>
            </div>

            <Button type="submit" variant="primary" className="w-full">
              <Plus size={16} /> Create Category
            </Button>
          </form>

          <div className="form-divider">
            <h4 className="form-section-title">Active Categories</h4>
            <div className="category-list">
              {state.categories.map((c) => (
                <div key={c.id} className="category-list-item">
                  <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                    <div className="category-dot" style={{ backgroundColor: c.color }} />
                    <span style={{ fontSize: 'var(--text-sm)', fontWeight: 500 }}>{c.name}</span>
                    <span className="category-type-badge">({c.type})</span>
                  </div>
                  {!['1', '2', '3', '4', '5', '6', '7', '8'].includes(c.id) && (
                    <button
                      type="button"
                      onClick={() => handleDeleteCategory(c.name)}
                      className="icon-btn"
                      aria-label={`Delete category ${c.name}`}
                    >
                      <Trash2 size={14} />
                    </button>
                  )}
                </div>
              ))}
            </div>
          </div>
        </Card>
      </div>
    </div>
  );
};

export default Settings;
