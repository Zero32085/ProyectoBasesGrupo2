import { useEffect, useState } from "react";
import { getFacturaPorId } from "../services/facturasService";
import { getPedidoDomicilioPorFactura } from "../services/domicilioService";
import { getSucursales } from "../services/sucursalesService";
import "../pages/styles/TicketFactura.css";

function obtenerIdSucursal(obj) {
    return obj?.id_sucursal ?? obj?.Id_Sucursal ?? null;
}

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
    const [sucursales, setSucursales] = useState([]);
    const [cargando, setCargando] = useState(true);
    const [error, setError] = useState("");

    useEffect(() => {
        let activo = true;

        async function cargarSucursales() {
            try {
                const data = await getSucursales();
                if (activo) {
                    setSucursales(Array.isArray(data) ? data : []);
                }
            } catch {
                if (activo) {
                    setSucursales([]);
                }
            }
        }

        cargarSucursales();
        return () => {
            activo = false;
        };
    }, []);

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

    const idSucursalFactura = obtenerIdSucursal(factura);
    const sucursalFactura =
        idSucursalFactura !== null
            ? sucursales.find(
                  (s) => String(obtenerIdSucursal(s)) === String(idSucursalFactura)
              )
            : null;

    const nombreSucursal =
        sucursalFactura?.nombre ??
        sucursalFactura?.nombre_sucursal ??
        factura?.nombre_sucursal ??
        "Sucursal no disponible";

    const telefonoSucursal =
        factura?.telefono_sucursal ?? sucursalFactura?.telefono ?? "";

    const itemsFactura = factura?.items || [];

    const tieneDescuentoLinea = itemsFactura.some(
        (item) => Number(item?.descuento_linea || 0) > 0
    );

    const totalDescOferta = itemsFactura.reduce(
        (acc, item) => acc + Number(item?.descuento_oferta || 0),
        0
    );

    const totalDesc3ra = itemsFactura.reduce(
        (acc, item) => acc + Number(item?.descuento_tercera_edad || 0),
        0
    );

    const descuentoTotalNum = Number(factura?.descuento_total || 0);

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
                        <h3>{nombreSucursal}</h3>
                        {telefonoSucursal && (
                            <p>Tel: {telefonoSucursal}</p>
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
                        {(factura.rango_inicial || factura.rango_final) && (
                            <p>
                                <strong>Rango Autorizado:</strong> {factura.rango_inicial} al{" "}
                                {factura.rango_final}
                            </p>
                        )}
                        {factura.fecha_limite_emision && (
                            <p>
                                <strong>Fecha Límite Emisión:</strong>{" "}
                                {formatearFecha(factura.fecha_limite_emision)}
                            </p>
                        )}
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
                                {tieneDescuentoLinea && <th>Desc.</th>}
                                <th>Subtotal</th>
                            </tr>
                        </thead>
                        <tbody>
                            {itemsFactura.map((item) => {
                                const descOferta = Number(item?.descuento_oferta || 0);
                                const descLinea = Number(item?.descuento_linea || 0);

                                return (
                                    <tr key={item.id_detalle}>
                                        <td>
                                            <div className="producto-nombre">
                                                {item.producto_nombre}
                                            </div>
                                            {descOferta > 0 && (
                                                <span className="detalle-desc">
                                                    Oferta: -{formatoLempiras(descOferta)}
                                                </span>
                                            )}
                                            {descLinea > 0 && (
                                                <span className="detalle-desc detalle-desc-total">
                                                    Descuento aplicado: -{formatoLempiras(descLinea)}
                                                </span>
                                            )}
                                        </td>
                                        <td>{Number(item.cantidad)}</td>
                                        <td>{formatoLempiras(item.precio_unitario)}</td>
                                        {tieneDescuentoLinea && (
                                            <td>{formatoLempiras(descLinea)}</td>
                                        )}
                                        <td>{formatoLempiras(item.subtotal_linea)}</td>
                                    </tr>
                                );
                            })}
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
                        {Number(factura.subtotal_gravado_18 || 0) > 0 && (
                            <div className="fila-total">
                                <span>Gravado 18%:</span>
                                <span>{formatoLempiras(factura.subtotal_gravado_18)}</span>
                            </div>
                        )}
                        <div className="fila-total">
                            <span>ISV 15%:</span>
                            <span>{formatoLempiras(factura.isv_15)}</span>
                        </div>
                        {Number(factura.isv_18 || 0) > 0 && (
                            <div className="fila-total">
                                <span>ISV 18%:</span>
                                <span>{formatoLempiras(factura.isv_18)}</span>
                            </div>
                        )}
                        {totalDescOferta > 0 && (
                            <div className="fila-total">
                                <span>Descuento por oferta:</span>
                                <span>-{formatoLempiras(totalDescOferta)}</span>
                            </div>
                        )}
                        {totalDesc3ra > 0 && (
                            <div className="fila-total">
                                <span>Descuento 3ra edad (25%):</span>
                                <span>-{formatoLempiras(totalDesc3ra)}</span>
                            </div>
                        )}
                        {descuentoTotalNum > 0 && (
                            <div className="fila-total">
                                <span>Total descuentos:</span>
                                <span>-{formatoLempiras(descuentoTotalNum)}</span>
                            </div>
                        )}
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