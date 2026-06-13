const PageHeader = ({ title, subtitle, action }) => (
  <div className="page-header">
    <div>
      <h2 className="page-title">{title}</h2>
      {subtitle && <p className="page-subtitle">{subtitle}</p>}
    </div>
    {action}
  </div>
);

export default PageHeader;
