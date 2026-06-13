import { useAppState } from '../context/useAppState';
import { X, CheckCircle, AlertTriangle, Info } from 'lucide-react';

const Toasts = () => {
  const { state, dispatch } = useAppState();

  const handleClose = (id) => {
    dispatch({ type: 'REMOVE_TOAST', payload: id });
  };

  if (!state.toasts || state.toasts.length === 0) return null;

  return (
    <div style={{
      position: 'fixed',
      bottom: '24px',
      right: '24px',
      zIndex: 9999,
      display: 'flex',
      flexDirection: 'column',
      gap: '12px',
      maxWidth: '380px',
      width: 'calc(100% - 48px)'
    }}>
      {state.toasts.map((toast) => {
        let Icon = Info;
        let colorClass = 'var(--primary)';

        if (toast.type === 'success') {
          Icon = CheckCircle;
          colorClass = 'var(--success)';
        } else if (toast.type === 'error') {
          Icon = AlertTriangle;
          colorClass = 'var(--danger)';
        }

        return (
          <div
            key={toast.id}
            className="glass-panel animate-scale-in"
            style={{
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'space-between',
              padding: '12px 16px',
              borderLeft: `4px solid ${colorClass}`,
              background: 'var(--bg-glass)',
              gap: '12px'
            }}
          >
            <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
              <Icon size={18} style={{ color: colorClass }} />
              <span style={{ fontSize: '0.9rem', fontWeight: 500, color: 'var(--text-primary)' }}>
                {toast.message}
              </span>
            </div>
            <button
              onClick={() => handleClose(toast.id)}
              style={{
                background: 'none',
                border: 'none',
                cursor: 'pointer',
                color: 'var(--text-secondary)',
                display: 'flex',
                padding: '4px',
                borderRadius: '50%',
                transition: 'background 0.2s'
              }}
              onMouseEnter={(e) => e.target.style.background = 'rgba(255,255,255,0.05)'}
              onMouseLeave={(e) => e.target.style.background = 'none'}
            >
              <X size={14} />
            </button>
          </div>
        );
      })}
    </div>
  );
};

export default Toasts;
