import { useState, useEffect } from "react";
import {
    getMonitorVencimientos,
    actualizarInventario
} from "../services/inventarioService";
import { getOfertas } from "../services/ofertaService";
import { crearProductoOferta } from "../services/productoOfertaService";

export default function MonitorLotes() {
    const [lotes, setLotes] = useState([]);
    const [ofertas, setOfertas] = useState([]);
    const [busqueda, setBusqueda] = useState("");
    const [error, setError] = useState("");
    const [mensaje, setMensaje] = useState("");
    const [cargando, setCargando] = useState(false);

    //formulario de baja por merma
    const [loteSeleccionado, setLoteSeleccionado] = useState(null);
    const [cantidadMerma, setCantidadMerma] = useState("");

    //formulario de aplicar descuento
    const [loteDescuento, setLoteDescuento] = useState(null);
    const [idOfertaSeleccionada, setIdOfertaSeleccionada] = useState("");

    async function cargarLotes() {
        setError("");
        try {
            const [dataLotes, dataOfertas] = await Promise.all([
                getMonitorVencimientos(),
                getOfertas()
            ]);
            setLotes(Array.isArray(dataLotes) ? dataLotes : []);
            setOfertas(Array.isArray(dataOfertas) ? dataOfertas : []);
        } catch (err) {
            setError(err.message);
        }
    }

    useEffect(() => {
        cargarLotes();
    }, []);

    const lotesFiltrados = lotes
        .filter(lote =>
            (lote.producto || "")
                .toLowerCase()
                .normalize("NFD")
                .replace(/[\u0300-\u036f]/g, "")
                .includes(
                    busqueda
                        .toLowerCase()
                        .normalize("NFD")
                        .replace(/[\u0300-\u036f]/g, "")
                )
        );

    function abrirFormularioMerma(lote) {
        setError("");
        setMensaje("");
        setLoteDescuento(null);
        setIdOfertaSeleccionada("");
        setLoteSeleccionado(lote);
        setCantidadMerma("");
    }

    function cancelarMerma() {
        setLoteSeleccionado(null);
        setCantidadMerma("");
        setError("");
    }

    async function confirmarBajaMerma(e) {
        e.preventDefault();
        if (!loteSeleccionado) return;

        setError("");
        setMensaje("");

        const stockDisponible = Number(loteSeleccionado.stock_actual);
        const aReducir = Number(cantidadMerma);

        if (!aReducir || aReducir <= 0) {
            setError("Ingresa una cantidad mayor a 0 para dar de baja.");
            return;
        }

        if (aReducir > stockDisponible) {
            setError(
                `La cantidad a reducir (${aReducir}) no puede superar el stock actual (${stockDisponible}).`
            );
            return;
        }

        const nuevoStock = Number((stockDisponible - aReducir).toFixed(2));

        try {
            setCargando(true);
            await actualizarInventario(loteSeleccionado.id_inventario, {
                stock_actual: nuevoStock
            });

            setMensaje(
                `Baja aplicada a "${loteSeleccionado.producto}" (-${aReducir}). Nuevo stock: ${nuevoStock}.`
            );
            setLoteSeleccionado(null);
            setCantidadMerma("");
            await cargarLotes();
        } catch (err) {
            setError(err.message);
        } finally {
            setCargando(false);
        }
    }

    function abrirFormularioDescuento(lote) {
        setError("");
        setMensaje("");
        setLoteSeleccionado(null);
        setCantidadMerma("");
        setLoteDescuento(lote);
        setIdOfertaSeleccionada("");
    }

    function cancelarDescuento() {
        setLoteDescuento(null);
        setIdOfertaSeleccionada("");
        setError("");
    }

    async function confirmarDescuento(e) {
        e.preventDefault();
        if (!loteDescuento) return;

        setError("");
        setMensaje("");

        if (!idOfertaSeleccionada) {
            setError("Selecciona una oferta para aplicar al producto.");
            return;
        }

        try {
            setCargando(true);
            await crearProductoOferta({
                Id_Productos: Number(loteDescuento.id_producto),
                Id_Oferta: Number(idOfertaSeleccionada)
            });

            const ofertaElegida = ofertas.find(
                o => Number(o.Id_Oferta) === Number(idOfertaSeleccionada)
            );

            setMensaje(
                `Oferta "${ofertaElegida?.nombre || idOfertaSeleccionada}" aplicada al producto "${loteDescuento.producto}".`
            );
            setLoteDescuento(null);
            setIdOfertaSeleccionada("");
        } catch (err) {
            setError(err.message);
        } finally {
            setCargando(false);
        }
    }

    return (
        <div>
            <h2>Monitor de Lotes (Productos proximos a vencer en proximos 30 dias)</h2>

            <div className="admin-buscador">
                <input
                    type="text"
                    placeholder="Buscar producto..."
                    value={busqueda}
                    onChange={e => setBusqueda(e.target.value)}
                />
            </div>

            {error && <p className="admin-error">{error}</p>}
            {mensaje && <p className="admin-exito">{mensaje}</p>}

            {loteDescuento && (
                <form className="admin-formulario" onSubmit={confirmarDescuento}>
                    <h3>Aplicar descuento por oferta</h3>

                    <p>
                        <strong>Producto:</strong> {loteDescuento.producto}
                        {" | "}
                        <strong>Sucursal:</strong> {loteDescuento.sucursal}
                        {" | "}
                        <strong>Lote:</strong> {loteDescuento.lote_codigo || loteDescuento.id_lote_vencimiento}
                    </p>

                    <label>Tipo de oferta</label>
                    <select
                        name="Id_Oferta"
                        value={idOfertaSeleccionada}
                        onChange={e => setIdOfertaSeleccionada(e.target.value)}
                        required
                    >
                        <option value="">Seleccione una oferta</option>
                        {ofertas
                            .filter(o => o.estado === 1)
                            .map(oferta => (
                                <option key={oferta.Id_Oferta} value={oferta.Id_Oferta}>
                                    {oferta.nombre} ({(Number(oferta.porcentaje_descuento) * 100).toFixed(0)}%)
                                </option>
                            ))}
                    </select>

                    <div className="admin-formulario-botones">
                        <button
                            type="submit"
                            className="admin-btn-nuevo"
                            disabled={cargando}
                        >
                            {cargando ? "Aplicando..." : "Aplicar oferta"}
                        </button>

                        <button
                            type="button"
                            className="admin-btn-cancelar"
                            onClick={cancelarDescuento}
                            disabled={cargando}
                        >
                            Cancelar
                        </button>
                    </div>
                </form>
            )}

            {loteSeleccionado && (
                <form className="admin-formulario" onSubmit={confirmarBajaMerma}>
                    <h3>Registrar baja por merma</h3>

                    <p>
                        <strong>Producto:</strong> {loteSeleccionado.producto}
                        {" | "}
                        <strong>Sucursal:</strong> {loteSeleccionado.sucursal}
                        {" | "}
                        <strong>Lote:</strong> {loteSeleccionado.lote_codigo || loteSeleccionado.id_lote_vencimiento}
                        {" | "}
                        <strong>Stock actual:</strong> {loteSeleccionado.stock_actual}
                    </p>

                    <label>Cantidad a reducir por merma</label>
                    <input
                        type="number"
                        step="0.01"
                        min="0.01"
                        max={loteSeleccionado.stock_actual}
                        value={cantidadMerma}
                        onChange={e => setCantidadMerma(e.target.value)}
                        placeholder="Ej. 5"
                        required
                    />

                    <div className="admin-formulario-botones">
                        <button
                            type="submit"
                            className="admin-btn-nuevo"
                            disabled={cargando}
                        >
                            {cargando ? "Guardando..." : "Confirmar baja"}
                        </button>

                        <button
                            type="button"
                            className="admin-btn-cancelar"
                            onClick={cancelarMerma}
                            disabled={cargando}
                        >
                            Cancelar
                        </button>
                    </div>
                </form>
            )}

            <div className="admin-tabla-contenedor">
                <table className="admin-tabla">
                    <thead>
                        <tr>
                            <th>ID</th>
                            <th>Producto</th>
                            <th>Sucursal</th>
                            <th>Lote</th>
                            <th>Fecha vencimiento</th>
                            <th>Dias restantes</th>
                            <th>Stock actual</th>
                            <th>Acciones</th>
                        </tr>
                    </thead>

                    <tbody>
                        {lotesFiltrados.map(lote => (
                            <tr key={lote.id_inventario}>
                                <td>{lote.id_inventario}</td>
                                <td>{lote.producto}</td>
                                <td>{lote.sucursal}</td>
                                <td>{lote.lote_codigo || lote.id_lote_vencimiento}</td>
                                <td>
                                    {lote.fecha_vencimiento
                                        ? String(lote.fecha_vencimiento).split("T")[0]
                                        : "-"}
                                </td>
                                <td>
                                    {lote.dias_restantes < 0
                                        ? "Vencido"
                                        : lote.dias_restantes === 0
                                        ? "Vence hoy"
                                        : `${lote.dias_restantes} dias`}
                                </td>
                                <td>{lote.stock_actual}</td>
                                <td>
                                    <button
                                        type="button"
                                        className="admin-btn-editar"
                                        onClick={() => abrirFormularioDescuento(lote)}
                                        disabled={lote.dias_restantes < 0}
                                    >
                                        Aplicar descuento
                                    </button>

                                    <button
                                        type="button"
                                        className="admin-btn-eliminar"
                                        onClick={() => abrirFormularioMerma(lote)}
                                    >
                                        Dar de baja
                                    </button>
                                </td>
                            </tr>
                        ))}

                        {lotesFiltrados.length === 0 && (
                            <tr>
                                <td colSpan={8}>
                                    No hay lotes con stock próximo a vencer entre 15 y 30 dias.
                                </td>
                            </tr>
                        )}
                    </tbody>
                </table>
            </div>
        </div>
    );
}