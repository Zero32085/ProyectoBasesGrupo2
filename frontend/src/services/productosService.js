const API_URL = "http://127.0.0.1:8000";

function formatearDetail(detail) {
    if (typeof detail === "string") {
        return detail;
    }

    if (Array.isArray(detail) && detail.length > 0) {
        const partes = detail
            .map((err) => {
                if (typeof err === "string") {
                    return err;
                }
                const msg = (err?.msg || "").replace(/^Value error,\s*/i, "").trim();
                if (!msg) {
                    return null;
                }
                const ultimoCampo = Array.isArray(err?.loc)
                    ? err.loc[err.loc.length - 1]
                    : null;
                const esCampoReal = ultimoCampo && ultimoCampo !== "body";
                return esCampoReal ? `${ultimoCampo}: ${msg}` : msg;
            })
            .filter(Boolean);

        return partes.length > 0
            ? partes.join(" | ")
            : "Ocurrió un error en la solicitud";
    }

    if (detail && typeof detail === "object") {
        return detail.msg || detail.message || "Ocurrió un error en la solicitud";
    }

    return "Ocurrió un error en la solicitud";
}

async function peticion(ruta, metodo, body){
    const res = await fetch(`${API_URL}${ruta}`, {
        method: metodo,
        headers: {
            "Content-Type": "application/json"
        },
        body: JSON.stringify(body)
    });

    const data = await res.json();

    if(!res.ok){
        throw new Error(formatearDetail(data?.detail));
    }

    return data;
}

function getProductos(){
    return peticion("/productos", "GET");
}

function crearProducto(producto){
    return peticion("/productos/registro", "POST", producto);
}

function actualizarProducto(id, producto){
    return peticion(`/productos/${id}`, "PUT", producto);
}

function eliminarProducto(id) {
    return peticion(`/productos/${id}`, "DELETE");
}

function getVistaProductos(){
    return peticion("/productos/vista", "GET");
}

function getMarcas(){
    return peticion("/marcas", "GET");
}

export {
    getProductos,
    crearProducto,
    actualizarProducto,
    eliminarProducto,
    getMarcas, 
    getVistaProductos
};
