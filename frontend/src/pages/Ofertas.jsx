import {useState, useEffect} from "react";
import {
    getOfertas,
    crearOferta,
    actualizarOferta,
    eliminarOferta
} from "../services/ofertaService";

export default function Ofertas(){

    const [ofertas, setOfertas] = useState([]);
    const [busqueda, setBusqueda] = useState("");
    const [error, setError] = useState("");
    const [mostrarFormulario, setMostrarFormulario] = useState(false);
    const [idOferta, setIdOferta] = useState(null);

    const datosIniciales = {
        nombre: "",
        descripcion: "",
        porcentaje_descuento: "",
        fecha_inicio: "",
        fecha_fin: "",
        estado: 1
    };

    const [formulario, setFormulario] = useState(datosIniciales);

    async function cargarOfertas(){
        try{
            setOfertas(await getOfertas());
        }catch(error){
            setError(error.message);
        }
    }

    useEffect(() => {
        cargarOfertas();
    }, []);

    const ofertasFiltradas = ofertas.filter(
        oferta => oferta.nombre.toLowerCase()
            .normalize("NFD")
            .replace(/[\u0300-\u036f]/g, "")
            .includes(
                busqueda.toLowerCase()
                    .normalize("NFD")
                    .replace(/[\u0300-\u036f]/g, "")
            )
    );

    function nuevaOferta(){
        setIdOferta(null);
        setFormulario(datosIniciales);
        setError("");
        setMostrarFormulario(true);
    }

    function editarOferta(oferta){
        setIdOferta(oferta.Id_Oferta);

        setFormulario({
            nombre: oferta.nombre,
            descripcion: oferta.descripcion ?? "",
            porcentaje_descuento: oferta.porcentaje_descuento,
            fecha_inicio: oferta.fecha_inicio?.slice(0, 10) ?? "",
            fecha_fin: oferta.fecha_fin?.slice(0, 10) ?? "",
            estado: oferta.estado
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

    async function guardarOferta(e){
        e.preventDefault();
        setError("");

        const datos = {
            ...formulario,
            porcentaje_descuento: Number(formulario.porcentaje_descuento),
            estado: Number(formulario.estado)
        };

        try{
            if(idOferta === null){
                await crearOferta(datos);
            }else{
                await actualizarOferta(idOferta, datos);
            }

            setMostrarFormulario(false);
            await cargarOfertas();

        }catch(error){
            setError(error.message);
        }
    }

    async function borrarOferta(id){
        setError("");

        if(!window.confirm("¿Está seguro de eliminar esta oferta?")){
            return;
        }

        try{
            await eliminarOferta(id);
            await cargarOfertas();

        }catch(error){
            setError(error.message);
        }
    }

    return(
        <div>
            <h2>Ofertas</h2>

            <div className="admin-buscador">
                <input
                    type="text"
                    placeholder="Buscar oferta..."
                    value={busqueda}
                    onChange={e => setBusqueda(e.target.value)}
                />
            </div>

            <button
                className="admin-btn-nuevo"
                onClick={nuevaOferta}
            >
                + Nueva oferta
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
                        onSubmit={guardarOferta}
                        onClick={(e) => e.stopPropagation()}
                    >
                    <h3>
                        {idOferta === null
                            ? "Nueva oferta"
                            : "Editar oferta"}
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
                            <label>Descripción</label>
                            <input
                                type="text"
                                name="descripcion"
                                value={formulario.descripcion}
                                onChange={cambiarCampo}
                            />
                        </div>

                        <div>
                            <label>Porcentaje de descuento (decimal)</label>
                            <input
                                type="number"
                                name="porcentaje_descuento"
                                value={formulario.porcentaje_descuento}
                                onChange={cambiarCampo}
                                placeholder="Ejemplo: 0.15"
                                min={0}
                                max={1}
                                step="0.01"
                                required
                            />
                        </div>

                        <div>
                            <label>Fecha de inicio</label>
                            <input
                                type="date"
                                name="fecha_inicio"
                                value={formulario.fecha_inicio}
                                onChange={cambiarCampo}
                                required
                            />
                        </div>

                        <div>
                            <label>Fecha de finalización</label>
                            <input
                                type="date"
                                name="fecha_fin"
                                value={formulario.fecha_fin}
                                onChange={cambiarCampo}
                                min={formulario.fecha_inicio}
                                required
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
                            <th>Descripción</th>
                            <th>Descuento</th>
                            <th>Fecha de inicio</th>
                            <th>Fecha de finalización</th>
                            <th>Estado</th>
                            <th>Acciones</th>
                        </tr>
                    </thead>

                    <tbody>
                        {ofertasFiltradas.map(oferta => (
                            <tr key={oferta.Id_Oferta}>
                                <td>{oferta.Id_Oferta}</td>
                                <td>{oferta.nombre}</td>
                                <td>{oferta.descripcion}</td>

                                <td>
                                    {(Number(oferta.porcentaje_descuento) * 100).toFixed(2)}%
                                </td>

                                <td>{oferta.fecha_inicio?.slice(0, 10)}</td>
                                <td>{oferta.fecha_fin?.slice(0, 10)}</td>

                                <td>
                                    {oferta.estado === 1
                                        ? "Activo"
                                        : "Inactivo"}
                                </td>

                                <td>
                                    <button
                                        className="admin-btn-editar"
                                        onClick={() => editarOferta(oferta)}
                                    >
                                        Editar
                                    </button>

                                    <button
                                        className="admin-btn-eliminar"
                                        onClick={() => borrarOferta(oferta.Id_Oferta)}
                                    >
                                        Eliminar
                                    </button>
                                </td>
                            </tr>
                        ))}

                        {ofertasFiltradas.length === 0 && (
                            <tr>
                                <td colSpan={8}>
                                    No se encontraron ofertas.
                                </td>
                            </tr>
                        )}
                    </tbody>
                </table>
            </div>
        </div>
    );
}