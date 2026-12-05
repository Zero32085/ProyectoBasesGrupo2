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


function getCiudades(soloActivos = false) {
    const query = soloActivos ? "?solo_activos=true" : "";
    return peticion(`/ubicaciones/ciudades${query}`, "GET");
}

function crearCiudad(ciudad) {
    return peticion("/ubicaciones/ciudades/registro", "POST", ciudad);
}

function actualizarCiudad(id, ciudad) {
    return peticion(`/ubicaciones/ciudades/${id}`, "PUT", ciudad);
}

function eliminarCiudad(id) {
    return peticion(`/ubicaciones/ciudades/${id}`, "DELETE");
}

export {
    getCiudades,
    crearCiudad,
    actualizarCiudad,
    eliminarCiudad
};