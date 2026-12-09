import { Navigate, Route, Routes } from 'react-router-dom'
import ProtectedRoute from './ProtectedRoute'
import MainLayout from '../layouts/MainLayout'
import LoginPage from '../features/auth/LoginPage'
import InicioPage from '../features/infraestructura/InicioPage'
import CanalesPage from '../features/infraestructura/CanalesPage'
import ParcelasPage from '../features/infraestructura/ParcelasPage'
import RegantesPage from '../features/infraestructura/RegantesPage'

export default function AppRouter() {
  return (
    <Routes>
      <Route path="/login" element={<LoginPage />} />

      <Route element={<ProtectedRoute />}>
        <Route element={<MainLayout />}>
          <Route index element={<InicioPage />} />
          <Route path="canales" element={<CanalesPage />} />
          <Route path="parcelas" element={<ParcelasPage />} />

          <Route element={<ProtectedRoute roles={['ADMIN']} />}>
            <Route path="regantes" element={<RegantesPage />} />
          </Route>

          {/* PERSONA 2: agregar aquí las rutas de turnos, caudal y reportes */}
        </Route>
      </Route>

      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  )
}