const API_URL = "http://127.0.0.1:8000";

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
            "Content-Type": "application/json"
        }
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