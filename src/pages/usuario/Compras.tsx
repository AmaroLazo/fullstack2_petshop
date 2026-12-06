import { Link } from 'react-router'
import { Package, RefreshCw } from 'lucide-react'
import { useHistorialCompras } from '../../hooks/useHistorialCompras'
import { leerCompraPendiente } from '../../lib/compra'
import { formatearDireccion } from '../../lib/direccion'

const moneda = new Intl.NumberFormat('es-CL', { style: 'currency', currency: 'CLP' })
const dinero = (valor: number) => moneda.format(valor ?? 0)
const estados: Record<string, string> = { PENDIENTE: 'Pendiente', CANCELADO: 'Cancelado', EN_PREPARACION: 'En preparación', ENVIADO: 'Enviado', ENTREGADO: 'Entregado' }

function fecha(valor?: string) {
  const instante = new Date(valor ?? '')
  return Number.isFinite(instante.getTime()) ? instante.toLocaleString('es-CL') : 'Fecha no disponible'
}

export const Compras = () => {
  const { usuario, pedidos, pagos, pagosNoDisponibles, pagina, setPagina,
    totalPaginas, cargando, error, reintentar } = useHistorialCompras()

  if (!usuario) return <section className="hc-profile-panel"><h1>Historial de compras</h1><p>Debes <Link to="/login?redirect=%2Fcompras" className="underline">iniciar sesión</Link> para consultar tus pedidos.</p></section>

  return <section className="hc-profile-panel">
    <div className="hc-profile-heading">
      <div><h1>Historial de compras</h1><p>Consulta los productos, el envío y el pago de cada pedido.</p></div>
    </div>
    {usuario.role === 'CUSTOMER' && leerCompraPendiente(usuario.userId) &&
      <Link to="/checkout" className="hc-profile-secondary">Revisar compra pendiente</Link>}
    {cargando && <p role="status">Consultando tus pedidos...</p>}
    {error && <div role="alert" className="hc-profile-card"><p>{error}</p><button type="button" className="hc-profile-secondary" onClick={reintentar}><RefreshCw size={16}/> Reintentar</button></div>}
    {!cargando && !error && !pedidos.length && <div className="hc-profile-empty"><Package size={38}/><h2>Aún no tienes pedidos</h2><p>Cuando realices un pedido aparecerá aquí.</p><Link to="/catalogo" className="hc-profile-primary">Explorar catálogo</Link></div>}
    {!cargando && !error && pedidos.length > 0 && <div className="hc-profile-order-list">
      {pedidos.map((pedido) => {
        const pago = pagos[pedido.orderId]
        const direccion = formatearDireccion(pedido.shippingAddress)
        const unidades = pedido.items?.reduce((total, item) => total + item.quantity, 0) ?? 0
        return <article className="hc-profile-card" key={pedido.orderId}>
          <div className="hc-profile-order-top">
            <div><h2>Pedido #{pedido.numeroCompra}</h2><p>Realizado el {fecha(pedido.createdAt)}</p></div>
            <span className="hc-profile-status">{estados[pedido.status] || pedido.status}</span>
          </div>
          <h3 className="mb-2 font-bold">Productos ({unidades} {unidades === 1 ? 'unidad' : 'unidades'})</h3>
          {unidades > 0 ? <ul className="hc-profile-order-items">
            {pedido.items.map((item) => <li key={item.id} className="flex flex-wrap justify-between gap-x-4 gap-y-1 rounded-lg bg-[#FCF8FD] px-3 py-2">
              <div className="min-w-0 break-words">
                <span>{item.quantity} × {item.productName}</span>
                <p className="text-sm text-[#68586d]">{dinero(item.unitPrice)} por unidad</p>
              </div>
              <strong>{dinero(item.subtotal)}</strong>
            </li>)}
          </ul> : <p className="hc-profile-muted">Detalle de productos no disponible.</p>}
          <div className="hc-profile-order-total"><span>Total de productos</span><strong>{dinero(pedido.total)}</strong></div>
          <div className="mt-4 grid gap-3 md:grid-cols-2">
            <section className="min-w-0 rounded-xl bg-[#FCF8FD] p-3">
              <h3 className="font-bold">Envío</h3>
              <p className="break-words">{direccion || 'Dirección de envío no disponible.'}</p>
              {pedido.updatedAt && pedido.updatedAt !== pedido.createdAt &&
                <p className="mt-1 text-sm text-[#68586d]">Última actualización {fecha(pedido.updatedAt)}</p>}
            </section>
            <section className="min-w-0 rounded-xl bg-[#FCF8FD] p-3">
              <h3 className="font-bold">Pago</h3>
              {pago ? <>
                <p><strong>{dinero(pago.amount)}</strong> · {pago.method === 'CREDITO' ? 'Crédito' : 'Débito'}</p>
                <p className="text-sm text-[#68586d]">{pago.installments ?? 1} cuota(s) · {fecha(pago.transactionDate)}</p>
              </> : <p className="hc-profile-muted">{pagosNoDisponibles.includes(pedido.orderId)
                ? 'No se pudo consultar el pago de este pedido.' : pago === null ? 'Sin pago confirmado.' : 'Consultando pago…'}</p>}
            </section>
          </div>
        </article>
      })}
    </div>}
    {!cargando && !error && totalPaginas > 1 && <nav aria-label="Paginación del historial" className="mt-4 flex flex-wrap items-center gap-3">
      <button type="button" className="hc-profile-secondary" disabled={pagina === 0} onClick={() => setPagina(pagina - 1)}>Anterior</button>
      <span aria-live="polite">Página {pagina + 1} de {totalPaginas}</span>
      <button type="button" className="hc-profile-secondary" disabled={pagina + 1 >= totalPaginas} onClick={() => setPagina(pagina + 1)}>Siguiente</button>
    </nav>}
  </section>
}
