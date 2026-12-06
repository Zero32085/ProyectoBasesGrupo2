import { useState } from "react";
import "./styles/Login.css";
import { loginCliente, registroCliente, loginEmpleado } from "../services/authService";

const API_URL = import.meta.env.VITE_API_URL || "http://127.0.0.1:8000";

const obtenerFechaLocalISO = (offsetAnios = 0) => {
    const ahora = new Date();
    const fecha = new Date(
        ahora.getFullYear() + offsetAnios,
        ahora.getMonth(),
        ahora.getDate()
    );
    const yyyy = fecha.getFullYear();
    const mm = String(fecha.getMonth() + 1).padStart(2, "0");
    const dd = String(fecha.getDate()).padStart(2, "0");
    return `${yyyy}-${mm}-${dd}`;
};

const FECHA_MAX_NACIMIENTO = obtenerFechaLocalISO(0);
const FECHA_MIN_NACIMIENTO = obtenerFechaLocalISO(-120);

async function obtenerIdClienteDesdeIdPersona(idPersona, datosLogin) {
    const directo = Number(
        datosLogin?.Id_Cliente ??
            datosLogin?.id_cliente ??
            datosLogin?.cliente?.Id_Cliente ??
            datosLogin?.cliente?.id_cliente ??
            0
    );
    if (directo > 0) {
        return directo;
    }

    const personaNum = Number(idPersona || 0);
    if (personaNum <= 0) {
        return null;
    }

    try {
        const res = await fetch(`${API_URL}/clientes/por-persona/${personaNum}`);
        if (res.ok) {
            const body = await res.json();
            const idEncontrado = Number(
                body?.Id_Cliente ?? body?.id_cliente ?? body?.cliente?.Id_Cliente ?? 0
            );
            if (idEncontrado > 0) {
                return idEncontrado;
            }
        }
    } catch {}

    return personaNum;
}

