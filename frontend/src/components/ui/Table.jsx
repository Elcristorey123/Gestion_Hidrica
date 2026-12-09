export default function Table({ columnas, filas, cargando, vacio = 'No hay registros.' }) {
  const celdaMensaje = (texto) => (
    <tr>
      <td colSpan={columnas.length} className="px-4 py-8 text-center text-slate-500">{texto}</td>
    </tr>
  )

  return (
    <div className="overflow-x-auto rounded-xl border border-slate-200 bg-white">
      <table className="min-w-full divide-y divide-slate-200 text-sm">
        <thead className="bg-slate-50">
          <tr>
            {columnas.map((c) => (
              <th key={c.key} className="px-4 py-3 text-left font-semibold text-slate-600">{c.header}</th>
            ))}
          </tr>
        </thead>
        <tbody className="divide-y divide-slate-100">
          {cargando
            ? celdaMensaje('Cargando…')
            : filas.length === 0
              ? celdaMensaje(vacio)
              : filas.map((fila) => (
                  <tr key={fila.id} className="hover:bg-slate-50">
                    {columnas.map((c) => (
                      <td key={c.key} className="px-4 py-3 text-slate-700">
                        {c.render ? c.render(fila) : fila[c.key]}
                      </td>
                    ))}
                  </tr>
                ))}
        </tbody>
      </table>
    </div>
  )
}