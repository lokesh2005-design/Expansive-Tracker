const KpiCard = ({
  label,
  value,
  subtitle,
  icon,
  gradientClass = '',
  valueColor,
  badge,
  children,
}) => (
  <div className={`glass-panel kpi-card ${gradientClass}`}>
    <div className="kpi-card-header">
      <span className="kpi-card-label">{label}</span>
      {icon && <div className="kpi-card-icon">{icon}</div>}
      {badge}
    </div>
    {value && (
      <h2 className="kpi-card-value" style={valueColor ? { color: valueColor } : undefined}>
        {value}
      </h2>
    )}
    {children}
    {subtitle && <span className="kpi-card-subtitle">{subtitle}</span>}
  </div>
);

export default KpiCard;
