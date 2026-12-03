
import { useState, useEffect } from 'react';

import {
  DUMMYJSON_BASE_URL,
  ENDPOINT_PRODUCTOS_ALIMENTOS,
} from '../services/apiDummy.js';
import { useCarritoStore } from '../store/useCarritoStore.js';
import { formatearPrecio, normalizarTexto } from '../utils/formato.js';

function ProductosFetch() {
  // ---------- ESTADOS LOCALES ----------
  const [productos, setProductos] = useState([]); // datos de la API
  const [cargando, setCargando] = useState(true); // ¿está cargando?
  const [error, setError] = useState(null); // mensaje de error
  const [busqueda, setBusqueda] = useState(''); // texto del buscador
  const [ordenPrecio, setOrdenPrecio] = useState('original');
  const [intento, setIntento] = useState(0);

  // ---------- ESTADO GLOBAL (Zustand) ----------
  const agregarProducto = useCarritoStore((state) => state.agregarProducto);

  // ---------- EFECTO: PETICIÓN A LA API ----------
  // El arreglo vacío [] significa: "ejecútalo solo al montar".
  useEffect(() => {
    // AbortController permite CANCELAR la petición si el usuario
    // cambia de página antes de que lleguen los datos.
    const controlador = new AbortController();

    const cargarProductos = async () => {
      try {
        setCargando(true);

        // 1. Hacemos la petición
        const respuesta = await fetch(
          `${DUMMYJSON_BASE_URL}${ENDPOINT_PRODUCTOS_ALIMENTOS}`,
          {
            signal: controlador.signal,
          }
        );

        // 2. fetch NO lanza error con 404/500: hay que revisarlo a mano
        if (!respuesta.ok) {
          throw new Error(`Error HTTP ${respuesta.status}`);
        }

        // 3. Convertimos el cuerpo de la respuesta a JSON
        const datos = await respuesta.json();

        // DummyJSON envuelve la lista en la propiedad "products".
        // Normalizamos los datos con nuestros propios nombres en español.
        const normalizados = datos.products.map((p) => ({
          id: `fetch-${p.id}`,
          titulo: p.title,
          precio: p.price,
          imagen: p.thumbnail,
          categoria: 'Alimentos',
        }));

        setProductos(normalizados);
        setError(null);
      } catch (err) {
        // Si fue una cancelación, no es un error real
        if (err.name !== 'AbortError') {
          setError('No se pudieron cargar los productos. ' + err.message);
        }
      } finally {
        // Solo apagamos el "cargando" si la petición no fue cancelada
        if (!controlador.signal.aborted) setCargando(false);
      }
    };

    cargarProductos();

    // FUNCIÓN DE LIMPIEZA: se ejecuta al desmontar el componente
    return () => controlador.abort();
  }, [intento]);

  // ---------- FILTRO DEL BUSCADOR ----------
  // No necesita otro estado: se calcula en cada render.
  const productosFiltrados = productos.filter((p) =>
    normalizarTexto(p.titulo).includes(normalizarTexto(busqueda))
  );
  const productosOrdenados = [...productosFiltrados];
  if (ordenPrecio === 'ascendente') {
    productosOrdenados.sort((a, b) => a.precio - b.precio);
  } else if (ordenPrecio === 'descendente') {
    productosOrdenados.sort((a, b) => b.precio - a.precio);
  }

  // ---------- RENDER CONDICIONAL ----------
  if (cargando) {
    return (
      <div className="estado estado--cargando">
        <span className="spinner" aria-hidden="true"></span>
        Cargando alimentos con fetch...
      </div>
    );
  }

  if (error) {
    return (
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
    );
  }

  return (
    <div>
      <div className="catalogo__barra">
        <h2 className="catalogo__titulo">
          Productos de mercado <span className="etiqueta">fetch</span>
        </h2>

        {/* Input CONTROLADO: su valor vive en el estado "busqueda" */}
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

      {productosFiltrados.length === 0 ? (
        <p className="estado">No hay productos que coincidan con "{busqueda}".</p>
      ) : (
        <div className="grilla">
          {/* Pintamos cada producto directamente aquí (sin props) */}
          {productosOrdenados.map((producto) => (
            <article key={producto.id} className="tarjeta">
              <div className="tarjeta__imagen">
                <img src={producto.imagen} alt={producto.titulo} loading="lazy" />
              </div>
              <span className="tarjeta__categoria">{producto.categoria}</span>
              <h3 className="tarjeta__titulo">{producto.titulo}</h3>
              <p className="tarjeta__precio">{formatearPrecio(producto.precio)}</p>

              {/* Acción de Zustand: agregar al carrito global */}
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

export default ProductosFetch;
