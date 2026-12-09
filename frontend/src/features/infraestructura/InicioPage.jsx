import { useEffect, useState } from 'react'
import { apiUsuarios } from '../../api/client'
import { useAuth } from '../../context/AuthContext'

export default function InicioPage() {
  const { usuario } = useAuth()
  const esAdmin = usuario.rol === 'ADMIN'
  const [totales, setTotales] = useState({})

  useEffect(() => {
    const recursos = ['canales', 'parcelas', ...(esAdmin ? ['regantes'] : [])]
    Promise.all(recursos.map((r) => apiUsuarios.get(`/${r}/`).then((res) => [r, res.data.count])))
      .then((pares) => setTotales(Object.fromEntries(pares)))
      .catch(() => {})
  }, [esAdmin])

  const tarjetas = [
    { clave: 'canales', titulo: 'Canales registrados' },
    { clave: 'parcelas', titulo: esAdmin ? 'Parcelas' : 'Mis parcelas' },
    ...(esAdmin ? [{ clave: 'regantes', titulo: 'Regantes en padrón' }] : []),
  ]

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-slate-800">Hola, {usuario.first_name || usuario.username}</h1>
        <p className="text-slate-500">Resumen de la infraestructura de riego.</p>
      </div>
      <div className="grid gap-4 sm:grid-cols-3">
        {tarjetas.map((t) => (
          <div key={t.clave} className="rounded-xl border border-slate-200 bg-white p-6">
            <p className="text-sm text-slate-500">{t.titulo}</p>
            <p className="mt-2 text-3xl font-bold text-emerald-700">{totales[t.clave] ?? '—'}</p>
          </div>
        ))}
      </div>
    </div>
  )
}