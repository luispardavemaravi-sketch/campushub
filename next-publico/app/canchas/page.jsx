import Link from 'next/link';
const API = process.env.API_URL || 'http://localhost:3000';
export const metadata = { title: 'Catálogo de canchas | SportHub', description: 'Explora el catálogo público de canchas deportivas.' };
export const dynamic = 'force-dynamic';
async function getCanchas() { try { const r = await fetch(`${API}/canchas`, { cache: 'no-store' }); if (!r.ok) return null; return r.json(); } catch { return null; } }
export default async function Catalogo() { const canchas = await getCanchas(); return <main><Link href="/">← Inicio</Link><p className="eyebrow">CATÁLOGO PÚBLICO · SSR</p><h1>Canchas deportivas</h1>{!canchas ? <p className="notice">No se pudo consultar el API. Verifica JSON Server en el puerto 3000.</p> : <div className="cards">{canchas.map(c => <article key={c.id}><p>{c.complejo}</p><h2>{c.nombre}</h2><span>{c.estado} · capacidad {c.capacidad}</span><Link href={`/canchas/${c.id}`}>Ver detalle →</Link></article>)}</div>}</main>; }
