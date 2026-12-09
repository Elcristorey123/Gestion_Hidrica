import { useState } from 'react'
import { mensajeError } from '../../api/client'
import { regantesApi } from '../../api/usuariosApi'
import useCrud from '../../hooks/useCrud'
import Badge from '../../components/ui/Badge'
import Button from '../../components/ui/Button'
import Input from '../../components/ui/Input'
import Modal from '../../components/ui/Modal'
import Select from '../../components/ui/Select'
import Table from '../../components/ui/Table'

const VACIO = {
  username: '', password: '', codigo_padron: '', nombre_completo: '',
  dni: '', telefono: '', email: '', estado: 'ACTIVO',
}

export default function RegantesPage() {
  const { items, cargando, error, guardar, eliminar } = useCrud(regantesApi)
  const [abierto, setAbierto] = useState(false)
  const [editId, setEditId] = useState(null)
  const [form, setForm] = useState(VACIO)
  const [errorForm, setErrorForm] = useState('')

  const cambiar = (e) => setForm((f) => ({ ...f, [e.target.name]: e.target.value }))

  const abrir = (r = null) => {
    setEditId(r?.id ?? null)
    setForm(r ? { ...VACIO, ...r, dni: r.dni ?? '', password: '' } : VACIO)
    setErrorForm('')
    setAbierto(true)
  }

  const enviar = async (e) => {
    e.preventDefault()
    const { username, password, codigo_padron, nombre_completo, dni, telefono, email, estado } = form
    const datos = { username, password, codigo_padron, nombre_completo, dni, telefono, email, estado }
    if (!password) delete datos.password  // al editar, la contraseña es opcional
    try {
      await guardar(editId, datos)
      setAbierto(false)
    } catch (err) {
      setErrorForm(mensajeError(err))
    }
  }

  const borrar = async (r) => {
    if (!window.confirm(`¿Eliminar al regante ${r.nombre_completo}? También se eliminará su usuario.`)) return
    try {
      await eliminar(r.id)
    } catch (err) {
      alert(mensajeError(err))
    }
  }

  const columnas = [
    { key: 'codigo_padron', header: 'Padrón' },
    { key: 'nombre_completo', header: 'Nombre' },
    { key: 'username', header: 'Usuario' },
    { key: 'dni', header: 'DNI', render: (r) => r.dni || '—' },
    { key: 'telefono', header: 'Teléfono', render: (r) => r.telefono || '—' },
    { key: 'total_parcelas', header: 'Parcelas' },
    {
      key: 'estado', header: 'Estado',
      render: (r) => <Badge color={r.estado === 'ACTIVO' ? 'verde' : 'rojo'}>{r.estado}</Badge>,
    },
    {
      key: 'acciones', header: '',
      render: (r) => (
        <div className="flex justify-end gap-2">
          <Button variante="secundario" onClick={() => abrir(r)}>Editar</Button>
          <Button variante="peligro" onClick={() => borrar(r)}>Eliminar</Button>
        </div>
      ),
    },
  ]

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-slate-800">Regantes</h1>
          <p className="text-slate-500">Padrón de usuarios agrícolas de la Junta.</p>
        </div>
        <Button onClick={() => abrir()}>+ Nuevo regante</Button>
      </div>

      {error && <p className="rounded-lg bg-red-50 px-3 py-2 text-sm text-red-700">{error}</p>}
      <Table columnas={columnas} filas={items} cargando={cargando} vacio="No hay regantes registrados." />

      <Modal abierto={abierto} titulo={editId ? 'Editar regante' : 'Nuevo regante'} onCerrar={() => setAbierto(false)}>
        <form onSubmit={enviar} className="space-y-4">
          <div className="grid grid-cols-2 gap-4">
            <Input label="Código de padrón" name="codigo_padron" value={form.codigo_padron} onChange={cambiar} required />
            <Select label="Estado" name="estado" value={form.estado} onChange={cambiar}>
              <option value="ACTIVO">Activo</option>
              <option value="MOROSO">Moroso</option>
            </Select>
          </div>
          <Input label="Nombre completo" name="nombre_completo" value={form.nombre_completo} onChange={cambiar} required />
          <div className="grid grid-cols-2 gap-4">
            <Input label="Usuario" name="username" value={form.username} onChange={cambiar} required />
            <Input label={editId ? 'Nueva contraseña (opcional)' : 'Contraseña'} name="password" type="password"
                   minLength={8} value={form.password} onChange={cambiar} required={!editId} />
          </div>
          <div className="grid grid-cols-2 gap-4">
            <Input label="DNI" name="dni" maxLength={8} value={form.dni} onChange={cambiar} />
            <Input label="Teléfono" name="telefono" value={form.telefono} onChange={cambiar} />
          </div>
          <Input label="Email" name="email" type="email" value={form.email} onChange={cambiar} />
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