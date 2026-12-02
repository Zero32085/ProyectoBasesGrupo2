import { useEffect, useState } from "react";
import {
  crearProveedor,
  getProveedores,
  actualizarProveedor,
  eliminarProveedor,
} from "../services/proveedoresService";
import { getDirecciones } from "../services/direccionesService";
import { getPaises } from "../services/paisesService";
import { getDepartamentos } from "../services/departamentosService";
import { getCiudades } from "../services/ciudadesService";

export default function Proveedor() {
  const [nombreProveedor, setNombreProveedor] = useState("");
  const [rtnProveedor, setRtnProveedor] = useState("");
  const [telefonos, setTelefonos] = useState([""]);
  const [nombreContacto, setNombreContacto] = useState("");
  const [correoElectronico, setCorreoElectronico] = useState("");
  const [activoProveedor, setActivoProveedor] = useState(1);

  const [paisesActivos, setPaisesActivos] = useState([]);
  const [paisProveedor, setPaisProveedor] = useState("");
  const [departamentosActivos, setDepartamentosActivos] = useState([]);
  const [departamentoProveedor, setDepartamentoProveedor] = useState("");
  const [ciudadesActivas, setCiudadesActivas] = useState([]);
  const [ciudadProveedor, setCiudadProveedor] = useState("");
  const [direccionesCatalogo, setDireccionesCatalogo] = useState([]);
  const [coloniaProveedor, setColoniaProveedor] = useState("");
  const [calleProveedor, setCalleProveedor] = useState("");
  const [referenciasProveedor, setReferenciasProveedor] = useState("");

  const [proveedores, setProveedores] = useState([]);
  const [busqueda, setBusqueda] = useState("");
  const [mostrarFormulario, setMostrarFormulario] = useState(false);

  const [editandoId, setEditandoId] = useState(null);
  const [cargandoEdicion, setCargandoEdicion] = useState(false);
  const [eliminandoId, setEliminandoId] = useState(null);

  const [mensaje, setMensaje] = useState("");
  const [errorMsg, setErrorMsg] = useState("");
  const [enviando, setEnviando] = useState(false);

  async function cargarProveedores(esActivo = () => true) {
    try {
      if (esActivo()) {
        setProveedores(await getProveedores());
      }
    } catch (err) {
      if (esActivo()) {
        console.error(err);
      }
    }
  }

  async function cargarCatalogosActivos(esActivo = () => true) {
    try {
      const [
        listaPaises,
        listaDepartamentos,
        listaCiudades,
        listaDirecciones,
      ] = await Promise.all([
        getPaises(true),
        getDepartamentos(true),
        getCiudades(true),
        getDirecciones(),
      ]);
      if (esActivo()) {
        setPaisesActivos(listaPaises);
        setDepartamentosActivos(listaDepartamentos);
        setCiudadesActivas(listaCiudades);
        setDireccionesCatalogo(listaDirecciones);
      }
    } catch (err) {
      if (esActivo()) {
        console.error(err);
      }
    }
  }

  useEffect(() => {
    let activo = true;
    cargarProveedores(() => activo);
    cargarCatalogosActivos(() => activo);
    return () => {
      activo = false;
    };
  }, []);

  const TelefonoRegistro = (index, valor) => {
    const actualizados = [...telefonos];
    actualizados[index] = valor;

    if (index === actualizados.length - 1 && valor.trim() !== "") {
      actualizados.push("");
    }

    while (
      actualizados.length > 1 &&
      actualizados[actualizados.length - 1].trim() === "" &&
      actualizados[actualizados.length - 2].trim() === ""
    ) {
      actualizados.pop();
    }
    setTelefonos(actualizados);
  };

  function limpiarCamposProveedores() {
    setEditandoId(null);
    setNombreProveedor("");
    setRtnProveedor("");
    setTelefonos([""]);
    setNombreContacto("");
    setCorreoElectronico("");
    setPaisProveedor("");
    setDepartamentoProveedor("");
    setCiudadProveedor("");
    setColoniaProveedor("");
    setCalleProveedor("");
    setReferenciasProveedor("");
    setActivoProveedor(1);
  }

  async function abrirNuevoProveedor() {
    limpiarCamposProveedores();
    setMensaje("");
    setErrorMsg("");
    await cargarCatalogosActivos();
    setMostrarFormulario(true);
  }

  function cancelarFormulario() {
    limpiarCamposProveedores();
    setErrorMsg("");
    setMostrarFormulario(false);
  }

  const departamentosFiltrados = departamentosActivos.filter(
    (d) => String(d.Id_Pais) === String(paisProveedor)
  );

  const ciudadesFiltradas = ciudadesActivas.filter(
    (c) => String(c.Id_Departamento) === String(departamentoProveedor)
  );

  const direccionesFiltradasSelect = direccionesCatalogo.filter(
    (dir) => String(dir.Id_Ciudad) === String(ciudadProveedor)
  );

  function formatearColoniaCalleReferencia(direccion) {
    if (!direccion) return "-";

    const colonia = direccion.colonia?.trim() || "";
    const calle = direccion.calle?.trim() || "";
    const referencia = direccion.referencia?.trim() || "";

    const parteColoniaCalle = calle ? `${colonia}, ${calle}` : colonia;

    if (parteColoniaCalle && referencia) {
      return `${parteColoniaCalle} (${referencia})`;
    }
    return parteColoniaCalle || referencia || "-";
  }

  const guardarProveedor = async (e) => {
    e.preventDefault();
    setMensaje("");
    setErrorMsg("");

    if (rtnProveedor.trim().length !== 14) {
      setErrorMsg("Debe ingresar un rtn de exactamente 14 digitos");
      return;
    }

    const telefonosFiltrados = telefonos
      .map((t) => t.trim())
      .filter((t) => t !== "");

    if (telefonosFiltrados.length === 0) {
      setErrorMsg("Debes ingresar al menos un telefono");
      return;
    }

    const direccionSeleccionada = direccionesCatalogo.find(
      (c) => String(c.Id_Direccion) === String(coloniaProveedor)
    );

    if (!direccionSeleccionada) {
      setErrorMsg("Debes seleccionar una colonia / direccion valida");
      return;
    }

    const calleTrim = calleProveedor.trim();
    const correoTrim = correoElectronico.trim();

    const datosProveedor = {
      direccion: {
        Id_Ciudad: Number(ciudadProveedor),
        colonia: direccionSeleccionada.colonia,
        calle: calleTrim === "" ? null : calleTrim,
        referencia: referenciasProveedor.trim(),
      },
      nombre_o_razonSocial: nombreProveedor.trim(),
      rtn: rtnProveedor.trim(),
      nombre_contacto: nombreContacto.trim(),
      correo: correoTrim === "" ? null : correoTrim,
      estado: activoProveedor ? 1 : 0,
      telefonos: telefonosFiltrados,
    };

    const esEdicion = editandoId !== null;
    setEnviando(true);
    try {
      if (!esEdicion) {
        await crearProveedor(datosProveedor);
      } else {
        await actualizarProveedor(editandoId, datosProveedor);
      }

      limpiarCamposProveedores();
      setMostrarFormulario(false);
      await cargarProveedores();
      await cargarCatalogosActivos();
    } catch (err) {
      setErrorMsg(err.message);
    } finally {
      setEnviando(false);
    }
  };

  async function iniciarEdicion(prov) {
    setMensaje("");
    setErrorMsg("");
    setCargandoEdicion(true);
    setMostrarFormulario(true);
    setEditandoId(prov.Id_Proveedor);

    setNombreProveedor(prov.nombre_o_razonSocial || "");
    setRtnProveedor(prov.rtn || "");
    setNombreContacto(prov.nombre_contacto || "");
    setCorreoElectronico(prov.correo || "");
    setActivoProveedor(prov.estado ?? 1);

    const nums =
      prov.telefonos && prov.telefonos.length > 0
        ? prov.telefonos.map((t) => t.telefono)
        : [""];
    setTelefonos([...nums, ""]);

    try {
      await cargarCatalogosActivos();

      const dir = prov.direccion;
      const ciudadObj = dir?.ciudad;
      const deptoObj = ciudadObj?.departamento;
      const paisObj = deptoObj?.pais;

      const idPais = paisObj?.Id_Pais ?? deptoObj?.Id_Pais ?? "";
      const idDepto =
        deptoObj?.Id_Departamento ?? ciudadObj?.Id_Departamento ?? "";
      const idCiudad =
        ciudadObj?.Id_Ciudad ?? dir?.Id_Ciudad ?? dir?.Ciudad ?? "";
      const idDireccion = prov.Id_Direccion ?? dir?.Id_Direccion ?? "";

      setPaisProveedor(idPais ? String(idPais) : "");
      setDepartamentoProveedor(idDepto ? String(idDepto) : "");
      setCiudadProveedor(idCiudad ? String(idCiudad) : "");
      setColoniaProveedor(idDireccion ? String(idDireccion) : "");

      setCalleProveedor(dir?.calle || "");
      setReferenciasProveedor(dir?.referencia || "");

      window.scrollTo({ top: 0, behavior: "smooth" });
    } catch (err) {
      console.error(err);
      setErrorMsg("No se pudo cargar la ubicacion completa del proveedor");
    } finally {
      setCargandoEdicion(false);
    }
  }

  async function EliminarProveedor(prov) {
    const confirmado = window.confirm(
      `¿Seguro que deseas eliminar permanentemente a "${prov.nombre_o_razonSocial}" (RTN: ${prov.rtn})? Esta accion no se puede deshacer.`
    );
    if (!confirmado) return;

    setMensaje("");
    setErrorMsg("");
    setEliminandoId(prov.Id_Proveedor);

    try {
      await eliminarProveedor(prov.Id_Proveedor);

      if (editandoId === prov.Id_Proveedor) {
        limpiarCamposProveedores();
        setMostrarFormulario(false);
      }

      await cargarProveedores();
    } catch (err) {
      setErrorMsg(err.message);
    } finally {
      setEliminandoId(null);
    }
  }

  const proveedoresFiltrados = proveedores.filter((prov) => {
    const texto = busqueda.trim().toLowerCase();
    if (!texto) return true;
    const nombre = (prov.nombre_o_razonSocial || "").toLowerCase();
    const rtn = (prov.rtn || "").toLowerCase();
    const contacto = (prov.nombre_contacto || "").toLowerCase();
    return (
      nombre.includes(texto) ||
      rtn.includes(texto) ||
      contacto.includes(texto)
    );
  });

  return (
    <div>
      <h2>Proveedores</h2>
      <p>Administra los proveedores y sus direcciones</p>

      <div className="admin-buscador">
        <input
          type="text"
          placeholder="Buscar proveedor por nombre, RTN o contacto..."
          value={busqueda}
          onChange={(e) => setBusqueda(e.target.value)}
        />
      </div>

      <button
        type="button"
        className="admin-btn-nuevo"
        onClick={abrirNuevoProveedor}
      >
        + Nuevo proveedor
      </button>

      {mensaje && <p>{mensaje}</p>}
      {errorMsg && !mostrarFormulario && <p className="admin-error">{errorMsg}</p>}

      {mostrarFormulario && (
        <div
          onClick={cancelarFormulario}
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
            <form className="admin-formulario" onSubmit={guardarProveedor}>
              <h3>
                {cargandoEdicion
                  ? "Cargando proveedor..."
                  : editandoId !== null
                  ? "Editar proveedor"
                  : "Nuevo proveedor"}
              </h3>

              <label htmlFor="n_rs-prov">* Nombre Completo o Razon Social</label>
              <input
                id="n_rs-prov"
                type="text"
                value={nombreProveedor}
                onChange={(e) => setNombreProveedor(e.target.value)}
                placeholder="Nombre del proveedor"
                required
              />

              <label htmlFor="rtn-prov">* RTN</label>
              <input
                id="rtn-prov"
                type="text"
                value={rtnProveedor}
                onChange={(e) => setRtnProveedor(e.target.value)}
                placeholder="RTN del proveedor"
                required
              />

              <label htmlFor="n_contacto-prov">* Nombre de Contacto</label>
              <input
                id="n_contacto-prov"
                type="text"
                value={nombreContacto}
                onChange={(e) => setNombreContacto(e.target.value)}
                placeholder="Nombre del contacto"
                required
              />

              <label htmlFor="correo-prov">Correo Electronico</label>
              <input
                id="correo-prov"
                type="email"
                value={correoElectronico}
                onChange={(e) => setCorreoElectronico(e.target.value)}
                placeholder="Proveedor@correo.com"
              />

              {telefonos.map((telefono, index) => (
                <div
                  key={index}
                  style={{ display: "flex", flexDirection: "column", gap: "6px" }}
                >
                  <label htmlFor={`telefono-prov-${index}`}>
                    {index === 0 ? "* Telefono" : `Telefono adicional ${index}`}
                  </label>
                  <input
                    id={`telefono-prov-${index}`}
                    type="text"
                    value={telefono}
                    onChange={(e) => TelefonoRegistro(index, e.target.value)}
                    placeholder={
                      index === 0
                        ? "Telefono del proveedor"
                        : "Otro telefono (opcional)"
                    }
                    required={index === 0}
                  />
                </div>
              ))}

              <label htmlFor="pais-prov">* Pais</label>
              <select
                id="pais-prov"
                value={paisProveedor}
                onChange={(e) => {
                  setPaisProveedor(e.target.value);
                  setDepartamentoProveedor("");
                  setCiudadProveedor("");
                  setColoniaProveedor("");
                }}
                required
              >
                <option value="">Seleccione un pais</option>
                {paisesActivos.map((p) => (
                  <option key={p.Id_Pais} value={p.Id_Pais}>
                    {p.nombre_pais ?? p.nombre}
                  </option>
                ))}
              </select>

              <label htmlFor="depto-prov">* Departamento, Estado o Provincia</label>
              <select
                id="depto-prov"
                value={departamentoProveedor}
                onChange={(e) => {
                  setDepartamentoProveedor(e.target.value);
                  setCiudadProveedor("");
                  setColoniaProveedor("");
                }}
                disabled={!paisProveedor}
                required
              >
                <option value="">
                  {paisProveedor
                    ? "Seleccione un departamento"
                    : "Primero seleccione un pais"}
                </option>
                {departamentosFiltrados.map((d) => (
                  <option key={d.Id_Departamento} value={d.Id_Departamento}>
                    {d.nombre_departamento ?? d.nombre}
                  </option>
                ))}
              </select>

              <label htmlFor="ciudad-prov">* Ciudad</label>
              <select
                id="ciudad-prov"
                value={ciudadProveedor}
                onChange={(e) => {
                  setCiudadProveedor(e.target.value);
                  setColoniaProveedor("");
                }}
                disabled={!departamentoProveedor}
                required
              >
                <option value="">
                  {departamentoProveedor
                    ? "Seleccione una ciudad"
                    : "Primero seleccione un departamento"}
                </option>
                {ciudadesFiltradas.map((c) => (
                  <option key={c.Id_Ciudad} value={c.Id_Ciudad}>
                    {c.nombre_ciudad ?? c.nombre}
                  </option>
                ))}
              </select>

              <label htmlFor="colonia-prov">* Colonia / Direccion</label>
              <select
                id="colonia-prov"
                value={coloniaProveedor}
                onChange={(e) => {
                  setColoniaProveedor(e.target.value);
                }}
                disabled={!ciudadProveedor}
                required
              >
                <option value="">
                  {ciudadProveedor
                    ? "Seleccione una colonia"
                    : "Primero seleccione una ciudad"}
                </option>
                {direccionesFiltradasSelect.map((col) => (
                  <option key={col.Id_Direccion} value={col.Id_Direccion}>
                    {col.colonia}
                  </option>
                ))}
              </select>

              <label htmlFor="calle-prov">Calle</label>
              <input
                id="calle-prov"
                type="text"
                value={calleProveedor}
                onChange={(e) => setCalleProveedor(e.target.value)}
                placeholder="Calle o avenida (opcional)"
              />

              <label htmlFor="ref-prov">* Referencia</label>
              <input
                id="ref-prov"
                type="text"
                value={referenciasProveedor}
                onChange={(e) => setReferenciasProveedor(e.target.value)}
                placeholder="Ej: Frente a plaza comercial"
                required
              />

              <label htmlFor="estado-proveedor">* Estado</label>
              <select
                id="estado-proveedor"
                value={activoProveedor}
                onChange={(e) => setActivoProveedor(Number(e.target.value))}
              >
                <option value={1}>Activo</option>
                <option value={0}>Inactivo</option>
              </select>

              {errorMsg && <p className="admin-error">{errorMsg}</p>}

              <div className="admin-formulario-botones">
                <button
                  type="submit"
                  className="admin-btn-nuevo"
                  disabled={enviando || cargandoEdicion}
                >
                  {enviando
                    ? "Guardando..."
                    : editandoId !== null
                    ? "Actualizar"
                    : "Guardar"}
                </button>

                <button
                  type="button"
                  className="admin-btn-cancelar"
                  onClick={cancelarFormulario}
                >
                  Cancelar
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      <div className="admin-tabla-contenedor">
        <table className="admin-tabla">
          <thead>
            <tr>
              <th>ID</th>
              <th>Nombre / Razon Social</th>
              <th>RTN</th>
              <th>Contacto</th>
              <th>Correo</th>
              <th>Telefonos</th>
              <th>Direccion</th>
              <th>Estado</th>
              <th>Acciones</th>
            </tr>
          </thead>

          <tbody>
            {proveedoresFiltrados.map((prov) => (
              <tr key={prov.Id_Proveedor}>
                <td>{prov.Id_Proveedor}</td>
                <td>{prov.nombre_o_razonSocial}</td>
                <td>{prov.rtn}</td>
                <td>{prov.nombre_contacto}</td>
                <td>{prov.correo || "-"}</td>
                <td>
                  {prov.telefonos && prov.telefonos.length > 0
                    ? prov.telefonos.map((t) => t.telefono).join(", ")
                    : "-"}
                </td>
                <td>{formatearColoniaCalleReferencia(prov.direccion)}</td>
                <td>{prov.estado === 1 ? "Activo" : "Inactivo"}</td>
                <td>
                  <div style={{ display: "flex", gap: "8px" }}>
                    <button
                      type="button"
                      className="admin-btn-editar"
                      onClick={() => iniciarEdicion(prov)}
                    >
                      Editar
                    </button>
                    <button
                      type="button"
                      className="admin-btn-cancelar"
                      disabled={eliminandoId === prov.Id_Proveedor}
                      onClick={() => EliminarProveedor(prov)}
                    >
                      {eliminandoId === prov.Id_Proveedor
                        ? "Eliminando..."
                        : "Eliminar"}
                    </button>
                  </div>
                </td>
              </tr>
            ))}

            {proveedoresFiltrados.length === 0 && (
              <tr>
                <td colSpan={9}>No se encontraron registros.</td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}