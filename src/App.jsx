import { useState, useEffect, lazy, Suspense } from 'react';
import { StateProvider } from './context/StateContext';
import { useAppState } from './context/useAppState';
import Sidebar from './components/Sidebar';
import Toasts from './components/Toasts';
import TransactionModal from './components/TransactionModal';
import ConfirmDialog from './components/ConfirmDialog';
import Onboarding from './components/Onboarding';

import Dashboard from './pages/Dashboard';
import Budget from './pages/Budget';
import Settings from './pages/Settings';

const Analytics = lazy(() => import('./pages/Analytics'));

const PageLoader = () => (
  <div className="page-loading" role="status" aria-live="polite">Loading…</div>
);

const MainLayout = () => {
  const { state, dispatch } = useAppState();
  const [activeTab, setActiveTab] = useState('dashboard');
  const [isTransactionOpen, setIsTransactionOpen] = useState(false);
  const [editingTransaction, setEditingTransaction] = useState(null);
  const [deleteTransactionId, setDeleteTransactionId] = useState(null);
  const [showOnboarding, setShowOnboarding] = useState(
    () => !localStorage.getItem('expensetracker_onboarded')
  );

  useEffect(() => {
    document.documentElement.setAttribute('data-theme', state.settings.theme || 'dark');
  }, [state.settings.theme]);

  const handleEditClick = (transaction) => {
    setEditingTransaction(transaction);
    setIsTransactionOpen(true);
  };

  const handleAddClick = () => {
    setEditingTransaction(null);
    setIsTransactionOpen(true);
  };

  const handleConfirmDelete = () => {
    if (deleteTransactionId) {
      dispatch({ type: 'DELETE_TRANSACTION', payload: deleteTransactionId });
      setDeleteTransactionId(null);
    }
  };

  const renderActivePage = () => {
    switch (activeTab) {
      case 'analytics':
        return (
          <Suspense fallback={<PageLoader />}>
            <Analytics />
          </Suspense>
        );
      case 'budget':
        return <Budget />;
      case 'settings':
        return <Settings />;
      default:
        return (
          <Dashboard
            onAddClick={handleAddClick}
            onEditClick={handleEditClick}
            onDeleteClick={setDeleteTransactionId}
          />
        );
    }
  };

  return (
    <div style={{ display: 'flex', minHeight: '100vh', width: '100vw' }}>
      <Sidebar activeTab={activeTab} setActiveTab={setActiveTab} />

      <main
        style={{
          flex: 1,
          marginLeft: '280px',
          padding: '36px 48px',
          transition: 'margin-left var(--transition-normal)',
          minWidth: 0,
        }}
        className="main-content"
      >
        <div key={activeTab} className="page-enter">
          {renderActivePage()}
        </div>
      </main>

      <Toasts />

      <TransactionModal
        isOpen={isTransactionOpen}
        onClose={() => {
          setIsTransactionOpen(false);
          setEditingTransaction(null);
        }}
        editingTransaction={editingTransaction}
      />

      <ConfirmDialog
        isOpen={!!deleteTransactionId}
        title="Delete Transaction?"
        message="Are you sure you want to remove this record? This action is permanent and cannot be undone."
        onConfirm={handleConfirmDelete}
        onCancel={() => setDeleteTransactionId(null)}
      />

      {showOnboarding && <Onboarding onComplete={() => setShowOnboarding(false)} />}

      <style>{`
        @media (max-width: 1024px) {
          .main-content {
            margin-left: 240px !important;
            padding: 30px 24px !important;
          }
        }
        @media (max-width: 768px) {
          .main-content {
            margin-left: 0 !important;
            padding: 24px 16px !important;
            margin-top: 64px;
          }
        }
      `}</style>
    </div>
  );
};

const App = () => (
  <StateProvider>
    <MainLayout />
  </StateProvider>
);

export default App;
