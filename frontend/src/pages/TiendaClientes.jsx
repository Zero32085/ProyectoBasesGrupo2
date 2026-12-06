import { useEffect, useState } from "react";
import { getVistaProductos } from "../services/productosService";
import { getCategorias } from "../services/categoriasService";
import { getInventarios } from "../services/inventarioService";
import { getSucursales } from "../services/sucursalesService";
import { getVistaProductosOfertas } from "../services/productoOfertaService";
import { getAutorizacionSAR, registrarFactura } from "../services/facturaService";
import { registrarPedidoDomicilio } from "../services/domicilioService";
import { guardarDireccionCliente } from "../services/direccionesService";
import { getClientes } from "../services/clientesService";
import ProductoCard from "../components/ProductoCard";
import CarritoSidebar from "../components/CarritoSidebar";
import NavBar from "../components/NavBar";
import SelectorCategorias from "../components/SelectorCategorias";
import TicketClientePrivado from "../components/TicketClientePrivado";
import "./styles/TiendaClientes.css";
import Carrusel from "../components/Carrusel";
import DatosContacto from "../components/DatosContacto";
import SelectorSucursales from "../components/SelectorSucursales";

const STORAGE_CARRITO_KEY = "valora_tienda_carrito";
const STORAGE_SUCURSAL_KEY = "valora_tienda_sucursal";

const normalizarTexto = (nombre = "") =>
    String(nombre)
        .normalize("NFD")
        .replace(/[\u0300-\u036f]/g, "")
        .toLowerCase()
        .trim();

const redondear = (valor) => Number(Number(valor || 0).toFixed(2));

const normalizarPorcentajeOferta = (valor) => {
    const num = Number(valor ?? 0);
    if (!Number.isFinite(num) || num <= 0) return 0;
    return num <= 1 ? num * 100 : num;
};

const estaActivo = (estado) =>
    estado === 1 ||
    estado === true ||
    normalizarTexto(estado) === "activo";

const calcularEdadDesdeFecha = (fechaStr) => {
    if (!fechaStr) return null;
    const fecha = new Date(`${String(fechaStr).slice(0, 10)}T00:00:00`);
    if (Number.isNaN(fecha.getTime())) return null;
    const hoy = new Date();
    let edad = hoy.getFullYear() - fecha.getFullYear();
    const mesDiff = hoy.getMonth() - fecha.getMonth();
    if (mesDiff < 0 || (mesDiff === 0 && hoy.getDate() < fecha.getDate())) {
        edad -= 1;
    }
    return edad;
};

function obtenerValorCandidatoUsuario(usuario, claves = []) {
    if (!usuario || typeof usuario !== "object") return undefined;
    const fuentes = [
        usuario,
        usuario.cliente,
        usuario.persona,
        usuario.usuario,
        usuario.datos
    ].filter((f) => f && typeof f === "object");

    for (const fuente of fuentes) {
        for (const clave of claves) {
            if (
                fuente[clave] !== undefined &&
                fuente[clave] !== null &&
                fuente[clave] !== ""
            ) {
                return fuente[clave];
            }
        }
    }
    return undefined;
}

function extraerIdDireccionDeRespuesta(respuesta) {
    if (!respuesta || typeof respuesta !== "object") return null;
    const id =
        respuesta.Id_Direccion ??
        respuesta.id_direccion ??
        respuesta.direccion?.Id_Direccion ??
        respuesta.direccion?.id_direccion ??
        null;
    const num = Number(id);
    return Number.isFinite(num) && num > 0 ? num : null;
}

function resolverEsTerceraEdad(usuario) {
    const bandera = obtenerValorCandidatoUsuario(usuario, [
        "es_tercera_edad",
        "tercera_edad",
        "esTerceraEdad"
    ]);
    if (
        bandera === true ||
        bandera === 1 ||
        String(bandera).toLowerCase() === "true"
    ) {
        return true;
    }

    const edadDirecta = obtenerValorCandidatoUsuario(usuario, ["edad", "Edad"]);
    if (edadDirecta !== undefined && edadDirecta !== null && edadDirecta !== "") {
        const numEdad = Number(edadDirecta);
        if (Number.isFinite(numEdad) && numEdad >= 60) {
            return true;
        }
    }

    const fechaNac = obtenerValorCandidatoUsuario(usuario, [
        "fecha_nacimiento",
        "Fecha_Nacimiento",
        "fechaNacimiento"
    ]);
    const edadCalculada = calcularEdadDesdeFecha(fechaNac);
    return typeof edadCalculada === "number" && edadCalculada >= 60;
}

