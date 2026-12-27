const cache = new Map()

export async function fetchPisosCiudad(ciudadSlug) {
  const url = `/api/pisos/ciudad/${ciudadSlug}`
  if (cache.has(url)) return cache.get(url)
  const res = await fetch(url)
  if (!res.ok) return []
  const data = await res.json()
  const lista = Array.isArray(data) ? data : (data.pisos ?? data.content ?? [])
  cache.set(url, lista)
  return lista
}

export async function fetchPisosBarrio(ciudadSlug, barrioSlug) {
  const url = `/api/pisos/barrio/${ciudadSlug}/${barrioSlug}`
  if (cache.has(url)) return cache.get(url)
  const res = await fetch(url)
  if (!res.ok) return []
  const data = await res.json()
  const lista = Array.isArray(data) ? data : (data.pisos ?? data.content ?? [])
  cache.set(url, lista)
  return lista
}