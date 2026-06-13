const Card = ({ children, className = '', interactive = false, padding = '24px', ...props }) => (
  <div
    className={`glass-panel ${interactive ? 'glass-panel-interactive' : ''} ${className}`}
    style={{ padding }}
    {...props}
  >
    {children}
  </div>
);

export default Card;
