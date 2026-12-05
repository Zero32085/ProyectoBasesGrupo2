import { useEffect, useState } from "react";
import {
  listarPedidosDomicilio,
  marcarPedidoEntregado,
} from "../services/domicilioService";

const lempiras = (n) => `L.\u00A0${Number(n).toFixed(2)}`;

const formatoFecha = (iso) =>
  iso ? new Date(iso).toLocaleString("es-HN") : "—";


export default function PedidosDomicilio() {
  const [pedidos, setPedidos] = useState([]);
  const [filtroEstado, setFiltroEstado] = useState("1");
  const [busqueda, setBusqueda] = useState("");
  const [recarga, setRecarga] = useState(0);
  const [cargando, setCargando] = useState(true);
  const [procesandoId, setProcesandoId] = useState(null);
  const [mensaje, setMensaje] = useState("");
  const [errorMsg, setErrorMsg] = useState("");

  useEffect(() => {
    let activo = true;
    listarPedidosDomicilio(filtroEstado)
      .then((datos) => {
        if (!activo) return;
        setPedidos(Array.isArray(datos) ? datos : []);
        setErrorMsg("");
      })
      .catch((err) => {
        if (activo) setErrorMsg(err.message);
      })
      .finally(() => {
        if (activo) setCargando(false);
      });
    return () => {
      activo = false;
    };
  }, [filtroEstado, recarga]);

  const entregar = async (pedido) => {
    setProcesandoId(pedido.Id_PedidoADomicilio);
    setMensaje("");
    setErrorMsg("");
    try {
      await marcarPedidoEntregado(pedido.Id_PedidoADomicilio);
      setMensaje(`Pedido de la factura #${pedido.Id_Factura} marcado como entregado.`);
      setRecarga((n) => n + 1);
    } catch (err) {
      setErrorMsg(err.message);
    } finally {
      setProcesandoId(null);
    }
  };

  const texto = busqueda.trim().toLowerCase();
  const visibles = pedidos.filter(
    (p) =>
      !texto ||
      p.nombre_destinatario.toLowerCase().includes(texto) ||
      String(p.Id_Factura).includes(texto)
  );

  return (
    <div>
      <h2>Pedidos a domicilio</h2>

      <div className="admin-buscador">
        <input
          type="text"
          placeholder="Buscar por destinatario o N° de factura"
          value={busqueda}
          onChange={(e) => setBusqueda(e.target.value)}
        />
        <select
          value={filtroEstado}
          onChange={(e) => {
            setCargando(true);
            setFiltroEstado(e.target.value);
          }}
          aria-label="Filtrar por estado"
        >
          <option value="1">En camino</option>
          <option value="2">Entregados</option>
          <option value="">Todos</option>
        </select>
      </div>

      {mensaje && <p>{mensaje}</p>}
      {errorMsg && <p className="admin-error">{errorMsg}</p>}

      {cargando ? (
        <p>Cargando pedidos...</p>
      ) : visibles.length === 0 ? (
        <p>No hay pedidos para mostrar.</p>
      ) : (
        <table className="admin-tabla">
          <thead>
            <tr>
              <th>Factura</th>
              <th>Destinatario</th>
              <th>Dirección</th>
              <th>Repartidor</th>
              <th>Tarifa</th>
              <th>Salida</th>
              <th>Entrega</th>
              <th>Estado</th>
              <th>Acción</th>
            </tr>
          </thead>
          <tbody>
            {visibles.map((p) => (
              <tr key={p.Id_PedidoADomicilio}>
                <td>#{p.Id_Factura}</td>
                <td>{p.nombre_destinatario}</td>
                <td>{p.direccion_resumen}</td>
                <td>
                  {p.empresa_delivery}
                  {p.nombre_repartidor ? ` — ${p.nombre_repartidor}` : ""}
                  {p.tipo_vehiculo ? ` (${p.tipo_vehiculo})` : ""}
                </td>
                <td>{lempiras(p.tarifa)}</td>
                <td>{formatoFecha(p.hora_salida)}</td>
                <td>{formatoFecha(p.hora_entrega)}</td>
                <td>{p.estado_texto}</td>
                <td>
                  {p.estado_entrega === 1 ? (
                    <button
                      type="button"
                      className="admin-btn-editar"
                      onClick={() => entregar(p)}
                      disabled={procesandoId === p.Id_PedidoADomicilio}
                    >
                      {procesandoId === p.Id_PedidoADomicilio
                        ? "Guardando..."
                        : "Marcar entregado"}
                    </button>
                  ) : (
                    "—"
                  )}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      )}
    </div>
  );
}
