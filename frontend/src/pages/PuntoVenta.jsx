import { useEffect, useState } from "react";
import { getVistaProductos } from "../services/productosService";
import { getInventarios } from "../services/inventarioService";
import {
    buscarCliente,
    getAutorizacionSAR,
    registrarFactura
} from "../services/facturaService";
import { crearTarjeta, getTarjetasPorCliente } from "../services/tarjetasService";
import TicketFacturas from "./TicketFactura";
import "./PuntoVenta.css";

const ID_CLIENTE_CONSUMIDOR_FINAL = 25;

const CATEGORIAS_DESCUENTO_TERCERA_EDAD = new Set([
    "lacteos",
    "carnes y aves",
    "frutas y verduras",
    "panaderia y reposteria",
    "bebidas",
    "abarrotes",
    "enlatados y conservas",
    "cereales y desayuno",
    "condimentos y salsas"
]);

const normalizarCategoria = (nombre = "") =>
    nombre
        .normalize("NFD")
        .replace(/[\u0300-\u036f]/g, "")
        .toLowerCase()
        .trim();

const redondear = (valor) => Number(valor.toFixed(2));

const extraerUltimosCuatro = (valor = "") =>
    String(valor).replace(/\D/g, "").slice(-4);

const formatearMes = (mes) => String(mes || "").padStart(2, "0");

export default function PuntoVenta({ usuario, sesionCaja, onVolver }) {
    const [busqueda, setBusqueda] = useState("");
    const [carrito, setCarrito] = useState([]);
    const [metodoPago, setMetodoPago] = useState("efectivo");
    const [montoRecibido, setMontoRecibido] = useState("");
    const [productos, setProductos] = useState([]);
    const [cargando, setCargando] = useState(true);
    const [error, setError] = useState("");
    const [identificacion, setIdentificacion] = useState("");
    const [clienteSeleccionado, setClienteSeleccionado] = useState(null);
    const [buscandoCliente, setBuscandoCliente] = useState(false);
    const [errorCliente, setErrorCliente] = useState("");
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

    const consultarCliente = async () => {
        if (!identificacion.trim()) {
            setErrorCliente("Ingresa un DNI o RTN para buscar.");
            setClienteSeleccionado(null);
            return;
        }

        try {
            setBuscandoCliente(true);
            setErrorCliente("");
            setClienteSeleccionado(null);

            const cliente = await buscarCliente(identificacion.trim());
            setClienteSeleccionado(cliente);
        } catch (err) {
            setErrorCliente(err.message || "No se pudo buscar el cliente.");
        } finally {
            setBuscandoCliente(false);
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

                const [datosProductos, datosInventario] = await Promise.all([
                    getVistaProductos(),
                    getInventarios()
                ]);

                const inventarioSucursal = datosInventario.filter(
                    (item) =>
                        Number(item.Id_Sucursal ?? item.id_sucursal) === Number(sesionCaja.Id_Sucursal)
                );

                const stockPorProducto = {};

                inventarioSucursal.forEach((item) => {
                    const idProducto = item.Id_Producto ?? item.id_producto;
                    stockPorProducto[idProducto] =
                        (stockPorProducto[idProducto] || 0) + Number(item.stock_actual || 0);
                });

                const productosAdaptados = datosProductos.map((producto) => ({
                    id_producto: producto.id_producto,
                    id_categoria: producto.id_categoria,
                    categoria: producto.categoria || "",
                    cod_barra: producto.cod_barra || "",
                    nombre: producto.nombre,
                    descripcion: producto.descripcion || "",
                    precio: Number(producto.precio),
                    porcentaje_isv: Number(producto.porcentaje_isv || 0),
                    stock_actual: stockPorProducto[producto.id_producto] || 0,
                    imagen: "🛒"
                }));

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

    const esTerceraEdad = Boolean(clienteSeleccionado?.es_tercera_edad);

    const totales = carrito.reduce(
        (acumulado, item) => {
            const bruto = redondear(item.precio * item.cantidad);
            const categoria = normalizarCategoria(item.categoria);
            const aplicaDescuento =
                esTerceraEdad && CATEGORIAS_DESCUENTO_TERCERA_EDAD.has(categoria);
            const descuento = aplicaDescuento ? redondear(bruto * 0.25) : 0;
            const base = redondear(bruto - descuento);
            const impuestoLinea = redondear((base * item.porcentaje_isv) / 100);

            acumulado.descuentoTotal += descuento;

            if (item.porcentaje_isv === 0) {
                acumulado.subtotalExento += base;
            } else {
                acumulado.subtotalGravado += base;
            }

            acumulado.impuesto += impuestoLinea;

            return acumulado;
        },
        {
            subtotalExento: 0,
            subtotalGravado: 0,
            impuesto: 0,
            descuentoTotal: 0
        }
    );

    const subtotalExento = redondear(totales.subtotalExento);
    const subtotalGravado = redondear(totales.subtotalGravado);
    const impuesto = redondear(totales.impuesto);
    const descuentoTotal = redondear(totales.descuentoTotal);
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
                        {productosFiltrados.map((producto) => (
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
                                    <strong>
                                        L. {producto.precio.toFixed(2)}
                                    </strong>
                                </div>

                                <button
                                    type="button"
                                    onClick={() => agregarProducto(producto)}
                                    disabled={producto.stock_actual <= 0}
                                >
                                    Agregar
                                </button>
                            </article>
                        ))}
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
                        </form>

                        {errorCliente && (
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
                                    {clienteSeleccionado.edad ?? "No disponible"}
                                </p>

                                {clienteSeleccionado.es_tercera_edad && (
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
                        carrito.map((item) => (
                            <div className="pos-item" key={item.id_producto}>
                                <div className="pos-item-info">
                                    <strong>{item.nombre}</strong>
                                    <small>
                                        L. {item.precio.toFixed(2)} × {item.cantidad}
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
                                    L. {(item.precio * item.cantidad).toFixed(2)}
                                </strong>

                                <button
                                    type="button"
                                    className="pos-eliminar"
                                    onClick={() => eliminarProducto(item.id_producto)}
                                >
                                    Eliminar
                                </button>
                            </div>
                        ))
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

                        {descuentoTotal > 0 && (
                            <div className="pos-total">
                                <span>Descuento tercera edad:</span>
                                <strong>- L. {descuentoTotal.toFixed(2)}</strong>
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
        </div>
    );
}