import heroImage from '../assets/hero.png';
import Button from './ui/Button';
import { Plus } from 'lucide-react';
import { getMonthName } from '../utils/date';

const HeroBanner = ({ onAddClick }) => (
  <div className="hero-banner">
    <img src={heroImage} alt="" className="hero-banner-img" />
    <div className="hero-banner-overlay" />
    <div className="hero-banner-content">
      <div>
        <span className="hero-banner-badge">{getMonthName()}</span>
        <h2 className="hero-banner-title">Welcome to ExpenseTracker</h2>
        <p className="hero-banner-subtitle">
          Track spending, set budgets, and master your personal finances — all in one place.
        </p>
      </div>
      <Button variant="primary" onClick={onAddClick} icon={<Plus size={18} />}>
        Add Transaction
      </Button>
    </div>
  </div>
);

export default HeroBanner;
