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
    const data = await res.json();

    if (!res.ok) {
        let mensaje = "Ocurrio un error en la solicitud";
        if (typeof data.detail === "string") {
            mensaje = data.detail;
        } else if (Array.isArray(data.detail) && data.detail.length > 0) {
            mensaje = data.detail
                .map((err) => err.msg || JSON.stringify(err))
                .join(" | ");
        }
        throw new Error(mensaje);
    }

    return data;
}

function getCompras() {
    return peticion("/compras", "GET");
}

function getDetalleCompra(idCompra) {
    return peticion(`/compras/${idCompra}/detalle`, "GET");
}

function crearCompra(compra) {
    return peticion("/compras", "POST", compra);
}

function eliminarCompra(id){
    return peticion(`/compras/${id}`, "DELETE")
}

export {
    getCompras,
    getDetalleCompra,
    crearCompra,
    eliminarCompra
};