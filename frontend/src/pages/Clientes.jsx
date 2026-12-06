import {useState, useEffect} from "react";
import {
    getClientes,
    crearCliente,
    actualizarCliente,
    desactivarCliente,
    getDirecciones
} from "../services/clientesService";

const FORM_VACIO = {
    primer_nombre: "",
    segundo_nombre: "",
    primer_apellido: "",
    segundo_apellido: "",
    dni: "",
    correo: "",
    password: "",
    telefono: "",
    fecha_nacimiento: "",
    Id_Direccion: "",
    rtn: "",
    razon_social: "",
    estado: 1
};

// "" -> null para que los campos opcionales y UNIQUE (dni, rtn) no choquen
const vacioANull = (v) => (typeof v === "string" && v.trim() === "" ? null : v);

export default function Clientes(){

    const [clientes, setClientes] = useState([]);
    const [direcciones, setDirecciones] = useState([]);
    const [busqueda, setBusqueda] = useState("");
    const [error, setError] = useState("");
    const [mostrarFormulario, setMostrarFormulario] = useState(false);
    const [idCliente, setIdCliente] = useState(null);
    const [formulario, setFormulario] = useState(FORM_VACIO);

    async function cargarClientes(){
        try{
            const data = await getClientes();
            setClientes(data);
        }catch(error){
            setError(error.message);
        }
    }

    async function cargarDirecciones(){
        try{
            const data = await getDirecciones();
            setDirecciones(data);
        }catch(error){
            setError(error.message);
        }
    }

    useEffect(() => {
        cargarClientes();
        cargarDirecciones();
    }, []);

    const normalizar = (t) =>
        (t ?? "").toString().toLowerCase()
            .normalize("NFD")
            .replace(/[\u0300-\u036f]/g, "");

    const clientesFiltrados = clientes.filter(c => {
        const texto = normalizar(
            `${c.primer_nombre} ${c.segundo_nombre} ${c.primer_apellido} ${c.segundo_apellido} ` +
            `${c.correo} ${c.dni} ${c.rtn} ${c.razon_social}`
        );
        return texto.includes(normalizar(busqueda));
    });

    function cambiar(campo, valor){
        setFormulario({...formulario, [campo]: valor});
    }

    function nuevoCliente(){
        setIdCliente(null);
        setFormulario(FORM_VACIO);
        setError("");
        setMostrarFormulario(true);
    }

    function editarCliente(c){
        setIdCliente(c.Id_Cliente);
        setFormulario({
            primer_nombre: c.primer_nombre ?? "",
            segundo_nombre: c.segundo_nombre ?? "",
            primer_apellido: c.primer_apellido ?? "",
            segundo_apellido: c.segundo_apellido ?? "",
            dni: c.dni ?? "",
            correo: c.correo ?? "",
            password: "",
            telefono: c.telefono ?? "",
            fecha_nacimiento: c.fecha_nacimiento ?? "",
            Id_Direccion: c.Id_Direccion,
            rtn: c.rtn ?? "",
            razon_social: c.razon_social ?? "",
            estado: c.estado
        });
        setError("");
        setMostrarFormulario(true);
    }

    async function guardarCliente(e){
        e.preventDefault();
        setError("");

        const payload = {
            primer_nombre: formulario.primer_nombre.trim(),
            segundo_nombre: vacioANull(formulario.segundo_nombre),
            primer_apellido: formulario.primer_apellido.trim(),
            segundo_apellido: vacioANull(formulario.segundo_apellido),
            dni: vacioANull(formulario.dni),
            correo: formulario.correo.trim(),
            telefono: vacioANull(formulario.telefono),
            fecha_nacimiento: vacioANull(formulario.fecha_nacimiento),
            Id_Direccion: Number(formulario.Id_Direccion),
            rtn: vacioANull(formulario.rtn),
            razon_social: vacioANull(formulario.razon_social)
        };

        try{
            if(idCliente === null){
                payload.password = formulario.password;
                await crearCliente(payload);
            }else{
                // En edición la contraseña solo se envía si se escribió una nueva
                if(formulario.password){
                    payload.password = formulario.password;
                }
                payload.estado = Number(formulario.estado);
                await actualizarCliente(idCliente, payload);
            }

            setMostrarFormulario(false);
            await cargarClientes();
        }catch(error){
            setError(error.message);
        }
    }

    async function cambiarEstado(c){
        setError("");
        try{
            if(c.estado === 1){
                if(!window.confirm(`¿Desactivar a ${c.primer_nombre} ${c.primer_apellido}?`)){
                    return;
                }
                await desactivarCliente(c.Id_Cliente);
            }else{
                await actualizarCliente(c.Id_Cliente, {estado: 1});
            }
            await cargarClientes();
        }catch(error){
            setError(error.message);
        }
    }

    return(
        <div>
            <h2>Clientes</h2>

            <div className="admin-buscador">
                <input
                    type="text"
                    placeholder="Buscar por nombre, correo, DNI o RTN..."
                    value={busqueda}
                    onChange={e => setBusqueda(e.target.value)}
                />
            </div>

            <button className="admin-btn-nuevo" onClick={nuevoCliente}>
                + Nuevo cliente
            </button>

            {error && !mostrarFormulario &&(
                <p className="admin-error">{error}</p>
            )}

            {mostrarFormulario && (
                    <div className="admin-modal" onClick={() => {
                        setMostrarFormulario(false);
                        setError("");
                    }}>
                        <form
                            className="admin-formulario"
                            onSubmit={guardarCliente}
                            onClick={e => e.stopPropagation()}
                        >
                    <h3>{idCliente === null ? "Nuevo cliente" : "Editar cliente"}</h3>

                    <label>Primer nombre</label>
                    <input
                        type="text"
                        value={formulario.primer_nombre}
                        maxLength={80}
                        onChange={e => cambiar("primer_nombre", e.target.value)}
                        required
                    />

                    <label>Segundo nombre</label>
                    <input
                        type="text"
                        value={formulario.segundo_nombre}
                        maxLength={80}
                        onChange={e => cambiar("segundo_nombre", e.target.value)}
                    />

                    <label>Primer apellido</label>
                    <input
                        type="text"
                        value={formulario.primer_apellido}
                        maxLength={80}
                        onChange={e => cambiar("primer_apellido", e.target.value)}
                        required
                    />

                    <label>Segundo apellido</label>
                    <input
                        type="text"
                        value={formulario.segundo_apellido}
                        maxLength={80}
                        onChange={e => cambiar("segundo_apellido", e.target.value)}
                    />

                    <label>DNI</label>
                    <input
                        type="text"
                        value={formulario.dni}
                        maxLength={13}
                        onChange={e => cambiar("dni", e.target.value)}
                    />

                    <label>Correo</label>
                    <input
                        type="email"
                        value={formulario.correo}
                        maxLength={100}
                        onChange={e => cambiar("correo", e.target.value)}
                        required
                    />

                    <label>
                        {idCliente === null
                            ? "Contraseña (mínimo 8 caracteres)"
                            : "Nueva contraseña (dejar vacío para no cambiarla)"}
                    </label>
                    <input
                        type="password"
                        value={formulario.password}
                        minLength={8}
                        maxLength={72}
                        onChange={e => cambiar("password", e.target.value)}
                        required={idCliente === null}
                    />

                    <label>Teléfono</label>
                    <input
                        type="text"
                        value={formulario.telefono}
                        maxLength={20}
                        onChange={e => cambiar("telefono", e.target.value)}
                    />

                    <label>Fecha de nacimiento</label>
                    <input
                        type="date"
                        value={formulario.fecha_nacimiento}
                        onChange={e => cambiar("fecha_nacimiento", e.target.value)}
                    />

                    <label>Dirección</label>
                    <select
                        value={formulario.Id_Direccion}
                        onChange={e => cambiar("Id_Direccion", e.target.value)}
                        required
                    >
                        <option value="">Seleccione una dirección</option>
                        {direcciones.map(d => (
                            <option key={d.Id_Direccion} value={d.Id_Direccion}>
                                {`#${d.Id_Direccion} · ${d.colonia}${d.calle ? ", " + d.calle : ""}`}
                            </option>
                        ))}
                    </select>

                    <label>RTN</label>
                    <input
                        type="text"
                        value={formulario.rtn}
                        maxLength={14}
                        onChange={e => cambiar("rtn", e.target.value)}
                    />

                    <label>Razón social</label>
                    <input
                        type="text"
                        value={formulario.razon_social}
                        maxLength={200}
                        onChange={e => cambiar("razon_social", e.target.value)}
                    />

                    {idCliente !== null && (
                        <>
                            <label>Estado</label>
                            <select
                                value={formulario.estado}
                                onChange={e => cambiar("estado", Number(e.target.value))}
                            >
                                <option value={1}>Activo</option>
                                <option value={0}>Inactivo</option>
                            </select>
                        </>
                    )}
                    
                    {error && (
                        <p className="admin-error">{error}</p>
                    )}

                    <div className="admin-formulario-botones">
                        <button type="submit" className="admin-btn-nuevo">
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

            <table className="admin-tabla">
                <thead>
                    <tr>
                        <th>ID</th>
                        <th>Nombre</th>
                        <th>Correo</th>
                        <th>DNI</th>
                        <th>Teléfono</th>
                        <th>RTN</th>
                        <th>Estado</th>
                        <th>Acciones</th>
                    </tr>
                </thead>

                <tbody>
                    {clientesFiltrados.map(c => (
                        <tr key={c.Id_Cliente}>
                            <td>{c.Id_Cliente}</td>
                            <td>{`${c.primer_nombre ?? ""} ${c.primer_apellido ?? ""}`}</td>
                            <td>{c.correo}</td>
                            <td>{c.dni}</td>
                            <td>{c.telefono}</td>
                            <td>{c.rtn}</td>
                            <td>{c.estado === 1 ? "Activo" : "Inactivo"}</td>
                            <td>
                                <button
                                    className="admin-btn-editar"
                                    onClick={() => editarCliente(c)}
                                >
                                    Editar
                                </button>
                                <button
                                    className={c.estado === 1
                                        ? "admin-btn-eliminar"
                                        : "admin-btn-nuevo"}
                                    onClick={() => cambiarEstado(c)}
                                >
                                    {c.estado === 1 ? "Desactivar" : "Reactivar"}
                                </button>
                            </td>
                        </tr>
                    ))}

                    {clientesFiltrados.length === 0 && (
                        <tr>
                            <td colSpan={8}>No se encontraron clientes.</td>
                        </tr>
                    )}
                </tbody>
            </table>
        </div>
    );
}
