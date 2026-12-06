// @vitest-environment jsdom
import { cleanup, fireEvent, render, screen } from '@testing-library/react'
import { Link, MemoryRouter, Route, Routes } from 'react-router'
import { afterEach, expect, it, vi } from 'vitest'
import { obtenerProductoPorId } from '../../services/producto.service'
import { DetalleProducto } from './DetalleProducto'

vi.mock('../../hooks/useAuth', () => ({ useAuth: () => ({ usuario: null }) }))
vi.mock('../../hooks/useCarrito', () => ({ useCarrito: () => ({ agregar: vi.fn() }) }))
vi.mock('../../services/producto.service', () => ({ obtenerProductoPorId: vi.fn() }))

afterEach(() => {
  cleanup()
  vi.restoreAllMocks()
})

it('abre el inicio de cada producto sin desplazar al cambiar la cantidad', async () => {
  const scroll = vi.spyOn(window, 'scrollTo').mockImplementation(() => {})
  vi.mocked(obtenerProductoPorId).mockImplementation(async id => ({
    id,
    name: `Producto ${id}`,
    price: 3000,
    stockQuantity: 3,
    active: true,
    available: true,
  }))

  render(
    <MemoryRouter initialEntries={['/catalogo']}>
      <Link to="/producto/1">Ver primero</Link>
      <Link to="/producto/2">Ver segundo</Link>
      <Routes>
        <Route path="/catalogo" element={<p>Catálogo</p>} />
        <Route path="/producto/:id" element={<DetalleProducto />} />
      </Routes>
    </MemoryRouter>,
  )

  fireEvent.click(screen.getByRole('link', { name: 'Ver primero' }))
  expect(scroll).toHaveBeenLastCalledWith({ top: 0, left: 0, behavior: 'instant' })
  await screen.findByRole('heading', { name: 'Producto 1' })

  scroll.mockClear()
  fireEvent.click(screen.getByRole('button', { name: 'Aumentar cantidad' }))
  expect(scroll).not.toHaveBeenCalled()

  fireEvent.click(screen.getByRole('link', { name: 'Ver segundo' }))
  expect(scroll).toHaveBeenLastCalledWith({ top: 0, left: 0, behavior: 'instant' })
  await screen.findByRole('heading', { name: 'Producto 2' })
})
