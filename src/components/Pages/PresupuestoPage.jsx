import { useEffect, useState } from 'react'
import { fetchBarrios } from '../../hooks/useGeo'
import useCiudadesStore from '../../store/useCiudadesStore'
import { formatEuros } from '../../utils/formatters'
import Historial from '../Historial'

const campo = 'w-full border border-gray-200 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500'

async function pedir(ruta, filtros) {
  const res = await fetch(`/api/web/${ruta}?${new URLSearchParams(filtros)}`)
  if (!res.ok) throw new Error(`Error ${res.status}`)
  return res.json()
}

// Mismos márgenes que la API: ±5 % se considera en la media
function etiquetaPrecio(d) {
  if (Math.abs(d) <= 5) return 'En la media del barrio'
  return `${Math.abs(d)} % por ${d < 0 ? 'debajo' : 'encima'} del barrio`
}

export default function PresupuestoPage() {
  const { ciudades } = useCiudadesStore()
  const [form, setForm] = useState({ ciudad: '', precioMax: '', metrosMin: '', habitacionesMin: 0 })
  // Los filtros con los que se hizo la búsqueda: cambiar el formulario no altera los resultados
  const [busqueda, setBusqueda] = useState(null)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState(null)

  // Vacío = todos. Filtra lo que se muestra, sin tener que volver a buscar
  const [elegidos, setElegidos] = useState([])
  const [barrios, setBarrios] = useState([])

  useEffect(() => {
    setElegidos([])
    setBarrios([])
    if (!form.ciudad) return
    let vigente = true // la respuesta de una ciudad anterior se ignora
    fetchBarrios(form.ciudad)
      .then((lista) => {
        if (vigente) setBarrios(lista.filter((b) => !/^[\d-]+$/.test(b.slug) && b.slug !== 's-n')
          .sort((a, b) => a.nombre.localeCompare(b.nombre)))
      })
      .catch(() => {}) // sin la lista se puede buscar igualmente
    return () => { vigente = false }
  }, [form.ciudad])

  // Los resultados son de la ciudad que se buscó; el filtro solo aplica si sigue siendo la misma
  const filtro = busqueda?.filtros.ciudad === form.ciudad ? elegidos : []
  const visibles = (busqueda?.resultado.barrios ?? []).filter((b) => filtro.length === 0 || filtro.includes(b.slug))
  const total = visibles.reduce((suma, b) => suma + b.anuncios, 0)

  const buscar = async (e) => {
    e.preventDefault()
    const filtros = { ciudad: form.ciudad, precioMax: form.precioMax }
    if (form.metrosMin) filtros.metrosMin = form.metrosMin
    if (form.habitacionesMin) filtros.habitacionesMin = form.habitacionesMin
    setLoading(true)
    setError(null)
    setBusqueda(null)
    try {
      setBusqueda({ filtros, resultado: await pedir('presupuesto', filtros) })
    } catch {
      setError('No se ha podido buscar. Inténtalo de nuevo en un minuto.')
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="h-full overflow-y-auto">
      <div className="max-w-xl mx-auto p-6">
        <h1 className="text-2xl font-bold text-gray-800 mb-1">Buscar por presupuesto</h1>
        <p className="text-sm text-gray-500 mb-6">Dónde hay pisos que puedes pagar</p>

        <form onSubmit={buscar} className="bg-white rounded-xl border p-5 space-y-4 mb-6">
          <label className="block text-sm font-medium text-gray-700">
            Ciudad
            <select className={campo} value={form.ciudad}
              onChange={(e) => setForm({ ...form, ciudad: e.target.value })}>
              <option value="">Selecciona una ciudad</option>
              {ciudades.map((c) => <option key={c.slug} value={c.slug}>{c.nombre}</option>)}
            </select>
          </label>
          {barrios.length > 0 && (
            <div>
              <label className="block text-sm font-medium text-gray-700">
                Barrios <span className="text-gray-400 font-normal">(opcional)</span>
                <select className={campo} value=""
                  onChange={(e) => e.target.value && setElegidos([...elegidos, e.target.value])}>
                  <option value="">{elegidos.length ? 'Añadir otro barrio' : 'Todos los barrios'}</option>
                  {barrios.filter((b) => !elegidos.includes(b.slug))
                    .map((b) => <option key={b.slug} value={b.slug}>{b.nombre}</option>)}
                </select>
              </label>
              <div className="flex flex-wrap gap-2 mt-2">
                {barrios.filter((b) => elegidos.includes(b.slug)).map((b) => (
                  <button key={b.slug} type="button" aria-label={`Quitar ${b.nombre}`}
                    onClick={() => setElegidos(elegidos.filter((s) => s !== b.slug))}
                    className="px-3 py-1 rounded-full text-sm bg-blue-600 text-white">
                    {b.nombre} ✕
                  </button>
                ))}
              </div>
            </div>
          )}
          <label className="block text-sm font-medium text-gray-700">
            Precio máximo (€ al mes)
            <input className={campo} type="number" min="1" placeholder="ej: 1000" value={form.precioMax}
              onChange={(e) => setForm({ ...form, precioMax: e.target.value })} />
          </label>
          <label className="block text-sm font-medium text-gray-700">
            Metros mínimos <span className="text-gray-400 font-normal">(opcional)</span>
            <input className={campo} type="number" min="0" value={form.metrosMin}
              onChange={(e) => setForm({ ...form, metrosMin: e.target.value })} />
          </label>
          <label className="block text-sm font-medium text-gray-700">
            Habitaciones mínimas
            <select className={campo} value={form.habitacionesMin}
              onChange={(e) => setForm({ ...form, habitacionesMin: Number(e.target.value) })}>
              <option value={0}>Da igual</option>
              {[1, 2, 3, 4].map((n) => <option key={n} value={n}>{n}+</option>)}
            </select>
          </label>
          <button type="submit" disabled={!form.ciudad || !(Number(form.precioMax) > 0) || loading}
            className="w-full py-2.5 bg-blue-600 text-white rounded-lg font-medium
              disabled:opacity-40 disabled:cursor-not-allowed hover:bg-blue-700 transition-colors">
            {loading ? 'Buscando...' : 'Buscar'}
          </button>
        </form>

        {error && <p className="text-red-500 text-sm">{error}</p>}

        {busqueda && (
          <div className="space-y-2">
            <p className="text-sm text-gray-500">
              {total === 0
                ? 'No hay anuncios que encajen.'
                : `${total} ${total === 1 ? 'anuncio' : 'anuncios'} en ${visibles.length} ${visibles.length === 1 ? 'barrio' : 'barrios'}`}
            </p>
            {visibles.map((b) => (
              <Barrio key={`${b.slug}-${new URLSearchParams(busqueda.filtros)}`} barrio={b} filtros={busqueda.filtros} />
            ))}
          </div>
        )}
      </div>
    </div>
  )
}

function Barrio({ barrio, filtros }) {
  const [abierto, setAbierto] = useState(false)
  const [anuncios, setAnuncios] = useState(null)
  const [error, setError] = useState(false)

  const alternar = async () => {
    setAbierto(!abierto)
    if (abierto || anuncios) return
    setError(false)
    try {
      setAnuncios(await pedir('presupuesto/anuncios', { ...filtros, barrio: barrio.slug }))
    } catch {
      setError(true)
    }
  }

  return (
    <div className="bg-white rounded-xl border">
      <button onClick={alternar} aria-expanded={abierto} className="w-full p-4 flex justify-between items-center text-left">
        <span className="font-medium text-gray-800">{barrio.nombre}</span>
        <span className="text-sm text-gray-500">
          {barrio.anuncios} · mediana {formatEuros(barrio.precioMediano)}
        </span>
      </button>
      {abierto && (
        <div className="px-4 pb-4 space-y-2">
          {error && <p className="text-red-500 text-sm">No se han podido cargar. Cierra y vuelve a abrir.</p>}
          {!error && !anuncios && <p className="text-sm text-gray-400">Cargando...</p>}
          {anuncios?.map((a) => (
            <div key={a.pisoId} className="bg-gray-50 rounded-lg p-3 text-xs text-gray-500">
              <div className="flex justify-between">
                <span className="text-base font-bold text-gray-800">{formatEuros(a.precioMes)}/mes</span>
                <span>{a.fuente}</span>
              </div>
              <p>
                {[a.habitaciones != null && `${a.habitaciones} hab`,
                  a.metrosCuadrados != null && `${a.metrosCuadrados} m²`].filter(Boolean).join(' · ')}
              </p>
              {a.desviacion != null && (
                <p className={a.desviacion < -5 ? 'text-green-700 font-bold' : ''}>{etiquetaPrecio(a.desviacion)}</p>
              )}
              {a.url?.startsWith('https://') && (
                <a href={a.url} target="_blank" rel="noreferrer" className="text-blue-600 font-medium">Abrir anuncio</a>
              )}
              <Historial pisoId={a.pisoId} />
            </div>
          ))}
        </div>
      )}
    </div>
  )
}
