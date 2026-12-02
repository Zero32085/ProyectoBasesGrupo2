import { useState, useEffect } from "react";
import {
    crearInventario,
    actualizarInventario,
    eliminarInventario,
    getVistaInventarios
} from "../services/inventarioService";
import { getProductos } from "../services/productosService";
import { getSucursales } from "../services/sucursalesService";

function normalizarLista(data) {
    if (Array.isArray(data)) return data;
    if (Array.isArray(data?.items)) return data.items;
    if (Array.isArray(data?.data)) return data.data;
    return [];
}

export default function Inventario() {
    const [inventarios, setInventarios] = useState([]);
    const [productos, setProductos] = useState([]);
    const [sucursales, setSucursales] = useState([]);
    const [busqueda, setBusqueda] = useState("");
    const [error, setError] = useState("");
    const [errorModal, setErrorModal] = useState("");
    const [mensajeOk, setMensajeOk] = useState("");
    const [mostrarFormulario, setMostrarFormulario] = useState(false);
    const [guardando, setGuardando] = useState(false);
    const [eliminandoId, setEliminandoId] = useState(null);
    const [idInventario, setIdInventario] = useState(null);

    const datosIniciales = {
        Id_Producto: "",
        Id_Sucursal: "",
        Id_lote_vencimiento: "",
        stock_actual: ""
    };

    const [formulario, setFormulario] = useState(datosIniciales);

    async function cargarInventarios() {
        try {
            const [dataInv, dataProd, dataSuc] = await Promise.all([
                getVistaInventarios(),
                getProductos(),
                getSucursales()
            ]);
            setInventarios(normalizarLista(dataInv));
            setProductos(normalizarLista(dataProd));
            setSucursales(normalizarLista(dataSuc));
        } catch (err) {
            setError(err.message);
        }
    }

    useEffect(() => {
        cargarInventarios();
    }, []);

    const inventariosFiltrados = inventarios.filter(
        inventario => (inventario.producto || "")
            .toLowerCase()
            .normalize("NFD")
            .replace(/[\u0300-\u036f]/g, "")
            .includes(
                busqueda.toLowerCase()
                    .normalize("NFD")
                    .replace(/[\u0300-\u036f]/g, "")
            )
    );

    function nuevoInventario() {
        setIdInventario(null);
        setFormulario(datosIniciales);
        setError("");
        setErrorModal("");
        setMensajeOk("");
        setMostrarFormulario(true);
    }

    function editarInventario(inventario) {
        setIdInventario(inventario.id_inventario);

        setFormulario({
            Id_Producto: inventario.id_producto ?? "",
            Id_Sucursal: inventario.id_sucursal ?? "",
            Id_lote_vencimiento: inventario.id_lote_vencimiento ?? "",
            stock_actual: inventario.stock_actual ?? ""
        });

        setError("");
        setErrorModal("");
        setMensajeOk("");
        setMostrarFormulario(true);
    }

    function cerrarModal() {
        setMostrarFormulario(false);
        setErrorModal("");
    }

    function cambiarCampo(e) {
        setFormulario({
            ...formulario,
            [e.target.name]: e.target.value
        });
    }

    async function guardarInventario(e) {
        e.preventDefault();
        setErrorModal("");
        setMensajeOk("");

        setGuardando(true);
        try {
            if (idInventario === null) {
                await crearInventario({
                    Id_Producto: Number(formulario.Id_Producto),
                    Id_Sucursal: Number(formulario.Id_Sucursal),
                    Id_lote_vencimiento: Number(formulario.Id_lote_vencimiento),
                    stock_actual: Number(formulario.stock_actual)
                });
                setMensajeOk("Inventario registrado correctamente.");
            } else {
                await actualizarInventario(idInventario, {
                    stock_actual: Number(formulario.stock_actual)
                });
                setMensajeOk("Inventario actualizado correctamente.");
            }

            setMostrarFormulario(false);
            await cargarInventarios();
        } catch (err) {
            setErrorModal(err.message);
        } finally {
            setGuardando(false);
        }
    }

    async function handleEliminarInventario(inventario) {
        const id = inventario.id_inventario;
        if (!id) return;

        const confirmado = window.confirm(
            `¿Seguro que deseas eliminar el registro de inventario #${id}?`
        );
        if (!confirmado) return;

        setError("");
        setMensajeOk("");
        setEliminandoId(id);

        try {
            await eliminarInventario(id);
            setMensajeOk(`Inventario #${id} eliminado correctamente.`);
            await cargarInventarios();
        } catch (err) {
            setError(err.message);
        } finally {
            setEliminandoId(null);
        }
    }

    return (
        <div>
            <h2>Inventario</h2>

            <div className="admin-buscador">
                <input
                    type="text"
                    placeholder="Buscar producto..."
                    value={busqueda}
                    onChange={e => setBusqueda(e.target.value)}
                />
            </div>

            <button
                type="button"
                className="admin-btn-nuevo"
                onClick={nuevoInventario}
            >
                + Nuevo inventario
            </button>

            {mensajeOk && (
                <p className="admin-exito">{mensajeOk}</p>
            )}

            {error && (
                <p className="admin-error">{error}</p>
            )}

            {mostrarFormulario && (
                <div
                    onClick={cerrarModal}
                    style={{
                        position: "fixed",
                        inset: 0,
                        backgroundColor: "rgba(0, 0, 0, 0.5)",
                        display: "flex",
                        alignItems: "center",
                        justifyContent: "center",
                        zIndex: 1000,
                        padding: "16px",
                        overflowY: "auto",
                    }}
                >
                    <div
                        onClick={e => e.stopPropagation()}
                        style={{
                            backgroundColor: "#fff",
                            borderRadius: "8px",
                            padding: "24px",
                            width: "100%",
                            maxWidth: "900px",
                            maxHeight: "90vh",
                            overflowY: "auto",
                        }}
                    >
                        <form
                            className="admin-formulario"
                            onSubmit={guardarInventario}
                        >
                            <h3>
                                {idInventario === null
                                    ? "Nuevo inventario"
                                    : "Editar inventario"}
                            </h3>

                            <label>Producto</label>
                            <select
                                name="Id_Producto"
                                value={formulario.Id_Producto}
                                onChange={cambiarCampo}
                                disabled={idInventario !== null}
                                required
                            >
                                <option value="">
                                    Seleccione un producto
                                </option>

                                {productos.filter(p =>
                                    p.estado === 1 ||
                                    p.Id_Producto === Number(formulario.Id_Producto)
                                ).map(producto => (
                                    <option
                                        key={producto.Id_Producto}
                                        value={producto.Id_Producto}
                                    >
                                        {producto.nombre}
                                    </option>
                                ))}
                            </select>

                            <label>Sucursal</label>
                            <select
                                name="Id_Sucursal"
                                value={formulario.Id_Sucursal}
                                onChange={cambiarCampo}
                                disabled={idInventario !== null}
                                required
                            >
                                <option value="">
                                    Seleccione una sucursal
                                </option>

                                {sucursales.filter(s =>
                                    s.estado === 1 ||
                                    s.Id_Sucursal === Number(formulario.Id_Sucursal)
                                ).map(sucursal => (
                                    <option
                                        key={sucursal.Id_Sucursal}
                                        value={sucursal.Id_Sucursal}
                                    >
                                        {sucursal.nombre_sucursal ?? `Sucursal #${sucursal.Id_Sucursal}`}
                                    </option>
                                ))}
                            </select>

                            <label>Lote de vencimiento</label>
                            <input
                                type="number"
                                name="Id_lote_vencimiento"
                                value={formulario.Id_lote_vencimiento}
                                onChange={cambiarCampo}
                                disabled={idInventario !== null}
                                min={1}
                                required
                            />

                            <label>Stock actual</label>
                            <input
                                type="number"
                                name="stock_actual"
                                value={formulario.stock_actual}
                                onChange={cambiarCampo}
                                min={0}
                                step="0.01"
                                required
                            />

                            {errorModal && (
                                <p className="admin-error">{errorModal}</p>
                            )}

                            <div className="admin-formulario-botones">
                                <button
                                    type="submit"
                                    className="admin-btn-nuevo"
                                    disabled={guardando}
                                >
                                    {guardando ? "Guardando..." : "Guardar"}
                                </button>

                                <button
                                    type="button"
                                    className="admin-btn-cancelar"
                                    onClick={cerrarModal}
                                >
                                    Cancelar
                                </button>
                            </div>
                        </form>
                    </div>
                </div>
            )}

            <div className="admin-tabla-contenedor">
                <table className="admin-tabla">
                    <thead>
                        <tr>
                            <th>ID</th>
                            <th>Producto</th>
                            <th>Sucursal</th>
                            <th>Lote</th>
                            <th>Stock actual</th>
                            <th>Acciones</th>
                        </tr>
                    </thead>

                    <tbody>
                        {inventariosFiltrados.map(inventario => (
                            <tr key={inventario.id_inventario}>
                                <td>{inventario.id_inventario}</td>
                                <td>{inventario.producto}</td>
                                <td>{inventario.sucursal}</td>
                                <td>{inventario.id_lote_vencimiento}</td>
                                <td>{inventario.stock_actual}</td>

                                <td>
                                    <button
                                        type="button"
                                        className="admin-btn-editar"
                                        onClick={() => editarInventario(inventario)}
                                    >
                                        Editar
                                    </button>

                                    <button
                                        type="button"
                                        className="admin-btn-cancelar"
                                        onClick={() => handleEliminarInventario(inventario)}
                                        disabled={eliminandoId === inventario.id_inventario}
                                    >
                                        {eliminandoId === inventario.id_inventario
                                            ? "Eliminando..."
                                            : "Eliminar"}
                                    </button>
                                </td>
                            </tr>
                        ))}

                        {inventariosFiltrados.length === 0 && (
                            <tr>
                                <td colSpan={6}>
                                    No se encontraron registros.
                                </td>
                            </tr>
                        )}
                    </tbody>
                </table>
            </div>
        </div>
    );
}