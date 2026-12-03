import Link from 'next/link';

export const metadata = {
  title: 'SportHub | Inicio',
  description: 'Consulta el catalogo publico de canchas SportHub.'
};

export default function Home() {
  return (
    <main>
      <p className="eyebrow">SPORT HUB</p>
      <h1>Espacios para jugar.</h1>
      <p>Consulta disponibilidad de canchas y el estado de tu reserva.</p>
      <div className="home-actions">
        <Link className="button" href="/canchas">Ver canchas</Link>
        <a
          className="button button-secondary"
          href="http://localhost:5174"
          target="_blank"
          rel="noreferrer"
        >
          Ver kiosko en vivo
        </a>
      </div>
      <form action="/reserva" method="GET">
        <label>Codigo de reserva<input name="codigo" placeholder="RES-0001" required /></label>
        <button>Consultar estado</button>
      </form>
    </main>
  );
}
