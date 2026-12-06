import { useEffect, useState } from "react";
import { getVistaProductos } from "../services/productosService";
import { getInventarios } from "../services/inventarioService";
import { getCategorias } from "../services/categoriasService";
import { getVistaProductosOfertas } from "../services/productoOfertaService";
import {
    buscarCliente,
    getAutorizacionSAR,
    registrarFactura
} from "../services/facturaService";
import { crearCliente, getDirecciones } from "../services/clientesService";
import { crearTarjeta, getTarjetasPorCliente } from "../services/tarjetasService";
import TicketFacturas from "./TicketFactura";
import "./PuntoVenta.css";

const ID_CLIENTE_CONSUMIDOR_FINAL = 25;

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

const formatearPorcentaje = (pct) => {
    const num = Number(pct || 0);
    return Number.isInteger(num) ? `${num}` : num.toFixed(2);
};

const extraerUltimosCuatro = (valor = "") =>
    String(valor).replace(/\D/g, "").slice(-4);

const formatearMes = (mes) => String(mes || "").padStart(2, "0");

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

const obtenerIdDireccion = (dir) =>
    dir?.Id_Direccion ?? dir?.id_direccion ?? "";

const describirDireccion = (dir) =>
    dir?.descripcion ||
    dir?.detalle ||
    dir?.direccion ||
    dir?.nombre ||
    `Dirección #${obtenerIdDireccion(dir)}`;

