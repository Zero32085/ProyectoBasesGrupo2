const API_URL = "http://127.0.0.1:8000";

export async function getDashboardGerencial() {
    const res = await fetch(`${API_URL}/reportes/dashboard-gerencial`);
    if (!res.ok) {
        const errorData = await res.json().catch(() => ({}));
        throw new Error(errorData.detail || "Error al obtener el dashboard gerencial");
    }
    return res.json();
}