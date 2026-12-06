// @vitest-environment jsdom
import { act, cleanup, renderHook, waitFor } from '@testing-library/react'
import { afterEach, expect, it, vi } from 'vitest'
import { listarPedidosPorUsuario, type PedidoCliente } from '../services/pedido.service'
import { obtenerPagosPorPedido } from '../services/pago.service'
import { useHistorialCompras } from './useHistorialCompras'

vi.mock('./useAuth', () => {
  const usuario = { userId: 5 }
  const validarUsuario = async () => usuario
  return { useAuth: () => ({ usuario, validarUsuario }) }
})
vi.mock('../services/pedido.service', () => ({ listarPedidosPorUsuario: vi.fn() }))
vi.mock('../services/pago.service', () => ({ obtenerPagosPorPedido: vi.fn() }))

afterEach(cleanup)

it('conserva la numeración por cuenta entre páginas y consulta pagos por ID interno', async () => {
  const pedidos = Array.from({ length: 11 }, (_, i): PedidoCliente => ({
    orderId: 22 + i * 3,
    userId: 5,
    createdAt: new Date(Date.UTC(2026, 0, i + 1)).toISOString(),
    updatedAt: '',
    status: 'ENTREGADO',
    total: 900,
    items: [],
  }))
  vi.mocked(listarPedidosPorUsuario).mockResolvedValue(pedidos)
  vi.mocked(obtenerPagosPorPedido).mockResolvedValue([])
  const { result } = renderHook(useHistorialCompras)

  await waitFor(() => expect(result.current.pedidos[0]?.numeroCompra).toBe(11))
  expect(result.current.totalPaginas).toBe(2)
  act(() => result.current.setPagina(1))
  expect(result.current.pedidos[0]).toMatchObject({ orderId: 22, numeroCompra: 1 })
  await waitFor(() => expect(result.current.pagos[22]).toBeNull())
  expect(obtenerPagosPorPedido).toHaveBeenCalledWith(22)
})
