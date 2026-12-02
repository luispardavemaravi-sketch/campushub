import Link from 'next/link';
export const metadata = { title: 'SportHub | Inicio', description: 'Consulta el catálogo público de canchas SportHub.' };
export default function Home() { return <main><p className="eyebrow">SPORT HUB</p><h1>Espacios para jugar.</h1><p>Consulta disponibilidad de canchas y el estado de tu reserva.</p><Link className="button" href="/canchas">Ver canchas</Link><form action="/reserva" method="GET"><label>Código de reserva<input name="codigo" placeholder="RES-0001" required /></label><button>Consultar estado</button></form></main>; }
