const API_URL = "http://127.0.0.1:8000";

async function peticion(ruta, metodo, body){
    const res = await fetch(`${API_URL}${ruta}`, {
        method: metodo,
        headers: {"Content-Type": "application/json"},
        body: JSON.stringify(body)
    });

    const data = await res.json();

    if(!res.ok){
    if(Array.isArray(data.detail)){
        throw new Error(data.detail[0].msg);
    }

    throw new Error(data.detail || "Ocurrió un error en la solicitud");
}

    return data;
}

function getOfertas(){
    return peticion("/ofertas", "GET");
}

function crearOferta(oferta){
    return peticion("/ofertas/registro", "POST", oferta);
}

function actualizarOferta(id, oferta){
    return peticion(`/ofertas/${id}`, "PUT", oferta);
}

function eliminarOferta(id){
    return peticion(`/ofertas/${id}`, "DELETE");
}

export{getOfertas, crearOferta, actualizarOferta, eliminarOferta}