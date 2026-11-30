import { api } from '../api.js';
import { exigirSesion } from '../carrito.js';
import { dinero, html } from '../html.js';
import { esDuenio } from '../sesion.js';

/**
 * Listado de pedidos/reservas realizadas en la librería.
 * Solo accesible por el personal/dueño de la librería (GET /api/pedidos).
 */
export default {
    titulo: ({ permitido }) => (permitido ? 'Pedidos' : 'Sin permiso'),
    estilos: ['css/paginas/pedidos.css'],

    cargar: () => exigirSesion('/pedidos', async () => {
        if (!esDuenio()) {
            return { permitido: false, pedidos: [] };
        }
        const { data } = await api('/pedidos');
        return { permitido: true, pedidos: data };
    }),

    render: ({ permitido, pedidos }) => (permitido ? listado(pedidos) : sinPermiso()),
};

function sinPermiso() {
    return html`
        <section class="pedidos-pagina container">
            <h1>Sin permiso</h1>
            <p class="pedidos-vacio">Solo el personal de la librería puede consultar el listado de pedidos.</p>
            <p><a class="btn" href="#/catalogo">Volver al catálogo</a></p>
        </section>
    `;
}

function listado(pedidos) {
    return html`
        <section class="pedidos-pagina container">
            <header class="pedidos-cabecera">
                <h1>Pedidos recibidos</h1>
                <p class="pedidos-resumen">${pedidos.length} ${pedidos.length === 1 ? 'reserva registrada' : 'reservas registradas'}</p>
            </header>

            ${pedidos.length === 0
                ? html`<p class="pedidos-vacio">Todavía no hay pedidos registrados.</p>`
                : html`<div class="pedidos-lista">${pedidos.map(tarjetaPedido)}</div>`}
        </section>
    `;
}

function tarjetaPedido(p) {
    return html`
        <article class="pedido-card">
            <div class="pedido-card-header">
                <div>
                    <h2>Pedido #${p.id}</h2>
                    <span class="pedido-fecha">${formatearFecha(p.created_at)}</span>
                </div>
                <strong class="pedido-total">${dinero(p.total)}</strong>
            </div>

            <dl class="pedido-cliente">
                <div><dt>Cliente</dt><dd>${p.first_name} ${p.last_name} (@${p.username})</dd></div>
                <div><dt>DNI</dt><dd>${p.dni}</dd></div>
                <div><dt>Email</dt><dd>${p.email}</dd></div>
                <div><dt>Teléfono</dt><dd>${p.phone}</dd></div>
                <div><dt>Pago</dt><dd>${p.payment_method}</dd></div>
            </dl>

            <table class="pedido-items">
                <thead>
                    <tr>
                        <th>Libro</th>
                        <th>Cant.</th>
                        <th>Precio unit.</th>
                        <th>Subtotal</th>
                    </tr>
                </thead>
                <tbody>
                    ${p.items.map((item) => html`
                        <tr>
                            <td>${item.title}</td>
                            <td>${item.quantity}</td>
                            <td>${dinero(item.unit_price)}</td>
                            <td>${dinero(item.subtotal)}</td>
                        </tr>
                    `)}
                </tbody>
            </table>
        </article>
    `;
}

function formatearFecha(valor) {
    if (!valor) return '';
    const fecha = new Date(String(valor).replace(' ', 'T') + 'Z');
    if (Number.isNaN(fecha.getTime())) return String(valor);
    return fecha.toLocaleString('es-AR', { dateStyle: 'short', timeStyle: 'short' });
}
