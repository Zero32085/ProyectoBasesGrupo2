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
        if(Array.isArray(detalle)){
            detalle = detalle
                .map(d => `${(d.loc || []).slice(1).join(".")}: ${d.msg}`)
                .join(" | ");
        }
        throw new Error(detalle || "Ocurrió un error en la solicitud");
    }

    return data;
}

function getEmpleados(buscar = ""){
    const query = buscar.trim() ? `?buscar=${encodeURIComponent(buscar.trim())}` : "";
    return peticion(`/empleados${query}`);
}

function getCatalogosEmpleado(){
    return peticion("/empleados/catalogos");
}

function crearEmpleado(empleado){
    return peticion("/empleados/registro", "POST", empleado);
}

function actualizarEmpleado(id, empleado){
    return peticion(`/empleados/${id}`, "PUT", empleado);
}

function desactivarEmpleado(id){
    return peticion(`/empleados/${id}`, "DELETE");
}

export{
    getEmpleados,
    getCatalogosEmpleado,
    crearEmpleado,
    actualizarEmpleado,
    desactivarEmpleado
}
