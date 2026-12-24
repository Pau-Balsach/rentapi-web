const cache = new Map()

const esSlugBasura = (slug) => /^[\d-]+$/.test(slug) || slug === 's-n'

// Una petición por ciudad (o una para todas); se comparte entre mapa, ranking y evaluar
export function fetchBarriosResumen(ciudad) {
  const url = ciudad ? `/api/web/barrios?ciudad=${encodeURIComponent(ciudad)}` : '/api/web/barrios'
  if (!cache.has(url)) {
    const peticion = fetch(url)
      .then((r) => {
        if (!r.ok) throw new Error(`Error ${r.status}`)
        return r.json()
      })
      .then((data) => data.barrios.filter((b) => !esSlugBasura(b.slug)))
      .catch((e) => {
        cache.delete(url) // permitir reintento
        throw e
      })
    cache.set(url, peticion)
  }
  return cache.get(url)
}
