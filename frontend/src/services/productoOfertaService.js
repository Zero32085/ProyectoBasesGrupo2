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

function getProductosOfertas(){
    return peticion("/productosofertas", "GET");
}

function getVistaProductosOfertas(){
    return peticion("/productosofertas/vista", "GET");
}

function crearProductoOferta(productoOferta){
    return peticion("/productosofertas/registro", "POST", productoOferta);
}

function actualizarProductoOferta(id, productoOferta){
    return peticion(`/productosofertas/${id}`, "PUT", productoOferta);
}

function eliminarProductoOferta(id){
    return peticion(`/productosofertas/${id}`, "DELETE");
}

export{getProductosOfertas,getVistaProductosOfertas, crearProductoOferta, actualizarProductoOferta, eliminarProductoOferta}