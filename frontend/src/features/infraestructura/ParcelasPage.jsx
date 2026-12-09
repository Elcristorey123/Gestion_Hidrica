import { useEffect, useState } from 'react'
import { mensajeError } from '../../api/client'
import { canalesApi, parcelasApi, regantesApi } from '../../api/usuariosApi'
import { useAuth } from '../../context/AuthContext'
import useCrud from '../../hooks/useCrud'
import Button from '../../components/ui/Button'
import Input from '../../components/ui/Input'
import Modal from '../../components/ui/Modal'
import Select from '../../components/ui/Select'
import Table from '../../components/ui/Table'

const VACIO = { codigo: '', area_ha: '', cultivo: '', dotacion_horas_semana: '8', regante_id: '', canal_id: '' }

export default function ParcelasPage() {
  const { tieneRol } = useAuth()
  const esAdmin = tieneRol('ADMIN')
  const { items, cargando, error, guardar, eliminar } = useCrud(parcelasApi)
  const [canales, setCanales] = useState([])
  const [regantes, setRegantes] = useState([])
  const [filtroCanal, setFiltroCanal] = useState('')
  const [abierto, setAbierto] = useState(false)
  const [editId, setEditId] = useState(null)
  const [form, setForm] = useState(VACIO)
  const [errorForm, setErrorForm] = useState('')

  useEffect(() => {
    canalesApi.listar().then(setCanales).catch(() => {})
    if (esAdmin) regantesApi.listar().then(setRegantes).catch(() => {})
  }, [esAdmin])

  const cambiar = (e) => setForm((f) => ({ ...f, [e.target.name]: e.target.value }))

  const abrir = (p = null) => {
    setEditId(p?.id ?? null)
    setForm(p ? {
      codigo: p.codigo, area_ha: p.area_ha, cultivo: p.cultivo,
      dotacion_horas_semana: p.dotacion_horas_semana, regante_id: p.regante_id, canal_id: p.canal.id,
    } : VACIO)
    setErrorForm('')
    setAbierto(true)
  }

  const enviar = async (e) => {
    e.preventDefault()
    const datos = { ...form, regante_id: Number(form.regante_id), canal_id: Number(form.canal_id) }
    try {
      await guardar(editId, datos)
      setAbierto(false)
    } catch (err) {
      setErrorForm(mensajeError(err))
    }
  }

  const borrar = async (p) => {
    if (!window.confirm(`¿Eliminar la parcela ${p.codigo}?`)) return
    try {
      await eliminar(p.id)
    } catch (err) {
      alert(mensajeError(err))
    }
  }

  const filas = filtroCanal ? items.filter((p) => String(p.canal.id) === filtroCanal) : items

  const columnas = [
    { key: 'codigo', header: 'Código' },
    { key: 'regante_nombre', header: 'Regante' },
    { key: 'canal', header: 'Canal', render: (p) => p.canal.nombre },
    { key: 'area_ha', header: 'Área (ha)' },
    { key: 'cultivo', header: 'Cultivo', render: (p) => p.cultivo || '—' },
    { key: 'dotacion_horas_semana', header: 'Dotación (h/sem)' },
  ]
  if (esAdmin) {
    columnas.push({
      key: 'acciones', header: '',
      render: (p) => (
        <div className="flex justify-end gap-2">
          <Button variante="secundario" onClick={() => abrir(p)}>Editar</Button>
          <Button variante="peligro" onClick={() => borrar(p)}>Eliminar</Button>
        </div>
      ),
    })
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-slate-800">{esAdmin ? 'Parcelas' : 'Mis parcelas'}</h1>
          <p className="text-slate-500">Parcelas agrícolas y el canal del que se abastecen.</p>
        </div>
        {esAdmin && <Button onClick={() => abrir()}>+ Nueva parcela</Button>}
      </div>

      <div className="max-w-xs">
        <Select label="Filtrar por canal" value={filtroCanal} onChange={(e) => setFiltroCanal(e.target.value)}>
          <option value="">Todos los canales</option>
          {canales.map((c) => <option key={c.id} value={c.id}>{c.nombre}</option>)}
        </Select>
      </div>

      {error && <p className="rounded-lg bg-red-50 px-3 py-2 text-sm text-red-700">{error}</p>}
      <Table columnas={columnas} filas={filas} cargando={cargando} vacio="No hay parcelas registradas." />

      <Modal abierto={abierto} titulo={editId ? 'Editar parcela' : 'Nueva parcela'} onCerrar={() => setAbierto(false)}>
        <form onSubmit={enviar} className="space-y-4">
          <Input label="Código" name="codigo" value={form.codigo} onChange={cambiar} required />
          <Select label="Regante" name="regante_id" value={form.regante_id} onChange={cambiar} required>
            <option value="">Seleccione…</option>
            {regantes.map((r) => <option key={r.id} value={r.id}>{r.codigo_padron} - {r.nombre_completo}</option>)}
          </Select>
          <Select label="Canal" name="canal_id" value={form.canal_id} onChange={cambiar} required>
            <option value="">Seleccione…</option>
            {canales.filter((c) => c.activo).map((c) => <option key={c.id} value={c.id}>{c.nombre}</option>)}
          </Select>
          <div className="grid grid-cols-2 gap-4">
            <Input label="Área (ha)" name="area_ha" type="number" step="0.01" min="0.01" value={form.area_ha} onChange={cambiar} required />
            <Input label="Dotación (h/semana)" name="dotacion_horas_semana" type="number" step="0.5" min="0.5" max="168"
                   value={form.dotacion_horas_semana} onChange={cambiar} required />
          </div>
          <Input label="Cultivo" name="cultivo" value={form.cultivo} onChange={cambiar} />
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