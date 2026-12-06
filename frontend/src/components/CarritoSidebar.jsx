import { useEffect, useState } from "react";
import { crearTarjeta, getTarjetasPorCliente } from "../services/tarjetasService";

const API_URL = import.meta.env.VITE_API_URL || "http://localhost:8000";
const TARIFA_ENVIO = 50.0;

const redondear = (valor) => Number(Number(valor || 0).toFixed(2));

const extraerUltimosCuatro = (valor = "") =>
    String(valor).replace(/\D/g, "").slice(-4);

const formatearMes = (mes) => String(mes || "").padStart(2, "0");

function normalizarLista(respuesta, claves = []) {
    if (Array.isArray(respuesta)) return respuesta;
    for (const clave of claves) {
        if (Array.isArray(respuesta?.[clave])) return respuesta[clave];
    }
    if (Array.isArray(respuesta?.data)) return respuesta.data;
    if (Array.isArray(respuesta?.items)) return respuesta.items;
    return [];
}

function obtenerIdClienteDeUsuario(usuario) {
    if (!usuario || typeof usuario !== "object") {
        return 0;
    }
    const candidato =
        usuario.Id_Cliente ??
        usuario.id_cliente ??
        usuario.cliente?.Id_Cliente ??
        usuario.cliente?.id_cliente ??
        usuario.usuario?.Id_Cliente ??
        usuario.usuario?.id_cliente ??
        usuario.persona?.Id_Cliente ??
        usuario.persona?.id_cliente ??
        usuario.Id_Usuario ??
        usuario.id_usuario ??
        usuario.id ??
        0;
    const num = Number(candidato);
    return Number.isFinite(num) && num > 0 ? num : 0;
}

function obtenerIdPersonaDeUsuario(usuario) {
    if (!usuario || typeof usuario !== "object") {
        return 0;
    }
    const candidato =
        usuario.Id_Persona ??
        usuario.id_persona ??
        usuario.persona?.Id_Persona ??
        usuario.persona?.id_persona ??
        usuario.cliente?.Id_Persona ??
        usuario.cliente?.id_persona ??
        usuario.usuario?.Id_Persona ??
        usuario.usuario?.id_persona ??
        0;
    const num = Number(candidato);
    return Number.isFinite(num) && num > 0 ? num : 0;
}

function usuarioTieneSesionActiva(usuario, idCliente) {
    if (!usuario || typeof usuario !== "object") {
        return false;
    }
    if (idCliente > 0) {
        return true;
    }
    const rol = String(
        usuario.rol ?? usuario.tipo_usuario ?? usuario.perfil ?? ""
    ).toLowerCase();
    return Boolean(
        rol.includes("cliente") ||
            usuario.correo ||
            usuario.email ||
            usuario.nombre_usuario ||
            usuario.username ||
            usuario.token
    );
}

function obtenerPrecioUnitarioEfectivo(item) {
    const precioBase = Number(item?.precio ?? 0);
    if (item?.precio_con_descuento !== undefined && item?.precio_con_descuento !== null) {
        return Number(item.precio_con_descuento);
    }
    if (item?.precio_oferta !== undefined && item?.precio_oferta !== null) {
        return Number(item.precio_oferta);
    }
    const pctOferta = Number(item?.porcentaje_oferta ?? 0);
    if (pctOferta > 0) {
        return redondear(precioBase * (1 - pctOferta / 100));
    }
    return precioBase;
}

async function getPaises() {
    const res = await fetch(`${API_URL}/ubicaciones/paises`);
    if (!res.ok) throw new Error("No se pudieron cargar los países.");
    const data = await res.json();
    return normalizarLista(data, ["paises"]);
}

async function getDepartamentosPorPais(idPais) {
    const res = await fetch(`${API_URL}/ubicaciones/departamentos?id_pais=${idPais}`);
    if (!res.ok) throw new Error("No se pudieron cargar los departamentos.");
    const data = await res.json();
    return normalizarLista(data, ["departamentos"]).filter((d) => {
        const pId = d.Id_Pais ?? d.id_pais;
        return pId === undefined || Number(pId) === Number(idPais);
    });
}

