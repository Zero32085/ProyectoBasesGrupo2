import { useEffect, useState } from "react";
import { getProductos } from "../services/productosService";
import { getCategorias } from "../services/categoriasService";
import { getInventarios } from "../services/inventarioService";
import { getSucursales } from "../services/sucursalesService";
import { getAutorizacionSAR, registrarFactura } from "../services/facturaService";
import { registrarPedidoDomicilio } from "../services/domicilioService";
import ProductoCard from "../components/ProductoCard";
import CarritoSidebar from "../components/CarritoSidebar";
import NavBar from "../components/NavBar";
import SelectorCategorias from "../components/SelectorCategorias";
import TicketClientePrivado from "../components/TicketClientePrivado";
import "./styles/TiendaClientes.css";

const STORAGE_CARRITO_KEY = "valora_tienda_carrito";
const STORAGE_SUCURSAL_KEY = "valora_tienda_sucursal";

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

export default function TiendaCliente({ usuarioActivo, onAbrirLogin, onCerrarSesion }) {
    const [productosBase, setProductosBase] = useState([]);
    const [inventarios, setInventarios] = useState([]);
    const [sucursales, setSucursales] = useState([]);
    const [idSucursalActiva, setIdSucursalActiva] = useState(leerSucursalGuardada);
    const [categorias, setCategorias] = useState([
        { id_categoria: 0, nombre: "Todas" }
    ]);
    const [cargando, setCargando] = useState(true);
    const [error, setError] = useState(null);
    const [errorAutorizacionSar, setErrorAutorizacionSar] = useState("");

    const [busqueda, setBusqueda] = useState("");
    const [categoriaActiva, setCategoriaActiva] = useState(0);
    const [carrito, setCarrito] = useState(leerCarritoGuardado);
    const [procesandoCompra, setProcesandoCompra] = useState(false);
    const [idFacturaComprada, setIdFacturaComprada] = useState(null);

    useEffect(() => {
        const cargarCatalogo = async () => {
            try {
                setCargando(true);
                setError(null);

                const [
                    dataProductos,
                    dataCategorias,
                    dataInventarios,
                    dataSucursales
                ] = await Promise.all([
                    getProductos(),
                    getCategorias(),
                    getInventarios(),
                    getSucursales(true)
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

                const productosAdaptados = (Array.isArray(dataProductos) ? dataProductos : [])
                    .filter((prod) => prod.estado !== false && prod.estado !== 0)
                    .map((prod) => {
                        const idProd = prod.Id_Producto ?? prod.id_producto;
                        return {
                            id_producto: idProd,
                            id_categoria: prod.Id_Categoria ?? prod.id_categoria,
                            cod_barra: prod.cod_barra ?? "",
                            nombre: prod.nombre ?? "",
                            descripcion: prod.descripcion ?? "",
                            precio: Number(prod.precio ?? 0),
                            porcentaje_isv: Number(prod.porcentaje_isv ?? 0),
                            imagen: prod.imagen || "🛒"
                        };
                    });

                const categoriasAdaptadas = (Array.isArray(dataCategorias) ? dataCategorias : [])
                    .filter((cat) => cat.estado !== false && cat.estado !== 0)
                    .map((cat) => ({
                        id_categoria: cat.Id_Categoria ?? cat.id_categoria,
                        nombre: cat.nombre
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
    }, []);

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
                setErrorAutorizacionSar("No hay una autorización SAR vigente para esta sucursal.");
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
                    Number(inv.Id_Producto ?? inv.id_producto) ===
                        Number(prod.id_producto)
            )
            .reduce((acc, inv) => acc + Number(inv.stock_actual ?? 0), 0);

        return {
            ...prod,
            stock_actual: stockSucursal
        };
    });

    const handleCambiarSucursal = (nuevoId) => {
        setIdSucursalActiva(nuevoId);
        setCarrito([]);
    };

    const handleCerrarSesionTienda = () => {
        setCarrito([]);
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
            const existe = prev.find(
                (item) => item.id_producto === producto.id_producto
            );
            const maxStock =
                producto.stock_actual != null ? Number(producto.stock_actual) : Infinity;

            if (maxStock <= 0) return prev;

            if (existe) {
                if (existe.cantidad >= maxStock) return prev;
                return prev.map((item) =>
                    item.id_producto === producto.id_producto
                        ? { ...item, cantidad: item.cantidad + 1 }
                        : item
                );
            }
            return [...prev, { ...producto, cantidad: 1 }];
        });
    };

    const cambiarCantidad = (idProducto, delta) => {
        setCarrito((prev) =>
            prev
                .map((item) => {
                    if (item.id_producto !== idProducto) return item;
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
        setCarrito((prev) => prev.filter((item) => item.id_producto !== idProducto));
    };

    const handleConfirmarCompra = async ({
        metodoPago,
        idTarjeta,
        idCliente,
        totalPagar,
        domicilio
    }) => {
        const idClienteFinal = Number(
            idCliente ??
                usuarioActivo?.Id_Cliente ??
                usuarioActivo?.id_cliente ??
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

        setProcesandoCompra(true);
        try {
            const autorizacion = await getAutorizacionSAR(idSucursal);
            const idAutorizacion = extraerIdAutorizacionSAR(autorizacion);

            if (!idAutorizacion) {
                throw new Error("No hay una autorización SAR vigente para esta sucursal.");
            }

            const metodosPago = {
                debito: 2,
                credito: 3
            };

            const datosFactura = {
                Id_Sucursal: idSucursal,
                Id_Cliente: idClienteFinal > 0 ? idClienteFinal : 1,
                Id_Empleado: 1,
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
                    Id_Direccion: domicilio.id_direccion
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

            <div className="tienda-contenido">
                <main className="catalogo-seccion">
                    <div className="tienda-filtros-barra">
                        <SelectorCategorias
                            categorias={categorias}
                            categoriaActiva={categoriaActiva}
                            onSeleccionar={setCategoriaActiva}
                        />

                        <label>
                            Sucursal:{" "}
                            <select
                                value={idSucursalActiva}
                                onChange={(e) => handleCambiarSucursal(e.target.value)}
                            >
                                {sucursales.map((suc) => {
                                    const idS = suc.Id_Sucursal ?? suc.id_sucursal;
                                    return (
                                        <option key={idS} value={String(idS)}>
                                            {suc.nombre_sucursal}
                                        </option>
                                    );
                                })}
                            </select>
                        </label>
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
                    usuarioActivo={usuarioActivo}
                    onAbrirLogin={onAbrirLogin}
                    procesandoCompra={procesandoCompra}
                    errorAutorizacionSar={errorAutorizacionSar}
                />
            </div>
        </div>
    );
}