import { useReducer, useEffect } from 'react';
import { StateContext } from './context';

const defaultCategories = [
  { id: '1', name: 'Food', icon: 'Utensils', color: '#FF6B6B', type: 'expense' },
  { id: '2', name: 'Shopping', icon: 'ShoppingBag', color: '#4DABF7', type: 'expense' },
  { id: '3', name: 'Travel', icon: 'Car', color: '#339AF0', type: 'expense' },
  { id: '4', name: 'Entertainment', icon: 'Film', color: '#CC5DE8', type: 'expense' },
  { id: '5', name: 'Bills', icon: 'FileText', color: '#FF922B', type: 'expense' },
  { id: '6', name: 'Salary', icon: 'Briefcase', color: '#20C997', type: 'income' },
  { id: '7', name: 'Investment', icon: 'TrendingUp', color: '#51CF66', type: 'income' },
  { id: '8', name: 'Other', icon: 'HelpCircle', color: '#868E96', type: 'expense' }
];

const initialDemoState = {
  transactions: [
    { id: 'demo-1', title: 'Monthly Salary', amount: 5000, type: 'income', category: 'Salary', date: '2026-06-01', description: 'Primary job salary' },
    { id: 'demo-2', title: 'Grocery Shopping', amount: 124.50, type: 'expense', category: 'Food', date: '2026-06-03', description: 'Weekly groceries' },
    { id: 'demo-3', title: 'Netflix Subscription', amount: 15.99, type: 'expense', category: 'Entertainment', date: '2026-06-05', description: 'Standard Plan' },
    { id: 'demo-4', title: 'Electric Bill', amount: 85.00, type: 'expense', category: 'Bills', date: '2026-06-08', description: 'Power usage' },
    { id: 'demo-5', title: 'Stock Dividend', amount: 250.00, type: 'income', category: 'Investment', date: '2026-06-10', description: 'Quarterly payout' },
    { id: 'demo-6', title: 'Gas Fill Up', amount: 45.00, type: 'expense', category: 'Travel', date: '2026-06-11', description: 'Commute fuel' }
  ],
  categories: defaultCategories,
  budget: {
    monthlyLimit: 2000,
    categoryLimits: {
      Food: 400,
      Shopping: 300,
      Travel: 200,
      Entertainment: 150,
      Bills: 500
    }
  },
  settings: {
    currency: 'USD',
    theme: 'dark',
    userName: 'User',
  },
  toasts: []
};

const stateReducer = (state, action) => {
  switch (action.type) {
    case 'ADD_TRANSACTION': {
      const newTransactions = [action.payload, ...state.transactions];
      return { ...state, transactions: newTransactions };
    }
    case 'EDIT_TRANSACTION': {
      const newTransactions = state.transactions.map((t) =>
        t.id === action.payload.id ? action.payload : t
      );
      return { ...state, transactions: newTransactions };
    }
    case 'DELETE_TRANSACTION': {
      const newTransactions = state.transactions.filter((t) => t.id !== action.payload);
      return { ...state, transactions: newTransactions };
    }
    case 'ADD_CATEGORY': {
      return { ...state, categories: [...state.categories, action.payload] };
    }
    case 'DELETE_CATEGORY': {
      return { ...state, categories: state.categories.filter((c) => c.name !== action.payload) };
    }
    case 'UPDATE_BUDGET': {
      return { ...state, budget: { ...state.budget, ...action.payload } };
    }
    case 'UPDATE_SETTINGS': {
      return { ...state, settings: { ...state.settings, ...action.payload } };
    }
    case 'ADD_TOAST': {
      return { ...state, toasts: [...state.toasts, action.payload] };
    }
    case 'REMOVE_TOAST': {
      return { ...state, toasts: state.toasts.filter((t) => t.id !== action.payload) };
    }
    case 'IMPORT_DATA': {
      return {
        ...state,
        transactions: action.payload.transactions || state.transactions,
        budget: action.payload.budget || state.budget,
        settings: action.payload.settings || state.settings,
        categories: action.payload.categories || state.categories
      };
    }
    default:
      return state;
  }
};

const loadPersistedState = () => {
  const local = localStorage.getItem('expensetracker_state') || localStorage.getItem('expenseflow_state');
  if (local) {
    try {
      const parsed = JSON.parse(local);
      return {
        ...initialDemoState,
        ...parsed,
        settings: { ...initialDemoState.settings, ...parsed.settings },
        toasts: [],
      };
    } catch {
      return initialDemoState;
    }
  }
  return initialDemoState;
};

export const StateProvider = ({ children }) => {
  const [state, dispatch] = useReducer(stateReducer, null, loadPersistedState);

  useEffect(() => {
    if (state) {
      localStorage.setItem('expensetracker_state', JSON.stringify({
        transactions: state.transactions,
        categories: state.categories,
        budget: state.budget,
        settings: state.settings,
      }));
    }
  }, [state?.transactions, state?.categories, state?.budget, state?.settings]);

  // Toast Helpers
  const addToast = (message, type = 'success') => {
    const id = Date.now().toString();
    dispatch({ type: 'ADD_TOAST', payload: { id, message, type } });
    setTimeout(() => {
      dispatch({ type: 'REMOVE_TOAST', payload: id });
    }, 4000);
  };

  if (!state) return null;

  return (
    <StateContext.Provider value={{ state, dispatch, addToast }}>
      {children}
    </StateContext.Provider>
  );
};

