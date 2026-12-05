const API_URL = "http://127.0.0.1:8000";

function formatearDetail(detail) {
    if (!detail) {
        return "Ocurrió un error en la solicitud";
    }
    if (typeof detail === "string") {
        return detail;
    }
    if (Array.isArray(detail)) {
        const mensajes = detail
            .map((item) => {
                if (typeof item === "string") {
                    return item;
                }
                if (item && typeof item === "object") {
                    const campo = Array.isArray(item.loc)
                        ? item.loc[item.loc.length - 1]
                        : null;
                    const msg = item.msg || "Dato inválido";
                    return campo ? `${campo}: ${msg}` : msg;
                }
                return null;
            })
            .filter(Boolean);
        return mensajes.length > 0
            ? mensajes.join(" | ")
            : "Error de validación en los datos enviados";
    }
    if (typeof detail === "object") {
        return detail.msg || detail.message || JSON.stringify(detail);
    }
    return String(detail);
}

async function peticionPost(ruta, body) {
    const res = await fetch(`${API_URL}${ruta}`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(body),
    });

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

function loginCliente(correo, password) {
    return peticionPost("/auth/cliente/login", { correo, password });
}

function registroCliente(
    primerNombre,
    segundoNombre = null,
    primerApellido,
    segundoApellido = null,
    correo,
    password,
    fechaNacimiento = null,
    telefono = null
) {
    return peticionPost("/auth/cliente/registro", {
        primerNombre,
        segundoNombre,
        primerApellido,
        segundoApellido,
        correo,
        password,
        fechaNacimiento,
        telefono,
    });
}

function loginEmpleado(codigo_empleado, password) {
    return peticionPost("/auth/empleado/login", { codigo_empleado, password });
}

export { loginCliente, registroCliente, loginEmpleado };