
const API_URL = "http://127.0.0.1:8000";

async function manejarRespuesta(res) {
  const data = await res.json().catch(() => ({}));

  if (!res.ok) {
    const detalle = Array.isArray(data.detail)
      ? "Los datos de la venta no son válidos."
      : data.detail;

    throw new Error(detalle || "Ocurrió un error al procesar la venta.");
  }

  return data;
}

export async function getMetodosPago() {
  const res = await fetch(`${API_URL}/metodos-pago`);
  return manejarRespuesta(res);
}

export async function registrarFactura(datosVenta) {
  const res = await fetch(`${API_URL}/facturas/registro`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
    },
    body: JSON.stringify(datosVenta),
  });

  return manejarRespuesta(res);
}


export async function getAutorizacionSAR(idSucursal) {
  const res = await fetch(
    `${API_URL}/autorizaciones-sar/activa/${idSucursal}`
  );
  return manejarRespuesta(res);
}

export async function buscarCliente(identificacion) {
  const res = await fetch(
    `${API_URL}/clientes/buscar/${encodeURIComponent(identificacion)}`
  );

  return manejarRespuesta(res);
}
