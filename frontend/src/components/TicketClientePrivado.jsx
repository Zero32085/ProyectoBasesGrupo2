import { useEffect, useState } from "react";
import { getFacturaPorId } from "../services/facturasService";
import { getPedidoDomicilioPorFactura } from "../services/domicilioService";
import "../pages/styles/TicketFactura.css";

function formatoLempiras(valor) {
    const numero = Number(valor || 0);
    return `L ${numero.toFixed(2)}`;
}

function formatearFecha(fecha) {
    if (!fecha) return "Sin fecha";
    const parsed = new Date(fecha);
    return Number.isNaN(parsed.getTime())
        ? String(fecha)
        : parsed.toLocaleString("es-HN");
}

export default function TicketClientePrivado({ idFactura, onVolverTienda }) {
    const [factura, setFactura] = useState(null);
    const [pedidoDomicilio, setPedidoDomicilio] = useState(null);
    const [cargando, setCargando] = useState(true);
    const [error, setError] = useState("");

    useEffect(() => {
        if (!idFactura) return;
        let activo = true;

        async function cargarComprobante() {
            setCargando(true);
            setError("");
            try {
                const detalle = await getFacturaPorId(idFactura);
                if (!activo) return;
                setFactura(detalle || null);

                try {
                    const envio = await getPedidoDomicilioPorFactura(idFactura);
                    if (activo) {
                        setPedidoDomicilio(envio || null);
                    }
                } catch {
                    if (activo) {
                        setPedidoDomicilio(null);
                    }
                }
            } catch (err) {
                if (!activo) return;
                setError(err?.message || "No se pudo cargar tu comprobante.");
            } finally {
                if (activo) {
                    setCargando(false);
                }
            }
        }

        cargarComprobante();
        return () => {
            activo = false;
        };
    }, [idFactura]);

    return (
        <div className="ticket-page">
            <div className="ticket-controles no-print">
                <h2>Tu Comprobante de Compra</h2>
                <div className="ticket-acciones">
                    {typeof onVolverTienda === "function" && (
                        <button type="button" className="btn-volver-tienda" onClick={onVolverTienda}>
                            Volver a la tienda
                        </button>
                    )}
                    <button
                        type="button"
                        className="print-button"
                        onClick={() => window.print()}
                    >
                        Imprimir / Guardar PDF
                    </button>
                </div>
            </div>

            {cargando && <p>Cargando tu factura...</p>}
            {error && <p className="error-texto">{error}</p>}

            {factura && !cargando && (
                <article className="ticket-sar">
                    <header className="ticket-encabezado">
                        <h3>{factura.nombre_sucursal}</h3>
                        {factura.telefono_sucursal && (
                            <p>Tel: {factura.telefono_sucursal}</p>
                        )}
                        <p>
                            <strong>Factura N°:</strong> {factura.numero_factura}
                        </p>
                        <p>
                            <strong>CAI:</strong> {factura.cai}
                        </p>
                        <p>
                            <strong>Fecha Emisión:</strong>{" "}
                            {formatearFecha(factura.fecha_emision)}
                        </p>
                    </header>

                    <hr />

                    <section className="ticket-cliente">
                        <p>
                            <strong>Cliente:</strong> {factura.cliente_nombre}
                        </p>
                        {factura.cliente_rtn && (
                            <p>
                                <strong>RTN:</strong> {factura.cliente_rtn}
                            </p>
                        )}
                    </section>

                    {pedidoDomicilio && (
                        <>
                            <hr />
                            <section className="ticket-cliente">
                                <p>
                                    <strong>Estado del envío:</strong>{" "}
                                    {pedidoDomicilio.estado_texto}
                                </p>
                                <p>
                                    <strong>Destinatario:</strong>{" "}
                                    {pedidoDomicilio.nombre_destinatario}
                                </p>
                                <p>
                                    <strong>Repartidor externo:</strong>{" "}
                                    {pedidoDomicilio.empresa_delivery}
                                    {pedidoDomicilio.nombre_repartidor
                                        ? ` — ${pedidoDomicilio.nombre_repartidor}`
                                        : ""}
                                    {pedidoDomicilio.tipo_vehiculo
                                        ? ` (${pedidoDomicilio.tipo_vehiculo})`
                                        : ""}
                                </p>
                                <p>
                                    <strong>Dirección de entrega:</strong>{" "}
                                    {pedidoDomicilio.direccion_resumen}
                                </p>
                            </section>
                        </>
                    )}

                    <hr />

                    <table className="ticket-detalle">
                        <thead>
                            <tr>
                                <th>Producto</th>
                                <th>Cant.</th>
                                <th>P/U</th>
                                <th>Subtotal</th>
                            </tr>
                        </thead>
                        <tbody>
                            {(factura.items || []).map((item) => (
                                <tr key={item.id_detalle}>
                                    <td>{item.producto_nombre}</td>
                                    <td>{Number(item.cantidad)}</td>
                                    <td>{formatoLempiras(item.precio_unitario)}</td>
                                    <td>{formatoLempiras(item.subtotal_linea)}</td>
                                </tr>
                            ))}
                        </tbody>
                    </table>

                    <hr />

                    <section className="ticket-totales">
                        <div className="fila-total">
                            <span>Importe Exento:</span>
                            <span>{formatoLempiras(factura.subtotal_exento)}</span>
                        </div>
                        <div className="fila-total">
                            <span>Gravado 15%:</span>
                            <span>{formatoLempiras(factura.subtotal_gravado_15)}</span>
                        </div>
                        <div className="fila-total">
                            <span>ISV 15%:</span>
                            <span>{formatoLempiras(factura.isv_15)}</span>
                        </div>
                        {pedidoDomicilio && (
                            <div className="fila-total">
                                <span>Tarifa Envío:</span>
                                <span>{formatoLempiras(pedidoDomicilio.tarifa)}</span>
                            </div>
                        )}
                        <div className="fila-total total-final">
                            <strong>TOTAL A PAGAR:</strong>
                            <strong>{formatoLempiras(factura.total_pagar)}</strong>
                        </div>
                    </section>

                    <hr />

                    <footer className="ticket-pago">
                        <p>
                            <strong>Método de pago:</strong>{" "}
                            {factura.metodo_pago || "No registrado"}
                        </p>
                    </footer>
                </article>
            )}
        </div>
    );
}