const clp = new Intl.NumberFormat('es-CL', { style: 'currency', currency: 'CLP', minimumFractionDigits: 0, maximumFractionDigits: 2 });

export const formatCLP = (amount) => clp.format(Number(amount) || 0);

export const formatRequests = (requests) =>
  requests == null ? 'Ilimitadas' : `${new Intl.NumberFormat('es-CL').format(requests)} req`;

export const formatDate = (iso) =>
  new Date(iso).toLocaleString('es-CL', { dateStyle: 'medium', timeStyle: 'short' });

/** Los precios de BeatBase incluyen IVA (19 %). */
export const splitIVA = (total) => {
  const neto = Math.round(total / 1.19);
  return { neto, iva: total - neto, total };
};
