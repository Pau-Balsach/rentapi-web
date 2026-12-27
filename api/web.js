export default async function handler(req, res) {
  const { path: pathParam, ...query } = req.query

  const subpath = Array.isArray(pathParam)
    ? pathParam.join('/')
    : pathParam || ''

  const params = new URLSearchParams(query).toString()
  const url = `https://rentapi-tuaq.onrender.com/api/v1/web/${subpath}${params ? '?' + params : ''}`

  try {
    const response = await fetch(url, {
      headers: { 'x-api-key': process.env.RENTAPI_KEY }
    })
    const data = await response.json()

    // Solo se cachean respuestas correctas: un error no debe quedarse 24 h en la CDN
    if (response.ok) {
      // Las búsquedas por presupuesto muestran anuncios concretos: caducan antes
      res.setHeader('Cache-Control', subpath.startsWith('presupuesto')
        ? 's-maxage=3600'
        : 's-maxage=86400, stale-while-revalidate=604800')
    }

    res.status(response.status).json(data)
  } catch (error) {
    res.status(500).json({ error: 'Error conectando con RentAPI', detail: error.message })
  }
}
