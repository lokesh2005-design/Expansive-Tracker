const ProgressBar = ({
  percent,
  color,
  height = 8,
  className = '',
  gradient = false,
  overBudget = false,
}) => {
  const width = Math.min(Math.max(percent, 0), 100);
  const barStyle = {
    width: `${width}%`,
    height: '100%',
    borderRadius: height / 2,
    transition: 'width 0.5s ease-out',
    background: overBudget
      ? 'var(--danger)'
      : gradient
        ? 'linear-gradient(90deg, var(--primary), #a855f7)'
        : color || 'var(--primary)',
  };

  return (
    <div
      className={`progress-bar-track ${className}`}
      style={{ height, borderRadius: height / 2 }}
    >
      <div className="progress-bar-fill" style={barStyle} />
    </div>
  );
};

export default ProgressBar;
