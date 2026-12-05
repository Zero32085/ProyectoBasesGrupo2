const API_URL = "http://127.0.0.1:8000";

async function peticion(ruta, metodo, body){
    const res = await fetch(`${API_URL}${ruta}`, {
        method: metodo,
        headers: {"Content-Type": "application/json"},
        body: JSON.stringify(body)
    });

    const data = await res.json();

    if(!res.ok){
        throw new Error(data.detail || "Ocurio un error en la solicitud");
    }

    return data;
}

function getMarcas(){
    return peticion("/marcas", "GET");
}

function crearMarca(marca){
    return peticion("/marcas/registro", "POST", marca);
}

function actualizarMarca(id, marca){
    return peticion(`/marcas/${id}`, "PUT", marca);
}

function eliminarMarca(id){
    return peticion(`/marcas/${id}`, "DELETE");
}

export{getMarcas, crearMarca, actualizarMarca, eliminarMarca}