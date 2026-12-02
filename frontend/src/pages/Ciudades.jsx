import { useEffect, useState } from "react";
import {
  getCiudades,
  crearCiudad,
  actualizarCiudad,
  eliminarCiudad,
} from "../services/ciudadesService";
import { getPaises } from "../services/paisesService";
import { getDepartamentos } from "../services/departamentosService";

export default function Ciudades() {
  const [nombreCiudad, setNombreCiudad] = useState("");
  const [idPais, setIdPais] = useState("");
  const [idDepartamento, setIdDepartamento] = useState("");
  const [activoCiudad, setActivoCiudad] = useState(1);

  const [paisesActivos, setPaisesActivos] = useState([]);
  const [departamentosActivos, setDepartamentosActivos] = useState([]);

  const [ciudades, setCiudades] = useState([]);
  const [busqueda, setBusqueda] = useState("");
  const [mostrarFormulario, setMostrarFormulario] = useState(false);

  const [editandoId, setEditandoId] = useState(null);
  const [cargandoEdicion, setCargandoEdicion] = useState(false);
  const [eliminandoId, setEliminandoId] = useState(null);

  const [mensaje, setMensaje] = useState("");
  const [errorMsg, setErrorMsg] = useState("");
  const [enviando, setEnviando] = useState(false);

  async function cargarCiudades(esActivo = () => true) {
    try {
      if (esActivo()) {
        setCiudades(await getCiudades());
      }
    } catch (err) {
      if (esActivo()) {
        console.error(err);
      }
    }
  }

  async function cargarCatalogosActivos(esActivo = () => true) {
    try {
      const [listaPaises, listaDepartamentos] = await Promise.all([
        getPaises(true),
        getDepartamentos(true),
      ]);
      if (esActivo()) {
        setPaisesActivos(listaPaises);
        setDepartamentosActivos(listaDepartamentos);
      }
    } catch (err) {
      if (esActivo()) {
        console.error(err);
      }
    }
  }

  useEffect(() => {
    let activo = true;
    cargarCiudades(() => activo);
    cargarCatalogosActivos(() => activo);
    return () => {
      activo = false;
    };
  }, []);

  function limpiarCamposCiudad() {
    setEditandoId(null);
    setNombreCiudad("");
    setIdPais("");
    setIdDepartamento("");
    setActivoCiudad(1);
  }

  async function abrirNuevaCiudad() {
    limpiarCamposCiudad();
    setMensaje("");
    setErrorMsg("");
    await cargarCatalogosActivos();
    setMostrarFormulario(true);
  }

  function cancelarFormulario() {
    limpiarCamposCiudad();
    setErrorMsg("");
    setMostrarFormulario(false);
  }

  function manejarCambioPais(e) {
    setIdPais(e.target.value);
    setIdDepartamento("");
  }

  const departamentosFiltradosPorPais = departamentosActivos.filter(
    (dep) => String(dep.Id_Pais) === String(idPais)
  );

  const guardarCiudad = async (e) => {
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

    const datosCiudad = {
      Id_Departamento: Number(idDepartamento),
      nombre: nombreCiudad.trim(),
      estado: Number(activoCiudad),
    };

    const esEdicion = editandoId !== null;

    setEnviando(true);
    try {
      if (!esEdicion) {
        await crearCiudad(datosCiudad);
      } else {
        await actualizarCiudad(editandoId, datosCiudad);
      }

      limpiarCamposCiudad();
      setMostrarFormulario(false);
      await cargarCiudades();
    } catch (err) {
      setErrorMsg(err.message);
    } finally {
      setEnviando(false);
    }
  };

  async function iniciarEdicion(ciudad) {
    setMensaje("");
    setErrorMsg("");
    setCargandoEdicion(true);
    setMostrarFormulario(true);
    setEditandoId(ciudad.Id_Ciudad);

    await cargarCatalogosActivos();

    const paisIdActual =
      ciudad.departamento?.Id_Pais ?? ciudad.departamento?.pais?.Id_Pais ?? "";

    setNombreCiudad(ciudad.nombre || "");
    setIdPais(paisIdActual ? String(paisIdActual) : "");
    setIdDepartamento(
      ciudad.Id_Departamento ? String(ciudad.Id_Departamento) : ""
    );
    setActivoCiudad(ciudad.estado ?? 1);

    setCargandoEdicion(false);
    window.scrollTo({ top: 0, behavior: "smooth" });
  }

  async function EliminarCiudad(ciudad) {
    const confirmado = window.confirm(
      `¿Seguro que deseas eliminar permanentemente a "${ciudad.nombre}"? Esta accion no se puede deshacer.`
    );
    if (!confirmado) return;

    setMensaje("");
    setErrorMsg("");
    setEliminandoId(ciudad.Id_Ciudad);

    try {
      await eliminarCiudad(ciudad.Id_Ciudad);

      if (editandoId === ciudad.Id_Ciudad) {
        limpiarCamposCiudad();
        setMostrarFormulario(false);
      }

      await cargarCiudades();
    } catch (err) {
      setErrorMsg(err.message);
    } finally {
      setEliminandoId(null);
    }
  }

  const ciudadesFiltradas = ciudades.filter((ciudad) => {
    const texto = busqueda.trim().toLowerCase();
    if (!texto) return true;
    const nombre = (ciudad.nombre || "").toLowerCase();
    const nombreDep = (ciudad.departamento?.nombre || "").toLowerCase();
    const nombrePais = (ciudad.departamento?.pais?.nombre || "").toLowerCase();
    return (
      nombre.includes(texto) ||
      nombreDep.includes(texto) ||
      nombrePais.includes(texto)
    );
  });

  return (
    <div>
      <h2>Ciudades</h2>
      <p>Administra las Ciudades y sus datos</p>

      <div className="admin-buscador">
        <input
          type="text"
          placeholder="Buscar ciudad por nombre, departamento o pais..."
          value={busqueda}
          onChange={(e) => setBusqueda(e.target.value)}
        />
      </div>

      <button
        type="button"
        className="admin-btn-nuevo"
        onClick={abrirNuevaCiudad}
      >
        + Nueva Ciudad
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
            <form className="admin-formulario" onSubmit={guardarCiudad}>
              <h3>
                {cargandoEdicion
                  ? "Cargando ciudad..."
                  : editandoId !== null
                  ? "Editar ciudad"
                  : "Nueva ciudad"}
              </h3>

              <label htmlFor="pais-ciudad">* Pais</label>
              <select
                id="pais-ciudad"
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

              <label htmlFor="departamento-ciudad">* Departamento, Estado o Provincia</label>
              <select
                id="departamento-ciudad"
                value={idDepartamento}
                onChange={(e) => setIdDepartamento(e.target.value)}
                disabled={!idPais}
                required
              >
                <option value="">
                  {idPais ? "Seleccione un departamento" : "Primero seleccione un pais"}
                </option>
                {departamentosFiltradosPorPais.map((dep) => (
                  <option key={dep.Id_Departamento} value={dep.Id_Departamento}>
                    {dep.nombre}
                  </option>
                ))}
              </select>

              <label htmlFor="nombre-ciudad">* Nombre de la Ciudad</label>
              <input
                id="nombre-ciudad"
                type="text"
                value={nombreCiudad}
                onChange={(e) => setNombreCiudad(e.target.value)}
                placeholder="Ej: Tegucigalpa"
                required
              />

              <label htmlFor="estado-ciudad">* Estado</label>
              <select
                id="estado-ciudad"
                value={activoCiudad}
                onChange={(e) => setActivoCiudad(Number(e.target.value))}
                required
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
              <th>Nombre Ciudad</th>
              <th>Departamento</th>
              <th>Pais</th>
              <th>Estado</th>
              <th>Acciones</th>
            </tr>
          </thead>

          <tbody>
            {ciudadesFiltradas.map((ciudad) => (
              <tr key={ciudad.Id_Ciudad}>
                <td>{ciudad.Id_Ciudad}</td>
                <td>{ciudad.nombre}</td>
                <td>{ciudad.departamento?.nombre || ciudad.Id_Departamento}</td>
                <td>{ciudad.departamento?.pais?.nombre || "-"}</td>
                <td>{ciudad.estado === 1 ? "Activo" : "Inactivo"}</td>
                <td>
                  <div style={{ display: "flex", gap: "8px" }}>
                    <button
                      type="button"
                      className="admin-btn-editar"
                      onClick={() => iniciarEdicion(ciudad)}
                    >
                      Editar
                    </button>
                    <button
                      type="button"
                      className="admin-btn-cancelar"
                      disabled={eliminandoId === ciudad.Id_Ciudad}
                      onClick={() => EliminarCiudad(ciudad)}
                    >
                      {eliminandoId === ciudad.Id_Ciudad
                        ? "Eliminando..."
                        : "Eliminar"}
                    </button>
                  </div>
                </td>
              </tr>
            ))}

            {ciudadesFiltradas.length === 0 && (
              <tr>
                <td colSpan={6}>No se encontraron registros.</td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}