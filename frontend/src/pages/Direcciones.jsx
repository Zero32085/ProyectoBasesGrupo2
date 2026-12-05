import { useEffect, useState } from "react";
import {
  getDirecciones,
  crearDireccion,
  actualizarDireccion,
  eliminarDireccion,
} from "../services/direccionesService";
import { getPaises } from "../services/paisesService";
import { getDepartamentos } from "../services/departamentosService";
import { getCiudades } from "../services/ciudadesService";

export default function Direcciones() {
  const [colonia, setColonia] = useState("");
  const [idPais, setIdPais] = useState("");
  const [idDepartamento, setIdDepartamento] = useState("");
  const [idCiudad, setIdCiudad] = useState("");
  const [activoDireccion, setActivoDireccion] = useState(1);

  const [paisesActivos, setPaisesActivos] = useState([]);
  const [departamentosActivos, setDepartamentosActivos] = useState([]);
  const [ciudadesActivas, setCiudadesActivas] = useState([]);

  const [direcciones, setDirecciones] = useState([]);
  const [busqueda, setBusqueda] = useState("");
  const [mostrarFormulario, setMostrarFormulario] = useState(false);

  const [editandoId, setEditandoId] = useState(null);
  const [cargandoEdicion, setCargandoEdicion] = useState(false);
  const [eliminandoId, setEliminandoId] = useState(null);

  const [mensaje, setMensaje] = useState("");
  const [errorMsg, setErrorMsg] = useState("");
  const [enviando, setEnviando] = useState(false);

  async function cargarDirecciones(esActivo = () => true) {
    try {
      if (esActivo()) {
        setDirecciones(await getDirecciones());
      }
    } catch (err) {
      if (esActivo()) {
        console.error(err);
      }
    }
  }

  async function cargarCatalogosActivos(esActivo = () => true) {
    try {
      const [listaPaises, listaDepartamentos, listaCiudades] = await Promise.all([
        getPaises(true),
        getDepartamentos(true),
        getCiudades(true),
      ]);
      if (esActivo()) {
        setPaisesActivos(listaPaises);
        setDepartamentosActivos(listaDepartamentos);
        setCiudadesActivas(listaCiudades);
      }
    } catch (err) {
      if (esActivo()) {
        console.error(err);
      }
    }
  }

  useEffect(() => {
    let activo = true;
    cargarDirecciones(() => activo);
    cargarCatalogosActivos(() => activo);
    return () => {
      activo = false;
    };
  }, []);

  function limpiarCamposDireccion() {
    setEditandoId(null);
    setColonia("");
    setIdPais("");
    setIdDepartamento("");
    setIdCiudad("");
    setActivoDireccion(1);
  }

  async function abrirNuevaDireccion() {
    limpiarCamposDireccion();
    setMensaje("");
    setErrorMsg("");
    await cargarCatalogosActivos();
    setMostrarFormulario(true);
  }

  function cancelarFormulario() {
    limpiarCamposDireccion();
    setErrorMsg("");
    setMostrarFormulario(false);
  }

  function manejarCambioPais(e) {
    setIdPais(e.target.value);
    setIdDepartamento("");
    setIdCiudad("");
  }

  function manejarCambioDepartamento(e) {
    setIdDepartamento(e.target.value);
    setIdCiudad("");
  }

  const departamentosFiltrados = departamentosActivos.filter(
    (dep) => String(dep.Id_Pais) === String(idPais)
  );

  const ciudadesFiltradasPorDep = ciudadesActivas.filter(
    (ciu) => String(ciu.Id_Departamento) === String(idDepartamento)
  );

  const guardarDireccion = async (e) => {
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

    const coloniaLimpia = colonia.trim();

    const datosDireccion = {
      Id_Ciudad: Number(idCiudad),
      colonia: coloniaLimpia,
      calle: null,
      referencia: `Colonia/Barrio: ${coloniaLimpia}`,
      estado: Number(activoDireccion),
    };

    const esEdicion = editandoId !== null;

    setEnviando(true);
    try {
      if (!esEdicion) {
        await crearDireccion(datosDireccion);
      } else {
        await actualizarDireccion(editandoId, datosDireccion);
      }

      limpiarCamposDireccion();
      setMostrarFormulario(false);
      await cargarDirecciones();
    } catch (err) {
      setErrorMsg(err.message);
    } finally {
      setEnviando(false);
    }
  };

  async function iniciarEdicion(direccion) {
    setMensaje("");
    setErrorMsg("");
    setCargandoEdicion(true);
    setMostrarFormulario(true);
    setEditandoId(direccion.Id_Direccion);

    await cargarCatalogosActivos();

    const deptoIdActual =
      direccion.ciudad?.Id_Departamento ??
      direccion.ciudad?.departamento?.Id_Departamento ??
      "";
    const paisIdActual =
      direccion.ciudad?.departamento?.Id_Pais ??
      direccion.ciudad?.departamento?.pais?.Id_Pais ??
      "";

    setIdPais(paisIdActual ? String(paisIdActual) : "");
    setIdDepartamento(deptoIdActual ? String(deptoIdActual) : "");
    setIdCiudad(direccion.Id_Ciudad ? String(direccion.Id_Ciudad) : "");
    setColonia(direccion.colonia || "");
    setActivoDireccion(direccion.estado ?? 1);

    setCargandoEdicion(false);
    window.scrollTo({ top: 0, behavior: "smooth" });
  }

  async function EliminarDireccion(direccion) {
    const confirmado = window.confirm(
      `¿Seguro que deseas eliminar permanentemente "${direccion.colonia}"? Esta accion no se puede deshacer.`
    );
    if (!confirmado) return;

    setMensaje("");
    setErrorMsg("");
    setEliminandoId(direccion.Id_Direccion);

    try {
      await eliminarDireccion(direccion.Id_Direccion);

      if (editandoId === direccion.Id_Direccion) {
        limpiarCamposDireccion();
        setMostrarFormulario(false);
      }

      await cargarDirecciones();
    } catch (err) {
      setErrorMsg(err.message);
    } finally {
      setEliminandoId(null);
    }
  }

  const direccionesFiltradas = direcciones.filter((item) => {
    const texto = busqueda.trim().toLowerCase();
    if (!texto) return true;
    const nombreColonia = (item.colonia || "").toLowerCase();
    const nombreCiudad = (item.ciudad?.nombre || "").toLowerCase();
    const nombreDep = (item.ciudad?.departamento?.nombre || "").toLowerCase();
    const nombrePais = (item.ciudad?.departamento?.pais?.nombre || "").toLowerCase();
    return (
      nombreColonia.includes(texto) ||
      nombreCiudad.includes(texto) ||
      nombreDep.includes(texto) ||
      nombrePais.includes(texto)
    );
  });

  return (
    <div>
      <h2>Direcciones</h2>
      <p>Administra las colonias, barrios o residenciales por ubicacion</p>

      <div className="admin-buscador">
        <input
          type="text"
          placeholder="Buscar colonia o barrio, ciudad, departamento o pais..."
          value={busqueda}
          onChange={(e) => setBusqueda(e.target.value)}
        />
      </div>

      <button
        type="button"
        className="admin-btn-nuevo"
        onClick={abrirNuevaDireccion}
      >
        + Nueva Direccion
      </button>

      {mensaje && <p>{mensaje}</p>}
      {!mostrarFormulario && errorMsg && <p className="admin-error">{errorMsg}</p>}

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
            <form className="admin-formulario" onSubmit={guardarDireccion}>
              <h3>
                {cargandoEdicion
                  ? "Cargando direccion..."
                  : editandoId !== null
                  ? "Editar direccion"
                  : "Nueva direccion"}
              </h3>

              <label htmlFor="pais-direccion">* Pais</label>
              <select
                id="pais-direccion"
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

              <label htmlFor="departamento-direccion">* Departamento, Estado o Provincia</label>
              <select
                id="departamento-direccion"
                value={idDepartamento}
                onChange={manejarCambioDepartamento}
                disabled={!idPais}
                required
              >
                <option value="">
                  {idPais ? "Seleccione un departamento" : "Primero seleccione un pais"}
                </option>
                {departamentosFiltrados.map((dep) => (
                  <option key={dep.Id_Departamento} value={dep.Id_Departamento}>
                    {dep.nombre}
                  </option>
                ))}
              </select>

              <label htmlFor="ciudad-direccion">* Ciudad</label>
              <select
                id="ciudad-direccion"
                value={idCiudad}
                onChange={(e) => setIdCiudad(e.target.value)}
                disabled={!idDepartamento}
                required
              >
                <option value="">
                  {idDepartamento ? "Seleccione una ciudad" : "Primero seleccione un departamento"}
                </option>
                {ciudadesFiltradasPorDep.map((ciu) => (
                  <option key={ciu.Id_Ciudad} value={ciu.Id_Ciudad}>
                    {ciu.nombre}
                  </option>
                ))}
              </select>

              <label htmlFor="colonia-direccion">* Nombre de Colonia, Barrio o Residencial</label>
              <input
                id="colonia-direccion"
                type="text"
                value={colonia}
                onChange={(e) => setColonia(e.target.value)}
                placeholder="Ej: Colonia Miraflores, Residencial Las Uvas"
                required
              />

              <label htmlFor="estado-direccion">* Estado</label>
              <select
                id="estado-direccion"
                value={activoDireccion}
                onChange={(e) => setActivoDireccion(Number(e.target.value))}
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
              <th>Colonia / Barrio / Residencial</th>
              <th>Ciudad</th>
              <th>Departamento</th>
              <th>Pais</th>
              <th>Estado</th>
              <th>Acciones</th>
            </tr>
          </thead>

          <tbody>
            {direccionesFiltradas.map((item) => (
              <tr key={item.Id_Direccion}>
                <td>{item.Id_Direccion}</td>
                <td>{item.colonia}</td>
                <td>{item.ciudad?.nombre || item.Id_Ciudad}</td>
                <td>{item.ciudad?.departamento?.nombre || "-"}</td>
                <td>{item.ciudad?.departamento?.pais?.nombre || "-"}</td>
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
                      disabled={eliminandoId === item.Id_Direccion}
                      onClick={() => EliminarDireccion(item)}
                    >
                      {eliminandoId === item.Id_Direccion ? "Eliminando..." : "Eliminar"}
                    </button>
                  </div>
                </td>
              </tr>
            ))}

            {direccionesFiltradas.length === 0 && (
              <tr>
                <td colSpan={7}>No se encontraron registros.</td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}