const API_URL = import.meta.env.VITE_API_URL || "http://localhost:8000";

function formatearDetail(detail) {
    if (typeof detail === "string") {
        return detail;
    }

    if (Array.isArray(detail) && detail.length > 0) {
        const partes = detail
            .map((err) => {
                if (typeof err === "string") {
                    return err;
                }
                const msg = (err?.msg || "").replace(/^Value error,\s*/i, "").trim();
                if (!msg) {
                    return null;
                }
                const ultimoCampo = Array.isArray(err?.loc)
                    ? err.loc[err.loc.length - 1]
                    : null;
                const esCampoReal = ultimoCampo && ultimoCampo !== "body";
                return esCampoReal ? `${ultimoCampo}: ${msg}` : msg;
            })
            .filter(Boolean);

        return partes.length > 0
            ? partes.join(" | ")
            : "Ocurrió un error en la solicitud";
    }

    if (detail && typeof detail === "object") {
        return detail.msg || detail.message || "Ocurrió un error en la solicitud";
    }

    return "Ocurrió un error en la solicitud";
}

async function peticion(ruta, metodo, body) {
    const opciones = {
        method: metodo,
        headers: {
            "Content-Type": "application/json",
        },
    };

    if (body !== undefined) {
        opciones.body = JSON.stringify(body);
    }

    const res = await fetch(`${API_URL}${ruta}`, opciones);

    let data = null;
    try {
        data = await res.json();
    } catch {
        data = null;
    }

    if (!res.ok) {
        throw new Error(formatearDetail(data?.detail));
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
    eliminarDireccion,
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
        estado: typeof payloadDireccion.estado === "string"
        ? payloadDireccion.estado.trim() || 1
        : (payloadDireccion.estado ?? 1),
    };

    if (payloadDireccion.calle && payloadDireccion.calle.trim()) {
        body.calle = payloadDireccion.calle.trim();
    }

    const respuesta = await fetch(`${API_URL}/clientes/direccion?${params.toString()}`, {
        method: "POST",
        headers: {
            "Content-Type": "application/json",
        },
        body: JSON.stringify(body),
    });

    let errorData = null;
    if (!respuesta.ok) {
        try {
            errorData = await respuesta.json();
        } catch {
            errorData = null;
        }
        throw new Error(formatearDetail(errorData?.detail));
    }

    return respuesta.json();
}