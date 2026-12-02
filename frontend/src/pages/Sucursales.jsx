import { useEffect, useState } from "react";
import {
  getSucursales,
  crearSucursal,
  actualizarSucursal,
  eliminarSucursal,
} from "../services/sucursalesService";
import { getDirecciones } from "../services/direccionesService";
import { getPaises } from "../services/paisesService";
import { getDepartamentos } from "../services/departamentosService";
import { getCiudades } from "../services/ciudadesService";

export default function Sucursales() {
  const [nombreSucursal, setNombreSucursal] = useState("");
  const [telefono, setTelefono] = useState("");
  const [calle, setCalle] = useState("");
  const [referencia, setReferencia] = useState("");
  const [estado, setEstado] = useState(1);

  const [idPais, setIdPais] = useState("");
  const [idDepartamento, setIdDepartamento] = useState("");
  const [idCiudad, setIdCiudad] = useState("");
  const [idDireccion, setIdDireccion] = useState("");

  const [paisesActivos, setPaisesActivos] = useState([]);
  const [departamentosActivos, setDepartamentosActivos] = useState([]);
  const [ciudadesActivas, setCiudadesActivas] = useState([]);
  const [direccionesCatalogo, setDireccionesCatalogo] = useState([]);

  const [sucursales, setSucursales] = useState([]);
  const [busqueda, setBusqueda] = useState("");
  const [mostrarFormulario, setMostrarFormulario] = useState(false);

  const [editandoId, setEditandoId] = useState(null);
  const [cargandoEdicion, setCargandoEdicion] = useState(false);
  const [eliminandoId, setEliminandoId] = useState(null);

  const [mensaje, setMensaje] = useState("");
  const [errorMsg, setErrorMsg] = useState("");
  const [enviando, setEnviando] = useState(false);

  async function cargarSucursales(esActivo = () => true) {
    try {
      if (esActivo()) {
        setSucursales(await getSucursales());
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
    cargarSucursales(() => activo);
    cargarCatalogosActivos(() => activo);
    return () => {
      activo = false;
    };
  }, []);

  function limpiarCamposSucursal() {
    setEditandoId(null);
    setNombreSucursal("");
    setTelefono("");
    setCalle("");
    setReferencia("");
    setEstado(1);
    setIdPais("");
    setIdDepartamento("");
    setIdCiudad("");
    setIdDireccion("");
  }

  async function abrirNuevaSucursal() {
    limpiarCamposSucursal();
    setMensaje("");
    setErrorMsg("");
    await cargarCatalogosActivos();
    setMostrarFormulario(true);
  }

  function cancelarFormulario() {
    limpiarCamposSucursal();
    setErrorMsg("");
    setMostrarFormulario(false);
  }

  function manejarCambioPais(e) {
    setIdPais(e.target.value);
    setIdDepartamento("");
    setIdCiudad("");
    setIdDireccion("");
    setCalle("");
    setReferencia("");
  }

  function manejarCambioDepartamento(e) {
    setIdDepartamento(e.target.value);
    setIdCiudad("");
    setIdDireccion("");
    setCalle("");
    setReferencia("");
  }

  function manejarCambioCiudad(e) {
    setIdCiudad(e.target.value);
    setIdDireccion("");
    setCalle("");
    setReferencia("");
  }

  function manejarCambioDireccion(e) {
    setIdDireccion(e.target.value);
  }

  const departamentosFiltrados = departamentosActivos.filter(
    (dep) => String(dep.Id_Pais) === String(idPais)
  );

  const ciudadesFiltradas = ciudadesActivas.filter(
    (ciu) => String(ciu.Id_Departamento) === String(idDepartamento)
  );

  const direccionesFiltradasSelect = direccionesCatalogo.filter(
    (dir) => String(dir.Id_Ciudad) === String(idCiudad)
  );

  const guardarSucursal = async (e) => {
    e.preventDefault();
    setMensaje("");
    setErrorMsg("");

    if (!idPais) {
      setErrorMsg("Debe seleccionar un pais");
      return;
    }

    if (!idDepartamento) {
      setErrorMsg("Debe seleccionar un departamento");
      return;
    }

    if (!idCiudad) {
      setErrorMsg("Debe seleccionar una ciudad");
      return;
    }

    if (!idDireccion) {
      setErrorMsg("Debe seleccionar una direccion");
      return;
    }

    const nombreLimpio = nombreSucursal.trim();
    const calleLimpia = calle.trim();
    const referenciaLimpia = referencia.trim();

    const datosSucursal = {
      Id_Direccion: Number(idDireccion),
      nombre_sucursal: nombreLimpio,
      telefono: telefono.trim(),
      calle: calleLimpia ? calleLimpia : null,
      referencia:
        referenciaLimpia || `Sucursal ${nombreLimpio}`,
      estado: Number(estado),
    };

    const esEdicion = editandoId !== null;

    setEnviando(true);
    try {
      if (!esEdicion) {
        await crearSucursal(datosSucursal);
      } else {
        await actualizarSucursal(editandoId, datosSucursal);
      }

      limpiarCamposSucursal();
      setMostrarFormulario(false);
      await cargarSucursales();
      await cargarCatalogosActivos();
    } catch (err) {
      setErrorMsg(err.message);
    } finally {
      setEnviando(false);
    }
  };

  async function iniciarEdicion(sucursal) {
    setMensaje("");
    setErrorMsg("");
    setCargandoEdicion(true);
    setMostrarFormulario(true);
    setEditandoId(sucursal.Id_Sucursal);

    await cargarCatalogosActivos();

    const dirActual = sucursal.direccion;
    const ciudadIdActual =
      dirActual?.Id_Ciudad ?? dirActual?.ciudad?.Id_Ciudad ?? "";
    const deptoIdActual =
      dirActual?.ciudad?.Id_Departamento ??
      dirActual?.ciudad?.departamento?.Id_Departamento ??
      "";
    const paisIdActual =
      dirActual?.ciudad?.departamento?.Id_Pais ??
      dirActual?.ciudad?.departamento?.pais?.Id_Pais ??
      "";

    setIdPais(paisIdActual ? String(paisIdActual) : "");
    setIdDepartamento(deptoIdActual ? String(deptoIdActual) : "");
    setIdCiudad(ciudadIdActual ? String(ciudadIdActual) : "");
    setIdDireccion(
      sucursal.Id_Direccion ? String(sucursal.Id_Direccion) : ""
    );
    setNombreSucursal(sucursal.nombre_sucursal || "");
    setTelefono(sucursal.telefono || "");
    setCalle(dirActual?.calle || "");
    setReferencia(dirActual?.referencia || "");
    setEstado(sucursal.estado ?? 1);

    setCargandoEdicion(false);
  }

  async function EliminarSucursal(sucursal) {
    const confirmado = window.confirm(
      `¿Seguro que deseas eliminar permanentemente "${sucursal.nombre_sucursal}"? Esta accion no se puede deshacer.`
    );
    if (!confirmado) return;

    setMensaje("");
    setErrorMsg("");
    setEliminandoId(sucursal.Id_Sucursal);

    try {
      await eliminarSucursal(sucursal.Id_Sucursal);

      if (editandoId === sucursal.Id_Sucursal) {
        limpiarCamposSucursal();
        setMostrarFormulario(false);
      }

      await cargarSucursales();
    } catch (err) {
      setErrorMsg(err.message);
    } finally {
      setEliminandoId(null);
    }
  }

  const sucursalesFiltradas = sucursales.filter((item) => {
    const texto = busqueda.trim().toLowerCase();
    if (!texto) return true;
    const nombreSuc = (item.nombre_sucursal || "").toLowerCase();
    const telSuc = (item.telefono || "").toLowerCase();
    const colDir = (item.direccion?.colonia || "").toLowerCase();
    const calleDir = (item.direccion?.calle || "").toLowerCase();
    const refDir = (item.direccion?.referencia || "").toLowerCase();
    const ciuDir = (item.direccion?.ciudad?.nombre || "").toLowerCase();
    const depDir = (
      item.direccion?.ciudad?.departamento?.nombre || ""
    ).toLowerCase();
    const paisDir = (
      item.direccion?.ciudad?.departamento?.pais?.nombre || ""
    ).toLowerCase();
    return (
      nombreSuc.includes(texto) ||
      telSuc.includes(texto) ||
      colDir.includes(texto) ||
      calleDir.includes(texto) ||
      refDir.includes(texto) ||
      ciuDir.includes(texto) ||
      depDir.includes(texto) ||
      paisDir.includes(texto)
    );
  });

  return (
    <div>
      <h2>Sucursales</h2>
      <p>Administra las sucursales y su ubicacion</p>

      <div className="admin-buscador">
        <input
          type="text"
          placeholder="Buscar sucursal, telefono, direccion, calle, referencia o pais..."
          value={busqueda}
          onChange={(e) => setBusqueda(e.target.value)}
        />
      </div>

      <button
        type="button"
        className="admin-btn-nuevo"
        onClick={abrirNuevaSucursal}
      >
        + Nueva Sucursal
      </button>

      {mensaje && <p>{mensaje}</p>}
      {!mostrarFormulario && errorMsg && (
        <p className="admin-error">{errorMsg}</p>
      )}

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
            <form className="admin-formulario" onSubmit={guardarSucursal}>
              <h3>
                {cargandoEdicion
                  ? "Cargando sucursal..."
                  : editandoId !== null
                  ? "Editar sucursal"
                  : "Nueva sucursal"}
              </h3>

              <label htmlFor="nombre-sucursal">* Nombre de sucursal</label>
              <input
                id="nombre-sucursal"
                type="text"
                maxLength={50}
                value={nombreSucursal}
                onChange={(e) => setNombreSucursal(e.target.value)}
                placeholder="Ej: Sucursal Centro"
                required
              />

              <label htmlFor="telefono-sucursal">* Telefono</label>
              <input
                id="telefono-sucursal"
                type="text"
                maxLength={20}
                value={telefono}
                onChange={(e) => setTelefono(e.target.value)}
                placeholder="Ej: 2232-0000"
                required
              />

              <label htmlFor="pais-sucursal">* Pais</label>
              <select
                id="pais-sucursal"
                value={idPais}
                onChange={manejarCambioPais}
                required
              >
                <option value="">Seleccione un pais</option>
                {paisesActivos.map((pais) => (
                  <option key={pais.Id_Pais} value={pais.Id_Pais}>
                    {pais.nombre} ({pais.codigo_iso})
                  </option>
                ))}
              </select>

              <label htmlFor="departamento-sucursal">* Departamento, Estado o Provincia</label>
              <select
                id="departamento-sucursal"
                value={idDepartamento}
                onChange={manejarCambioDepartamento}
                disabled={!idPais}
                required
              >
                <option value="">
                  {idPais
                    ? "Seleccione un departamento"
                    : "Primero seleccione un pais"}
                </option>
                {departamentosFiltrados.map((dep) => (
                  <option key={dep.Id_Departamento} value={dep.Id_Departamento}>
                    {dep.nombre}
                  </option>
                ))}
              </select>

              <label htmlFor="ciudad-sucursal">* Ciudad</label>
              <select
                id="ciudad-sucursal"
                value={idCiudad}
                onChange={manejarCambioCiudad}
                disabled={!idDepartamento}
                required
              >
                <option value="">
                  {idDepartamento
                    ? "Seleccione una ciudad"
                    : "Primero seleccione un departamento"}
                </option>
                {ciudadesFiltradas.map((ciu) => (
                  <option key={ciu.Id_Ciudad} value={ciu.Id_Ciudad}>
                    {ciu.nombre}
                  </option>
                ))}
              </select>

              <label htmlFor="direccion-sucursal">* Direccion (Colonia / Barrio)</label>
              <select
                id="direccion-sucursal"
                value={idDireccion}
                onChange={manejarCambioDireccion}
                disabled={!idCiudad}
                required
              >
                <option value="">
                  {idCiudad
                    ? "Seleccione una direccion"
                    : "Primero seleccione una ciudad"}
                </option>
                {direccionesFiltradasSelect.map((dir) => (
                  <option key={dir.Id_Direccion} value={dir.Id_Direccion}>
                    {dir.colonia}
                  </option>
                ))}
              </select>

              <label htmlFor="calle-sucursal">Calle</label>
              <input
                id="calle-sucursal"
                type="text"
                maxLength={50}
                value={calle}
                onChange={(e) => setCalle(e.target.value)}
                placeholder="Ej: Calle 5"
              />

              <label htmlFor="referencia-sucursal">* Referencia</label>
              <input
                id="referencia-sucursal"
                type="text"
                maxLength={200}
                value={referencia}
                onChange={(e) => setReferencia(e.target.value)}
                placeholder="Ej: Frente a plaza comercial"
                required
              />

              <label htmlFor="estado-sucursal">* Estado</label>
              <select
                id="estado-sucursal"
                value={estado}
                onChange={(e) => setEstado(Number(e.target.value))}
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
              <th>Nombre</th>
              <th>Telefono</th>
              <th>Direccion</th>
              <th>Calle</th>
              <th>Referencia</th>
              <th>Ciudad</th>
              <th>Departamento</th>
              <th>Pais</th>
              <th>Estado</th>
              <th>Acciones</th>
            </tr>
          </thead>

          <tbody>
            {sucursalesFiltradas.map((item) => (
              <tr key={item.Id_Sucursal}>
                <td>{item.Id_Sucursal}</td>
                <td>{item.nombre_sucursal}</td>
                <td>{item.telefono}</td>
                <td>{item.direccion?.colonia || item.Id_Direccion}</td>
                <td>{item.direccion?.calle || "-"}</td>
                <td>{item.direccion?.referencia || "-"}</td>
                <td>{item.direccion?.ciudad?.nombre || "-"}</td>
                <td>{item.direccion?.ciudad?.departamento?.nombre || "-"}</td>
                <td>
                  {item.direccion?.ciudad?.departamento?.pais?.nombre || "-"}
                </td>
                <td>{item.estado === 1 ? "Activo" : "Inactivo"}</td>
                <td>
                  <div style={{ display: "flex", gap: "8px" }}>
                    <button
                      type="button"
                      className="admin-btn-editar"
                      onClick={() => iniciarEdicion(item)}
                    >
                      Editar
                    </button>
                    <button
                      type="button"
                      className="admin-btn-cancelar"
                      disabled={eliminandoId === item.Id_Sucursal}
                      onClick={() => EliminarSucursal(item)}
                    >
                      {eliminandoId === item.Id_Sucursal
                        ? "Eliminando..."
                        : "Eliminar"}
                    </button>
                  </div>
                </td>
              </tr>
            ))}

            {sucursalesFiltradas.length === 0 && (
              <tr>
                <td colSpan={11}>No se encontraron registros.</td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}