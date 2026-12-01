import { agregarOIniciarSesion } from '../carrito.js';
import { conBotonDeshabilitado, confirmarAgregado, mostrarAlerta } from '../formularios.js';
import { dinero, html } from '../html.js';
import { esDuenio, sesionInicial } from '../sesion.js';

const PROMOCIONES = [
    {
        slug: 'monje-ferrari',
        title: 'El monje que vendió su Ferrari',
        cover: 'media/libros/monje-ferrari.jpg',
        categoria: 'autoayuda',
        descuento: 20,
        precio: 24399,
    },
    {
        slug: 'poder-ahora',
        title: 'El poder del ahora',
        cover: 'media/libros/poder-ahora.jpg',
        categoria: 'espiritualidad',
        descuento: 15,
        precio: 25924,
    },
];

/**
 * Promociones (#/promociones). Filtros dinámicos (descuento, categoría, precio)
 * y botón funcional para añadir al carrito sin salir de la página.
 */
export default {
    titulo: 'Promociones',
    estilos: ['css/paginas/promociones.css'],
    claseMain: 'promociones-main',

    cargar: () => sesionInicial(),

    render: () => html`
        <aside class="filtros" aria-label="Filtros de promociones">
            <form data-filtros-promo>
                <fieldset class="filtro">
                    <legend>% Descuento</legend>
                    <div class="rango">
                        <label for="desc-min">Mínimo</label>
                        <div class="rango-control">
                            <input type="range" id="desc-min" name="descMin" min="0" max="100" value="0">
                            <output for="desc-min" data-out="descMin">0%</output>
                        </div>

                        <label for="desc-max">Máximo</label>
                        <div class="rango-control">
                            <input type="range" id="desc-max" name="descMax" min="0" max="100" value="100">
                            <output for="desc-max" data-out="descMax">100%</output>
                        </div>
                    </div>
                </fieldset>
                <fieldset class="filtro">
                    <legend>Categoría</legend>
                    <div class="categorias">
                        <label>
                            <input type="checkbox" name="categoria" value="autoayuda">
                            Autoayuda
                        </label>
                        <label>
                            <input type="checkbox" name="categoria" value="espiritualidad">
                            Espiritualidad
                        </label>
                        <label>
                            <input type="checkbox" name="categoria" value="novela">
                            Novela
                        </label>
                    </div>
                </fieldset>
                <fieldset class="filtro">
                    <legend>Precio</legend>
                    <div class="rango">
                        <label for="precio-min">Mínimo</label>
                        <div class="rango-control">
                            <input type="range" id="precio-min" name="precioMin" min="0" max="100000" step="1000" value="0">
                            <output for="precio-min" data-out="precioMin">$0</output>
                        </div>
                        <label for="precio-max">Máximo</label>
                        <div class="rango-control">
                            <input type="range" id="precio-max" name="precioMax" min="0" max="100000" step="1000" value="100000">
                            <output for="precio-max" data-out="precioMax">$100.000</output>
                        </div>
                    </div>
                </fieldset>
            </form>
        </aside>
        <section class="lista-promociones" aria-labelledby="promociones-heading">
            <h2 id="promociones-heading">Promociones</h2>
            <p class="alerta-error" role="alert" hidden data-alerta></p>
            <p class="sin-resultados" hidden data-sin-resultados>No hay promociones que coincidan con esos filtros.</p>
            <div class="productos-promocion" itemscope itemtype="https://schema.org/ItemList" data-lista-promo>
                ${PROMOCIONES.map((promo) => html`
                    <article class="promocion" data-categoria="${promo.categoria}" data-descuento="${promo.descuento}" data-precio="${promo.precio}"
                             itemprop="itemListElement" itemscope itemtype="https://schema.org/Book">
                        <h3 itemprop="name"><a href="#/catalogo/${encodeURIComponent(promo.slug)}">${promo.title}</a></h3>
                        <figure>
                            <a href="#/catalogo/${encodeURIComponent(promo.slug)}">
                                <img src="${promo.cover}" itemprop="image" alt="Portada de ${promo.title}" width="150">
                            </a>
                        </figure>
                        <p class="descuento">
                            <mark>-${promo.descuento}%</mark>
                        </p>
                        <p itemprop="offers" itemscope itemtype="https://schema.org/Offer">
                            Precio:
                            <data itemprop="price" value="${promo.precio}">${dinero(promo.precio)}</data>
                            <meta itemprop="priceCurrency" content="ARS">
                        </p>
                        ${!esDuenio() && html`
                            <button type="button" class="btn-carrito" data-agregar data-libro="${promo.slug}">
                                Añadir al carrito
                            </button>
                        `}
                    </article>
                `)}
            </div>
        </section>
    `,

    montar(main, datos, { navegar }) {
        const form = main.querySelector('[data-filtros-promo]');
        const tarjetas = [...main.querySelectorAll('[data-lista-promo] > article')];
        const sinResultados = main.querySelector('[data-sin-resultados]');
        const alerta = main.querySelector('[data-alerta]');

        const out = (nombre) => form.querySelector(`[data-out="${nombre}"]`);

        function actualizarFiltros() {
            const descMin = Number(form.elements.descMin.value);
            const descMax = Number(form.elements.descMax.value);
            const precioMin = Number(form.elements.precioMin.value);
            const precioMax = Number(form.elements.precioMax.value);

            out('descMin').textContent = `${descMin}%`;
            out('descMax').textContent = `${descMax}%`;
            out('precioMin').textContent = dinero(precioMin);
            out('precioMax').textContent = dinero(precioMax);

            const categorias = [...form.querySelectorAll('input[name="categoria"]:checked')].map((c) => c.value);

            let visibles = 0;
            for (const tarjeta of tarjetas) {
                const desc = Number(tarjeta.dataset.descuento);
                const precio = Number(tarjeta.dataset.precio);
                const cat = tarjeta.dataset.categoria;

                const ok = desc >= Math.min(descMin, descMax)
                    && desc <= Math.max(descMin, descMax)
                    && precio >= Math.min(precioMin, precioMax)
                    && precio <= Math.max(precioMin, precioMax)
                    && (categorias.length === 0 || categorias.includes(cat));

                tarjeta.hidden = !ok;
                if (ok) visibles++;
            }
            sinResultados.hidden = visibles > 0;
        }

        form.addEventListener('input', actualizarFiltros);
        form.addEventListener('change', actualizarFiltros);
        actualizarFiltros();

        main.querySelector('[data-lista-promo]').addEventListener('click', async (evento) => {
            const boton = evento.target.closest('[data-agregar]');
            if (!boton) return;
            mostrarAlerta(alerta, '');
            try {
                const agregado = await conBotonDeshabilitado(boton,
                    () => agregarOIniciarSesion(boton.dataset.libro, navegar, { irAlCarrito: false }));
                if (agregado) confirmarAgregado(boton);
            } catch (error) {
                mostrarAlerta(alerta, error.message);
            }
        });
    },
};