function buscarClienteEnLista(lista, usuario) {
    if (!Array.isArray(lista) || !usuario) return null;

    const idBuscado = Number(
        obtenerValorCandidatoUsuario(usuario, [
            "Id_Cliente",
            "id_cliente",
            "Id_Cliente_Web",
            "id_cliente_web"
        ]) ?? 0
    );
    const correoBuscado = String(
        obtenerValorCandidatoUsuario(usuario, ["correo", "email"]) || ""
    )
        .trim()
        .toLowerCase();
    const dniBuscado = String(
        obtenerValorCandidatoUsuario(usuario, ["dni", "DNI"]) || ""
    ).trim();

    return (
        lista.find((cli) => {
            const idCli = Number(cli?.Id_Cliente ?? cli?.id_cliente ?? 0);
            if (idBuscado > 0 && idCli === idBuscado) return true;
            if (
                correoBuscado &&
                String(cli?.correo ?? cli?.email ?? "")
                    .trim()
                    .toLowerCase() === correoBuscado
            ) {
                return true;
            }
            if (dniBuscado && String(cli?.dni ?? "").trim() === dniBuscado) {
                return true;
            }
            return false;
        }) || null
    );
}

function leerCarritoGuardado() {
    try {
        const raw = localStorage.getItem(STORAGE_CARRITO_KEY);
        const parsed = raw ? JSON.parse(raw) : [];
        return Array.isArray(parsed) ? parsed : [];
    } catch {
        return [];
    }
}

function leerSucursalGuardada() {
    try {
        return localStorage.getItem(STORAGE_SUCURSAL_KEY) || "";
    } catch {
        return "";
    }
}

function extraerIdAutorizacionSAR(data) {
    const candidato = Array.isArray(data) ? data[0] : data;
    if (!candidato || typeof candidato !== "object") {
        return null;
    }
    const id =
        candidato.Id_autorizacion_sar ??
        candidato.id_autorizacion_sar ??
        candidato.Id_Autorizacion_SAR ??
        candidato.id ??
        null;
    return id ? Number(id) : null;
}

function construirMapasOfertas(datosOfertas) {
    const porcentajePorProducto = {};
    const nombrePorProducto = {};

    (Array.isArray(datosOfertas) ? datosOfertas : []).forEach((fila) => {
        if (!estaActivo(fila?.estado)) return;

        const idProd =
            fila?.id_productos ??
            fila?.Id_Productos ??
            fila?.id_producto ??
            fila?.Id_Producto;
        const pct = normalizarPorcentajeOferta(fila?.porcentaje_descuento);

        if (idProd == null || pct <= 0) return;

        const actual = porcentajePorProducto[idProd] || 0;
        if (pct > actual) {
            porcentajePorProducto[idProd] = pct;
            nombrePorProducto[idProd] = fila?.oferta || "Oferta activa";
        }
    });

    return { porcentajePorProducto, nombrePorProducto };
}

function enriquecerProducto(productoBase, esTerceraEdad, categoriasAutorizadas) {
    const precioBase = redondear(productoBase.precio ?? 0);
    const pctOferta = normalizarPorcentajeOferta(productoBase.porcentaje_oferta ?? 0);
    const descuentoOfertaUnitario =
        pctOferta > 0 ? redondear((precioBase * pctOferta) / 100) : 0;
    const precioOferta = redondear(Math.max(0, precioBase - descuentoOfertaUnitario));

    const categoriaNorm = normalizarTexto(productoBase.categoria);
    const aplicaTerceraEdad =
        Boolean(esTerceraEdad) &&
        Boolean(categoriaNorm) &&
        categoriasAutorizadas.has(categoriaNorm);

    const descuentoTerceraEdadUnitario = aplicaTerceraEdad
        ? redondear(precioOferta * 0.25)
        : 0;

    const precioConDescuento = redondear(
        Math.max(0, precioOferta - descuentoTerceraEdadUnitario)
    );

    return {
        ...productoBase,
        precio: precioBase,
        porcentaje_oferta: pctOferta,
        precio_oferta: precioOferta,
        descuento_oferta_unitario: descuentoOfertaUnitario,
        descuento_tercera_edad_unitario: descuentoTerceraEdadUnitario,
        precio_con_descuento: precioConDescuento,
        aplica_tercera_edad: aplicaTerceraEdad
    };
}

