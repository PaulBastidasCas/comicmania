// Portada tipográfica generada. En producción se reemplaza por la foto real del producto
// (campo "image" en el panel); mientras tanto mantiene el catálogo limpio y uniforme.
function isLight(hex) {
  const n = parseInt(hex.slice(1), 16)
  const r = (n >> 16) & 255, g = (n >> 8) & 255, b = n & 255
  return 0.299 * r + 0.587 * g + 0.114 * b > 160
}

export default function Cover({ product, size = 'md' }) {
  const [bg, accent] = product.tone
  const ink = isLight(bg) ? '#14161A' : '#F5F3EE'
  if (product.image) {
    return (
      <div className={`cover cover-${size}`}>
        <img src={product.image} alt={product.title} loading="lazy" />
      </div>
    )
  }
  return (
    <div className={`cover cover-${size}`} style={{ background: bg, color: ink }} aria-hidden="true">
      <div className="cover-band" style={{ background: accent }} />
      <div className="cover-pub">{product.publisher}</div>
      <div className="cover-title">{product.title}</div>
      {product.vol && <div className="cover-vol" style={{ color: bg }}>{product.vol}</div>}
      <div className="cover-author" style={{ color: bg }}>{product.author}</div>
    </div>
  )
}
