import { NavLink, Outlet, useNavigate } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'
import Badge from '../components/ui/Badge'
import Button from '../components/ui/Button'

const TODOS = ['ADMIN', 'TOMERO', 'REGANTE']

const MENU = [
  { to: '/', label: 'Inicio', roles: TODOS },
  { to: '/canales', label: 'Canales', roles: TODOS },
  { to: '/parcelas', label: 'Parcelas', roles: TODOS },
  { to: '/regantes', label: 'Regantes', roles: ['ADMIN'] },
  // PERSONA 2: { to: '/turnos', label: 'Turnos de riego', roles: TODOS },
]

export default function MainLayout() {
  const { usuario, logout } = useAuth()
  const navigate = useNavigate()
  const opciones = MENU.filter((m) => m.roles.includes(usuario.rol))

  const salir = () => {
    logout()
    navigate('/login')
  }

  return (
    <div className="flex min-h-screen bg-slate-100">
      <aside className="flex w-64 flex-col bg-emerald-900 text-emerald-50">
        <div className="border-b border-emerald-800 px-6 py-5">
          <p className="text-lg font-bold">Riego Tecnificado</p>
          <p className="text-xs text-emerald-300">Junta de Regantes</p>
        </div>
        <nav className="flex-1 space-y-1 p-4">
          {opciones.map((m) => (
            <NavLink
              key={m.to}
              to={m.to}
              end={m.to === '/'}
              className={({ isActive }) =>
                `block rounded-lg px-3 py-2 text-sm font-medium transition ${
                  isActive ? 'bg-emerald-700 text-white' : 'text-emerald-100 hover:bg-emerald-800'
                }`
              }
            >
              {m.label}
            </NavLink>
          ))}
        </nav>
      </aside>

      <div className="flex flex-1 flex-col">
        <header className="flex items-center justify-end gap-4 border-b border-slate-200 bg-white px-8 py-4">
          <span className="text-sm text-slate-600">{usuario.first_name || usuario.username}</span>
          <Badge color="azul">{usuario.rol}</Badge>
          <Button variante="secundario" onClick={salir}>Cerrar sesión</Button>
        </header>
        <main className="flex-1 p-8">
          <Outlet />
        </main>
      </div>
    </div>
  )
}