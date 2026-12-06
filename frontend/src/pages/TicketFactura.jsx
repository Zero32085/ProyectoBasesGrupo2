import { useEffect, useState } from "react";
import { getFacturas, getFacturaPorId } from "../services/facturasService";
import "./styles/TicketFactura.css";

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

function obtenerIdFactura(item) {
    return item?.id_factura ?? item?.Id_Factura ?? "";
}

export default function TicketFacturas({ idFacturaInicial = null, onVolverPos = null }) {
    const [listaFacturas, setListaFacturas] = useState([]);
    const [facturaSeleccionadaId, setFacturaSeleccionadaId] = useState(
        idFacturaInicial ?? ""
    );
    const [factura, setFactura] = useState(null);
    const [cargando, setCargando] = useState(false);
    const [error, setError] = useState("");

    useEffect(() => {
        let activo = true;

        async function cargarListado() {
            try {
                const data = await getFacturas();
                if (!activo) return;
                const listado = Array.isArray(data) ? data : [];
                setListaFacturas(listado);
                if (!idFacturaInicial && listado.length > 0) {
                    setFacturaSeleccionadaId(obtenerIdFactura(listado[0]));
                }
            } catch (err) {
                if (!activo) return;
                setError(err?.message || "Error al cargar el listado de facturas.");
            }
        }

        cargarListado();
        return () => {
            activo = false;
        };
    }, [idFacturaInicial]);

    useEffect(() => {
        if (idFacturaInicial) {
            setFacturaSeleccionadaId(idFacturaInicial);
        }
    }, [idFacturaInicial]);

    useEffect(() => {
        if (!facturaSeleccionadaId) return;
        let activo = true;

        async function cargarDetalle() {
            setCargando(true);
            setError("");
            try {
                const detalle = await getFacturaPorId(facturaSeleccionadaId);
                if (!activo) return;
                setFactura(detalle || null);
            } catch (err) {
                if (!activo) return;
                setError(err?.message || "Error al cargar el detalle de la factura.");
                setFactura(null);
            } finally {
                if (activo) {
                    setCargando(false);
                }
            }
        }

        cargarDetalle();
        return () => {
            activo = false;
        };
    }, [facturaSeleccionadaId]);

    return (
        <div className="ticket-page">
            <div className="ticket-controles no-print">
                <h2>Emisión / Consulta de Factura Fiscal SAR</h2>

                <div className="ticket-acciones">
                    {typeof onVolverPos === "function" && (
                        <button type="button" className="btn-volver-tienda" onClick={onVolverPos}>
                            Volver al POS
                        </button>
                    )}

                    <label htmlFor="selector-factura">Seleccionar factura:</label>
                    <select
                        id="selector-factura"
                        value={facturaSeleccionadaId}
                        onChange={(e) => setFacturaSeleccionadaId(e.target.value)}
                    >
                        {listaFacturas.map((item) => {
                            const idItem = obtenerIdFactura(item);
                            return (
                                <option key={idItem} value={idItem}>
                                    #{idItem} — {item.numero_factura} ({item.cliente_nombre})
                                </option>
                            );
                        })}
                    </select>

                    <button type="button" className="print-button" onClick={() => window.print()}>
                        Imprimir / Guardar PDF
                    </button>
                </div>
            </div>

            {cargando && <p>Cargando comprobante...</p>}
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
                            <strong>Fecha Emisión:</strong> {formatearFecha(factura.fecha_emision)}
                        </p>
                        <p>
                            <strong>Rango Autorizado:</strong> {factura.rango_inicial} al{" "}
                            {factura.rango_final}
                        </p>
                        <p>
                            <strong>Fecha Límite Emisión:</strong> {factura.fecha_limite_emision}
                        </p>
                    </header>

                    <hr />

                    <section className="ticket-cliente">
                        <p>
                            <strong>Cliente:</strong> {factura.cliente_nombre}
                        </p>
                        {factura.cliente_dni && (
                            <p>
                                <strong>DNI:</strong> {factura.cliente_dni}
                            </p>
                        )}
                        {factura.cliente_rtn && (
                            <p>
                                <strong>RTN:</strong> {factura.cliente_rtn}
                            </p>
                        )}
                    </section>

                    <hr />

                    <table className="ticket-detalle">
                        <thead>
                            <tr>
                                <th>Producto</th>
                                <th>Cant.</th>
                                <th>P/U</th>
                                <th>Desc.</th>
                                <th>Subtotal</th>
                            </tr>
                        </thead>
                        <tbody>
                            {(factura.items || []).map((item) => (
                                <tr key={item.id_detalle}>
                                    <td>{item.producto_nombre}</td>
                                    <td>{Number(item.cantidad)}</td>
                                    <td>{formatoLempiras(item.precio_unitario)}</td>
                                    <td>{formatoLempiras(item.descuento_linea)}</td>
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
                            <span>Gravado 18%:</span>
                            <span>{formatoLempiras(factura.subtotal_gravado_18)}</span>
                        </div>
                        <div className="fila-total">
                            <span>ISV 15%:</span>
                            <span>{formatoLempiras(factura.isv_15)}</span>
                        </div>
                        <div className="fila-total">
                            <span>ISV 18%:</span>
                            <span>{formatoLempiras(factura.isv_18)}</span>
                        </div>
                        <div className="fila-total">
                            <span>Descuento 3ra Edad:</span>
                            <span>-{formatoLempiras(factura.descuento_total)}</span>
                        </div>
                        <div className="fila-total total-final">
                            <strong>TOTAL A PAGAR:</strong>
                            <strong>{formatoLempiras(factura.total_pagar)}</strong>
                        </div>
                    </section>

                    <hr />

                    <footer className="ticket-pago">
                        <p>
                            <strong>Método de pago:</strong> {factura.metodo_pago || "No registrado"}
                        </p>
                        {factura.final_tarjeta && (
                            <p>
                                <strong>Tarjeta:</strong> {factura.marca_tarjeta} ****{" "}
                                {factura.final_tarjeta}
                            </p>
                        )}
                        {factura.referencia_transaccion && (
                            <p>
                                <strong>Referencia:</strong> {factura.referencia_transaccion}
                            </p>
                        )}
                    </footer>
                </article>
            )}
        </div>
    );
}