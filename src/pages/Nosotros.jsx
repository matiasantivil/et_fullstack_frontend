export default function Nosotros() {
    return (
        <div className="container py-4">
            <h1>Nosotros</h1>
            <p className="lead">PixelZone nació en 2024 como un emprendimiento estudiantil que quería acercar los videojuegos a todo Chile con precios justos y una atención cercana.</p>
            <div className="row g-4 my-3">
                <div className="col-lg-6">
                    <h2>Nuestra misión</h2>
                    <p>Ofrecer un catálogo curado de videojuegos para consola y PC, con información clara de cada producto y un proceso de compra simple y seguro.</p>
                    <h2>Nuestra visión</h2>
                    <p>Ser la comunidad gamer online de referencia en Chile, conectando tiendas, jugadores y creadores locales.</p>
                    <h3 className="h5">Lo que nos mueve</h3>
                    <ul>
                        <li>Precios transparentes, sin cargos ocultos.</li>
                        <li>Entrega digital inmediata a todo el país.</li>
                        <li>Recomendaciones honestas en nuestro blog.</li>
                    </ul>
                </div>
                <figure className="col-lg-6">
                    <video className="w-100 rounded" controls preload="metadata" aria-describedby="desc-video">
                        <source src="/media/trailer.mp4" type="video/mp4" />
                        Tu navegador no puede reproducir video.
                    </video>
                    <figcaption id="desc-video" className="text-body-secondary">Video de presentación de PixelZone.</figcaption>
                </figure>
            </div>
            <h2>Desarrollador</h2>
            <div className="card p-3 d-inline-flex flex-row align-items-center gap-3">
                <img src="/img/equipo-1.svg" alt="Avatar de Matías" width="96" height="96" />
                <div>
                    <h3 className="h5 mb-1">Matías</h3>
                    <p className="mb-0">Desarrollo fullstack: frontend React, API REST con Spring Boot y base de datos.</p>
                </div>
            </div>
        </div>
    );
}
