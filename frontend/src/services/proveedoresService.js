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


function getProveedores(){
    return peticion("/proveedores", "GET");
}

function crearProveedor(proveedor){
    return peticion("/proveedores/registro", "POST", proveedor);
}

function actualizarProveedor(id, proveedor){
    return peticion(`/proveedores/${id}`, "PUT", proveedor)
}

function eliminarProveedor(id){
    return peticion(`/proveedores/${id}`, "DELETE")
}

export {
    getProveedores,
    crearProveedor,
    actualizarProveedor,
    eliminarProveedor
};
