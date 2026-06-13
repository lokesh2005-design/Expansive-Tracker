const variants = {
  primary: 'btn btn-primary',
  danger: 'btn btn-danger',
  ghost: 'btn btn-ghost',
  outline: 'btn btn-outline',
};

const Button = ({
  children,
  variant = 'primary',
  className = '',
  icon,
  type = 'button',
  ...props
}) => (
  <button type={type} className={`${variants[variant] || variants.primary} ${className}`} {...props}>
    {icon}
    {children}
  </button>
);

export default Button;
