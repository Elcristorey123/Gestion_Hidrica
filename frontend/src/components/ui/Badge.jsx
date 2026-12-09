const COLORES = {
  verde: 'bg-emerald-100 text-emerald-800',
  azul: 'bg-sky-100 text-sky-800',
  ambar: 'bg-amber-100 text-amber-800',
  rojo: 'bg-red-100 text-red-800',
  gris: 'bg-slate-100 text-slate-700',
}

export default function Badge({ color = 'gris', children }) {
  return (
    <span className={`inline-flex rounded-full px-2.5 py-0.5 text-xs font-semibold ${COLORES[color] ?? COLORES.gris}`}>
      {children}
    </span>
  )
}