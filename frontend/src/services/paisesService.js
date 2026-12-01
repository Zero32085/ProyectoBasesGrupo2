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


function getPaises(soloActivos = false) {
    const query = soloActivos ? "?solo_activos=true" : "";
    return peticion(`/ubicaciones/paises${query}`, "GET");
}

function crearPais(pais){
    return peticion("/ubicaciones/paises/registro", "POST", pais);
}

function actualizarPais(id, pais){
    return peticion(`/ubicaciones/paises/${id}`, "PUT", pais)
}

function eliminarPais(id){
    return peticion(`/ubicaciones/paises/${id}`, "DELETE")
}

export {
    getPaises,
    crearPais,
    actualizarPais,
    eliminarPais
};
