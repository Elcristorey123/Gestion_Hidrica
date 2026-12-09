import { useState } from 'react'
import { mensajeError } from '../../api/client'
import { canalesApi } from '../../api/usuariosApi'
import { useAuth } from '../../context/AuthContext'
import useCrud from '../../hooks/useCrud'
import Badge from '../../components/ui/Badge'
import Button from '../../components/ui/Button'
import Input from '../../components/ui/Input'
import Modal from '../../components/ui/Modal'
import Select from '../../components/ui/Select'
import Table from '../../components/ui/Table'

const VACIO = { nombre: '', tipo: 'PRINCIPAL', canal_padre: '', caudal_max_lps: '', activo: true }
const COLOR_TIPO = { PRINCIPAL: 'azul', LATERAL: 'verde', SUBLATERAL: 'ambar' }

export default function CanalesPage() {
  const { tieneRol } = useAuth()
  const esAdmin = tieneRol('ADMIN')
  const { items, cargando, error, guardar, eliminar } = useCrud(canalesApi)
  const [abierto, setAbierto] = useState(false)
  const [editId, setEditId] = useState(null)
  const [form, setForm] = useState(VACIO)
  const [errorForm, setErrorForm] = useState('')

  const cambiar = (e) => {
    const { name, value, type, checked } = e.target
    setForm((f) => ({ ...f, [name]: type === 'checkbox' ? checked : value }))
  }

  const abrir = (canal = null) => {
    setEditId(canal?.id ?? null)
    setForm(canal ? { ...canal, canal_padre: canal.canal_padre ?? '' } : VACIO)
    setErrorForm('')
    setAbierto(true)
  }

  const enviar = async (e) => {
    e.preventDefault()
    const datos = {
      nombre: form.nombre,
      tipo: form.tipo,
      caudal_max_lps: form.caudal_max_lps,
      activo: form.activo,
      canal_padre: form.tipo === 'PRINCIPAL' ? null : Number(form.canal_padre) || null,
    }
    try {
      await guardar(editId, datos)
      setAbierto(false)
    } catch (err) {
      setErrorForm(mensajeError(err))
    }
  }

  const borrar = async (canal) => {
    if (!window.confirm(`¿Eliminar el canal "${canal.nombre}"?`)) return
    try {
      await eliminar(canal.id)
    } catch (err) {
      alert(mensajeError(err))
    }
  }

  const columnas = [
    { key: 'nombre', header: 'Canal' },
    { key: 'tipo', header: 'Tipo', render: (c) => <Badge color={COLOR_TIPO[c.tipo]}>{c.tipo}</Badge> },
    { key: 'canal_padre_nombre', header: 'Deriva de', render: (c) => c.canal_padre_nombre ?? '—' },
    { key: 'caudal_max_lps', header: 'Caudal máx. (l/s)' },
    { key: 'total_parcelas', header: 'Parcelas' },
    {
      key: 'activo', header: 'Estado',
      render: (c) => <Badge color={c.activo ? 'verde' : 'gris'}>{c.activo ? 'Activo' : 'Inactivo'}</Badge>,
    },
  ]
  if (esAdmin) {
    columnas.push({
      key: 'acciones', header: '',
      render: (c) => (
        <div className="flex justify-end gap-2">
          <Button variante="secundario" onClick={() => abrir(c)}>Editar</Button>
          <Button variante="peligro" onClick={() => borrar(c)}>Eliminar</Button>
        </div>
      ),
    })
  }

  const posiblesPadres = items.filter((c) => c.id !== editId && c.tipo !== 'SUBLATERAL')

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-slate-800">Canales</h1>
          <p className="text-slate-500">Red de canales principales, laterales y sublaterales.</p>
        </div>
        {esAdmin && <Button onClick={() => abrir()}>+ Nuevo canal</Button>}
      </div>

      {error && <p className="rounded-lg bg-red-50 px-3 py-2 text-sm text-red-700">{error}</p>}
      <Table columnas={columnas} filas={items} cargando={cargando} vacio="No hay canales registrados." />

      <Modal abierto={abierto} titulo={editId ? 'Editar canal' : 'Nuevo canal'} onCerrar={() => setAbierto(false)}>
        <form onSubmit={enviar} className="space-y-4">
          <Input label="Nombre" name="nombre" value={form.nombre} onChange={cambiar} required />
          <Select label="Tipo" name="tipo" value={form.tipo} onChange={cambiar}>
            <option value="PRINCIPAL">Principal</option>
            <option value="LATERAL">Lateral</option>
            <option value="SUBLATERAL">Sublateral</option>
          </Select>
          {form.tipo !== 'PRINCIPAL' && (
            <Select label="Canal padre" name="canal_padre" value={form.canal_padre} onChange={cambiar} required>
              <option value="">Seleccione…</option>
              {posiblesPadres.map((c) => (
                <option key={c.id} value={c.id}>{c.nombre} ({c.caudal_max_lps} l/s)</option>
              ))}
            </Select>
          )}
          <Input label="Caudal máximo (l/s)" name="caudal_max_lps" type="number" step="0.01" min="0.01"
                 value={form.caudal_max_lps} onChange={cambiar} required />
          <label className="flex items-center gap-2 text-sm text-slate-700">
            <input type="checkbox" name="activo" checked={form.activo} onChange={cambiar} />
            Canal activo
          </label>
          {errorForm && <p className="rounded-lg bg-red-50 px-3 py-2 text-sm text-red-700">{errorForm}</p>}
          <div className="flex justify-end gap-2 pt-2">
            <Button variante="secundario" onClick={() => setAbierto(false)}>Cancelar</Button>
            <Button type="submit">Guardar</Button>
          </div>
        </form>
      </Modal>
    </div>
  )
}