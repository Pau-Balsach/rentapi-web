import { create } from 'zustand'
import coordsData from '../data/ciudades-coords.json'

const useCiudadesStore = create((set, get) => ({
  ciudades: [],          // todas las ciudades con precio (lat/lng null si no hay coords)
  cargando: false,
  error: null,
  selectedCiudad: null,  // ciudad seleccionada en el mapa
  habitaciones: null,    // filtro de habitaciones (null = todos)

  // Una sola petición compartida por mapa, comparar, evaluar y ranking
  cargarCiudades: async () => {
    if (get().cargando || get().ciudades.length > 0) return
    set({ cargando: true, error: null })
    try {
      const res = await fetch('/api/web/ciudades')
      if (!res.ok) throw new Error(`Error ${res.status}`)
      const data = await res.json()
      const ciudades = data.ciudades.map((c) => ({
        ...c,
        lat: coordsData[c.slug]?.lat ?? null,
        lng: coordsData[c.slug]?.lng ?? null,
      }))
      set({ ciudades })
    } catch (e) {
      set({ error: e.message })
    } finally {
      set({ cargando: false })
    }
  },
  setSelectedCiudad: (ciudad) => set({ selectedCiudad: ciudad }),
  setHabitaciones: (n) => set({ habitaciones: n }),
}))

export default useCiudadesStore
