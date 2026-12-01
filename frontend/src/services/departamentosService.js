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

function getDepartamentos(soloActivos = false) {
    const query = soloActivos ? "?solo_activos=true" : "";
    return peticion(`/ubicaciones/departamentos${query}`, "GET");
}

function crearDepartamento(departamento) {
    return peticion("/ubicaciones/departamentos/registro", "POST", departamento);
}

function actualizarDepartamento(id, departamento) {
    return peticion(`/ubicaciones/departamentos/${id}`, "PUT", departamento);
}

function eliminarDepartamento(id) {
    return peticion(`/ubicaciones/departamentos/${id}`, "DELETE");
}

export {
    getDepartamentos,
    crearDepartamento,
    actualizarDepartamento,
    eliminarDepartamento
};