export default function TiendaCliente({ usuarioActivo, onAbrirLogin, onCerrarSesion }) {
    const [productosBase, setProductosBase] = useState([]);
    const [inventarios, setInventarios] = useState([]);
    const [sucursales, setSucursales] = useState([]);
    const [idSucursalActiva, setIdSucursalActiva] = useState(leerSucursalGuardada);
    const [categorias, setCategorias] = useState([
        { id_categoria: 0, nombre: "Todas" }
    ]);
    const [categoriasAutorizadas, setCategoriasAutorizadas] = useState(() => new Set());
    const [perfilClienteExtra, setPerfilClienteExtra] = useState(null);
    const [cargando, setCargando] = useState(true);
    const [error, setError] = useState(null);
    const [errorAutorizacionSar, setErrorAutorizacionSar] = useState("");

    const [busqueda, setBusqueda] = useState("");
    const [categoriaActiva, setCategoriaActiva] = useState(0);
    const [carrito, setCarrito] = useState(leerCarritoGuardado);
    const [procesandoCompra, setProcesandoCompra] = useState(false);
    const [idFacturaComprada, setIdFacturaComprada] = useState(null);

    useEffect(() => {
        if (!usuarioActivo || typeof getClientes !== "function") {
            setPerfilClienteExtra(null);
            return;
        }

        const yaTieneDatosEdad =
            obtenerValorCandidatoUsuario(usuarioActivo, [
                "es_tercera_edad",
                "tercera_edad",
                "esTerceraEdad",
                "edad",
                "Edad",
                "fecha_nacimiento",
                "Fecha_Nacimiento",
                "fechaNacimiento"
            ]) !== undefined;

        if (yaTieneDatosEdad) {
            return;
        }

        const filtroBusqueda = String(
            obtenerValorCandidatoUsuario(usuarioActivo, [
                "dni",
                "DNI",
                "correo",
                "email",
                "Id_Cliente",
                "id_cliente"
            ]) || ""
        ).trim();

        let activo = true;
        const completarDatosCliente = async () => {
            try {
                const lista = await getClientes(filtroBusqueda).catch(() => []);
                if (!activo) return;

                let encontrado = buscarClienteEnLista(lista, usuarioActivo);
                if (!encontrado && filtroBusqueda) {
                    const todos = await getClientes("").catch(() => []);
                    if (!activo) return;
                    encontrado = buscarClienteEnLista(todos, usuarioActivo);
                }

                if (encontrado && typeof encontrado === "object") {
                    setPerfilClienteExtra(encontrado);
                }
            } catch {}
        };

        completarDatosCliente();
        return () => {
            activo = false;
        };
    }, [usuarioActivo]);

    const usuarioCombinado = perfilClienteExtra
        ? { ...usuarioActivo, ...perfilClienteExtra }
        : usuarioActivo;

    const esTerceraEdadUsuario = resolverEsTerceraEdad(usuarioCombinado);

    useEffect(() => {
        const cargarCatalogo = async () => {
            try {
                setCargando(true);
                setError(null);

                const [
                    dataProductos,
                    dataCategorias,
                    dataInventarios,
                    dataSucursales,
                    dataOfertas
                ] = await Promise.all([
                    getVistaProductos(),
                    getCategorias().catch(() => []),
                    getInventarios(),
                    getSucursales(true),
                    getVistaProductosOfertas().catch(() => [])
                ]);

                const listaSucursales = Array.isArray(dataSucursales)
                    ? dataSucursales
                    : [];
                setSucursales(listaSucursales);
                if (listaSucursales.length > 0) {
                    const guardada = leerSucursalGuardada();
                    const existeGuardada = listaSucursales.some(
                        (s) => String(s.Id_Sucursal ?? s.id_sucursal) === String(guardada)
                    );
                    if (existeGuardada) {
                        setIdSucursalActiva(String(guardada));
                    } else {
                        const primeraId =
                            listaSucursales[0].Id_Sucursal ?? listaSucursales[0].id_sucursal;
                        setIdSucursalActiva(String(primeraId));
                    }
                }

                setInventarios(Array.isArray(dataInventarios) ? dataInventarios : []);

                const setCategoriasDinamico = new Set();
                const categoriasActivas = (Array.isArray(dataCategorias) ? dataCategorias : [])
                    .filter((cat) => {
                        if (cat?.estado !== undefined && !estaActivo(cat.estado)) {
                            return false;
                        }
                        const nombreCat =
                            cat?.nombre ?? cat?.Nombre ?? cat?.descripcion ?? "";
                        const norm = normalizarTexto(nombreCat);
                        if (norm) {
                            setCategoriasDinamico.add(norm);
                        }
                        return true;
                    });

                setCategoriasAutorizadas(setCategoriasDinamico);

                const nombreCategoriaPorId = {};
                categoriasActivas.forEach((cat) => {
                    const idCat = cat.Id_Categoria ?? cat.id_categoria;
                    if (idCat != null) {
                        nombreCategoriaPorId[idCat] = cat.nombre ?? cat.Nombre ?? "";
                    }
                });

                const { porcentajePorProducto, nombrePorProducto } =
                    construirMapasOfertas(dataOfertas);

                const productosAdaptados = (Array.isArray(dataProductos) ? dataProductos : [])
                    .filter((prod) => prod.estado !== false && prod.estado !== 0)
                    .map((prod) => {
                        const idProd = prod.id_producto ?? prod.Id_Producto;
                        const idCat = prod.id_categoria ?? prod.Id_Categoria;
                        const pctOferta = porcentajePorProducto[idProd] || 0;

                        return enriquecerProducto(
                            {
                                id_producto: idProd,
                                id_categoria: idCat,
                                categoria:
                                    prod.categoria ||
                                    prod.nombre_categoria ||
                                    nombreCategoriaPorId[idCat] ||
                                    "",
                                cod_barra: prod.cod_barra ?? "",
                                nombre: prod.nombre ?? "",
                                descripcion: prod.descripcion ?? "",
                                precio: Number(prod.precio ?? 0),
                                porcentaje_oferta: pctOferta,
                                nombre_oferta: nombrePorProducto[idProd] || "",
                                porcentaje_isv: Number(prod.porcentaje_isv ?? 0),
                                imagen: prod.imagen || "🛒"
                            },
                            esTerceraEdadUsuario,
                            setCategoriasDinamico
                        );
                    });

                setCarrito((prev) =>
                    prev.map((item) => {
                        const actualizado = productosAdaptados.find(
                            (p) => String(p.id_producto) === String(item.id_producto)
                        );
                        return actualizado
                            ? { ...item, ...actualizado, cantidad: item.cantidad }
                            : enriquecerProducto(
                                  item,
                                  esTerceraEdadUsuario,
                                  setCategoriasDinamico
                              );
                    })
                );

                const categoriasAdaptadas = categoriasActivas.map((cat) => ({
                    id_categoria: cat.Id_Categoria ?? cat.id_categoria,
                    nombre: cat.nombre ?? cat.Nombre
                }));

                setProductosBase(productosAdaptados);
                setCategorias([
                    { id_categoria: 0, nombre: "Todas" },
                    ...categoriasAdaptadas
                ]);
            } catch (err) {
                setError(err.message || "No se pudieron cargar los datos de la tienda");
            } finally {
                setCargando(false);
            }
        };

        cargarCatalogo();
    }, [esTerceraEdadUsuario]);

    useEffect(() => {
        try {
            localStorage.setItem(STORAGE_CARRITO_KEY, JSON.stringify(carrito));
        } catch {}
    }, [carrito]);

    useEffect(() => {
        if (!idSucursalActiva) return;
        try {
            localStorage.setItem(STORAGE_SUCURSAL_KEY, String(idSucursalActiva));
        } catch {}
    }, [idSucursalActiva]);

    useEffect(() => {
        if (!idSucursalActiva) return;
        let activo = true;

        const verificarSar = async () => {
            try {
                const autorizacion = await getAutorizacionSAR(Number(idSucursalActiva));
                if (!activo) return;
                const idSar = extraerIdAutorizacionSAR(autorizacion);
                setErrorAutorizacionSar(
                    idSar ? "" : "No hay una autorización SAR vigente para esta sucursal."
                );
            } catch {
                if (!activo) return;
                setErrorAutorizacionSar(
                    "No hay una autorización SAR vigente para esta sucursal."
                );
            }
        };

        verificarSar();

        return () => {
            activo = false;
        };
    }, [idSucursalActiva]);

    const productosConStock = productosBase.map((prod) => {
        const stockSucursal = inventarios
            .filter(
                (inv) =>
                    Number(inv.Id_Sucursal ?? inv.id_sucursal) ===
                        Number(idSucursalActiva) &&
                    String(inv.Id_Producto ?? inv.id_producto) ===
                        String(prod.id_producto)
            )
            .reduce((acc, inv) => acc + Number(inv.stock_actual ?? 0), 0);

        return enriquecerProducto(
            {
                ...prod,
                stock_actual: stockSucursal
            },
            esTerceraEdadUsuario,
            categoriasAutorizadas
        );
    });

    const handleCambiarSucursal = (nuevoId) => {
        setIdSucursalActiva(nuevoId);
        setCarrito([]);
    };

    const handleCerrarSesionTienda = () => {
        setCarrito([]);
        setPerfilClienteExtra(null);
        try {
            localStorage.removeItem(STORAGE_CARRITO_KEY);
        } catch {}
        onCerrarSesion?.();
    };

    const productosFiltrados = productosConStock.filter((prod) => {
        const coincideTexto =
            prod.nombre.toLowerCase().includes(busqueda.toLowerCase()) ||
            String(prod.cod_barra).toLowerCase().includes(busqueda.toLowerCase());
        const coincideCat =
            categoriaActiva === 0 || prod.id_categoria === categoriaActiva;
        return coincideTexto && coincideCat;
    });

    const agregarAlCarrito = (producto) => {
        setCarrito((prev) => {
            const calculado = enriquecerProducto(
                producto,
                esTerceraEdadUsuario,
                categoriasAutorizadas
            );
            const existe = prev.find(
                (item) => String(item.id_producto) === String(calculado.id_producto)
            );
            const maxStock =
                calculado.stock_actual != null
                    ? Number(calculado.stock_actual)
                    : Infinity;

            if (maxStock <= 0) return prev;

            if (existe) {
                if (existe.cantidad >= maxStock) return prev;
                return prev.map((item) =>
                    String(item.id_producto) === String(calculado.id_producto)
                        ? { ...item, ...calculado, cantidad: item.cantidad + 1 }
                        : item
                );
            }
            return [...prev, { ...calculado, cantidad: 1 }];
        });
    };

    const cambiarCantidad = (idProducto, delta) => {
        setCarrito((prev) =>
            prev
                .map((item) => {
                    if (String(item.id_producto) !== String(idProducto)) return item;
                    const maxStock =
                        item.stock_actual != null ? Number(item.stock_actual) : Infinity;
                    const nuevaCantidad = item.cantidad + delta;
                    if (delta > 0 && nuevaCantidad > maxStock) return item;
                    return { ...item, cantidad: nuevaCantidad };
                })
                .filter((item) => item.cantidad > 0)
        );
    };

    const eliminarDelCarrito = (idProducto) => {
        setCarrito((prev) =>
            prev.filter((item) => String(item.id_producto) !== String(idProducto))
        );
    };

    const handleConfirmarCompra = async ({
        metodoPago,
        idTarjeta,
        idCliente,
        idPersona,
        totalPagar,
        domicilio
    }) => {
        const idClienteFinal = Number(
            idCliente ??
                obtenerValorCandidatoUsuario(usuarioCombinado, [
                    "Id_Cliente",
                    "id_cliente"
                ]) ??
                0
        );
        if (!usuarioActivo && idClienteFinal <= 0) {
            onAbrirLogin?.();
            throw new Error("Debes iniciar sesión para realizar una compra en línea.");
        }

        const idSucursal = Number(idSucursalActiva);
        if (!idSucursal) {
            throw new Error("Selecciona una sucursal antes de confirmar la compra.");
        }

        const idPersonaFinal = Number(
            idPersona ??
                obtenerValorCandidatoUsuario(usuarioCombinado, [
                    "Id_Persona",
                    "id_persona"
                ]) ??
                0
        );

        setProcesandoCompra(true);
        try {
            let idDireccionAsignada = null;

            if (domicilio) {
                if (!idPersonaFinal) {
                    throw new Error(
                        "No se encontró el identificador de persona del cliente para asignar la dirección."
                    );
                }

                const respuestaDireccion = await guardarDireccionCliente(idPersonaFinal, {
                    Id_Ciudad: Number(domicilio.Id_Ciudad),
                    colonia: domicilio.colonia,
                    calle: domicilio.calle,
                    referencia: domicilio.referencia,
                    estado: domicilio.estado ?? 1
                });

                idDireccionAsignada = extraerIdDireccionDeRespuesta(respuestaDireccion);
                if (!idDireccionAsignada) {
                    throw new Error(
                        "La dirección se guardó pero no devolvió Id_Direccion."
                    );
                }
            }

            const autorizacion = await getAutorizacionSAR(idSucursal);
            const idAutorizacion = extraerIdAutorizacionSAR(autorizacion);

            if (!idAutorizacion) {
                throw new Error(
                    "No hay una autorización SAR vigente para esta sucursal."
                );
            }

            const metodosPago = {
                debito: 2,
                credito: 3
            };

            const datosFactura = {
                Id_Sucursal: idSucursal,
                Id_Cliente: idClienteFinal > 0 ? idClienteFinal : 1,
                Id_Empleado: null,
                es_venta_web: true,
                Id_autorizacion_sar: idAutorizacion,
                detalles: carrito.map((item) => ({
                    Id_Producto: item.id_producto,
                    cantidad: item.cantidad
                })),
                pagos: [
                    {
                        Id_Metodo_Pago: metodosPago[metodoPago] ?? 2,
                        Id_Tarjeta: Number(idTarjeta),
                        monto_pagado: totalPagar,
                        referencia_transaccion: `WEB-${Date.now()}`
                    }
                ]
            };

            const facturaCreada = await registrarFactura(datosFactura);
            const idNuevaFactura =
                facturaCreada?.Id_Factura ?? facturaCreada?.id_factura;

            if (!idNuevaFactura) {
                throw new Error("No se obtuvo el ID de la factura generada.");
            }

            if (domicilio) {
                await registrarPedidoDomicilio({
                    Id_Factura: Number(idNuevaFactura),
                    nombre_destinatario: domicilio.nombre_destinatario,
                    tarifa: domicilio.tarifa,
                    Id_Direccion: Number(idDireccionAsignada)
                });
            }

            try {
                const inventariosActualizados = await getInventarios();
                if (Array.isArray(inventariosActualizados)) {
                    setInventarios(inventariosActualizados);
                }
            } catch {}

            setCarrito([]);
            try {
                localStorage.removeItem(STORAGE_CARRITO_KEY);
            } catch {}
            setIdFacturaComprada(Number(idNuevaFactura));
        } finally {
            setProcesandoCompra(false);
        }
    };

    if (idFacturaComprada) {
        return (
            <TicketClientePrivado
                idFactura={idFacturaComprada}
                onVolverTienda={() => setIdFacturaComprada(null)}
            />
        );
    }

    return (
        <div className="tienda-layout">
            <NavBar
                busqueda={busqueda}
                setBusqueda={setBusqueda}
                usuarioActivo={usuarioActivo}
                onAbrirLogin={onAbrirLogin}
                onCerrarSesion={handleCerrarSesionTienda}
            />

            {busqueda.trim() === "" && (
                <div className="contenedor-publicidad">
                    <Carrusel />
                </div>
            )}

            <div className="tienda-contenido">
                <main className="catalogo-seccion">
                    <div className="tienda-filtros-barra">
                        <SelectorCategorias
                            categorias={categorias}
                            categoriaActiva={categoriaActiva}
                            onSeleccionar={setCategoriaActiva}
                        />

                        <SelectorSucursales
                            sucursales={sucursales}
                            idSucursalActiva={idSucursalActiva}
                            onSeleccionar={handleCambiarSucursal}
                        />
                    </div>

                    {cargando && <p>Cargando productos...</p>}
                    {error && <p>{error}</p>}

                    {!cargando && !error && (
                        <div className="productos-grid">
                            {productosFiltrados.map((prod) => (
                                <ProductoCard
                                    key={prod.id_producto}
                                    producto={prod}
                                    onAgregar={agregarAlCarrito}
                                />
                            ))}
                        </div>
                    )}
                </main>

                <CarritoSidebar
                    carrito={carrito}
                    onCambiarCantidad={cambiarCantidad}
                    onEliminar={eliminarDelCarrito}
                    onConfirmarCompra={handleConfirmarCompra}
                    usuarioActivo={usuarioCombinado}
                    onAbrirLogin={onAbrirLogin}
                    procesandoCompra={procesandoCompra}
                    errorAutorizacionSar={errorAutorizacionSar}
                />
            </div>
            <DatosContacto />
        </div>
    );
}