export default function Login({ onLoginSuccess }) {
    const [rol, setRol] = useState(null);
    const [modoCliente, setModoCliente] = useState("login");

    const [correoLogin, setCorreoLogin] = useState("");
    const [claveClienteLogin, setClaveClienteLogin] = useState("");

    const [primerNombreRegistro, setPrimerNombreRegistro] = useState("");
    const [segundoNombreRegistro, setSegundoNombreRegistro] = useState("");
    const [primerApellidoRegistro, setPrimerApellidoRegistro] = useState("");
    const [segundoApellidoRegistro, setSegundoApellidoRegistro] = useState("");
    const [correoRegistro, setCorreoRegistro] = useState("");
    const [claveRegistro, setClaveRegistro] = useState("");
    const [fechaNacimiento, setFechaNacimiento] = useState("");
    const [telefono, setTelefono] = useState("");

    const [codigoEmpleado, setCodigoEmpleado] = useState("");
    const [claveEmpleado, setClaveEmpleado] = useState("");

    const [mensaje, setMensaje] = useState("");
    const [cargando, setCargando] = useState(false);

    const resetearMensaje = () => setMensaje("");

    const seleccionarRol = (nuevoRol) => {
        setRol(nuevoRol);
        setModoCliente("login");
        resetearMensaje();
    };

    const volverAlInicio = () => {
        setRol(null);
        resetearMensaje();
    };

    const manejarLoginCliente = async (e) => {
        e.preventDefault();
        resetearMensaje();
        setCargando(true);

        try {
            const data = await loginCliente(correoLogin.trim(), claveClienteLogin);
            const idPersona = Number(data?.Id_Persona ?? data?.id_persona ?? 0);
            const idCliente = await obtenerIdClienteDesdeIdPersona(idPersona, data);

            const usuarioNormalizado = {
                ...data,
                rol: data?.rol || "cliente",
                ...(idPersona > 0 ? { Id_Persona: idPersona, id_persona: idPersona } : {}),
                ...(idCliente ? { Id_Cliente: idCliente, id_cliente: idCliente } : {})
            };

            setMensaje(
                `Bienvenido, ${usuarioNormalizado.primer_nombre ?? usuarioNormalizado.correo}`
            );
            if (onLoginSuccess) {
                onLoginSuccess(usuarioNormalizado);
            }
        } catch (err) {
            setMensaje(err.message || "Error de conexión con el servidor");
        } finally {
            setCargando(false);
        }
    };

    const manejarRegistroCliente = async (e) => {
        e.preventDefault();
        resetearMensaje();

        if (
            fechaNacimiento &&
            (fechaNacimiento < FECHA_MIN_NACIMIENTO || fechaNacimiento > FECHA_MAX_NACIMIENTO)
        ) {
            setMensaje(
                `Ingresa una fecha de nacimiento válida entre ${FECHA_MIN_NACIMIENTO} y ${FECHA_MAX_NACIMIENTO}.`
            );
            return;
        }

        setCargando(true);

        try {
            const data = await registroCliente(
                primerNombreRegistro,
                segundoNombreRegistro || null,
                primerApellidoRegistro,
                segundoApellidoRegistro || null,
                correoRegistro.trim(),
                claveRegistro,
                fechaNacimiento || null,
                telefono || null
            );
            setMensaje(`Cuenta creada para ${data.correo}. Ya puedes iniciar sesión.`);
            setPrimerNombreRegistro("");
            setSegundoNombreRegistro("");
            setPrimerApellidoRegistro("");
            setSegundoApellidoRegistro("");
            setCorreoRegistro("");
            setClaveRegistro("");
            setFechaNacimiento("");
            setTelefono("");
            setModoCliente("login");
        } catch (err) {
            setMensaje(err.message || "No se pudo crear la cuenta");
        } finally {
            setCargando(false);
        }
    };

    const manejarLoginEmpleado = async (e) => {
        e.preventDefault();
        resetearMensaje();
        setCargando(true);
        try {
            const data = await loginEmpleado(codigoEmpleado.trim(), claveEmpleado);
            setMensaje(`Bienvenido, ${data.primer_nombre ?? data.codigo_empleado}`);
            if (onLoginSuccess) {
                onLoginSuccess(data);
            }
        } catch (err) {
            setMensaje(err.message || "Error con la conexión al servidor");
        } finally {
            setCargando(false);
        }
    };

    return (
        <div className="login-wrapper">
            <div className="login-card">
                {!rol && (
                    <>
                        <div className="login-header">
                            <h1>SuperMarket</h1>
                            <p>Selecciona cómo deseas ingresar al sistema</p>
                        </div>

                        <div className="rol-grid">
                            <button
                                type="button"
                                className="rol-btn"
                                onClick={() => seleccionarRol("cliente")}
                            >
                                <span className="rol-icono">🛒</span>
                                <span>Soy Cliente</span>
                            </button>

                            <button
                                type="button"
                                className="rol-btn"
                                onClick={() => seleccionarRol("empleado")}
                            >
                                <span className="rol-icono">🪪</span>
                                <span>Soy Empleado</span>
                            </button>
                        </div>
                    </>
                )}

                {rol === "cliente" && (
                    <>
                        <div className="login-header">
                            <h1>Acceso Cliente</h1>
                            <p>Ingresa con tu correo o crea una cuenta nueva</p>
                        </div>

                        <div className="modo-tabs">
                            <button
                                type="button"
                                className={`tab-btn ${modoCliente === "login" ? "activo" : ""}`}
                                onClick={() => {
                                    setModoCliente("login");
                                    resetearMensaje();
                                }}
                            >
                                Iniciar Sesión
                            </button>
                            <button
                                type="button"
                                className={`tab-btn ${modoCliente === "registro" ? "activo" : ""}`}
                                onClick={() => {
                                    setModoCliente("registro");
                                    resetearMensaje();
                                }}
                            >
                                Crear Cuenta
                            </button>
                        </div>

                        {modoCliente === "login" ? (
                            <form onSubmit={manejarLoginCliente}>
                                <div className="form-grupo">
                                    <label htmlFor="correo-cliente">Correo electrónico</label>
                                    <input
                                        id="correo-cliente"
                                        type="email"
                                        placeholder="cliente@correo.com"
                                        value={correoLogin}
                                        onChange={(e) => setCorreoLogin(e.target.value)}
                                        required
                                    />
                                </div>

                                <div className="form-grupo">
                                    <label htmlFor="clave-cliente">Contraseña</label>
                                    <input
                                        id="clave-cliente"
                                        type="password"
                                        placeholder="••••••••"
                                        value={claveClienteLogin}
                                        onChange={(e) => setClaveClienteLogin(e.target.value)}
                                        required
                                    />
                                </div>

                                <button type="submit" className="btn-primario" disabled={cargando}>
                                    {cargando ? "Ingresando..." : "Entrar como Cliente"}
                                </button>
                            </form>
                        ) : (
                            <form onSubmit={manejarRegistroCliente}>
                                <div className="form-grupo">
                                    <label htmlFor="primer-nombre">Primer Nombre</label>
                                    <input
                                        id="primer-nombre"
                                        type="text"
                                        placeholder="Ej. John"
                                        value={primerNombreRegistro}
                                        onChange={(e) => setPrimerNombreRegistro(e.target.value)}
                                        required
                                    />
                                </div>

                                <div className="form-grupo">
                                    <label htmlFor="segundo-nombre">Segundo Nombre</label>
                                    <input
                                        id="segundo-nombre"
                                        type="text"
                                        placeholder="Ej. Tony"
                                        value={segundoNombreRegistro}
                                        onChange={(e) => setSegundoNombreRegistro(e.target.value)}
                                    />
                                </div>

                                <div className="form-grupo">
                                    <label htmlFor="primer-apellido">Primer Apellido</label>
                                    <input
                                        id="primer-apellido"
                                        type="text"
                                        placeholder="Ej. Wick"
                                        value={primerApellidoRegistro}
                                        onChange={(e) => setPrimerApellidoRegistro(e.target.value)}
                                        required
                                    />
                                </div>

                                <div className="form-grupo">
                                    <label htmlFor="segundo-apellido">Segundo Apellido</label>
                                    <input
                                        id="segundo-apellido"
                                        type="text"
                                        placeholder="Ej. Stark"
                                        value={segundoApellidoRegistro}
                                        onChange={(e) => setSegundoApellidoRegistro(e.target.value)}
                                    />
                                </div>

                                <div className="form-grupo">
                                    <label htmlFor="correo-registro">Correo electrónico</label>
                                    <input
                                        id="correo-registro"
                                        type="email"
                                        placeholder="maria@correo.com"
                                        value={correoRegistro}
                                        onChange={(e) => setCorreoRegistro(e.target.value)}
                                        required
                                    />
                                </div>

                                <div className="form-grupo">
                                    <label htmlFor="clave-registro">Contraseña</label>
                                    <input
                                        id="clave-registro"
                                        type="password"
                                        placeholder="Mínimo 8 caracteres"
                                        minLength={8}
                                        value={claveRegistro}
                                        onChange={(e) => setClaveRegistro(e.target.value)}
                                        required
                                    />
                                </div>

                                <div className="form-grupo">
                                    <label htmlFor="fecha-nacimiento">Fecha Nacimiento</label>
                                    <input
                                        id="fecha-nacimiento"
                                        type="date"
                                        min={FECHA_MIN_NACIMIENTO}
                                        max={FECHA_MAX_NACIMIENTO}
                                        value={fechaNacimiento}
                                        onChange={(e) => setFechaNacimiento(e.target.value)}
                                    />
                                </div>

                                <div className="form-grupo">
                                    <label htmlFor="telefono-registro">Teléfono</label>
                                    <input
                                        id="telefono-registro"
                                        type="text"
                                        placeholder="+504 9956-6812"
                                        minLength={8}
                                        value={telefono}
                                        onChange={(e) => setTelefono(e.target.value)}
                                        required
                                    />
                                </div>

                                <button type="submit" className="btn-primario" disabled={cargando}>
                                    {cargando ? "Registrando..." : "Registrar Cuenta de Cliente"}
                                </button>
                            </form>
                        )}

                        <button type="button" className="btn-volver" onClick={volverAlInicio}>
                            ← Cambiar rol (Cliente / Empleado)
                        </button>
                    </>
                )}

                {rol === "empleado" && (
                    <>
                        <div className="login-header">
                            <h1>Acceso Empleado</h1>
                            <p>Ingresa tu código de empleado y contraseña</p>
                        </div>

                        <form onSubmit={manejarLoginEmpleado}>
                            <div className="form-grupo">
                                <label htmlFor="codigo-empleado">Código de empleado</label>
                                <input
                                    id="codigo-empleado"
                                    type="text"
                                    placeholder="Ej. EMP001"
                                    value={codigoEmpleado}
                                    onChange={(e) => setCodigoEmpleado(e.target.value)}
                                    required
                                />
                            </div>

                            <div className="form-grupo">
                                <label htmlFor="clave-empleado">Contraseña</label>
                                <input
                                    id="clave-empleado"
                                    type="password"
                                    placeholder="••••••••"
                                    value={claveEmpleado}
                                    onChange={(e) => setClaveEmpleado(e.target.value)}
                                    required
                                />
                            </div>

                            <button type="submit" className="btn-primario" disabled={cargando}>
                                {cargando ? "Ingresando..." : "Entrar como Empleado"}
                            </button>
                        </form>

                        <button type="button" className="btn-volver" onClick={volverAlInicio}>
                            ← Cambiar rol (Cliente / Empleado)
                        </button>
                    </>
                )}

                {mensaje && <div className="mensaje-feedback">{mensaje}</div>}
            </div>
        </div>
    );
}