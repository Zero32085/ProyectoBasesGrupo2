import { useEffect, useState } from "react";
import {
  getPaises,
  crearPais,
  actualizarPais,
  eliminarPais,
} from "../services/paisesService";

export default function Paises() {
  const [nombrePais, setNombrePais] = useState("");
  const [codigoIso, setCodigoIso] = useState("");
  const [monedaPais, setMonedaPais] = useState("");
  const [activoPais, setActivoPais] = useState(1);

  const [paises, setPaises] = useState([]);
  const [busqueda, setBusqueda] = useState("");
  const [mostrarFormulario, setMostrarFormulario] = useState(false);

  const [editandoId, setEditandoId] = useState(null);
  const [cargandoEdicion, setCargandoEdicion] = useState(false);
  const [eliminandoId, setEliminandoId] = useState(null);

  const [mensaje, setMensaje] = useState("");
  const [errorMsg, setErrorMsg] = useState("");
  const [enviando, setEnviando] = useState(false);

  async function cargarPaises(esActivo = () => true) {
    try {
      if (esActivo()) {
        setPaises(await getPaises());
      }
    } catch (err) {
      if (esActivo()) {
        console.error(err);
      }
    }
  }

  useEffect(() => {
    let activo = true;
    cargarPaises(() => activo);
    return () => {
      activo = false;
    };
  }, []);

  function limpiarCamposPaises() {
    setEditandoId(null);
    setNombrePais("");
    setCodigoIso("");
    setMonedaPais("");
    setActivoPais(1);
  }

  function abrirNuevoPais() {
    limpiarCamposPaises();
    setMensaje("");
    setErrorMsg("");
    setMostrarFormulario(true);
  }

  function cancelarFormulario() {
    limpiarCamposPaises();
    setErrorMsg("");
    setMostrarFormulario(false);
  }

  const guardarPais = async (e) => {
    e.preventDefault();
    setMensaje("");
    setErrorMsg("");

    if (codigoIso.length !== 2) {
      setErrorMsg("Debe ingresar un codigo Iso de exactamente 2 caracteres");
      return;
    }

    const datosPais = {
      nombre: nombrePais.trim(),
      codigo_iso: codigoIso.trim().toUpperCase(),
      moneda: monedaPais.trim(),
      estado: Number(activoPais),
    };

    const esEdicion = editandoId !== null;

    setEnviando(true);
    try {
      if (!esEdicion) {
        await crearPais(datosPais);
      } else {
        await actualizarPais(editandoId, datosPais);
      }

      limpiarCamposPaises();
      setMostrarFormulario(false);
      await cargarPaises();
    } catch (err) {
      setErrorMsg(err.message);
    } finally {
      setEnviando(false);
    }
  };

  async function iniciarEdicion(pais) {
    setMensaje("");
    setErrorMsg("");
    setCargandoEdicion(true);
    setMostrarFormulario(true);
    setEditandoId(pais.Id_Pais);

    setNombrePais(pais.nombre || "");
    setCodigoIso(pais.codigo_iso || "");
    setMonedaPais(pais.moneda || "");
    setActivoPais(pais.estado ?? 1);

    setCargandoEdicion(false);
    window.scrollTo({ top: 0, behavior: "smooth" });
  }

  async function EliminarPais(pais) {
    const confirmado = window.confirm(
      `¿Seguro que deseas eliminar permanentemente a "${pais.nombre}" (Codigo ISO: ${pais.codigo_iso})? Esta accion no se puede deshacer.`
    );
    if (!confirmado) return;

    setMensaje("");
    setErrorMsg("");
    setEliminandoId(pais.Id_Pais);

    try {
      await eliminarPais(pais.Id_Pais);

      if (editandoId === pais.Id_Pais) {
        limpiarCamposPaises();
        setMostrarFormulario(false);
      }

      await cargarPaises();
    } catch (err) {
      setErrorMsg(err.message);
    } finally {
      setEliminandoId(null);
    }
  }

  const paisesFiltrados = paises.filter((pais) => {
    const texto = busqueda.trim().toLowerCase();
    if (!texto) return true;
    const nombre = (pais.nombre || "").toLowerCase();
    const codigo_Iso = (pais.codigo_iso || "").toLowerCase();
    const moneda = (pais.moneda || "").toLowerCase();
    return nombre.includes(texto) || codigo_Iso.includes(texto) || moneda.includes(texto);
  });

  return (
    <div>
      <h2>Paises</h2>
      <p>Administra los Paises y sus datos</p>

      <div className="admin-buscador">
        <input
          type="text"
          placeholder="Buscar pais por nombre, Codigo Iso o moneda..."
          value={busqueda}
          onChange={(e) => setBusqueda(e.target.value)}
        />
      </div>

      <button
        type="button"
        className="admin-btn-nuevo"
        onClick={abrirNuevoPais}
      >
        + Nuevo Pais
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
            <form className="admin-formulario" onSubmit={guardarPais}>
              <h3>
                {cargandoEdicion
                  ? "Cargando pais..."
                  : editandoId !== null
                  ? "Editar pais"
                  : "Nuevo pais"}
              </h3>

              <label htmlFor="nombre-pais">* Nombre del Pais</label>
              <input
                id="nombre-pais"
                type="text"
                value={nombrePais}
                onChange={(e) => setNombrePais(e.target.value)}
                placeholder="Ej: Honduras"
                required
              />

              <label htmlFor="codigoIso-pais">* Codigo ISO</label>
              <input
                id="codigoIso-pais"
                type="text"
                value={codigoIso}
                onChange={(e) => setCodigoIso(e.target.value)}
                placeholder="Ej: HN"
                required
              />

              <label htmlFor="moneda-pais">* Moneda</label>
              <input
                id="moneda-pais"
                type="text"
                value={monedaPais}
                onChange={(e) => setMonedaPais(e.target.value)}
                placeholder="Ej: Lempira"
                required
              />

              <label htmlFor="estado-pais">* Estado</label>
              <select
                id="estado-pais"
                value={activoPais}
                onChange={(e) => setActivoPais(Number(e.target.value))}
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
              <th>Nombre Pais</th>
              <th>Codigo ISO</th>
              <th>Moneda</th>
              <th>Estado</th>
              <th>Acciones</th>
            </tr>
          </thead>

          <tbody>
            {paisesFiltrados.map((pais) => (
              <tr key={pais.Id_Pais}>
                <td>{pais.Id_Pais}</td>
                <td>{pais.nombre}</td>
                <td>{pais.codigo_iso}</td>
                <td>{pais.moneda}</td>
                <td>{pais.estado === 1 ? "Activo" : "Inactivo"}</td>
                <td>
                  <div style={{ display: "flex", gap: "8px" }}>
                    <button
                      type="button"
                      className="admin-btn-editar"
                      onClick={() => iniciarEdicion(pais)}
                    >
                      Editar
                    </button>
                    <button
                      type="button"
                      className="admin-btn-cancelar"
                      disabled={eliminandoId === pais.Id_Pais}
                      onClick={() => EliminarPais(pais)}
                    >
                      {eliminandoId === pais.Id_Pais ? "Eliminando..." : "Eliminar"}
                    </button>
                  </div>
                </td>
              </tr>
            ))}

            {paisesFiltrados.length === 0 && (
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