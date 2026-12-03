//pie de página con el año actual y el nombre del autor
function Footer() {
  const anio = new Date().getFullYear();

  return (
    <footer className="footer">
      <p>
        © {anio} · Luis Esteban Noriega · Ficha 3223899
      </p>
      
    </footer>
  );
}

export default Footer;
