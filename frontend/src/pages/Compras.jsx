import { useEffect, useMemo, useState } from "react";
import {
  getCompras,
  getDetalleCompra,
  crearCompra,
  eliminarCompra
} from "../services/comprasService";
import { getProveedores } from "../services/proveedoresService";
import { getSucursales } from "../services/sucursalesService";
import { getProductos } from "../services/productosService";

function normalizarLista(data) {
  if (Array.isArray(data)) return data;
  if (Array.isArray(data?.items)) return data.items;
  if (Array.isArray(data?.data)) return data.data;
  return [];
}

export default function Compras() {
  const [compras, setCompras] = useState([]);
  const [cargando, setCargando] = useState(false);
  const [errorMsg, setErrorMsg] = useState("");
  const [mensajeOk, setMensajeOk] = useState("");
  const [guardando, setGuardando] = useState(false);
  const [busqueda, setBusqueda] = useState("");

  const [modalAbierto, setModalAbierto] = useState(false);
  const [errorModal, setErrorModal] = useState("");

  const [proveedores, setProveedores] = useState([]);
  const [sucursales, setSucursales] = useState([]);
  const [productos, setProductos] = useState([]);

  const [idProveedor, setIdProveedor] = useState("");
  const [idSucursal, setIdSucursal] = useState("");
  const [numeroFactura, setNumeroFactura] = useState("");
  const [estado, setEstado] = useState(1);

  const [idProducto, setIdProducto] = useState("");
  const [cantidad, setCantidad] = useState("");
  const [precioUnitario, setPrecioUnitario] = useState("");
  const [porcentajeIsv, setPorcentajeIsv] = useState("");
  const [descuento, setDescuento] = useState("0");
  const [loteCodigo, setLoteCodigo] = useState("");
  const [fechaFabricacion, setFechaFabricacion] = useState("");
  const [fechaVencimiento, setFechaVencimiento] = useState("");
  
  const [detalles, setDetalles] = useState([]);

  const [modoSoloLectura, setModoSoloLectura] = useState(false);
  const [compraConsultadaId, setCompraConsultadaId] = useState(null);

  const [eliminandoId, setEliminandoId] = useState(null);

  async function cargarCatalogos() {
    try {
      const [dataProv, dataSuc, dataProd] = await Promise.all([
        getProveedores(),
        getSucursales(),
        getProductos(),
      ]);

      setProveedores(normalizarLista(dataProv));
      setSucursales(normalizarLista(dataSuc));
      setProductos(normalizarLista(dataProd));
    } catch (err) {
      console.error(err);
    }
  }

  useEffect(() => {
    let activo = true;

    async function fetchInicial() {
      setCargando(true);
      setErrorMsg("");
      try {
        const [dataCompras] = await Promise.all([
          getCompras(),
          cargarCatalogos(),
        ]);
        if (activo) {
          setCompras(normalizarLista(dataCompras));
        }
      } catch (err) {
        if (activo) {
          console.error(err);
          setErrorMsg(err.message || "No se pudo conectar con el servidor");
        }
      } finally {
        if (activo) {
          setCargando(false);
        }
      }
    }

    fetchInicial();

    return () => {
      activo = false;
    };
  }, []);

  const proveedoresPorId = useMemo(() => {
    const mapa = new Map();
    proveedores.forEach((p) => {
      const id = p.Id_Proveedor;
      if (id !== undefined && id !== null) {
        mapa.set(String(id), p.nombre_o_razonSocial ?? "");
      }
    });
    return mapa;
  }, [proveedores]);

  const sucursalesPorId = useMemo(() => {
    const mapa = new Map();
    sucursales.forEach((s) => {
      const id = s.Id_Sucursal;
      if (id !== undefined && id !== null) {
        mapa.set(String(id), s.nombre_sucursal ?? "");
      }
    });
    return mapa;
  }, [sucursales]);

  function obtenerNombreProveedor(compra) {
    const idProv = compra.Id_Proveedor;
    return (
      compra.proveedor?.nombre_o_razonSocial ||
      proveedoresPorId.get(String(idProv)) ||
      `Proveedor #${idProv ?? "—"}`
    );
  }

  function obtenerNombreSucursal(compra) {
    const idSuc = compra.Id_Sucursal;
    return (
      compra.sucursal?.nombre_sucursal ||
      sucursalesPorId.get(String(idSuc)) ||
      `Sucursal #${idSuc ?? "—"}`
    );
  }

  function limpiarModal() {
    setIdProveedor("");
    setIdSucursal("");
    setNumeroFactura("");
    setEstado(1);
    setIdProducto("");
    setCantidad("");
    setPrecioUnitario("");
    setDescuento("0");
    setPorcentajeIsv("");
    setLoteCodigo("");
    setFechaFabricacion("");
    setFechaVencimiento("");
    setDetalles([]);
    setErrorModal("");
    setModoSoloLectura(false);
    setCompraConsultadaId(null);
  }

  function ClickAgregarCompra() {
    limpiarModal();
    setMensajeOk("");
    cargarCatalogos();
    setModalAbierto(true);
  }

  // Consulta el detalle de una compra y carga los datos en los cards del modal
  async function VerDetalleCompra(compra) {
    const idCompra = compra.Id_Compra;
    if (!idCompra) return;

    limpiarModal();
    setMensajeOk("");
    setModoSoloLectura(true);
    setCompraConsultadaId(idCompra);
    await cargarCatalogos();

    try {
      const data = await getDetalleCompra(idCompra);

      setIdProveedor(String(data.Id_Proveedor ?? ""));
      setIdSucursal(String(data.Id_Sucursal ?? ""));
      setNumeroFactura(data.numero_factura ?? "");
      setEstado(Number(data.estado ?? 1));

      const filasCargadas = (data.detalles || []).map((item, idx) => ({
        tempId: item.Id_Detalle_Compras ?? `${idCompra}-${idx}`,
        Id_Producto: item.Id_Producto,
        nombre_producto:
          item.nombre_producto ?? `Producto #${item.Id_Producto}`,
        cantidad: Number(item.cantidad ?? 0),
        precio_unitario: Number(item.precio_unitario ?? 0),
        descuento: Number(item.descuento ?? 0),
        subtotal_linea: Number(item.subtotal_linea ?? 0),
        lote_codigo: item.lote_codigo ?? "—",
        fecha_fabricacion: item.fecha_fabricacion ?? null,
        fecha_vencimiento: item.fecha_vencimiento ?? "—",
      }));

      setDetalles(filasCargadas);
      setModalAbierto(true);
    } catch (err) {
      console.error(err);
      setErrorMsg(err.message || "No se pudo cargar el detalle de la compra");
    }
  }

function obtenerTasaIsv(porcentajeIsv) {
  const valor = Number(porcentajeIsv ?? 0);
  if (Number.isNaN(valor) || valor <= 0) return 0;
  return valor > 1 ? valor / 100 : valor;
}

  function CerrarModal() {
    limpiarModal();
    setModalAbierto(false);
  }

  // Agrega una linea de detalle y el lote a la tabla temporal
  function AgregarDetalle(e) {
    e.preventDefault();
    setErrorModal("");

    const prod = productos.find(
      (p) => String(p.Id_Producto) === String(idProducto)
    );
    const cantNum = parseFloat(cantidad);
    const precioNum = parseFloat(precioUnitario);
    const descNum = parseFloat(descuento) || 0;

    if (!prod) {
      setErrorModal("Selecciona un producto.");
      return;
    }
    if (isNaN(cantNum) || cantNum <= 0) {
      setErrorModal("La cantidad debe ser mayor a 0.");
      return;
    }
    if (isNaN(precioNum) || precioNum < 0) {
      setErrorModal("Ingresa un precio unitario valido.");
      return;
    }
    if (descNum < 0 || descNum > cantNum * precioNum) {
      setErrorModal("El descuento no es valido.");
      return;
    }
    if (!loteCodigo.trim()) {
      setErrorModal("Ingresa el codigo de lote.");
      return;
    }
    if (!fechaVencimiento) {
      setErrorModal("Ingresa la fecha de vencimiento.");
      return;
    }
    
    const hoy = obtenerFechaHoyLocal();

    if (fechaFabricacion && fechaFabricacion > hoy) {
      setErrorModal(
        "La fecha de fabricación no puede ser mayor que la fecha actual."
      );
      return;
    }
    if (fechaVencimiento < hoy) {
      setErrorModal(
        "La fecha de vencimiento no puede ser menor que la fecha actual."
      );
      return;
    }

    if (fechaFabricacion && fechaVencimiento < fechaFabricacion) {
      setErrorModal(
        "La fecha de vencimiento no puede ser menor a la de fabricacion."
      );
      return;
    }

    const subtotalLinea = Number((cantNum * precioNum - descNum).toFixed(2));
    const tasaLinea = obtenerTasaIsv(prod.porcentaje_isv);
    const impuestoLinea = Number((subtotalLinea * tasaLinea).toFixed(2));

    const nuevoDetalle = {
      tempId: `${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
      Id_Producto: Number(idProducto),
      nombre_producto:
        prod.nombre ?? `Producto #${idProducto}`,
      cantidad: cantNum,
      precio_unitario: precioNum,
      porcentaje_isv: prod.porcentaje_isv ?? 0,
      descuento: descNum,
      subtotal_linea: subtotalLinea,
      impuesto_linea: impuestoLinea,
      lote_codigo: loteCodigo.trim(),
      fecha_fabricacion: fechaFabricacion || null,
      fecha_vencimiento: fechaVencimiento,
    };

    setDetalles((prev) => [...prev, nuevoDetalle]);

    setIdProducto("");
    setCantidad("");
    setPrecioUnitario("");
    setDescuento("0");
    setPorcentajeIsv("")
    setLoteCodigo("");
    setFechaFabricacion("");
    setFechaVencimiento("");
  }

  function EliminarDetalle(tempId) {
    setDetalles((prev) => prev.filter((item) => item.tempId !== tempId));
  }

  // Totales calculados a partir de los detalles agregados
    const totales = useMemo(() => {
    const subtotal = detalles.reduce(
      (acc, item) => acc + item.subtotal_linea,
      0
    );
    const impuesto = detalles.reduce(
      (acc, item) => acc + (item.impuesto_linea ?? 0),
      0
    );
    const subtotalRedondeado = Number(subtotal.toFixed(2));
    const impuestoRedondeado = Number(impuesto.toFixed(2));
    const totalRedondeado = Number(
      (subtotalRedondeado + impuestoRedondeado).toFixed(2)
    );
    return {
      subtotal: subtotalRedondeado,
      impuesto: impuestoRedondeado,
      total: totalRedondeado,
    };
  }, [detalles]);

  // Filtrado en tabla principal
  const comprasFiltradas = useMemo(() => {
    const termino = busqueda.trim().toLowerCase();
    if (!termino) return compras;
    return compras.filter((compra) => {
      const factura = String(compra.numero_factura ?? "").toLowerCase();
      const proveedor = obtenerNombreProveedor(compra).toLowerCase();
      const sucursal = obtenerNombreSucursal(compra).toLowerCase();
      return (
        factura.includes(termino) ||
        proveedor.includes(termino) ||
        sucursal.includes(termino)
      );
    });
  }, [compras, busqueda, proveedoresPorId, sucursalesPorId]);

  // Recarga la tabla principal de compras
  async function recargarCompras() {
    setCargando(true);
    setErrorMsg("");
    try {
      const data = await getCompras();
      setCompras(normalizarLista(data));
    } catch (err) {
      console.error(err);
      setErrorMsg(err.message || "No se pudo conectar con el servidor");
    } finally {
      setCargando(false);
    }
  }

  // Envia la compra completa al backend
  async function ConfirmarCompra() {
    setErrorModal("");

    if (!idProveedor) {
      setErrorModal("Selecciona un proveedor en Datos de Compra.");
      return;
    }
    if (!idSucursal) {
      setErrorModal("Selecciona una sucursal en Datos de Compra.");
      return;
    }
    if (!numeroFactura.trim()) {
      setErrorModal("Ingresa el numero de factura en Datos de Compra.");
      return;
    }
    if (detalles.length === 0) {
      setErrorModal(
        "Agrega al menos un producto en el detalle antes de guardar."
      );
      return;
    }

    const datosCompra = {
      Id_Proveedor: Number(idProveedor),
      Id_Sucursal: Number(idSucursal),
      numero_factura: numeroFactura.trim(),
      estado: Number(estado),
      detalles: detalles.map((d) => ({
        Id_Producto: d.Id_Producto,
        cantidad: d.cantidad,
        precio_unitario: d.precio_unitario,
        descuento: d.descuento,
        lote_codigo: d.lote_codigo,
        fecha_fabricacion: d.fecha_fabricacion,
        fecha_vencimiento: d.fecha_vencimiento,
      })),
    };

    setGuardando(true);
    try {
      await crearCompra(datosCompra);

      setMensajeOk("Compra registrada, lote creado e inventario actualizado.");
      setModalAbierto(false);
      limpiarModal();
      await recargarCompras();
    } catch (err) {
      console.error(err);
      setErrorModal(err.message || "No se pudo guardar la compra");
    } finally {
      setGuardando(false);
    }
  }

async function EliminarCompra(compra) {
  const idCompra = compra.Id_Compra;
  if (!idCompra) return;

  const facturaTexto = compra.numero_factura ? ` (${compra.numero_factura})` : "";
  const confirmado = window.confirm(
    `¿Seguro que deseas eliminar la compra #${idCompra}${facturaTexto}? Se eliminaran sus detalles, lotes e inventario asociado.`
  );
  if (!confirmado) return;

  setErrorMsg("");
  setMensajeOk("");
  setEliminandoId(idCompra);

  try {
    await eliminarCompra(idCompra);
    setMensajeOk(`Compra #${idCompra} y sus registros asociados eliminados.`);
    await recargarCompras();
  } catch (err) {
    console.error(err);
    setErrorMsg(err.message || "No se pudo eliminar la compra");
  } finally {
    setEliminandoId(null);
  }
}

function obtenerFechaHoyLocal() {
  const hoy = new Date();
  const anio = hoy.getFullYear();
  const mes = String(hoy.getMonth() + 1).padStart(2, "0");
  const dia = String(hoy.getDate()).padStart(2, "0");
  return `${anio}-${mes}-${dia}`;
}

  return (
    <div>
      <h2>Compras</h2>
      <p>Administra las compras y sus detalles</p>

      <div className="admin-buscador">
        <input
          type="text"
          value={busqueda}
          onChange={(e) => setBusqueda(e.target.value)}
          placeholder="Buscar compra por proveedor, factura o sucursal..."
        />
      </div>

      <button
        type="button"
        className="admin-btn-nuevo"
        onClick={ClickAgregarCompra}
      >
        + Nueva compra
      </button>

      
      {mensajeOk && <p>{mensajeOk}</p>}
      {errorMsg && <p>{errorMsg}</p>}

      <div className="admin-tabla-contenedor">
        <table className="admin-tabla">
          <thead>
            <tr>
              <th>N° Factura</th>
              <th>Proveedor</th>
              <th>Sucursal</th>
              <th>Fecha Compra</th>
              <th>Subtotal</th>
              <th>Impuesto</th>
              <th>Total</th>
              <th>Estado</th>
              <th>Acciones</th>
            </tr>
          </thead>
          <tbody>
            {cargando ? (
              <tr>
                <td colSpan="9">Cargando compras...</td>
              </tr>
            ) : comprasFiltradas.length === 0 ? (
              <tr>
                <td colSpan="9">No hay compras registradas.</td>
              </tr>
            ) : (
              comprasFiltradas.map((compra, idx) => (
                <tr key={compra.Id_Compra ?? idx}>
                  <td>{compra.numero_factura}</td>
                  <td>{obtenerNombreProveedor(compra)}</td>
                  <td>{obtenerNombreSucursal(compra)}</td>
                  <td>
                    {compra.fecha_compra
                      ? new Date(compra.fecha_compra).toLocaleString()
                      : "—"}
                  </td>
                  <td>{Number(compra.subtotal ?? 0).toFixed(2)}</td>
                  <td>{Number(compra.impuesto ?? 0).toFixed(2)}</td>
                  <td>
                    <strong>{Number(compra.total ?? 0).toFixed(2)}</strong>
                  </td>
                  <td>
                    <span>{compra.estado === 1 ? "Activo" : "Inactivo"}</span>
                  </td>
                  <td>
                    <button
                      type="button"
                      className="admin-btn-editar"
                      onClick={() => VerDetalleCompra(compra)}
                    >
                      Ver detalle
                    </button>
                    <button
                      type="button"
                      className="admin-btn-cancelar"
                      onClick={() => EliminarCompra(compra)}
                      disabled={eliminandoId === compra.Id_Compra}
                    >
                      {eliminandoId === compra.Id_Compra ? "Eliminando..." : "Eliminar"}
                    </button>
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>

      {modalAbierto && (
        <div
          onClick={CerrarModal}
          style={{
            position: "fixed",
            inset: 0,
            backgroundColor: "rgba(0, 0, 0, 0.5)",
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            zIndex: 1000,
            padding: "16px",
            overflowY: "auto",
          }}
        >
          <div
            onClick={(e) => e.stopPropagation()}
            style={{
              backgroundColor: "#fff",
              borderRadius: "8px",
              padding: "24px",
              width: "100%",
              maxWidth: "900px",
              maxHeight: "90vh",
              overflowY: "auto",
            }}
          >
            <div>
              <h2>
                {modoSoloLectura
                  ? `Detalle de Compra #${compraConsultadaId}`
                  : "Registrar Nueva Compra"}
              </h2>
            </div>

            <section>
              <h3>1. Datos de Compra</h3>
              <div className="admin-formulario">
                <div>
                  <label htmlFor="modal-proveedor">* Proveedor</label>
                  <select
                    id="modal-proveedor"
                    value={idProveedor}
                    onChange={(e) => setIdProveedor(e.target.value)}
                    disabled={modoSoloLectura}
                    required
                  >
                    <option value="">Seleccione un proveedor</option>
                    {proveedores.map((prov, idx) => {
                      const id = prov.Id_Proveedor ?? idx;
                      return (
                        <option key={id} value={id}>
                          {prov.nombre_o_razonSocial} ({prov.rtn})
                        </option>
                      );
                    })}
                  </select>
                </div>

                <div>
                  <label htmlFor="modal-sucursal">* Sucursal</label>
                  <select
                    id="modal-sucursal"
                    value={idSucursal}
                    onChange={(e) => setIdSucursal(e.target.value)}
                    disabled={modoSoloLectura}
                    required
                  >
                    <option value="">Seleccione una sucursal</option>
                    {sucursales.map((suc, idx) => {
                      const id = suc.Id_Sucursal ?? idx;
                      const nombreSuc =
                        suc.nombre_sucursal ?? `Sucursal #${id}`;
                      return (
                        <option key={id} value={id}>
                          {nombreSuc}
                        </option>
                      );
                    })}
                  </select>
                </div>

                <div>
                  <label htmlFor="modal-factura">* Numero de Factura</label>
                  <input
                    id="modal-factura"
                    type="text"
                    value={numeroFactura}
                    onChange={(e) => setNumeroFactura(e.target.value)}
                    disabled={modoSoloLectura}
                    placeholder="Ej: 000-001-01-00001234"
                    required
                  />
                </div>

                <div>
                  <label htmlFor="modal-estado">Estado</label>
                  <select
                    id="modal-estado"
                    value={estado}
                    onChange={(e) => setEstado(Number(e.target.value))}
                    disabled={modoSoloLectura}
                    required
                  >
                    <option value={1}>Activo</option>
                    <option value={0}>Inactivo</option>
                  </select>
                </div>
              </div>
            </section>







            <section>
              <h3>2. Detalle Compra y Lote</h3>
              <form className="admin-formulario" onSubmit={AgregarDetalle}>
                <div>
                  <label htmlFor="modal-producto">* Producto</label>
                  <select
                    id="modal-producto"
                    value={idProducto}
                    onChange={(e) => {
                        const nuevoId = e.target.value;
                        setIdProducto(nuevoId);

                        const prodSeleccionado = productos.find(
                        (p) => String(p.Id_Producto) === String(nuevoId)
                        );

                        if (
                        prodSeleccionado &&
                        prodSeleccionado.porcentaje_isv !== undefined &&
                        prodSeleccionado.porcentaje_isv !== null
                        ) {
                        setPorcentajeIsv(`${prodSeleccionado.porcentaje_isv}%`);
                        } else {
                        setPorcentajeIsv("");
                        }
                    }}
                    disabled={modoSoloLectura}
                    required
                  >
                    <option value="">Seleccione un producto</option>
                    {productos.map((prod, idx) => {
                      const id = prod.Id_Producto ?? idx;
                      const nombreProd =
                        prod.nombre ?? `Producto #${id}`;
                      return (
                        <option key={id} value={id}>
                          {nombreProd}
                        </option>
                      );
                    })}
                  </select>
                </div>

                <div>
                  <label htmlFor="modal-cantidad">* Cantidad</label>
                  <input
                    id="modal-cantidad"
                    type="number"
                    step="0.01"
                    min="0.01"
                    value={cantidad}
                    onChange={(e) => setCantidad(e.target.value)}
                    disabled={modoSoloLectura}
                    placeholder="0.00"
                    required
                  />
                </div>

                <div>
                  <label htmlFor="modal-precio">* Precio Unitario</label>
                  <input
                    id="modal-precio"
                    type="number"
                    step="0.01"
                    min="0"
                    value={precioUnitario}
                    onChange={(e) => setPrecioUnitario(e.target.value)}
                    disabled={modoSoloLectura}
                    placeholder="0.00"
                    required
                  />
                </div>

                <div>
                  <label htmlFor="modal-descuento">Descuento aplicado al subtotal (En Cantidad)</label>
                  <input
                    id="modal-descuento"
                    type="number"
                    step="0.01"
                    min="0"
                    value={descuento}
                    onChange={(e) => setDescuento(e.target.value)}
                    disabled={modoSoloLectura}
                    placeholder="0.00"
                  />
                </div>

                <div>
                  <span>Porcentaje ISV</span>
                  <p id="modal-porcentaje-isv">
                    {porcentajeIsv || "0%"}
                  </p>
                </div>

                <div>
                  <label htmlFor="modal-lote">* Codigo de Lote</label>
                  <input
                    id="modal-lote"
                    type="text"
                    value={loteCodigo}
                    onChange={(e) => setLoteCodigo(e.target.value)}
                    disabled={modoSoloLectura}
                    placeholder="Ej: LOTE-2026-01"
                    required
                  />
                </div>

                <div>
                  <label htmlFor="modal-fabricacion">Fecha Fabricacion</label>
                  <input
                    id="modal-fabricacion"
                    type="date"
                    value={fechaFabricacion}
                    onChange={(e) => setFechaFabricacion(e.target.value)}
                    disabled={modoSoloLectura}
                    requiered
                  />
                </div>

                <div>
                  <label htmlFor="modal-vencimiento">* Fecha Vencimiento</label>
                  <input
                    id="modal-vencimiento"
                    type="date"
                    value={fechaVencimiento}
                    onChange={(e) => setFechaVencimiento(e.target.value)}
                    disabled={modoSoloLectura}
                    requiered
                  />
                </div>

                <div>
                  <button
                    type="submit"
                    className="admin-btn-nuevo"
                    disabled={modoSoloLectura}
                  >
                    + Agregar Detalle
                  </button>
                </div>
              </form>
            </section>

            {/* Seccion 3: Tabla de detalles agregados */}
            <section>
              <h3>3. Detalles Agregados</h3>

              <div className="admin-tabla-contenedor">
                <table className="admin-tabla">
                  <thead>
                    <tr>
                      <th>Producto</th>
                      <th>Lote</th>
                      <th>Fabricacion</th>
                      <th>Vencimiento</th>
                      <th>Cantidad</th>
                      <th>P. Unitario</th>
                      <th>% ISV</th>
                      <th>Descuento</th>
                      <th>Subtotal</th>
                      <th>Accion</th>
                    </tr>
                  </thead>
                  <tbody>
                    {detalles.length === 0 ? (
                      <tr>
                        <td colSpan="10">
                          No hay productos agregados al detalle todavia.
                        </td>
                      </tr>
                    ) : (
                      detalles.map((item) => (
                        <tr key={item.tempId}>
                          <td>{item.nombre_producto}</td>
                          <td>{item.lote_codigo}</td>
                          <td>{item.fecha_fabricacion || "—"}</td>
                          <td>{item.fecha_vencimiento}</td>
                          <td>{item.cantidad}</td>
                          <td>{item.precio_unitario.toFixed(2)}</td>
                          <td>
                            {item.porcentaje_isv !== undefined && item.porcentaje_isv !== null
                                ? `${item.porcentaje_isv}%`
                                : "0%"}
                          </td>
                          <td>{item.descuento.toFixed(2)}</td>
                          <td>
                            <strong>{item.subtotal_linea.toFixed(2)}</strong>
                          </td>
                          <td>
                            <button
                              type="button"
                              className="admin-btn-cancelar"
                              onClick={() => EliminarDetalle(item.tempId)}
                              disabled={modoSoloLectura}
                            >
                              Eliminar
                            </button>
                          </td>
                        </tr>
                      ))
                    )}
                  </tbody>
                </table>
              </div>

                <div className="resumen-modal-compra">
                <div className="resumen-modal-fila">
                  <span>Subtotal:</span>
                  <span>{totales.subtotal.toFixed(2)}</span>
                </div>
                <div className="resumen-modal-fila">
                  <span>Impuesto:</span>
                  <span>{totales.impuesto.toFixed(2)}</span>
                </div>
                <div className="resumen-modal-fila total">
                  <span>Total:</span>
                  <span>{totales.total.toFixed(2)}</span>
                </div>
              </div>

              {errorModal && <p>{errorModal}</p>}

              <button
                  type="button"
                  className="admin-btn-nuevo"
                  onClick={ConfirmarCompra}
                  disabled={modoSoloLectura || guardando}
                >
                  {guardando ? "Guardando..." : "Guardar Compra"}
              </button>
              <div>
                <button
                  type="button"
                  className="admin-btn-cancelar"
                  onClick={CerrarModal}
                >
                  Cancelar
                </button>

              </div>
            </section>
          </div>
        </div>
      )}
    </div>
  );
}