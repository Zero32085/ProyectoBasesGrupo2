import { useState, useEffect } from "react";
import {
    getCategorias,
    crearCategoria,
    actualizarCategoria,
    eliminarCategoria
} from "../services/categoriasService";

function normalizarLista(data) {
    if (Array.isArray(data)) return data;
    if (Array.isArray(data?.items)) return data.items;
    if (Array.isArray(data?.data)) return data.data;
    return [];
}

export default function Categorias() {
    const [categorias, setCategorias] = useState([]);
    const [busqueda, setBusqueda] = useState("");
    const [error, setError] = useState("");
    const [errorModal, setErrorModal] = useState("");
    const [mensajeOk, setMensajeOk] = useState("");
    const [mostrarFormulario, setMostrarFormulario] = useState(false);
    const [guardando, setGuardando] = useState(false);
    const [eliminandoId, setEliminandoId] = useState(null);
    const [idCategoria, setIdCategoria] = useState(null);

    const [formulario, setFormulario] = useState({
        nombre: "",
        descripcion: "",
        estado: 1
    });

    async function cargarCategorias() {
        try {
            const data = await getCategorias();
            setCategorias(normalizarLista(data));
        } catch (err) {
            setError(err.message);
        }
    }

    useEffect(() => {
        cargarCategorias();
    }, []);

    const categoriasFiltradas = categorias.filter(
        categoria => (categoria.nombre || "")
            .toLowerCase()
            .normalize("NFD")
            .replace(/[\u0300-\u036f]/g, "")
            .includes(
                busqueda.toLowerCase()
                    .normalize("NFD")
                    .replace(/[\u0300-\u036f]/g, "")
            )
    );

    function nuevaCategoria() {
        setIdCategoria(null);
        setFormulario({
            nombre: "",
            descripcion: "",
            estado: 1
        });
        setError("");
        setErrorModal("");
        setMensajeOk("");
        setMostrarFormulario(true);
    }

    function editarCategoria(categoria) {
        setIdCategoria(categoria.Id_Categoria);
        setFormulario({
            nombre: categoria.nombre ?? "",
            descripcion: categoria.descripcion ?? "",
            estado: categoria.estado ?? 1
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

    async function guardarCategoria(e) {
        e.preventDefault();
        setErrorModal("");
        setMensajeOk("");

        setGuardando(true);
        try {
            if (idCategoria === null) {
                await crearCategoria(formulario);
                setMensajeOk("Categoría creada correctamente.");
            } else {
                await actualizarCategoria(idCategoria, formulario);
                setMensajeOk("Categoría actualizada correctamente.");
            }

            setMostrarFormulario(false);
            await cargarCategorias();
        } catch (err) {
            setErrorModal(err.message);
        } finally {
            setGuardando(false);
        }
    }

    async function handleEliminarCategoria(categoria) {
        const id = categoria.Id_Categoria;
        if (!id) return;

        const confirmado = window.confirm(
            `¿Seguro que deseas eliminar la categoría "${categoria.nombre}" (#${id})?`
        );
        if (!confirmado) return;

        setError("");
        setMensajeOk("");
        setEliminandoId(id);

        try {
            await eliminarCategoria(id);
            setMensajeOk(`Categoría #${id} eliminada correctamente.`);
            await cargarCategorias();
        } catch (err) {
            setError(err.message);
        } finally {
            setEliminandoId(null);
        }
    }

    return (
        <div>
            <h2>Categorías</h2>

            <div className="admin-buscador">
                <input
                    type="text"
                    placeholder="Buscar categoría..."
                    value={busqueda}
                    onChange={e => setBusqueda(e.target.value)}
                />
            </div>

            <button
                type="button"
                className="admin-btn-nuevo"
                onClick={nuevaCategoria}
            >
                + Nueva categoría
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
                            onSubmit={guardarCategoria}
                        >
                            <h3>
                                {idCategoria === null
                                    ? "Nueva categoría"
                                    : "Editar categoría"}
                            </h3>

                            <label>Nombre</label>
                            <input
                                type="text"
                                value={formulario.nombre}
                                maxLength={100}
                                onChange={e => setFormulario({
                                    ...formulario,
                                    nombre: e.target.value
                                })}
                                required
                            />

                            <label>Descripción</label>
                            <textarea
                                value={formulario.descripcion}
                                maxLength={500}
                                onChange={e => setFormulario({
                                    ...formulario,
                                    descripcion: e.target.value
                                })}
                                required
                            />

                            <label>Estado</label>
                            <select
                                value={formulario.estado}
                                onChange={e => setFormulario({
                                    ...formulario,
                                    estado: Number(e.target.value)
                                })}
                            >
                                <option value={1}>Activo</option>
                                <option value={0}>Inactivo</option>
                            </select>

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
                            <th>Nombre</th>
                            <th>Descripción</th>
                            <th>Estado</th>
                            <th>Acciones</th>
                        </tr>
                    </thead>

                    <tbody>
                        {categoriasFiltradas.map(categoria => (
                            <tr key={categoria.Id_Categoria}>
                                <td>{categoria.Id_Categoria}</td>
                                <td>{categoria.nombre}</td>
                                <td>{categoria.descripcion}</td>
                                <td>
                                    {categoria.estado === 1
                                        ? "Activo"
                                        : "Inactivo"}
                                </td>
                                <td>
                                    <button
                                        type="button"
                                        className="admin-btn-editar"
                                        onClick={() => editarCategoria(categoria)}
                                    >
                                        Editar
                                    </button>

                                    <button
                                        type="button"
                                        className="admin-btn-cancelar"
                                        onClick={() => handleEliminarCategoria(categoria)}
                                        disabled={eliminandoId === categoria.Id_Categoria}
                                    >
                                        {eliminandoId === categoria.Id_Categoria
                                            ? "Eliminando..."
                                            : "Eliminar"}
                                    </button>
                                </td>
                            </tr>
                        ))}

                        {categoriasFiltradas.length === 0 && (
                            <tr>
                                <td colSpan={5}>
                                    No se encontraron categorías.
                                </td>
                            </tr>
                        )}
                    </tbody>
                </table>
            </div>
        </div>
    );
}