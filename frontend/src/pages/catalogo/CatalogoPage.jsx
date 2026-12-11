import { useEffect, useState } from 'react'
import { Link, useSearchParams } from 'react-router-dom'
import { buscarProductos } from '../../api/catalogoService'
import { leerError } from '../../utils/errores'
import { formatoCantidad, formatoPrecio } from '../../utils/formato'
import { ResumenEstrellas } from '../../components/Estrellas'
import ProductoImagen from '../../components/ProductoImagen'
import Alert from '../../components/ui/Alert'
import Spinner from '../../components/ui/Spinner'

const TAMANIO = 12

/** Catálogo público de productos con paginación guardada en la URL. */
export default function CatalogoPage() {
  const [params, setParams] = useSearchParams()
  const pagina = Number(params.get('pagina') ?? 0)

  const [resultado, setResultado] = useState(null)
  const [cargando, setCargando] = useState(true)
  const [error, setError] = useState('')

  const actualizarPagina = (nuevaPagina) => {
    const nuevos = new URLSearchParams()
    if (nuevaPagina > 0) nuevos.set('pagina', nuevaPagina)
    setParams(nuevos, { replace: true })
  }

  useEffect(() => {
    let vigente = true
    setCargando(true)
    setError('')
    buscarProductos({ pagina, tamanio: TAMANIO })
      .then((r) => vigente && setResultado(r))
      .catch((e) => vigente && setError(leerError(e).mensaje))
      .finally(() => vigente && setCargando(false))
    return () => {
      vigente = false
    }
  }, [pagina])

  return (
    <section>
      <Alert>{error}</Alert>
      {cargando && !resultado ? (
        <div className="py-20 text-center">
          <Spinner />
        </div>
      ) : resultado?.contenido.length === 0 ? (
        <div className="rounded-xl bg-white py-16 text-center ring-1 ring-gray-200">
          <p className="text-4xl">🧺</p>
          <p className="mt-2 font-medium">No encontramos productos</p>
        </div>
      ) : (
        <div className={`grid gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 ${cargando ? 'opacity-60' : ''}`}>
          {resultado?.contenido.map((p) => (
            <Link
              key={p.id}
              to={`/catalogo/${p.id}`}
              className="group overflow-hidden rounded-xl bg-white ring-1 ring-gray-200 transition hover:shadow-md hover:ring-marca-500"
            >
              <ProductoImagen producto={p} className="h-44 w-full" />
              <div className="p-4">
                <p className="text-xs font-medium text-marca-700">{p.categoriaNombre}</p>
                <p className="mt-0.5 font-semibold group-hover:text-marca-700">{p.nombre}</p>
                <p className="text-xs text-gray-500">{p.nombreFinca}</p>
                <ResumenEstrellas promedio={p.calificacionPromedio} total={p.totalCalificaciones} />
                <div className="mt-3 flex items-end justify-between">
                  <p className="text-lg font-bold">
                    {formatoPrecio(p.precio)}
                    <span className="text-xs font-normal text-gray-500"> / {p.unidad}</span>
                  </p>
                  {Number(p.stock) > 0 ? (
                    <span className="text-xs text-gray-500">{formatoCantidad(p.stock)} disp.</span>
                  ) : (
                    <span className="rounded-full bg-red-50 px-2 py-0.5 text-xs text-red-600">Agotado</span>
                  )}
                </div>
              </div>
            </Link>
          ))}
        </div>
      )}

      {resultado && resultado.totalPaginas > 1 && (
        <nav className="mt-8 flex items-center justify-center gap-3" aria-label="Paginación">
          <button
            disabled={pagina === 0}
            onClick={() => actualizarPagina(pagina - 1)}
            className="rounded-lg border border-gray-300 bg-white px-3 py-1.5 text-sm hover:bg-gray-50 disabled:opacity-40"
          >
            Anterior
          </button>
          <span className="text-sm text-gray-600">
            Página {pagina + 1} de {resultado.totalPaginas}
          </span>
          <button
            disabled={pagina + 1 >= resultado.totalPaginas}
            onClick={() => actualizarPagina(pagina + 1)}
            className="rounded-lg border border-gray-300 bg-white px-3 py-1.5 text-sm hover:bg-gray-50 disabled:opacity-40"
          >
            Siguiente
          </button>
        </nav>
      )}
    </section>
  )
}
