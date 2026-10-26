/** Botón reutilizable: aplica variante Bootstrap, tamaño y texto recibidos por props. */
export default function Button({ variant = 'primary', size, type = 'button', className = '', children, ...rest }) {
  const classes = ['btn', `btn-${variant}`, size ? `btn-${size}` : '', 'fw-bold', className].filter(Boolean).join(' ');
  return (
    <button type={type} className={classes} {...rest}>
      {children}
    </button>
  );
}
