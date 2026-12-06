import {useState, useEffect} from "react";
import {
    getEmpleados,
    getCatalogosEmpleado,
    crearEmpleado,
    actualizarEmpleado,
    desactivarEmpleado
} from "../services/empleadosService";

const FORM_VACIO = {
    codigo_empleado: "",
    primer_nombre: "",
    segundo_nombre: "",
    primer_apellido: "",
    segundo_apellido: "",
    dni: "",
    correo: "",
    password: "",
    telefono: "",
    fecha_nacimiento: "",
    salario_base: "",
    fecha_contratacion: "",
    Id_RolEmpleado: "",
    Id_TurnoEmpleado: "",
    Id_Sucursal: "",
    estado: 1
};

const vacioANull = (v) => (typeof v === "string" && v.trim() === "" ? null : v);

export default function Empleados(){

    const [empleados, setEmpleados] = useState([]);
    const [catalogos, setCatalogos] = useState({roles: [], turnos: [], sucursales: []});
    const [busqueda, setBusqueda] = useState("");
    const [error, setError] = useState("");
    const [mostrarFormulario, setMostrarFormulario] = useState(false);
    const [idEmpleado, setIdEmpleado] = useState(null);
    const [formulario, setFormulario] = useState(FORM_VACIO);

    async function cargarEmpleados(){
        try{
            const data = await getEmpleados();
            setEmpleados(data);
        }catch(error){
            setError(error.message);
        }
    }

    async function cargarCatalogos(){
        try{
            const data = await getCatalogosEmpleado();
            setCatalogos(data);
        }catch(error){
            setError(error.message);
        }
    }

    useEffect(() => {
        cargarEmpleados();
        cargarCatalogos();
    }, []);

    const normalizar = (t) =>
        (t ?? "").toString().toLowerCase()
            .normalize("NFD")
            .replace(/[\u0300-\u036f]/g, "");

    const empleadosFiltrados = empleados.filter(e => {
        const texto = normalizar(
            `${e.codigo_empleado} ${e.primer_nombre} ${e.primer_apellido} ${e.correo} ${e.dni} ${e.rol} ${e.sucursal}`
        );
        return texto.includes(normalizar(busqueda));
    });

    function cambiar(campo, valor){
        setFormulario({...formulario, [campo]: valor});
    }

    function nuevoEmpleado(){
        setIdEmpleado(null);
        setFormulario(FORM_VACIO);
        setError("");
        setMostrarFormulario(true);
    }

    function editarEmpleado(e){
        setIdEmpleado(e.Id_Empleado);
        setFormulario({
            codigo_empleado: e.codigo_empleado,
            primer_nombre: e.primer_nombre ?? "",
            segundo_nombre: e.segundo_nombre ?? "",
            primer_apellido: e.primer_apellido ?? "",
            segundo_apellido: e.segundo_apellido ?? "",
            dni: e.dni ?? "",
            correo: e.correo ?? "",
            password: "",
            telefono: e.telefono ?? "",
            fecha_nacimiento: e.fecha_nacimiento ?? "",
            salario_base: e.salario_base,
            fecha_contratacion: e.fecha_contratacion,
            Id_RolEmpleado: e.Id_RolEmpleado,
            Id_TurnoEmpleado: e.Id_TurnoEmpleado,
            Id_Sucursal: e.Id_Sucursal,
            estado: e.estado
        });
        setError("");
        setMostrarFormulario(true);
    }

    async function guardarEmpleado(ev){
        ev.preventDefault();
        setError("");

        const payload = {
            codigo_empleado: formulario.codigo_empleado.trim(),
            primer_nombre: formulario.primer_nombre.trim(),
            segundo_nombre: vacioANull(formulario.segundo_nombre),
            primer_apellido: formulario.primer_apellido.trim(),
            segundo_apellido: vacioANull(formulario.segundo_apellido),
            dni: vacioANull(formulario.dni),
            correo: formulario.correo.trim(),
            telefono: vacioANull(formulario.telefono),
            fecha_nacimiento: vacioANull(formulario.fecha_nacimiento),
            salario_base: formulario.salario_base,
            fecha_contratacion: formulario.fecha_contratacion,
            Id_RolEmpleado: Number(formulario.Id_RolEmpleado),
            Id_TurnoEmpleado: Number(formulario.Id_TurnoEmpleado),
            Id_Sucursal: Number(formulario.Id_Sucursal)
        };

        try{
            if(idEmpleado === null){
                payload.password = formulario.password;
                await crearEmpleado(payload);
            }else{
                if(formulario.password){
                    payload.password = formulario.password;
                }
                payload.estado = Number(formulario.estado);
                await actualizarEmpleado(idEmpleado, payload);
            }

            setMostrarFormulario(false);
            await cargarEmpleados();
        }catch(error){
            setError(error.message);
        }
    }

    async function cambiarEstado(e){
        setError("");
        try{
            if(e.estado === 1){
                if(!window.confirm(`¿Desactivar a ${e.primer_nombre} ${e.primer_apellido}?`)){
                    return;
                }
                await desactivarEmpleado(e.Id_Empleado);
            }else{
                await actualizarEmpleado(e.Id_Empleado, {estado: 1});
            }
            await cargarEmpleados();
        }catch(error){
            setError(error.message);
        }
    }

    return(
        <div>
            <h2>Empleados</h2>

            <div className="admin-buscador">
                <input
                    type="text"
                    placeholder="Buscar por código, nombre, correo, rol o sucursal..."
                    value={busqueda}
                    onChange={e => setBusqueda(e.target.value)}
                />
            </div>

            <button className="admin-btn-nuevo" onClick={nuevoEmpleado}>
                + Nuevo empleado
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
                            onSubmit={guardarEmpleado}
                            onClick={e => e.stopPropagation()}
                        >
                    <h3>{idEmpleado === null ? "Nuevo empleado" : "Editar empleado"}</h3>

                    <label>Código de empleado</label>
                    <input
                        type="text"
                        value={formulario.codigo_empleado}
                        maxLength={10}
                        onChange={e => cambiar("codigo_empleado", e.target.value)}
                        required
                    />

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
                        {idEmpleado === null
                            ? "Contraseña (mínimo 8 caracteres)"
                            : "Nueva contraseña (dejar vacío para no cambiarla)"}
                    </label>
                    <input
                        type="password"
                        value={formulario.password}
                        minLength={8}
                        maxLength={72}
                        onChange={e => cambiar("password", e.target.value)}
                        required={idEmpleado === null}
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

                    <label>Salario base (L.)</label>
                    <input
                        type="number"
                        min="0.01"
                        step="0.01"
                        value={formulario.salario_base}
                        onChange={e => cambiar("salario_base", e.target.value)}
                        required
                    />

                    <label>Fecha de contratación</label>
                    <input
                        type="date"
                        value={formulario.fecha_contratacion}
                        onChange={e => cambiar("fecha_contratacion", e.target.value)}
                        required
                    />

                    <label>Rol</label>
                    <select
                        value={formulario.Id_RolEmpleado}
                        onChange={e => cambiar("Id_RolEmpleado", e.target.value)}
                        required
                    >
                        <option value="">Seleccione un rol</option>
                        {catalogos.roles.map(r => (
                            <option key={r.Id_RolEmpleado} value={r.Id_RolEmpleado}>
                                {r.nombre}
                            </option>
                        ))}
                    </select>

                    <label>Turno</label>
                    <select
                        value={formulario.Id_TurnoEmpleado}
                        onChange={e => cambiar("Id_TurnoEmpleado", e.target.value)}
                        required
                    >
                        <option value="">Seleccione un turno</option>
                        {catalogos.turnos.map(t => (
                            <option key={t.Id_TurnoEmpleado} value={t.Id_TurnoEmpleado}>
                                {t.etiqueta}
                            </option>
                        ))}
                    </select>

                    <label>Sucursal</label>
                    <select
                        value={formulario.Id_Sucursal}
                        onChange={e => cambiar("Id_Sucursal", e.target.value)}
                        required
                    >
                        <option value="">Seleccione una sucursal</option>
                        {catalogos.sucursales.map(s => (
                            <option key={s.Id_Sucursal} value={s.Id_Sucursal}>
                                {s.nombre_sucursal}
                            </option>
                        ))}
                    </select>

                    {idEmpleado !== null && (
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
                        <th>Código</th>
                        <th>Nombre</th>
                        <th>Rol</th>
                        <th>Sucursal</th>
                        <th>Turno</th>
                        <th>Estado</th>
                        <th>Acciones</th>
                    </tr>
                </thead>

                <tbody>
                    {empleadosFiltrados.map(e => (
                        <tr key={e.Id_Empleado}>
                            <td>{e.Id_Empleado}</td>
                            <td>{e.codigo_empleado}</td>
                            <td>{`${e.primer_nombre ?? ""} ${e.primer_apellido ?? ""}`}</td>
                            <td>{e.rol}</td>
                            <td>{e.sucursal}</td>
                            <td>{e.turno}</td>
                            <td>{e.estado === 1 ? "Activo" : "Inactivo"}</td>
                            <td>
                                <button
                                    className="admin-btn-editar"
                                    onClick={() => editarEmpleado(e)}
                                >
                                    Editar
                                </button>
                                <button
                                    className={e.estado === 1 ? "admin-btn-eliminar" : "admin-btn-nuevo"}
                                    onClick={() => cambiarEstado(e)}
                                >
                                    {e.estado === 1 ? "Desactivar" : "Reactivar"}
                                </button>
                            </td>
                        </tr>
                    ))}

                    {empleadosFiltrados.length === 0 && (
                        <tr>
                            <td colSpan={8}>No se encontraron empleados.</td>
                        </tr>
                    )}
                </tbody>
            </table>
        </div>
    );
}
