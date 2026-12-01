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


function getDirecciones() {
    return peticion("/ubicaciones/direcciones", "GET");
}

function crearDireccion(direccion) {
    return peticion("/ubicaciones/direcciones/registro", "POST", direccion);
}

function actualizarDireccion(id, direccion) {
    return peticion(`/ubicaciones/direcciones/${id}`, "PUT", direccion);
}

function eliminarDireccion(id) {
    return peticion(`/ubicaciones/direcciones/${id}`, "DELETE");
}

export {
    getDirecciones,
    crearDireccion,
    actualizarDireccion,
    eliminarDireccion
};