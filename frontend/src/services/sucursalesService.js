const API_URL = "http://127.0.0.1:8000";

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
        throw new Error(
            typeof data.detail === "string"
                ? data.detail
                : "Ocurrio un error en la solicitud"
        );
    }

    return data;
}

function getSucursales(soloActivos = false) {
    const query = soloActivos ? "?solo_activos=true" : "";
    return peticion(`/sucursales${query}`, "GET");
}

function crearSucursal(sucursal) {
    return peticion("/sucursales/registro", "POST", sucursal);
}

function actualizarSucursal(id, sucursal) {
    return peticion(`/sucursales/${id}`, "PUT", sucursal);
}

function eliminarSucursal(id) {
    return peticion(`/sucursales/${id}`, "DELETE");
}

export {
    getSucursales,
    crearSucursal,
    actualizarSucursal,
    eliminarSucursal
};