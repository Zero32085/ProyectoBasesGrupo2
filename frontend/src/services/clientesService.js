const API_URL = "http://127.0.0.1:8000";

async function peticion(ruta, metodo = "GET", body){
    const opciones = {
        method: metodo,
        headers: {"Content-Type": "application/json"}
    };
    if(body !== undefined){
        opciones.body = JSON.stringify(body);
    }

    const res = await fetch(`${API_URL}${ruta}`, opciones);
    const data = await res.json().catch(() => ({}));

    if(!res.ok){
        let detalle = data.detail;
        // FastAPI devuelve una lista cuando falla la validación (422)
        if(Array.isArray(detalle)){
            detalle = detalle
                .map(d => `${(d.loc || []).slice(1).join(".")}: ${d.msg}`)
                .join(" | ");
        }
        throw new Error(detalle || "Ocurrió un error en la solicitud");
    }

    return data;
}

function getClientes(buscar = ""){
    const query = buscar.trim() ? `?buscar=${encodeURIComponent(buscar.trim())}` : "";
    return peticion(`/clientes${query}`);
}

function crearCliente(cliente){
    return peticion("/clientes/registro", "POST", cliente);
}

function actualizarCliente(id, cliente){
    return peticion(`/clientes/${id}`, "PUT", cliente);
}

function desactivarCliente(id){
    return peticion(`/clientes/${id}`, "DELETE");
}

function getDirecciones(){
    return peticion("/ubicaciones/direcciones");
}

export{
    getClientes,
    crearCliente,
    actualizarCliente,
    desactivarCliente,
    getDirecciones
}
