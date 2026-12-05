import { useState, useEffect } from "react";
import { getDashboardGerencial } from "../services/reportesService";

export default function DashboardGerencial() {
    const [datos, setDatos] = useState(null);
    const [error, setError] = useState("");
    const [cargando, setCargando] = useState(false);

    async function cargarDashboard() {
        setCargando(true);
        setError("");
        try {
            const resp = await getDashboardGerencial();
            setDatos(resp);
        } catch (err) {
            setError(err.message);
        } finally {
            setCargando(false);
        }
    }

    useEffect(() => {
        cargarDashboard();
    }, []);

    const ingresosDia = datos?.ingresos_dia?.total ?? 0;
    const cantidadFacturas = datos?.ingresos_dia?.cantidad_facturas ?? 0;
    const porSucursal = datos?.ingresos_dia?.por_sucursal ?? [];
    const top10 = datos?.top_10_productos ?? [];
    const bajoStock = datos?.bajo_stock_minimo ?? [];

    const maxSucursal = Math.max(...porSucursal.map(s => Number(s.total) || 0), 1);
    const maxTopIngreso = Math.max(...top10.map(p => Number(p.ingresos) || 0), 1);

    return (
        <div className="dashboard-gerencial">
            <h2>Dashboard Gerencial de Ventas y Reorden</h2>

            <button
                type="button"
                className="admin-btn-nuevo"
                onClick={cargarDashboard}
                disabled={cargando}
            >
                {cargando ? "Actualizando..." : "Actualizar reportes"}
            </button>

            {error && <p className="admin-error">{error}</p>}

            <section className="dashboard-reporte">
                <h3>Ingresos del dia</h3>
                <p>
                    <strong>Total ingresado hoy:</strong> L. {Number(ingresosDia).toFixed(2)}
                    {" | "}
                    <strong>Facturas emitidas hoy:</strong> {cantidadFacturas}
                </p>

                <h4>Ingresos por sucursal (hoy)</h4>
                {porSucursal.length === 0 ? (
                    <p>No hay ventas registradas hoy.</p>
                ) : (
                    <div
                        style={{
                            display: "flex",
                            alignItems: "flex-end",
                            gap: "16px",
                            height: "210px",
                            padding: "16px 12px 8px",
                            background: "#f9fafb",
                            border: "1px solid #e5e7eb",
                            borderRadius: "8px",
                            overflowX: "auto"
                        }}
                    >
                        {porSucursal.map(s => {
                            const valor = Number(s.total) || 0;
                            const pct = Math.max(4, Math.min(100, Math.round((valor / maxSucursal) * 100)));
                            return (
                                <div
                                    key={s.sucursal}
                                    style={{
                                        flex: "1 1 80px",
                                        minWidth: "70px",
                                        height: "100%",
                                        display: "flex",
                                        flexDirection: "column",
                                        justifyContent: "flex-end",
                                        alignItems: "center",
                                        gap: "6px"
                                    }}
                                >
                                    <span style={{ fontSize: "0.8rem", fontWeight: 600 }}>
                                        L. {valor.toFixed(2)}
                                    </span>
                                    <div
                                        style={{
                                            width: "100%",
                                            maxWidth: "48px",
                                            height: `${pct}%`,
                                            background: "#2563eb",
                                            borderRadius: "6px 6px 0 0",
                                            transition: "height 0.25s ease"
                                        }}
                                        title={`${s.sucursal}: L. ${valor.toFixed(2)}`}
                                    />
                                    <span
                                        style={{
                                            fontSize: "0.8rem",
                                            textAlign: "center",
                                            whiteSpace: "nowrap",
                                            overflow: "hidden",
                                            textOverflow: "ellipsis",
                                            maxWidth: "100%"
                                        }}
                                        title={s.sucursal}
                                    >
                                        {s.sucursal}
                                    </span>
                                </div>
                            );
                        })}
                    </div>
                )}
            </section>

            <section className="dashboard-reporte">
                <h3>Top 10 productos mas vendidos y margen de ganancia</h3>

            {top10.length > 0 && (
                    <div className= "dashboard-grafico" >
                    <h4>Ingresos netos (Top 10)</h4>
                    <div
                        style={{
                            display: "flex",
                            alignItems: "flex-start",
                            gap: "16px",
                            padding: "16px 12px 12px",
                            background: "#f9fafb",
                            border: "1px solid #e5e7eb",
                            borderRadius: "8px",
                            overflowX: "auto"
                        }}
                    >
                        {top10.map(prod => {
                            const ingreso = Number(prod.ingresos) || 0;
                            const margen = Number(prod.margen_pct) || 0;
                            const pct = Math.max(4, Math.min(100, Math.round((ingreso / maxTopIngreso) * 100)));
                            return (
                                <div
                                    key={prod.id_producto}
                                    style={{
                                        flex: "1 1 110px",
                                        minWidth: "110px",
                                        maxWidth: "140px",
                                        display: "flex",
                                        flexDirection: "column",
                                        alignItems: "center",
                                        gap: "8px"
                                    }}
                                >
                                    {/* Zona fija para monto + barra: todos comparten la misma base */}
                                    <div
                                        style={{
                                            width: "100%",
                                            height: "165px",
                                            display: "flex",
                                            flexDirection: "column",
                                            justifyContent: "flex-end",
                                            alignItems: "center",
                                            gap: "5px"
                                        }}
                                    >
                                        <span style={{ fontSize: "0.85rem", fontWeight: 700 }}>
                                            L. {ingreso.toFixed(0)}
                                        </span>
                                        <div
                                            style={{
                                                width: "42px",
                                                height: `${pct}%`,
                                                background: "#16a34a",
                                                borderRadius: "6px 6px 0 0",
                                                transition: "height 0.25s ease"
                                            }}
                                            title={`${prod.producto} — Ingreso: L. ${ingreso.toFixed(2)} | Margen: ${margen.toFixed(1)}%`}
                                        />
                                    </div>

                                    {/* Etiqueta debajo: crece hacia abajo sin mover la barra */}
                                    <span
                                        style={{
                                            fontSize: "0.85rem",
                                            lineHeight: 1.25,
                                            textAlign: "center",
                                            wordBreak: "normal",
                                            overflowWrap: "break-word",
                                            width: "100%"
                                        }}
                                        title={`${prod.producto} (${margen.toFixed(1)}%)`}
                                    >
                                        {prod.producto}
                                    </span>
                                </div>
                            );
                        })}
                    </div>
                </div>
            )}

                <div className="admin-tabla-contenedor">
                    <table className="admin-tabla">
                        <thead>
                            <tr>
                                <th>ID</th>
                                <th>Producto</th>
                                <th>Unidades</th>
                                <th>Ingreso neto</th>
                                <th>Costo</th>
                                <th>Ganancia</th>
                                <th>Margen</th>
                            </tr>
                        </thead>
                        <tbody>
                            {top10.map((prod, idx) => (
                                <tr key={prod.id_producto}>
                                    <td>{idx + 1}</td>
                                    <td>{prod.producto}</td>
                                    <td>{prod.unidades_vendidas}</td>
                                    <td>L. {Number(prod.ingresos).toFixed(2)}</td>
                                    <td>L. {Number(prod.costo_total).toFixed(2)}</td>
                                    <td>L. {Number(prod.ganancia).toFixed(2)}</td>
                                    <td>{Number(prod.margen_pct).toFixed(2)}%</td>
                                </tr>
                            ))}
                            {top10.length === 0 && (
                                <tr>
                                    <td colSpan={7}>No hay datos de ventas para calcular el Top 10.</td>
                                </tr>
                            )}
                        </tbody>
                    </table>
                </div>
            </section>





            <section className="dashboard-reporte">
                <h3>Productos bajo stock minimo</h3>

                <div className="admin-tabla-contenedor">
                    <table className="admin-tabla">
                        <thead>
                            <tr>
                                <th>Producto</th>
                                <th>Sucursal</th>
                                <th>Stock actual</th>
                                <th>Stock mínimo</th>
                                <th>Cantidad sugerida</th>
                            </tr>
                        </thead>
                        <tbody>
                            {bajoStock.map(item => (
                                <tr key={`${item.id_producto}-${item.id_sucursal}`}>
                                    <td>{item.producto}</td>
                                    <td>{item.sucursal}</td>
                                    <td>{item.stock_actual}</td>
                                    <td>{item.stock_minimo}</td>
                                    <td>{item.cantidad_sugerida}</td>
                                </tr>
                            ))}
                            {bajoStock.length === 0 && (
                                <tr>
                                    <td colSpan={5}>No hay productos bajo el stock mínimo.</td>
                                </tr>
                            )}
                        </tbody>
                    </table>
                </div>
            </section>
        </div>
    );
}