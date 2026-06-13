const EmptyState = ({ icon, title, description, action }) => (
  <div className="empty-state">
    {icon && <div className="empty-state-icon">{icon}</div>}
    <h4 className="empty-state-title">{title}</h4>
    {description && <p className="empty-state-desc">{description}</p>}
    {action}
  </div>
);

export default EmptyState;
