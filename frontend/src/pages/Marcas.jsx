import {useState, useEffect} from "react";
import {
    getMarcas,
    crearMarca,
    actualizarMarca,
    eliminarMarca
} from "../services/marcasService";

export default function Marcas(){

    const [marcas, setMarcas] = useState([]);
    const [busqueda, setBusqueda] = useState("");
    const [error, setError] = useState("");
    const [mostrarFormulario, setMostrarFormulario] = useState(false);
    const [idMarca, setIdMarca] = useState(null);

    const datosIniciales = {
        nombre: "",
        pais_origen: "",
        estado: 1
    };

    const [formulario, setFormulario] = useState(datosIniciales);

    async function cargarMarcas(){
        try{
            setMarcas(await getMarcas());
        }catch(error){
            setError(error.message);
        }
    }

    useEffect(() => {
        cargarMarcas();
    }, []);

    const marcasFiltradas = marcas.filter(
        marca => marca.nombre.toLowerCase()
            .normalize("NFD")
            .replace(/[\u0300-\u036f]/g, "")
            .includes(
                busqueda.toLowerCase()
                    .normalize("NFD")
                    .replace(/[\u0300-\u036f]/g, "")
            )
    );

    function nuevaMarca(){
        setIdMarca(null);
        setFormulario(datosIniciales);
        setError("");
        setMostrarFormulario(true);
    }

    function editarMarca(marca){
        setIdMarca(marca.Id_Marca);

        setFormulario({
            nombre: marca.nombre,
            pais_origen: marca.pais_origen ?? "",
            estado: marca.estado
        });

        setError("");
        setMostrarFormulario(true);
    }

    function cambiarCampo(e){
        setFormulario({
            ...formulario,
            [e.target.name]: e.target.value
        });
    }

    async function guardarMarca(e){
        e.preventDefault();
        setError("");

        const datos = {
            ...formulario,
            estado: Number(formulario.estado)
        };

        try{
            if(idMarca === null){
                await crearMarca(datos);
            }else{
                await actualizarMarca(idMarca, datos);
            }

            setMostrarFormulario(false);
            await cargarMarcas();

        }catch(error){
            setError(error.message);
        }
    }

    async function borrarMarca(id){
        setError("");

        if(!window.confirm("¿Está seguro de eliminar esta marca?")){
            return;
        }

        try{
            await eliminarMarca(id);
            await cargarMarcas();

        }catch(error){
            setError(error.message);
        }
    }

    return(
        <div>
            <h2>Marcas</h2>

            <div className="admin-buscador">
                <input
                    type="text"
                    placeholder="Buscar marca..."
                    value={busqueda}
                    onChange={e => setBusqueda(e.target.value)}
                />
            </div>

            <button
                className="admin-btn-nuevo"
                onClick={nuevaMarca}
            >
                + Nueva marca
            </button>

            {error && !mostrarFormulario && (
                <p className="admin-error">{error}</p>
            )}

            {mostrarFormulario && (
                <div
                    className="admin-modal"
                    onClick={() => {
                        setMostrarFormulario(false);
                        setError("");
                    }}
                >
                <form
                    className="admin-formulario admin-formulario-amplio"
                    onSubmit={guardarMarca}
                    onClick={(e) => e.stopPropagation()}
                >
                    <h3>
                        {idMarca === null
                            ? "Nueva marca"
                            : "Editar marca"}
                    </h3>

                    <div className="admin-campos">

                        <div>
                            <label>Nombre</label>
                            <input
                                type="text"
                                name="nombre"
                                value={formulario.nombre}
                                onChange={cambiarCampo}
                                required
                            />
                        </div>

                        <div>
                            <label>País de origen</label>
                            <input
                                type="text"
                                name="pais_origen"
                                value={formulario.pais_origen}
                                onChange={cambiarCampo}
                            />
                        </div>

                        <div>
                            <label>Estado</label>
                            <select
                                name="estado"
                                value={formulario.estado}
                                onChange={cambiarCampo}
                            >
                                <option value={1}>Activo</option>
                                <option value={0}>Inactivo</option>
                            </select>
                        </div>

                    </div>
                    {error && (
                        <p className="admin-error">{error}</p>
                    )}

                    <div className="admin-formulario-botones">
                        <button
                            type="submit"
                            className="admin-btn-nuevo"
                        >
                            Guardar
                        </button>

                        <button
                            type="button"
                            className="admin-btn-cancelar"
                            onClick={() => {
                                setMostrarFormulario(false);
                                setError("");
                            }}
                        >
                            Cancelar
                        </button>
                    </div>
                </form>

                </div>
            )}

            <div className="admin-tabla-contenedor">
                <table className="admin-tabla">
                    <thead>
                        <tr>
                            <th>ID</th>
                            <th>Nombre</th>
                            <th>País de origen</th>
                            <th>Estado</th>
                            <th>Acciones</th>
                        </tr>
                    </thead>

                    <tbody>
                        {marcasFiltradas.map(marca => (
                            <tr key={marca.Id_Marca}>
                                <td>{marca.Id_Marca}</td>
                                <td>{marca.nombre}</td>
                                <td>{marca.pais_origen}</td>

                                <td>
                                    {marca.estado === 1
                                        ? "Activo"
                                        : "Inactivo"}
                                </td>

                                <td>
                                    <button
                                        className="admin-btn-editar"
                                        onClick={() => editarMarca(marca)}
                                    >
                                        Editar
                                    </button>

                                    <button
                                        className="admin-btn-eliminar"
                                        onClick={() => borrarMarca(marca.Id_Marca)}
                                    >
                                        Eliminar
                                    </button>
                                </td>
                            </tr>
                        ))}

                        {marcasFiltradas.length === 0 && (
                            <tr>
                                <td colSpan={5}>
                                    No se encontraron marcas.
                                </td>
                            </tr>
                        )}
                    </tbody>
                </table>
            </div>
        </div>
    );
}