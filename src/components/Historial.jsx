import { useState } from 'react'
import { formatEuros } from '../utils/formatters'

const fecha = (iso) => new Date(`${iso}T12:00:00`).toLocaleDateString('es-ES')

// Desde cuándo vemos el anuncio y cómo ha cambiado su precio. Se pide al abrirlo.
export default function Historial({ pisoId }) {
  const [abierto, setAbierto] = useState(false)
  const [datos, setDatos] = useState(null)
  const [error, setError] = useState(false)

  const alternar = async () => {
    setAbierto(!abierto)
    if (abierto || datos) return
    setError(false)
    try {
      const res = await fetch(`/api/web/pisos/${pisoId}/historial`)
      if (!res.ok) throw new Error(`Error ${res.status}`)
      setDatos(await res.json())
    } catch {
      setError(true)
    }
  }

  return (
    <div className="text-xs text-gray-500">
      <button type="button" onClick={alternar} aria-expanded={abierto} className="text-blue-600 font-medium">
        {abierto ? 'Ocultar historial' : 'Ver historial'}
      </button>
      {abierto && (
        <div className="mt-1 space-y-0.5">
          {error && <p className="text-red-500">No se ha podido cargar. Cierra y vuelve a abrir.</p>}
          {!error && !datos && <p>Cargando...</p>}
          {datos && (
            <>
              <p>
                Visto por primera vez el {fecha(datos.vistoDesde)}
                {datos.diasDesdeEntonces > 0 &&
                  ` (hace ${datos.diasDesdeEntonces} ${datos.diasDesdeEntonces === 1 ? 'día' : 'días'})`}
              </p>
              {datos.cambios.length === 0 && <p>Sin cambios de precio registrados.</p>}
              {datos.cambios.map((c, i) => (
                <p key={i} className={c.precio < c.precioAnterior ? 'text-green-700' : 'text-red-600'}>
                  {fecha(c.fecha)}: {formatEuros(c.precioAnterior)} → {formatEuros(c.precio)}
                </p>
              ))}
            </>
          )}
        </div>
      )}
    </div>
  )
}
