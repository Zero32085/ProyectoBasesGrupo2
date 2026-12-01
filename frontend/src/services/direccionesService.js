const API_URL = import.meta.env.VITE_API_URL || "http://localhost:8000";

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

export async function guardarDireccionCliente(idPersona, payloadDireccion) {
    if (!idPersona) {
        throw new Error("Debes iniciar sesión para guardar una dirección de envío.");
    }

    const params = new URLSearchParams({
        id_persona: String(idPersona),
    });

    const body = {
        Id_Ciudad: Number(payloadDireccion.Id_Ciudad ?? 1),
        colonia: payloadDireccion.colonia?.trim(),
        referencia: payloadDireccion.referencia?.trim(),
    };

    if (payloadDireccion.calle && payloadDireccion.calle.trim()) {
        body.calle = payloadDireccion.calle.trim();
    }

    if (payloadDireccion.nombre_destinatario && payloadDireccion.nombre_destinatario.trim()) {
        body.nombre_destinatario = payloadDireccion.nombre_destinatario.trim();
    }

    const respuesta = await fetch(`${API_URL}/clientes/direccion?${params.toString()}`, {
        method: "POST",
        headers: {
        "Content-Type": "application/json",
        },
        body: JSON.stringify(body),
    });

    if (!respuesta.ok) {
        const errorData = await respuesta.json().catch(() => ({}));
        let mensajeError = "No se pudo guardar la dirección de envío.";

        if (typeof errorData.detail === "string") {
        mensajeError = errorData.detail;
        } else if (Array.isArray(errorData.detail) && errorData.detail.length > 0) {
        // Errores de validación 422 de FastAPI/Pydantic
        mensajeError = errorData.detail
            .map((err) => err.msg || "Dato inválido")
            .join(", ");
        }

        throw new Error(mensajeError);
    }

    return respuesta.json();
}
