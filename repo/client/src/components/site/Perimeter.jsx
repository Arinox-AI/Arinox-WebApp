/* Perimeter bracket: four corner marks around the children — the
   "inside the perimeter" motif of the industry pages. Pure CSS. */
export function Perimeter({ children, tone = 'ember', className = '' }) {
  const c = tone === 'ember' ? 'border-ember' : tone === 'light' ? 'border-white/40' : 'border-ink/40';
  const corner = `pointer-events-none absolute h-3.5 w-3.5 ${c}`;
  return (
    <div className={`relative ${className}`}>
      <span aria-hidden className={`${corner} -left-px -top-px border-l-2 border-t-2`} />
      <span aria-hidden className={`${corner} -right-px -top-px border-r-2 border-t-2`} />
      <span aria-hidden className={`${corner} -bottom-px -left-px border-b-2 border-l-2`} />
      <span aria-hidden className={`${corner} -bottom-px -right-px border-b-2 border-r-2`} />
      {children}
    </div>
  );
}
