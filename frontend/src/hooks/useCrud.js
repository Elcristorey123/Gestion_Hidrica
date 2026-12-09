import { useCallback, useEffect, useState } from 'react'
import { mensajeError } from '../api/client'

export default function useCrud(api) {
  const [items, setItems] = useState([])
  const [cargando, setCargando] = useState(true)
  const [error, setError] = useState('')

  const recargar = useCallback(async () => {
    setCargando(true)
    setError('')
    try {
      setItems(await api.listar())
    } catch (e) {
      setError(mensajeError(e))
    } finally {
      setCargando(false)
    }
  }, [api])

  useEffect(() => { recargar() }, [recargar])

  const guardar = async (id, datos) => {
    const resultado = id ? await api.actualizar(id, datos) : await api.crear(datos)
    await recargar()
    return resultado
  }

  const eliminar = async (id) => {
    await api.eliminar(id)
    await recargar()
  }

  return { items, cargando, error, recargar, guardar, eliminar }
}