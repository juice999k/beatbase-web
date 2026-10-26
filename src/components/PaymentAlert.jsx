/** Solo se muestra cuando status === 'error'. */
export default function PaymentAlert({ status, message }) {
  if (status !== 'error') return null;
  return (
    <div className="alert alert-danger" role="alert">
      <strong>❌ Error en la pasarela de pago.</strong>{' '}
      {message || 'No pudimos procesar tu pago. Inténtalo nuevamente.'}
    </div>
  );
}
