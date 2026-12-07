import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { getProducts } from '../data/api';
import { formatCLP, formatRequests } from '../utils/format';

const ARTISTS = [
  { name: 'Bad Bunny 🐰', img: '/img/bad-bunny.jpg', alt: 'Foto de Bad Bunny', text: 'Consulta oyentes mensuales, top tracks y lanzamientos más recientes vía endpoint.' },
  { name: 'The Weeknd 🌃', img: '/img/the-weeknd.jpg', alt: 'Foto de The Weeknd', text: 'Accede a métricas de streaming, colaboraciones y discografía completa en formato JSON.' },
  { name: 'Travis Scott 🌵', img: '/img/travis-scott.webp', alt: 'Foto de Travis Scott', text: 'Obtén datos de popularidad, álbumes destacados y pistas recomendadas por el algoritmo.' },
];

export default function Home() {
  const [plans, setPlans] = useState([]);
  const [error,setError]=useState('');
  useEffect(() => {
    getProducts().then((all) => setPlans(all.filter((p) => p.categoryId === 'cat-subs'))).catch(e=>setError(e.message));
  }, []);

  return (
    <>
      {error && <div className="alert alert-danger" role="alert">{error}</div>}
      <header id="inicio" className="cabecera text-center py-5 shadow-sm">
        <h1 className="display-4 fw-bold">🎶 BeatBase</h1>
        <p className="lead">Plataforma de datos musicales y APIs inspirada en Spotify 🎧</p>
        <Link to="/catalogo" className="btn btn-dark btn-lg fw-bold">Ver planes de la API 🚀</Link>
      </header>

      <main className="container py-5">
        <section id="artistas" className="text-center mb-5">
          <h2 className="mb-4">🌟 Artistas destacados para consulta</h2>
          <div className="contenedor-flex">
            {ARTISTS.map((a) => (
              <article className="tarjeta shadow-sm" key={a.name}>
                <h3 className="mb-3">{a.name}</h3>
                <img src={a.img} alt={a.alt} width="250" className="rounded" />
                <p className="mt-3">{a.text}</p>
                <p className="estado-api"><strong>Propuesta de API en desarrollo</strong></p>
              </article>
            ))}
          </div>
        </section>

        <section id="planes" className="text-center mb-5">
          <h2 className="mb-4">🚀 Planes de la API</h2>
          <div className="contenedor-flex">
            {plans.map((p, i) => (
              <article className={`tarjeta shadow-sm ${i === 1 ? 'border-primary' : 'border-success'}`} key={p.id}>
                <h3 className={i === 1 ? 'text-primary' : 'text-success'}>{p.name}</h3>
                <p>{p.description}</p>
                <p className="mb-1"><small>{formatRequests(p.requests)} / mes</small></p>
                <p className="fs-4"><strong>{formatCLP(p.price)} / mes 💳</strong></p>
                <Link to={`/producto/${p.id}`} className={`btn ${i === 1 ? 'btn-primary' : 'btn-outline-success'} mt-2 fw-bold w-100`}>
                  Ver plan
                </Link>
              </article>
            ))}
          </div>
          <Link to="/catalogo" className="btn btn-link mt-2">Ver catálogo completo (add-ons y módulos IA) →</Link>
        </section>

        <section id="demostracion" className="text-center mb-5">
          <h2 className="mb-3">Recorrido de BeatBase</h2>
          <p>Video sin audio con un recorrido por Inicio, Planes y las validaciones de Contacto.</p>
          <video controls preload="metadata" className="w-100 rounded" style={{ maxWidth: 960 }} aria-label="Demostración de navegación y validación de BeatBase">
            <source src="/media/recorrido-beatbase.mp4" type="video/mp4" />
            <track kind="captions" src="/media/recorrido-es.vtt" srcLang="es" label="Español" default />
            Tu navegador no admite video HTML. Puedes descargarlo con el enlace siguiente.
          </video>
          <p><a href="/media/recorrido-beatbase.mp4" download>Descargar el recorrido</a></p>
          <details className="text-start mx-auto" style={{ maxWidth: 960 }}>
            <summary>Descripción del recorrido</summary>
            <p>Se muestran las tarjetas de artistas y los planes propuestos. En Contacto, el formulario rechaza campos vacíos y un mensaje breve. Al completar los datos válidos, confirma la validación, aclara que no envía ni guarda datos y limpia los campos.</p>
          </details>
        </section>

        <section className="text-center bg-white p-4 rounded shadow-sm mx-auto" style={{ maxWidth: 600 }}>
          <h2 className="mb-3">¿Necesitas ayuda? 🤝</h2>
          <p className="mb-4">Si tienes dudas sobre la integración o buscas una API key personalizada, escríbenos un mensaje.</p>
          <Link to="/contacto" className="btn btn-success btn-lg fw-bold">Ir al Formulario de Contacto 📬</Link>
        </section>
      </main>
    </>
  );
}