export default function PuntoVenta({ usuario, sesionCaja, onVolver }) {
    const [busqueda, setBusqueda] = useState("");
    const [carrito, setCarrito] = useState([]);
    const [metodoPago, setMetodoPago] = useState("efectivo");
    const [montoRecibido, setMontoRecibido] = useState("");
    const [productos, setProductos] = useState([]);
    const [categoriasAutorizadas, setCategoriasAutorizadas] = useState(() => new Set());
    const [cargando, setCargando] = useState(true);
    const [error, setError] = useState("");

    const [identificacion, setIdentificacion] = useState("");
    const [clienteSeleccionado, setClienteSeleccionado] = useState(null);
    const [buscandoCliente, setBuscandoCliente] = useState(false);
    const [errorCliente, setErrorCliente] = useState("");
    const [modalNuevoClienteAbierto, setModalNuevoClienteAbierto] = useState(false);
    const [guardandoCliente, setGuardandoCliente] = useState(false);
    const [direcciones, setDirecciones] = useState([]);
    const [nuevoClienteForm, setNuevoClienteForm] = useState({
        primer_nombre: "",
        segundo_nombre: "",
        primer_apellido: "",
        segundo_apellido: "",
        dni: "",
        rtn: "",
        correo: "",
        password: "",
        telefono: "",
        fecha_nacimiento: "",
        Id_Direccion: ""
    });

    const [registrandoVenta, setRegistrandoVenta] = useState(false);
    const [facturaEmitidaId, setFacturaEmitidaId] = useState(null);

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
    const [errorTarjeta, setErrorTarjeta] = useState("");

    const esMetodoTarjeta = metodoPago === "debito" || metodoPago === "credito";
    const tieneClienteIdentificado = Boolean(clienteSeleccionado?.Id_Cliente);
    const idClienteActual = Number(
        clienteSeleccionado?.Id_Cliente ?? ID_CLIENTE_CONSUMIDOR_FINAL
    );
    const debeCrearTarjetaNueva =
        esMetodoTarjeta &&
        (!tieneClienteIdentificado || tarjetasCliente.length === 0 || tarjetaSeleccionada === "__nueva__");

    const cargarListaDirecciones = async () => {
        if (direcciones.length > 0) return direcciones;
        const lista = await getDirecciones().catch(() => []);
        const validas = Array.isArray(lista) ? lista : [];
        setDirecciones(validas);
        if (validas.length > 0) {
            const primeraId = String(obtenerIdDireccion(validas[0]));
            setNuevoClienteForm((prev) => ({
                ...prev,
                Id_Direccion: prev.Id_Direccion || primeraId
            }));
        }
        return validas;
    };

    const abrirModalNuevoCliente = async (valorIdentificacion = "") => {
        setErrorCliente("");
        const texto = (valorIdentificacion || identificacion).trim();
        const soloDigitos = texto.replace(/\D/g, "");
        await cargarListaDirecciones();
        setNuevoClienteForm((prev) => ({
            ...prev,
            dni: soloDigitos.length <= 13 && texto ? texto : prev.dni,
            rtn: soloDigitos.length >= 14 && texto ? texto : prev.rtn
        }));
        setModalNuevoClienteAbierto(true);
    };

    const cerrarModalNuevoCliente = () => {
        setModalNuevoClienteAbierto(false);
        setErrorCliente("");
    };

    const consultarCliente = async () => {
        const valor = identificacion.trim();
        if (!valor) {
            setErrorCliente("Ingresa un DNI o RTN para buscar.");
            setClienteSeleccionado(null);
            setModalNuevoClienteAbierto(false);
            return;
        }

        try {
            setBuscandoCliente(true);
            setErrorCliente("");
            setClienteSeleccionado(null);
            setModalNuevoClienteAbierto(false);

            const cliente = await buscarCliente(valor);
            setClienteSeleccionado(cliente);
        } catch (err) {
            setErrorCliente(
                err.message || "Cliente no encontrado. Puedes registrarlo en la ventana emergente."
            );
            await abrirModalNuevoCliente(valor);
        } finally {
            setBuscandoCliente(false);
        }
    };

    const registrarClienteRapido = async (e) => {
        e.preventDefault();

        const primerNombre = nuevoClienteForm.primer_nombre.trim();
        const primerApellido = nuevoClienteForm.primer_apellido.trim();
        const correo = nuevoClienteForm.correo.trim();
        const password = nuevoClienteForm.password;
        const idDir = Number(nuevoClienteForm.Id_Direccion);
        const dniLimpio = nuevoClienteForm.dni.trim() || identificacion.trim();
        const rtnLimpio = nuevoClienteForm.rtn.trim();
        const fechaNac = nuevoClienteForm.fecha_nacimiento || null;

        if (!primerNombre || !primerApellido) {
            setErrorCliente("Ingresa el primer nombre y el primer apellido.");
            return;
        }
        if (!correo) {
            setErrorCliente("Ingresa el correo electrónico del cliente.");
            return;
        }
        if (!password) {
            setErrorCliente("Ingresa una contraseña para el registro del cliente.");
            return;
        }
        if (!idDir) {
            setErrorCliente("Selecciona una dirección.");
            return;
        }

        try {
            setGuardandoCliente(true);
            setErrorCliente("");

            const payload = {
                primer_nombre: primerNombre,
                segundo_nombre: nuevoClienteForm.segundo_nombre.trim() || null,
                primer_apellido: primerApellido,
                segundo_apellido: nuevoClienteForm.segundo_apellido.trim() || null,
                dni: dniLimpio || null,
                rtn: rtnLimpio || null,
                correo,
                password,
                telefono: nuevoClienteForm.telefono.trim() || null,
                fecha_nacimiento: fechaNac,
                Id_Direccion: idDir,
                razon_social: null
            };

            const creado = await crearCliente(payload);

            let clienteFinal = creado;
            if (!clienteFinal?.Id_Cliente && (dniLimpio || rtnLimpio)) {
                clienteFinal = await buscarCliente(dniLimpio || rtnLimpio);
            }

            const edadCalculada =
                clienteFinal?.edad ?? calcularEdadDesdeFecha(fechaNac);
            const esTerceraEdadCalculado =
                clienteFinal?.es_tercera_edad ??
                (typeof edadCalculada === "number" ? edadCalculada >= 60 : false);

            const nombreCompleto =
                clienteFinal?.nombre_completo ||
                [primerNombre, primerApellido].filter(Boolean).join(" ");

            setClienteSeleccionado({
                ...clienteFinal,
                nombre_completo: nombreCompleto,
                dni: clienteFinal?.dni ?? dniLimpio,
                rtn: clienteFinal?.rtn ?? rtnLimpio,
                edad: edadCalculada,
                es_tercera_edad: Boolean(esTerceraEdadCalculado)
            });

            setIdentificacion(dniLimpio || rtnLimpio);
            setModalNuevoClienteAbierto(false);
            setNuevoClienteForm((prev) => ({
                primer_nombre: "",
                segundo_nombre: "",
                primer_apellido: "",
                segundo_apellido: "",
                dni: "",
                rtn: "",
                correo: "",
                password: "",
                telefono: "",
                fecha_nacimiento: "",
                Id_Direccion: prev.Id_Direccion
            }));
        } catch (err) {
            setErrorCliente(err.message || "No se pudo registrar el cliente.");
        } finally {
            setGuardandoCliente(false);
        }
    };

    useEffect(() => {
        const cargarDatos = async () => {
            try {
                setCargando(true);
                setError("");

                if (!sesionCaja?.Id_Sucursal) {
                    throw new Error("No se pudo identificar la sucursal de la caja.");
                }

                const [datosProductos, datosInventario, datosOfertas, datosCategorias] =
                    await Promise.all([
                        getVistaProductos(),
                        getInventarios(),
                        getVistaProductosOfertas().catch(() => []),
                        getCategorias().catch(() => [])
                    ]);

                const setCategoriasDinamico = new Set();
                (Array.isArray(datosCategorias) ? datosCategorias : []).forEach((cat) => {
                    if (cat?.estado !== undefined && !estaActivo(cat.estado)) return;
                    const nombreCat =
                        cat?.nombre ?? cat?.Nombre ?? cat?.descripcion ?? "";
                    const norm = normalizarTexto(nombreCat);
                    if (norm) {
                        setCategoriasDinamico.add(norm);
                    }
                });
                setCategoriasAutorizadas(setCategoriasDinamico);

                const porcentajeOfertaPorProducto = {};
                const nombreOfertaPorProducto = {};

                (Array.isArray(datosOfertas) ? datosOfertas : []).forEach((fila) => {
                    if (!estaActivo(fila?.estado)) return;

                    const idProd =
                        fila?.id_productos ??
                        fila?.Id_Productos ??
                        fila?.id_producto ??
                        fila?.Id_Producto;
                    const pct = normalizarPorcentajeOferta(fila?.porcentaje_descuento);

                    if (idProd == null || pct <= 0) return;

                    const actual = porcentajeOfertaPorProducto[idProd] || 0;
                    if (pct > actual) {
                        porcentajeOfertaPorProducto[idProd] = pct;
                        nombreOfertaPorProducto[idProd] = fila?.oferta || "Oferta activa";
                    }
                });

                const inventarioSucursal = (Array.isArray(datosInventario) ? datosInventario : []).filter(
                    (item) =>
                        Number(item.Id_Sucursal ?? item.id_sucursal) === Number(sesionCaja.Id_Sucursal)
                );

                const stockPorProducto = {};

                inventarioSucursal.forEach((item) => {
                    const idProducto = item.Id_Producto ?? item.id_producto;
                    stockPorProducto[idProducto] =
                        (stockPorProducto[idProducto] || 0) + Number(item.stock_actual || 0);
                });

                const productosAdaptados = (Array.isArray(datosProductos) ? datosProductos : []).map(
                    (producto) => {
                        const idProd = producto.id_producto ?? producto.Id_Producto;
                        const precioBase = Number(producto.precio || 0);
                        const pctOferta = porcentajeOfertaPorProducto[idProd] || 0;
                        const precioConOferta = redondear(
                            precioBase * (1 - pctOferta / 100)
                        );

                        return {
                            id_producto: idProd,
                            id_categoria: producto.id_categoria,
                            categoria: producto.categoria || "",
                            cod_barra: producto.cod_barra || "",
                            nombre: producto.nombre,
                            descripcion: producto.descripcion || "",
                            precio: precioBase,
                            porcentaje_oferta: pctOferta,
                            nombre_oferta: nombreOfertaPorProducto[idProd] || "",
                            precio_oferta: precioConOferta,
                            porcentaje_isv: Number(producto.porcentaje_isv || 0),
                            stock_actual: stockPorProducto[idProd] || 0,
                            imagen: "🛒"
                        };
                    }
                );

                setProductos(productosAdaptados);
            } catch (err) {
                setError(err.message || "No se pudieron cargar los productos.");
            } finally {
                setCargando(false);
            }
        };

        cargarDatos();
    }, [sesionCaja?.Id_Sucursal]);

    useEffect(() => {
        if (!esMetodoTarjeta || !tieneClienteIdentificado) {
            setTarjetasCliente([]);
            setTarjetaSeleccionada("__nueva__");
            setCargandoTarjetas(false);
            return;
        }

        let activo = true;

        const cargarTarjetas = async () => {
            try {
                setCargandoTarjetas(true);
                setErrorTarjeta("");
                const lista = await getTarjetasPorCliente(idClienteActual);
                if (!activo) return;

                const tarjetasValidas = Array.isArray(lista) ? lista : [];
                setTarjetasCliente(tarjetasValidas);

                if (tarjetasValidas.length > 0) {
                    const primeraId = tarjetasValidas[0].Id_Tarjeta ?? tarjetasValidas[0].id_tarjeta;
                    setTarjetaSeleccionada(String(primeraId));
                } else {
                    setTarjetaSeleccionada("__nueva__");
                }
            } catch (err) {
                if (!activo) return;
                setTarjetasCliente([]);
                setTarjetaSeleccionada("__nueva__");
                setErrorTarjeta(err.message || "No se pudieron cargar las tarjetas del cliente.");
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
    }, [esMetodoTarjeta, tieneClienteIdentificado, idClienteActual]);

    const productosFiltrados = productos.filter(
        (producto) =>
            producto.nombre.toLowerCase().includes(busqueda.toLowerCase()) ||
            producto.cod_barra.includes(busqueda)
    );

    const agregarProducto = (producto) => {
        if (producto.stock_actual <= 0) return;

        setCarrito((anterior) => {
            const existente = anterior.find(
                (item) => item.id_producto === producto.id_producto
            );

            if (existente) {
                if (existente.cantidad >= producto.stock_actual) {
                    return anterior;
                }

                return anterior.map((item) =>
                    item.id_producto === producto.id_producto
                        ? { ...item, cantidad: item.cantidad + 1 }
                        : item
                );
            }

            return [...anterior, { ...producto, cantidad: 1 }];
        });

        setBusqueda("");
    };

    const cambiarCantidad = (id_producto, cambio) => {
        setCarrito((anterior) =>
            anterior
                .map((item) => {
                    if (item.id_producto === id_producto) {
                        const nuevaCantidad = item.cantidad + cambio;

                        if (nuevaCantidad <= 0) {
                            return null;
                        }

                        if (nuevaCantidad > item.stock_actual) {
                            return item;
                        }

                        return { ...item, cantidad: nuevaCantidad };
                    }

                    return item;
                })
                .filter((item) => item !== null)
        );
    };

    const eliminarProducto = (id_producto) => {
        setCarrito((anterior) =>
            anterior.filter((item) => item.id_producto !== id_producto)
        );
    };

    const limpiarTarjetaForm = () => {
        setTarjetaForm({
            nombre_titular: "",
            numero_tarjeta: "",
            mes: "",
            anio: "",
            marca: "Visa"
        });
        setTarjetaSeleccionada("__nueva__");
        setErrorTarjeta("");
    };

    const limpiarVenta = () => {
        setCarrito([]);
        setMetodoPago("efectivo");
        setMontoRecibido("");
        limpiarTarjetaForm();
    };

    const resolverIdTarjetaEnVenta = async (idCliente) => {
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
            throw new Error("Ingresa el número de tarjeta o al menos sus últimos 4 dígitos.");
        }
        if (!Number.isInteger(mesNum) || mesNum < 1 || mesNum > 12) {
            throw new Error("El mes de vencimiento debe estar entre 1 y 12.");
        }
        if (!Number.isInteger(anioNum) || anioNum < 2000 || anioNum > 2100) {
            throw new Error("El año de vencimiento no es válido.");
        }

        const tarjetaCreada = await crearTarjeta({
            Id_Cliente: Number(idCliente),
            nombre_titular: titular,
            final_tarjeta: finalTarjeta,
            mes: mesNum,
            anio: anioNum,
            marca,
            token_generado: `tok_${Date.now()}_${finalTarjeta}`
        });

        const idTarjeta = tarjetaCreada?.Id_Tarjeta ?? tarjetaCreada?.id_tarjeta;
        if (!idTarjeta) {
            throw new Error("No se obtuvo el Id_Tarjeta al registrar la tarjeta.");
        }

        return Number(idTarjeta);
    };

    const edadCliente =
        clienteSeleccionado?.edad ??
        calcularEdadDesdeFecha(clienteSeleccionado?.fecha_nacimiento);
    const esTerceraEdad =
        Boolean(clienteSeleccionado?.es_tercera_edad) ||
        (typeof edadCliente === "number" && edadCliente >= 60);

    const calcularLinea = (item) => {
        const bruto = redondear(item.precio * item.cantidad);
        const pctOferta = Number(item.porcentaje_oferta || 0);
        const descuentoOferta =
            pctOferta > 0 ? redondear((bruto * pctOferta) / 100) : 0;
        const trasOferta = redondear(bruto - descuentoOferta);

        const categoria = normalizarTexto(item.categoria);
        const aplicaTerceraEdad =
            esTerceraEdad && categoriasAutorizadas.has(categoria);
        const descuentoTerceraEdad = aplicaTerceraEdad
            ? redondear(trasOferta * 0.25)
            : 0;

        const base = redondear(trasOferta - descuentoTerceraEdad);
        const impuestoLinea = redondear((base * Number(item.porcentaje_isv || 0)) / 100);

        return {
            bruto,
            descuentoOferta,
            descuentoTerceraEdad,
            base,
            impuestoLinea
        };
    };

    const totales = carrito.reduce(
        (acumulado, item) => {
            const linea = calcularLinea(item);

            acumulado.descuentoOfertaTotal += linea.descuentoOferta;
            acumulado.descuentoTerceraEdadTotal += linea.descuentoTerceraEdad;

            if (Number(item.porcentaje_isv || 0) === 0) {
                acumulado.subtotalExento += linea.base;
            } else {
                acumulado.subtotalGravado += linea.base;
            }

            acumulado.impuesto += linea.impuestoLinea;

            return acumulado;
        },
        {
            subtotalExento: 0,
            subtotalGravado: 0,
            impuesto: 0,
            descuentoOfertaTotal: 0,
            descuentoTerceraEdadTotal: 0
        }
    );

    const subtotalExento = redondear(totales.subtotalExento);
    const subtotalGravado = redondear(totales.subtotalGravado);
    const impuesto = redondear(totales.impuesto);
    const descuentoOfertaTotal = redondear(totales.descuentoOfertaTotal);
    const descuentoTerceraEdadTotal = redondear(totales.descuentoTerceraEdadTotal);
    const totalDescuentos = redondear(descuentoOfertaTotal + descuentoTerceraEdadTotal);
    const totalVenta = redondear(subtotalExento + subtotalGravado + impuesto);

    const cambio =
        metodoPago === "efectivo" && montoRecibido !== ""
            ? Number(montoRecibido) - totalVenta
            : 0;

    const confirmarVenta = async () => {
        setErrorTarjeta("");

        if (carrito.length === 0) {
            alert("Agrega al menos un producto para continuar.");
            return;
        }

        if (
            metodoPago === "efectivo" &&
            (montoRecibido === "" || Number(montoRecibido) < totalVenta)
        ) {
            alert("El monto recibido no es suficiente.");
            return;
        }

        const idEmpleado = sesionCaja?.Id_Empleado ?? usuario?.Id_Empleado;
        const idSucursal = sesionCaja?.Id_Sucursal;

        if (!idEmpleado || !idSucursal) {
            alert("No se pudo identificar el empleado o la sucursal de la caja.");
            return;
        }

        try {
            setRegistrandoVenta(true);

            let idTarjetaAsociada = null;
            if (esMetodoTarjeta) {
                idTarjetaAsociada = await resolverIdTarjetaEnVenta(idClienteActual);
            }

            const autorizacion = await getAutorizacionSAR(idSucursal);

            if (!autorizacion?.Id_autorizacion_sar) {
                throw new Error("La sucursal no tiene una autorización SAR activa.");
            }

            const metodosPago = {
                efectivo: 1,
                debito: 2,
                credito: 3
            };

            const datosVenta = {
                Id_Sucursal: Number(idSucursal),
                Id_Cliente: idClienteActual,
                Id_Empleado: Number(idEmpleado),
                Id_autorizacion_sar: autorizacion.Id_autorizacion_sar,
                detalles: carrito.map((item) => ({
                    Id_Producto: item.id_producto,
                    cantidad: item.cantidad
                })),
                pagos: [
                    {
                        Id_Metodo_Pago: metodosPago[metodoPago],
                        Id_Tarjeta: idTarjetaAsociada,
                        monto_pagado: totalVenta,
                        referencia_transaccion: esMetodoTarjeta
                            ? `POS-${Date.now()}`
                            : null
                    }
                ]
            };

            const factura = await registrarFactura(datosVenta);
            const idNuevaFactura = factura?.Id_Factura ?? factura?.id_factura;

            limpiarVenta();
            setClienteSeleccionado(null);
            setIdentificacion("");
            setErrorCliente("");
            setModalNuevoClienteAbierto(false);

            if (idNuevaFactura) {
                setFacturaEmitidaId(idNuevaFactura);
            } else {
                alert(
                    `¡Venta registrada correctamente!\n\n` +
                    `Factura: ${factura.numero_factura}\n` +
                    `Total: L. ${Number(factura.total_pagar).toFixed(2)}\n` +
                    `Forma de pago: ${metodoPago}\n` +
                    `Cambio: L. ${Math.max(0, cambio).toFixed(2)}`
                );
            }
        } catch (err) {
            if (esMetodoTarjeta) {
                setErrorTarjeta(err.message || "No se pudo procesar la tarjeta.");
            }
            alert(err.message || "No se pudo registrar la venta.");
        } finally {
            setRegistrandoVenta(false);
        }
    };

    if (facturaEmitidaId) {
        return (
            <TicketFacturas
                idFacturaInicial={facturaEmitidaId}
                onVolverPos={() => setFacturaEmitidaId(null)}
            />
        );
    }

    return (
        <div className="pos-contenedor">
            <header className="pos-header">
                <div>
                    <h1>Punto de Venta</h1>
                    <p>Terminal de caja rápida</p>
                    <button type="button" onClick={onVolver}>Volver al panel</button>
                </div>

                <div className="pos-datos-caja">
                    <span>Cajero: {usuario?.primer_nombre}</span>
                    <span>Caja: {sesionCaja?.numero_caja}</span>
                </div>
            </header>

            <main className="pos-contenido">
                <section className="pos-productos">
                    <h2>Buscar productos</h2>

                    <input
                        type="text"
                        placeholder="Escanea o escribe el código de barras..."
                        value={busqueda}
                        onChange={(e) => setBusqueda(e.target.value)}
                        autoFocus
                    />

                    {cargando && <p>Cargando productos...</p>}

                    {error && <p className="pos-error">{error}</p>}

                    {!cargando && !error && productosFiltrados.length === 0 && (
                        <p>No se encontraron productos.</p>
                    )}

                    <div className="pos-lista-productos">
                        {productosFiltrados.map((producto) => {
                            const tieneOferta = producto.porcentaje_oferta > 0;
                            return (
                                <article
                                    className="pos-producto"
                                    key={producto.id_producto}
                                >
                                    <span className="pos-producto-imagen">
                                        {producto.imagen}
                                    </span>

                                    <div>
                                        <strong>{producto.nombre}</strong>
                                        <small>Código: {producto.cod_barra}</small>
                                        <small>Existencias: {producto.stock_actual}</small>
                                        {tieneOferta ? (
                                            <>
                                                <small>
                                                    Oferta (-{formatearPorcentaje(producto.porcentaje_oferta)}%)
                                                </small>
                                                <strong>
                                                    L. {producto.precio_oferta.toFixed(2)}{" "}
                                                    <small>
                                                        (antes L. {producto.precio.toFixed(2)})
                                                    </small>
                                                </strong>
                                            </>
                                        ) : (
                                            <strong>
                                                L. {producto.precio.toFixed(2)}
                                            </strong>
                                        )}
                                    </div>

                                    <button
                                        type="button"
                                        onClick={() => agregarProducto(producto)}
                                        disabled={producto.stock_actual <= 0}
                                    >
                                        Agregar
                                    </button>
                                </article>
                            );
                        })}
                    </div>
                </section>

                <section className="pos-carrito">
                    <h2>Detalle de venta</h2>

                    <div className="pos-cliente">
                        <h3>Datos del cliente</h3>

                        <form
                            onSubmit={(e) => {
                                e.preventDefault();
                                consultarCliente();
                            }}
                        >
                            <input
                                type="text"
                                placeholder="Ingrese DNI o RTN"
                                value={identificacion}
                                onChange={(e) => setIdentificacion(e.target.value)}
                            />

                            <button type="submit" disabled={buscandoCliente}>
                                {buscandoCliente ? "Buscando..." : "Buscar cliente"}
                            </button>

                            <button
                                type="button"
                                onClick={() => abrirModalNuevoCliente(identificacion)}
                            >
                                Nuevo cliente
                            </button>
                        </form>

                        {errorCliente && !modalNuevoClienteAbierto && (
                            <p className="pos-error">{errorCliente}</p>
                        )}

                        {clienteSeleccionado && (
                            <div className="pos-cliente-datos">
                                <p>
                                    <strong>Cliente:</strong>{" "}
                                    {clienteSeleccionado.razon_social ||
                                        clienteSeleccionado.nombre_completo}
                                </p>

                                <p>
                                    <strong>DNI:</strong>{" "}
                                    {clienteSeleccionado.dni || "No registrado"}
                                </p>

                                <p>
                                    <strong>RTN:</strong>{" "}
                                    {clienteSeleccionado.rtn || "No registrado"}
                                </p>

                                <p>
                                    <strong>Edad:</strong>{" "}
                                    {edadCliente ?? "No disponible"}
                                </p>

                                {esTerceraEdad && (
                                    <p className="pos-info">
                                        Cliente de tercera edad. Se aplicará el descuento
                                        únicamente a los rubros autorizados.
                                    </p>
                                )}

                                <button
                                    type="button"
                                    onClick={() => {
                                        setClienteSeleccionado(null);
                                        setIdentificacion("");
                                        setErrorCliente("");
                                        setModalNuevoClienteAbierto(false);
                                    }}
                                >
                                    Quitar cliente
                                </button>
                            </div>
                        )}

                        {!clienteSeleccionado && (
                            <p className="pos-info">
                                Si no seleccionas un cliente, la factura utilizará
                                el consumidor final predeterminado.
                            </p>
                        )}
                    </div>

                    {carrito.length === 0 ? (
                        <p>No hay productos agregados.</p>
                    ) : (
                        carrito.map((item) => {
                            const linea = calcularLinea(item);
                            const tieneOferta = Number(item.porcentaje_oferta || 0) > 0;

                            return (
                                <div className="pos-item" key={item.id_producto}>
                                    <div className="pos-item-info">
                                        <strong>{item.nombre}</strong>
                                        <small>
                                            {tieneOferta
                                                ? `L. ${item.precio_oferta.toFixed(2)} (oferta -${formatearPorcentaje(item.porcentaje_oferta)}%) × ${item.cantidad}`
                                                : `L. ${item.precio.toFixed(2)} × ${item.cantidad}`}
                                        </small>
                                    </div>

                                    <div className="pos-cantidad">
                                        <button
                                            type="button"
                                            onClick={() => cambiarCantidad(item.id_producto, -1)}
                                        >
                                            −
                                        </button>

                                        <strong>{item.cantidad}</strong>

                                        <button
                                            type="button"
                                            onClick={() => cambiarCantidad(item.id_producto, 1)}
                                            disabled={item.cantidad >= item.stock_actual}
                                        >
                                            +
                                        </button>
                                    </div>

                                    <strong>
                                        L. {linea.base.toFixed(2)}
                                    </strong>

                                    <button
                                        type="button"
                                        className="pos-eliminar"
                                        onClick={() => eliminarProducto(item.id_producto)}
                                    >
                                        Eliminar
                                    </button>
                                </div>
                            );
                        })
                    )}

                    <div className="pos-resumen">
                        <div className="pos-total">
                            <span>Subtotal exento:</span>
                            <strong>L. {subtotalExento.toFixed(2)}</strong>
                        </div>

                        <div className="pos-total">
                            <span>Subtotal gravado:</span>
                            <strong>L. {subtotalGravado.toFixed(2)}</strong>
                        </div>

                        {descuentoOfertaTotal > 0 && (
                            <div className="pos-total">
                                <span>Descuento por oferta:</span>
                                <strong>- L. {descuentoOfertaTotal.toFixed(2)}</strong>
                            </div>
                        )}

                        {descuentoTerceraEdadTotal > 0 && (
                            <div className="pos-total">
                                <span>Descuento tercera edad:</span>
                                <strong>- L. {descuentoTerceraEdadTotal.toFixed(2)}</strong>
                            </div>
                        )}

                        {totalDescuentos > 0 && (
                            <div className="pos-total">
                                <span>Total descuentos:</span>
                                <strong>- L. {totalDescuentos.toFixed(2)}</strong>
                            </div>
                        )}

                        <div className="pos-total">
                            <span>ISV:</span>
                            <strong>L. {impuesto.toFixed(2)}</strong>
                        </div>

                        <div className="pos-total pos-total-final">
                            <span>Total a pagar:</span>
                            <strong>L. {totalVenta.toFixed(2)}</strong>
                        </div>
                    </div>

                    <div className="pos-pago">
                        <h3>Forma de pago</h3>

                        <select
                            value={metodoPago}
                            onChange={(e) => {
                                setMetodoPago(e.target.value);
                                setMontoRecibido("");
                                setErrorTarjeta("");
                            }}
                        >
                            <option value="efectivo">Efectivo</option>
                            <option value="debito">Tarjeta de débito</option>
                            <option value="credito">Tarjeta de crédito</option>
                        </select>

                        {metodoPago === "efectivo" && (
                            <>
                                <label>Monto recibido:</label>

                                <input
                                    type="number"
                                    min="0"
                                    step="0.01"
                                    placeholder="Ingrese el monto recibido"
                                    value={montoRecibido}
                                    onChange={(e) => setMontoRecibido(e.target.value)}
                                />

                                <div className="pos-total">
                                    <span>Cambio:</span>
                                    <strong>
                                        L. {Math.max(0, cambio).toFixed(2)}
                                    </strong>
                                </div>

                                {montoRecibido !== "" && cambio < 0 && (
                                    <p className="pos-error">
                                        El monto recibido es insuficiente.
                                    </p>
                                )}
                            </>
                        )}

                        {esMetodoTarjeta && (
                            <div className="pos-tarjeta-form">
                                {cargandoTarjetas ? (
                                    <p className="pos-info">Consultando tarjetas guardadas...</p>
                                ) : (
                                    <>
                                        {tieneClienteIdentificado && tarjetasCliente.length > 0 && (
                                            <>
                                                <label>Tarjeta registrada:</label>
                                                <select
                                                    value={tarjetaSeleccionada}
                                                    onChange={(e) => {
                                                        setTarjetaSeleccionada(e.target.value);
                                                        setErrorTarjeta("");
                                                    }}
                                                >
                                                    {tarjetasCliente.map((t) => {
                                                        const idT = t.Id_Tarjeta ?? t.id_tarjeta;
                                                        return (
                                                            <option key={idT} value={String(idT)}>
                                                                {t.marca} •••• {t.final_tarjeta} ({formatearMes(t.mes)}/{t.anio}) - {t.nombre_titular}
                                                            </option>
                                                        );
                                                    })}
                                                    <option value="__nueva__">
                                                        + Usar o registrar otra tarjeta
                                                    </option>
                                                </select>
                                            </>
                                        )}

                                        {debeCrearTarjetaNueva && (
                                            <>
                                                <p className="pos-info">
                                                    Ingresa los datos de la tarjeta para registrarla y asociarla al pago.
                                                </p>

                                                <input
                                                    type="text"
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

                                {errorTarjeta && (
                                    <p className="pos-error">{errorTarjeta}</p>
                                )}
                            </div>
                        )}

                        <div className="pos-acciones">
                            <button
                                type="button"
                                className="pos-btn-cancelar"
                                disabled={registrandoVenta}
                                onClick={() => {
                                    if (window.confirm("¿Deseas cancelar esta venta?")) {
                                        limpiarVenta();
                                    }
                                }}
                            >
                                Cancelar venta
                            </button>

                            <button
                                type="button"
                                className="pos-btn-confirmar"
                                onClick={confirmarVenta}
                                disabled={carrito.length === 0 || registrandoVenta}
                            >
                                {registrandoVenta ? "Registrando..." : "Confirmar venta"}
                            </button>
                        </div>
                    </div>
                </section>
            </main>

            {modalNuevoClienteAbierto && (
                <div
                    className="pos-modal-overlay"
                    onClick={cerrarModalNuevoCliente}
                >
                    <div
                        className="pos-modal"
                        onClick={(e) => e.stopPropagation()}
                    >
                        <div className="pos-modal-header">
                            <h3>Registrar nuevo cliente</h3>
                            <button
                                type="button"
                                className="pos-modal-cerrar"
                                onClick={cerrarModalNuevoCliente}
                            >
                                ✕
                            </button>
                        </div>

                        <p className="pos-info">
                            Si el cliente tiene 60 años o más, se aplicará el descuento de tercera edad en categorías autorizadas.
                        </p>

                        {errorCliente && (
                            <p className="pos-error">{errorCliente}</p>
                        )}

                        <form
                            className="pos-modal-form"
                            onSubmit={registrarClienteRapido}
                        >
                            <div className="pos-modal-grid">
                                <input
                                    type="text"
                                    placeholder="Primer nombre *"
                                    value={nuevoClienteForm.primer_nombre}
                                    onChange={(e) =>
                                        setNuevoClienteForm((prev) => ({
                                            ...prev,
                                            primer_nombre: e.target.value
                                        }))
                                    }
                                />
                                <input
                                    type="text"
                                    placeholder="Segundo nombre"
                                    value={nuevoClienteForm.segundo_nombre}
                                    onChange={(e) =>
                                        setNuevoClienteForm((prev) => ({
                                            ...prev,
                                            segundo_nombre: e.target.value
                                        }))
                                    }
                                />
                                <input
                                    type="text"
                                    placeholder="Primer apellido *"
                                    value={nuevoClienteForm.primer_apellido}
                                    onChange={(e) =>
                                        setNuevoClienteForm((prev) => ({
                                            ...prev,
                                            primer_apellido: e.target.value
                                        }))
                                    }
                                />
                                <input
                                    type="text"
                                    placeholder="Segundo apellido"
                                    value={nuevoClienteForm.segundo_apellido}
                                    onChange={(e) =>
                                        setNuevoClienteForm((prev) => ({
                                            ...prev,
                                            segundo_apellido: e.target.value
                                        }))
                                    }
                                />
                                <input
                                    type="text"
                                    placeholder="DNI"
                                    value={nuevoClienteForm.dni}
                                    onChange={(e) =>
                                        setNuevoClienteForm((prev) => ({
                                            ...prev,
                                            dni: e.target.value
                                        }))
                                    }
                                />
                                <input
                                    type="text"
                                    placeholder="RTN (opcional)"
                                    value={nuevoClienteForm.rtn}
                                    onChange={(e) =>
                                        setNuevoClienteForm((prev) => ({
                                            ...prev,
                                            rtn: e.target.value
                                        }))
                                    }
                                />
                                <input
                                    type="email"
                                    placeholder="Correo electrónico *"
                                    value={nuevoClienteForm.correo}
                                    onChange={(e) =>
                                        setNuevoClienteForm((prev) => ({
                                            ...prev,
                                            correo: e.target.value
                                        }))
                                    }
                                />
                                <input
                                    type="password"
                                    placeholder="Contraseña *"
                                    value={nuevoClienteForm.password}
                                    onChange={(e) =>
                                        setNuevoClienteForm((prev) => ({
                                            ...prev,
                                            password: e.target.value
                                        }))
                                    }
                                />
                                <input
                                    type="text"
                                    placeholder="Teléfono (opcional)"
                                    value={nuevoClienteForm.telefono}
                                    onChange={(e) =>
                                        setNuevoClienteForm((prev) => ({
                                            ...prev,
                                            telefono: e.target.value
                                        }))
                                    }
                                />
                                <div className="pos-modal-campo">
                                    <label>Fecha de nacimiento:</label>
                                    <input
                                        type="date"
                                        value={nuevoClienteForm.fecha_nacimiento}
                                        onChange={(e) =>
                                            setNuevoClienteForm((prev) => ({
                                                ...prev,
                                                fecha_nacimiento: e.target.value
                                            }))
                                        }
                                    />
                                </div>
                            </div>

                            <div className="pos-modal-campo">
                                <label>Dirección *:</label>
                                <select
                                    value={nuevoClienteForm.Id_Direccion}
                                    onChange={(e) =>
                                        setNuevoClienteForm((prev) => ({
                                            ...prev,
                                            Id_Direccion: e.target.value
                                        }))
                                    }
                                >
                                    <option value="">Seleccione una dirección</option>
                                    {direcciones.map((dir) => {
                                        const idDir = obtenerIdDireccion(dir);
                                        return (
                                            <option key={idDir} value={String(idDir)}>
                                                {describirDireccion(dir)}
                                            </option>
                                        );
                                    })}
                                </select>
                            </div>

                            <div className="pos-modal-acciones">
                                <button
                                    type="button"
                                    className="pos-btn-cancelar"
                                    onClick={cerrarModalNuevoCliente}
                                    disabled={guardandoCliente}
                                >
                                    Cancelar
                                </button>
                                <button
                                    type="submit"
                                    className="pos-btn-confirmar"
                                    disabled={guardandoCliente}
                                >
                                    {guardandoCliente
                                        ? "Registrando..."
                                        : "Guardar y usar cliente"}
                                </button>
                            </div>
                        </form>
                    </div>
                </div>
            )}
        </div>
    );
}