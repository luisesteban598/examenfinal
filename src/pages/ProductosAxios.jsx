
import { useState, useEffect } from 'react';
import axios from 'axios';

import {
  apiDummy,
  ENDPOINT_PRODUCTOS_DUMMYJSON,
} from '../services/apiDummy.js';
import { useCarritoStore } from '../store/useCarritoStore.js';
import { formatearPrecio, normalizarTexto } from '../utils/formato.js';

function ProductosAxios({
  endpoint = ENDPOINT_PRODUCTOS_DUMMYJSON,
  titulo = 'Productos de DummyJSON',
  categoriaPorDefecto,
} = {}) {
  //ESTADOS LOCALES 
  const [productos, setProductos] = useState([]);
  const [cargando, setCargando] = useState(true);
  const [error, setError] = useState(null);
  const [busqueda, setBusqueda] = useState('');
  const [ordenPrecio, setOrdenPrecio] = useState('original');
  const [intento, setIntento] = useState(0);
  // ---------- ESTADO GLOBAL (Zustand) ----------
  const agregarProducto = useCarritoStore((state) => state.agregarProducto);

  //  EFECTO: carga productos de mercado 
  useEffect(() => {
    const controlador = new AbortController();

    const cargarProductos = async () => {
      try {
        setCargando(true);

        // Axios: la respuesta ya viene convertida en "data"
        const respuesta = await apiDummy.get(endpoint, {
          signal: controlador.signal,
        });

        // DummyJSON responde { products: [...], total, skip, limit }
        const normalizados = respuesta.data.products.map((p) => ({
          id: `dj-${p.id}`, // prefijo para no chocar con productos de fetch
          titulo: p.title,
          precio: p.price,
          imagen: p.thumbnail,
          categoria: categoriaPorDefecto ?? p.category,
        }));

        setProductos(normalizados);
        setError(null);
      } catch (err) {
        // axios.isCancel detecta peticiones canceladas
        if (!axios.isCancel(err)) {
          setError('No se pudieron cargar los productos. ' + err.message);
        }
      } finally {
        if (!controlador.signal.aborted) setCargando(false);
      }
    };

    cargarProductos();

    // Limpieza: cancelamos la petición si se desmonta el componente
    return () => controlador.abort();
  }, [intento]);

  const productosFiltrados = productos.filter((producto) =>
    normalizarTexto(producto.titulo).includes(normalizarTexto(busqueda))
  );
  const productosOrdenados = [...productosFiltrados];
  if (ordenPrecio === 'ascendente') {
    productosOrdenados.sort((a, b) => a.precio - b.precio);
  } else if (ordenPrecio === 'descendente') {
    productosOrdenados.sort((a, b) => b.precio - a.precio);
  }

  return (
    <div>
      <div className="catalogo__barra">
        <h2 className="catalogo__titulo">
          {titulo}{' '}
          <span className="etiqueta etiqueta--axios">Axios</span>
        </h2>
        <input
          type="search"
          className="buscador"
          placeholder="Buscar producto..."
          value={busqueda}
          onChange={(e) => setBusqueda(e.target.value)}
        />
        {busqueda && (
          <button
            type="button"
            className="btn btn--peligro"
            onClick={() => setBusqueda('')}
          >
            Limpiar búsqueda
          </button>
        )}
        <select
          className="buscador"
          value={ordenPrecio}
          onChange={(e) => setOrdenPrecio(e.target.value)}
        >
          <option value="original">Orden original</option>
          <option value="ascendente">Precio: menor a mayor</option>
          <option value="descendente">Precio: mayor a menor</option>
        </select>
        <p className="catalogo__conteo" aria-live="polite">
          Mostrando {productosOrdenados.length} de {productos.length} alimentos
        </p>
      </div>

      {/* Render condicional con operadores ternarios */}
      {cargando ? (
        <div className="estado estado--cargando">
          <span className="spinner" aria-hidden="true"></span>
          Cargando productos de DummyJSON con Axios...
        </div>
      ) : error ? (
        <div className="estado estado--error" role="alert">
          <p>⚠️ {error}</p>
          <button
            type="button"
            className="btn btn--primario"
            onClick={() => setIntento((actual) => actual + 1)}
          >
            Reintentar
          </button>
        </div>
      ) : productosFiltrados.length === 0 ? (
        <p className="estado">
          No hay alimentos que coincidan con "{busqueda}".
        </p>
      ) : (
        <div className="grilla">
          {productosOrdenados.map((producto) => (
            <article key={producto.id} className="tarjeta">
              <div className="tarjeta__imagen">
                <img src={producto.imagen} alt={producto.titulo} loading="lazy" />
              </div>
              <span className="tarjeta__categoria">{producto.categoria}</span>
              <h3 className="tarjeta__titulo">{producto.titulo}</h3>
              <p className="tarjeta__precio">{formatearPrecio(producto.precio)}</p>
              <button
                type="button"
                className="btn btn--primario"
                onClick={() => agregarProducto(producto)}
              >
                Agregar al carrito
              </button>
            </article>
          ))}
        </div>
      )}
    </div>
  );
}

export default ProductosAxios;