async function getCiudadesPorDepartamento(idDepartamento) {
    const res = await fetch(
        `${API_URL}/ubicaciones/ciudades?id_departamento=${idDepartamento}`
    );
    if (!res.ok) throw new Error("No se pudieron cargar las ciudades.");
    const data = await res.json();
    return normalizarLista(data, ["ciudades"]).filter((c) => {
        const dId = c.Id_Departamento ?? c.id_departamento;
        return dId === undefined || Number(dId) === Number(idDepartamento);
    });
}

export default function CarritoSidebar({
    carrito,
    onCambiarCantidad,
    onEliminar,
    onConfirmarCompra,
    usuarioActivo,
    onAbrirLogin,
    procesandoCompra = false,
    errorAutorizacionSar = ""
}) {
    const [esDomicilio, setEsDomicilio] = useState(false);
    const [destinatario, setDestinatario] = useState("");
    const [paises, setPaises] = useState([]);
    const [departamentos, setDepartamentos] = useState([]);
    const [ciudades, setCiudades] = useState([]);
    const [idPais, setIdPais] = useState("");
    const [idDepartamento, setIdDepartamento] = useState("");
    const [idCiudad, setIdCiudad] = useState("");
    const [colonia, setColonia] = useState("");
    const [calle, setCalle] = useState("");
    const [referencia, setReferencia] = useState("");
    const [cargandoUbicaciones, setCargandoUbicaciones] = useState(false);

    const [metodoPago, setMetodoPago] = useState("debito");
    const [errorLocal, setErrorLocal] = useState("");

    const [tarjetasCliente, setTarjetasCliente] = useState([]);
    const [cargandoTarjetas, setCargandoTarjetas] = useState(false);
    const [tarjetaSeleccionada, setTarjetaSeleccionada] = useState("__nueva__");
    const [tarjetaForm, setTarjetaForm] = useState({
        nombre_titular: "",
        numero_tarjeta: "",
        mes: "",
        anio: "",
        marca: "Visa"
    });

    const idClienteActivo = obtenerIdClienteDeUsuario(usuarioActivo);
    const idPersonaActiva = obtenerIdPersonaDeUsuario(usuarioActivo);
    const tieneSesion = usuarioTieneSesionActiva(usuarioActivo, idClienteActivo);
    const idClienteParaTarjeta = idClienteActivo > 0 ? idClienteActivo : 1;
    const debeCrearTarjetaNueva =
        tarjetasCliente.length === 0 || tarjetaSeleccionada === "__nueva__";

    useEffect(() => {
        if (!tieneSesion || idClienteActivo <= 0) {
            setTarjetasCliente([]);
            setTarjetaSeleccionada("__nueva__");
            return;
        }

        let activo = true;

        const cargarTarjetas = async () => {
            try {
                setCargandoTarjetas(true);
                const lista = await getTarjetasPorCliente(idClienteActivo);
                if (!activo) return;

                const validas = normalizarLista(lista, ["tarjetas"]);
                setTarjetasCliente(validas);

                if (validas.length > 0) {
                    const primeraId = validas[0].Id_Tarjeta ?? validas[0].id_tarjeta;
                    setTarjetaSeleccionada(String(primeraId));
                } else {
                    setTarjetaSeleccionada("__nueva__");
                }
            } catch {
                if (!activo) return;
                setTarjetasCliente([]);
                setTarjetaSeleccionada("__nueva__");
            } finally {
                if (activo) {
                    setCargandoTarjetas(false);
                }
            }
        };

        cargarTarjetas();

        return () => {
            activo = false;
        };
    }, [tieneSesion, idClienteActivo]);

    useEffect(() => {
        if (!esDomicilio || paises.length > 0) return;

        let activo = true;
        const cargarPaises = async () => {
            try {
                setCargandoUbicaciones(true);
                const lista = await getPaises();
                if (!activo) return;
                setPaises(lista);
                if (lista.length > 0) {
                    const primerPaisId = String(lista[0].Id_Pais ?? lista[0].id_pais);
                    setIdPais(primerPaisId);
                }
            } catch (err) {
                if (activo) setErrorLocal(err?.message || "Error al cargar países.");
            } finally {
                if (activo) setCargandoUbicaciones(false);
            }
        };

        cargarPaises();
        return () => {
            activo = false;
        };
    }, [esDomicilio, paises.length]);

    useEffect(() => {
        if (!esDomicilio || !idPais) {
            setDepartamentos([]);
            setIdDepartamento("");
            setCiudades([]);
            setIdCiudad("");
            return;
        }

        let activo = true;
        const cargarDepartamentos = async () => {
            try {
                setCargandoUbicaciones(true);
                const lista = await getDepartamentosPorPais(idPais);
                if (!activo) return;
                setDepartamentos(lista);
                const primerDeptoId =
                    lista.length > 0
                        ? String(lista[0].Id_Departamento ?? lista[0].id_departamento)
                        : "";
                setIdDepartamento(primerDeptoId);
            } catch (err) {
                if (activo) {
                    setErrorLocal(err?.message || "Error al cargar departamentos.");
                }
            } finally {
                if (activo) setCargandoUbicaciones(false);
            }
        };

        cargarDepartamentos();
        return () => {
            activo = false;
        };
    }, [esDomicilio, idPais]);

    useEffect(() => {
        if (!esDomicilio || !idDepartamento) {
            setCiudades([]);
            setIdCiudad("");
            return;
        }

        let activo = true;
        const cargarCiudades = async () => {
            try {
                setCargandoUbicaciones(true);
                const lista = await getCiudadesPorDepartamento(idDepartamento);
                if (!activo) return;
                setCiudades(lista);
                const primeraCiudadId =
                    lista.length > 0
                        ? String(lista[0].Id_Ciudad ?? lista[0].id_ciudad)
                        : "";
                setIdCiudad(primeraCiudadId);
            } catch (err) {
                if (activo) {
                    setErrorLocal(err?.message || "Error al cargar ciudades.");
                }
            } finally {
                if (activo) setCargandoUbicaciones(false);
            }
        };

        cargarCiudades();
        return () => {
            activo = false;
        };
    }, [esDomicilio, idDepartamento]);

    const calculosCarrito = carrito.reduce(
        (acc, item) => {
            const cant = Number(item.cantidad || 0);
            const precioBase = Number(item.precio || 0);
            const bruto = redondear(precioBase * cant);
            const pctOferta = Number(item.porcentaje_oferta || 0);

            const descOferta =
                item.descuento_oferta_unitario !== undefined
                    ? redondear(Number(item.descuento_oferta_unitario) * cant)
                    : pctOferta > 0
                    ? redondear((bruto * pctOferta) / 100)
                    : 0;

            const desc3ra =
                item.descuento_tercera_edad_unitario !== undefined
                    ? redondear(Number(item.descuento_tercera_edad_unitario) * cant)
                    : 0;

            const baseFinal = redondear(
                Math.max(0, obtenerPrecioUnitarioEfectivo(item) * cant)
            );

            const pctIsv = Number(item.porcentaje_isv || 0);
            if (pctIsv === 0) {
                acc.subtotalExento += baseFinal;
            } else if (pctIsv === 18) {
                acc.subtotalGravado18 += baseFinal;
                acc.isv18 += redondear((baseFinal * 18) / 100);
            } else {
                acc.subtotalGravado15 += baseFinal;
                acc.isv15 += redondear((baseFinal * pctIsv) / 100);
            }

            acc.descuentoOfertaTotal += descOferta;
            acc.descuentoTerceraEdadTotal += desc3ra;

            return acc;
        },
        {
            subtotalExento: 0,
            subtotalGravado15: 0,
            subtotalGravado18: 0,
            isv15: 0,
            isv18: 0,
            descuentoOfertaTotal: 0,
            descuentoTerceraEdadTotal: 0
        }
    );

    const subtotalExento = redondear(calculosCarrito.subtotalExento);
    const subtotalGravado15 = redondear(calculosCarrito.subtotalGravado15);
    const subtotalGravado18 = redondear(calculosCarrito.subtotalGravado18);
    const isv15 = redondear(calculosCarrito.isv15);
    const isv18 = redondear(calculosCarrito.isv18);
    const descuentoOfertaTotal = redondear(calculosCarrito.descuentoOfertaTotal);
    const descuentoTerceraEdadTotal = redondear(
        calculosCarrito.descuentoTerceraEdadTotal
    );
    const totalDescuentos = redondear(
        descuentoOfertaTotal + descuentoTerceraEdadTotal
    );
    const costoEnvio = esDomicilio && carrito.length > 0 ? TARIFA_ENVIO : 0;
    const totalPagar = redondear(
        subtotalExento +
            subtotalGravado15 +
            subtotalGravado18 +
            isv15 +
            isv18 +
            costoEnvio
    );

    const resolverIdTarjeta = async () => {
        if (!debeCrearTarjetaNueva && tarjetaSeleccionada !== "__nueva__") {
            return Number(tarjetaSeleccionada);
        }

        const finalTarjeta = extraerUltimosCuatro(tarjetaForm.numero_tarjeta);
        const mesNum = Number(tarjetaForm.mes);
        const anioNum = Number(tarjetaForm.anio);
        const titular = tarjetaForm.nombre_titular.trim();
        const marca = tarjetaForm.marca.trim() || "Visa";

        if (!titular) {
            throw new Error("Ingresa el nombre del titular de la tarjeta.");
        }
        if (!/^\d{4}$/.test(finalTarjeta)) {
            throw new Error(
                "Ingresa el número de tarjeta o al menos sus últimos 4 dígitos."
            );
        }
        if (!Number.isInteger(mesNum) || mesNum < 1 || mesNum > 12) {
            throw new Error("El mes de vencimiento debe estar entre 1 y 12.");
        }
        if (!Number.isInteger(anioNum) || anioNum < 2000 || anioNum > 2100) {
            throw new Error("El año de vencimiento no es válido.");
        }

        const tarjetaCreada = await crearTarjeta({
            Id_Cliente: idClienteParaTarjeta,
            nombre_titular: titular,
            final_tarjeta: finalTarjeta,
            mes: mesNum,
            anio: anioNum,
            marca,
            token_generado: `tok_web_${Date.now()}_${finalTarjeta}`
        });

        const idTarjeta = tarjetaCreada?.Id_Tarjeta ?? tarjetaCreada?.id_tarjeta;
        if (!idTarjeta) {
            throw new Error("No se pudo registrar la tarjeta.");
        }

        return Number(idTarjeta);
    };

    const handleConfirmarPedido = async (e) => {
        e.preventDefault();
        setErrorLocal("");

        if (carrito.length === 0) return;

        if (!tieneSesion) {
            onAbrirLogin?.();
            return;
        }

        if (esDomicilio) {
            if (!destinatario.trim()) {
                setErrorLocal("Ingresa el nombre de quien recibe el pedido.");
                return;
            }
            if (!idPais || !idDepartamento || !idCiudad) {
                setErrorLocal("Selecciona país, departamento y ciudad para el envío.");
                return;
            }
            if (!colonia.trim()) {
                setErrorLocal("Ingresa la colonia o zona de entrega.");
                return;
            }
            if (!referencia.trim()) {
                setErrorLocal("Ingresa una referencia para ubicar la entrega.");
                return;
            }
        }

        try {
            const idTarjeta = await resolverIdTarjeta();

            await onConfirmarCompra({
                metodoPago,
                idTarjeta,
                idCliente: idClienteParaTarjeta,
                idPersona: idPersonaActiva || null,
                subtotalExento,
                subtotalGravado15,
                subtotalGravado18,
                isv15,
                isv18,
                descuentoOfertaTotal,
                descuentoTerceraEdadTotal,
                totalDescuentos,
                costoEnvio,
                totalPagar,
                domicilio: esDomicilio
                    ? {
                          nombre_destinatario: destinatario.trim().slice(0, 50),
                          Id_Pais: Number(idPais),
                          Id_Departamento: Number(idDepartamento),
                          Id_Ciudad: Number(idCiudad),
                          colonia: colonia.trim(),
                          calle: calle.trim() || null,
                          referencia: referencia.trim(),
                          estado: 1,
                          tarifa: TARIFA_ENVIO
                      }
                    : null
            });

            setEsDomicilio(false);
            setDestinatario("");
            setColonia("");
            setCalle("");
            setReferencia("");
            setTarjetaForm({
                nombre_titular: "",
                numero_tarjeta: "",
                mes: "",
                anio: "",
                marca: "Visa"
            });
        } catch (err) {
            setErrorLocal(err?.message || "No se pudo completar la compra.");
        }
    };

    return (
        <aside className="carrito-panel">
            <h2>
                Tu Carrito ({carrito.reduce((acc, i) => acc + Number(i.cantidad), 0)})
            </h2>

            {carrito.length === 0 ? (
                <p className="carrito-vacio">Aún no has agregado productos.</p>
            ) : (
                <form onSubmit={handleConfirmarPedido}>
                    <ul className="carrito-lista">
                        {carrito.map((item) => {
                            const cant = Number(item.cantidad || 0);
                            const precioBase = Number(item.precio || 0);
                            const precioUnitario = obtenerPrecioUnitarioEfectivo(item);
                            const tieneDescuento = precioUnitario < precioBase;
                            const subtotalItem = redondear(precioUnitario * cant);

                            return (
                                <li key={item.id_producto} className="carrito-item">
                                    <div className="item-datos">
                                        <strong>{item.nombre}</strong>
                                        {tieneDescuento ? (
                                            <>
                                                <span>L. {subtotalItem.toFixed(2)}</span>
                                                <small>
                                                    L. {precioUnitario.toFixed(2)} c/u (antes L.{" "}
                                                    {precioBase.toFixed(2)})
                                                </small>
                                            </>
                                        ) : (
                                            <span>L. {subtotalItem.toFixed(2)}</span>
                                        )}
                                    </div>
                                    <div className="item-controles">
                                        <button
                                            type="button"
                                            onClick={() => onCambiarCantidad(item.id_producto, -1)}
                                        >
                                            -
                                        </button>
                                        <span>{item.cantidad}</span>
                                        <button
                                            type="button"
                                            onClick={() => onCambiarCantidad(item.id_producto, 1)}
                                        >
                                            +
                                        </button>
                                        <button
                                            type="button"
                                            className="btn-del"
                                            onClick={() => onEliminar(item.id_producto)}
                                        >
                                            ✕
                                        </button>
                                    </div>
                                </li>
                            );
                        })}
                    </ul>

                    {!tieneSesion ? (
                        <div className="domicilio-box">
                            <p className="pos-info">
                                Debes iniciar sesión con tu cuenta de cliente para seleccionar o registrar una tarjeta y completar tu compra.
                            </p>
                        </div>
                    ) : (
                        <>
                            <div className="domicilio-box">
                                <label className="checkbox-label">
                                    <input
                                        type="checkbox"
                                        checked={esDomicilio}
                                        onChange={(e) => setEsDomicilio(e.target.checked)}
                                    />
                                    Envío a domicilio (+ L. {TARIFA_ENVIO.toFixed(2)})
                                </label>

                                {esDomicilio && (
                                    <>
                                        <input
                                            type="text"
                                            className="input-direccion"
                                            placeholder="Nombre de quien recibe..."
                                            value={destinatario}
                                            onChange={(e) => setDestinatario(e.target.value)}
                                            maxLength={50}
                                        />

                                        {cargandoUbicaciones && (
                                            <p className="pos-info">Cargando ubicaciones...</p>
                                        )}

                                        <label>
                                            País:
                                            <select
                                                value={idPais}
                                                onChange={(e) => setIdPais(e.target.value)}
                                            >
                                                <option value="">Selecciona un país</option>
                                                {paises.map((p) => {
                                                    const idP = p.Id_Pais ?? p.id_pais;
                                                    return (
                                                        <option key={idP} value={String(idP)}>
                                                            {p.nombre}
                                                        </option>
                                                    );
                                                })}
                                            </select>
                                        </label>

                                        <label>
                                            Departamento:
                                            <select
                                                value={idDepartamento}
                                                onChange={(e) => setIdDepartamento(e.target.value)}
                                                disabled={!idPais}
                                            >
                                                <option value="">Selecciona un departamento</option>
                                                {departamentos.map((d) => {
                                                    const idD =
                                                        d.Id_Departamento ?? d.id_departamento;
                                                    return (
                                                        <option key={idD} value={String(idD)}>
                                                            {d.nombre}
                                                        </option>
                                                    );
                                                })}
                                            </select>
                                        </label>

                                        <label>
                                            Ciudad:
                                            <select
                                                value={idCiudad}
                                                onChange={(e) => setIdCiudad(e.target.value)}
                                                disabled={!idDepartamento}
                                            >
                                                <option value="">Selecciona una ciudad</option>
                                                {ciudades.map((c) => {
                                                    const idC = c.Id_Ciudad ?? c.id_ciudad;
                                                    return (
                                                        <option key={idC} value={String(idC)}>
                                                            {c.nombre}
                                                        </option>
                                                    );
                                                })}
                                            </select>
                                        </label>

                                        <input
                                            type="text"
                                            className="input-direccion"
                                            placeholder="Colonia o barrio..."
                                            value={colonia}
                                            onChange={(e) => setColonia(e.target.value)}
                                            maxLength={100}
                                        />

                                        <input
                                            type="text"
                                            className="input-direccion"
                                            placeholder="Calle o avenida (opcional)..."
                                            value={calle}
                                            onChange={(e) => setCalle(e.target.value)}
                                            maxLength={100}
                                        />

                                        <input
                                            type="text"
                                            className="input-direccion"
                                            placeholder="Referencia (ej. portón negro, frente a...)..."
                                            value={referencia}
                                            onChange={(e) => setReferencia(e.target.value)}
                                            maxLength={200}
                                        />
                                    </>
                                )}
                            </div>

                            <div className="domicilio-box">
                                <label>
                                    Tipo de tarjeta:
                                    <select
                                        value={metodoPago}
                                        onChange={(e) => setMetodoPago(e.target.value)}
                                    >
                                        <option value="debito">Tarjeta de débito</option>
                                        <option value="credito">Tarjeta de crédito</option>
                                    </select>
                                </label>

                                {cargandoTarjetas ? (
                                    <p>Consultando tarjetas guardadas...</p>
                                ) : (
                                    <>
                                        {tarjetasCliente.length > 0 && (
                                            <label>
                                                Tarjeta guardada:
                                                <select
                                                    value={tarjetaSeleccionada}
                                                    onChange={(e) => {
                                                        setTarjetaSeleccionada(e.target.value);
                                                        setErrorLocal("");
                                                    }}
                                                >
                                                    {tarjetasCliente.map((t) => {
                                                        const idT = t.Id_Tarjeta ?? t.id_tarjeta;
                                                        return (
                                                            <option key={idT} value={String(idT)}>
                                                                {t.marca} •••• {t.final_tarjeta} (
                                                                {formatearMes(t.mes)}/{t.anio})
                                                            </option>
                                                        );
                                                    })}
                                                    <option value="__nueva__">
                                                        + Registrar nueva tarjeta
                                                    </option>
                                                </select>
                                            </label>
                                        )}

                                        {debeCrearTarjetaNueva && (
                                            <>
                                                {idClienteActivo > 0 && (
                                                    <p className="pos-info">
                                                        No tienes tarjetas guardadas; registra una nueva para pagar.
                                                    </p>
                                                )}
                                                <input
                                                    type="text"
                                                    className="input-direccion"
                                                    placeholder="Nombre del titular"
                                                    value={tarjetaForm.nombre_titular}
                                                    onChange={(e) =>
                                                        setTarjetaForm((prev) => ({
                                                            ...prev,
                                                            nombre_titular: e.target.value
                                                        }))
                                                    }
                                                />
                                                <input
                                                    type="text"
                                                    className="input-direccion"
                                                    placeholder="Número de tarjeta o últimos 4 dígitos"
                                                    value={tarjetaForm.numero_tarjeta}
                                                    onChange={(e) =>
                                                        setTarjetaForm((prev) => ({
                                                            ...prev,
                                                            numero_tarjeta: e.target.value
                                                        }))
                                                    }
                                                />
                                                <input
                                                    type="number"
                                                    min="1"
                                                    max="12"
                                                    className="input-direccion"
                                                    placeholder="Mes (1-12)"
                                                    value={tarjetaForm.mes}
                                                    onChange={(e) =>
                                                        setTarjetaForm((prev) => ({
                                                            ...prev,
                                                            mes: e.target.value
                                                        }))
                                                    }
                                                />
                                                <input
                                                    type="number"
                                                    min="2000"
                                                    max="2100"
                                                    className="input-direccion"
                                                    placeholder="Año (ej. 2028)"
                                                    value={tarjetaForm.anio}
                                                    onChange={(e) =>
                                                        setTarjetaForm((prev) => ({
                                                            ...prev,
                                                            anio: e.target.value
                                                        }))
                                                    }
                                                />
                                                <select
                                                    value={tarjetaForm.marca}
                                                    onChange={(e) =>
                                                        setTarjetaForm((prev) => ({
                                                            ...prev,
                                                            marca: e.target.value
                                                        }))
                                                    }
                                                >
                                                    <option value="Visa">Visa</option>
                                                    <option value="Mastercard">Mastercard</option>
                                                    <option value="Amex">Amex</option>
                                                </select>
                                            </>
                                        )}
                                    </>
                                )}
                            </div>
                        </>
                    )}

                    <div className="resumen-totales">
                        <div>
                            <span>Subtotal Exento:</span>
                            <span>L. {subtotalExento.toFixed(2)}</span>
                        </div>
                        <div>
                            <span>Subtotal Gravado 15%:</span>
                            <span>L. {subtotalGravado15.toFixed(2)}</span>
                        </div>
                        {subtotalGravado18 > 0 && (
                            <div>
                                <span>Subtotal Gravado 18%:</span>
                                <span>L. {subtotalGravado18.toFixed(2)}</span>
                            </div>
                        )}
                        {descuentoOfertaTotal > 0 && (
                            <div>
                                <span>Descuento por oferta:</span>
                                <span>- L. {descuentoOfertaTotal.toFixed(2)}</span>
                            </div>
                        )}
                        {descuentoTerceraEdadTotal > 0 && (
                            <div>
                                <span>Descuento 3ra edad (25%):</span>
                                <span>- L. {descuentoTerceraEdadTotal.toFixed(2)}</span>
                            </div>
                        )}
                        {totalDescuentos > 0 && (
                            <div>
                                <span>Total descuentos:</span>
                                <span>- L. {totalDescuentos.toFixed(2)}</span>
                            </div>
                        )}
                        <div>
                            <span>ISV (15%):</span>
                            <span>L. {isv15.toFixed(2)}</span>
                        </div>
                        {isv18 > 0 && (
                            <div>
                                <span>ISV (18%):</span>
                                <span>L. {isv18.toFixed(2)}</span>
                            </div>
                        )}
                        {esDomicilio && (
                            <div>
                                <span>Tarifa Envío:</span>
                                <span>L. {costoEnvio.toFixed(2)}</span>
                            </div>
                        )}
                        <div className="total-final">
                            <strong>Total a Pagar:</strong>
                            <strong>L. {totalPagar.toFixed(2)}</strong>
                        </div>
                    </div>

                    {tieneSesion && errorAutorizacionSar && (
                        <p className="pos-error">{errorAutorizacionSar}</p>
                    )}

                    {errorLocal && <p className="pos-error">{errorLocal}</p>}

                    {!tieneSesion ? (
                        <button
                            type="button"
                            className="btn-checkout"
                            onClick={() => onAbrirLogin?.()}
                        >
                            Inicia sesión para pagar
                        </button>
                    ) : (
                        <button
                            type="submit"
                            className="btn-checkout"
                            disabled={procesandoCompra || Boolean(errorAutorizacionSar)}
                        >
                            {procesandoCompra ? "Procesando..." : "Confirmar Compra"}
                        </button>
                    )}
                </form>
            )}
        </aside>
    );
}