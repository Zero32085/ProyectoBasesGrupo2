const API_URL = "http://127.0.0.1:8000";

async function peticion(ruta, metodo, body) {
    const opciones = {
        method: metodo,
        headers: {
            "Content-Type": "application/json"
        }
    };

    if (body !== undefined) {
        opciones.body = JSON.stringify(body);
    }

    const res = await fetch(`${API_URL}${ruta}`, opciones);
    let data = null;
    try {
        data = await res.json();
    } catch {
        data = null;
    }

    if (!res.ok) {
        const detalle =
            typeof data?.detail === "string"
                ? data.detail
                : data?.detail?.[0]?.msg || "Error en la solicitud de envío a domicilio";
        throw new Error(detalle);
    }

    return data;
}

export function registrarPedidoDomicilio(payload) {
    return peticion("/pedidos-domicilio", "POST", payload);
}

export function getPedidoDomicilioPorFactura(idFactura) {
    return peticion(`/pedidos-domicilio/factura/${idFactura}`, "GET");
}

// Lista los pedidos a domicilio. Con estado = 1 solo trae los "En camino".
export function listarPedidosDomicilio(estado) {
    const consulta = estado ? `?estado=${estado}` : "";
    return peticion(`/pedidos-domicilio${consulta}`, "GET");
}

// Marca un pedido como entregado (estado 2) y registra la hora de entrega.
export function marcarPedidoEntregado(idPedido) {
    return peticion(`/pedidos-domicilio/${idPedido}/entregar`, "PATCH");
}
