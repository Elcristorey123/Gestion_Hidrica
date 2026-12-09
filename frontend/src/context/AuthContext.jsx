import { createContext, useContext, useEffect, useState } from 'react'
import { tokens } from '../api/client'
import { authApi } from '../api/usuariosApi'

const AuthContext = createContext(null)

export function AuthProvider({ children }) {
  const [usuario, setUsuario] = useState(null)
  const [cargando, setCargando] = useState(true)

  useEffect(() => {
    if (!tokens.access) { setCargando(false); return }
    authApi.me()
      .then(setUsuario)
      .catch(() => tokens.limpiar())
      .finally(() => setCargando(false))
  }, [])

  const login = async (username, password) => {
    const data = await authApi.login(username, password)
    tokens.guardar(data.access, data.refresh)
    setUsuario(data.usuario)
    return data.usuario
  }

  const logout = () => {
    tokens.limpiar()
    setUsuario(null)
  }

  const tieneRol = (...roles) => !!usuario && roles.includes(usuario.rol)

  return (
    <AuthContext.Provider value={{ usuario, cargando, login, logout, tieneRol }}>
      {children}
    </AuthContext.Provider>
  )
}

export const useAuth = () => useContext(AuthContext)