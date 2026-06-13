import { useState } from 'react';
import { Wallet, BarChart3, PiggyBank, Sparkles } from 'lucide-react';
import Button from './ui/Button';

const STEPS = [
  {
    icon: Wallet,
    title: 'Track Every Transaction',
    description: 'Log income and expenses with categories, dates, and notes. Use quick-add for speed.',
  },
  {
    icon: BarChart3,
    title: 'Visualize Your Finances',
    description: 'Charts show spending patterns, income vs expense trends, and balance progression.',
  },
  {
    icon: PiggyBank,
    title: 'Set Budgets & Goals',
    description: 'Define monthly limits per category and get warnings when you exceed your budget.',
  },
];

const Onboarding = ({ onComplete }) => {
  const [step, setStep] = useState(0);
  const current = STEPS[step];
  const Icon = current.icon;

  const handleNext = () => {
    if (step < STEPS.length - 1) {
      setStep(step + 1);
    } else {
      localStorage.setItem('expensetracker_onboarded', 'true');
      onComplete();
    }
  };

  return (
    <div className="onboarding-overlay" role="dialog" aria-modal="true" aria-label="Welcome tour">
      <div className="glass-panel onboarding-card animate-scale-in">
        <div className="onboarding-icon-wrap">
          <Icon size={32} />
        </div>
        <h3 className="onboarding-title">{current.title}</h3>
        <p className="onboarding-desc">{current.description}</p>

        <div className="onboarding-dots">
          {STEPS.map((_, i) => (
            <span key={i} className={`onboarding-dot ${i === step ? 'active' : ''}`} />
          ))}
        </div>

        <div className="onboarding-actions">
          {step > 0 && (
            <Button variant="ghost" onClick={() => setStep(step - 1)}>
              Back
            </Button>
          )}
          <Button
            variant="primary"
            onClick={handleNext}
            icon={step === STEPS.length - 1 ? <Sparkles size={16} /> : null}
            className="onboarding-next"
          >
            {step === STEPS.length - 1 ? 'Get Started' : 'Next'}
          </Button>
        </div>

        <button
          type="button"
          className="onboarding-skip"
          onClick={() => {
            localStorage.setItem('expensetracker_onboarded', 'true');
            onComplete();
          }}
        >
          Skip tour
        </button>
      </div>
    </div>
  );
};

export default Onboarding;
