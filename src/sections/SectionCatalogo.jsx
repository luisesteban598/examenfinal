
import { NavLink, Outlet } from 'react-router-dom';

import banner from '../assets/banner-catalogo.svg';

function SectionCatalogo() {
  return (
    <section className="seccion">
      {/* Imagen de la sección */}
      <img
        src={banner}
        alt="Portada del catálogo con bolsas y cajas de compras"
        className="seccion__banner"
      />

      {/* Rutas internas de la sección.
          NavLink agrega automáticamente la clase "active" a la pestaña
          de la ruta actual. "end" evita que /catalogo quede activo
          cuando estamos en rutas internas del catálogo. */}
      <div className="pestanas">
        <NavLink to="/catalogo" end className="pestanas__item">
          FakeStoreAPI (fetch)
        </NavLink>
        <NavLink to="/catalogo/axios" end className="pestanas__item">
          DummyJSON (todos)
        </NavLink>
        <NavLink to="/catalogo/axios/alimentos" className="pestanas__item">
          DummyJSON (alimentos)
        </NavLink>
      </div>

      {/* Aquí aparece el catálogo correspondiente a la pestaña seleccionada */}
      <div className="seccion__contenido">
        <Outlet />
      </div>
    </section>
  );
}

export default SectionCatalogo;
