import { useEffect, useState } from "react";
import {
  getDepartamentos,
  crearDepartamento,
  actualizarDepartamento,
  eliminarDepartamento,
} from "../services/departamentosService";
import { getPaises } from "../services/paisesService";

export default function Departamentos() {
  const [nombreDepartamento, setNombreDepartamento] = useState("");
  const [idPais, setIdPais] = useState("");
  const [activoDepartamento, setActivoDepartamento] = useState(1);

  const [paisesActivos, setPaisesActivos] = useState([]);

  const [departamentos, setDepartamentos] = useState([]);
  const [busqueda, setBusqueda] = useState("");
  const [mostrarFormulario, setMostrarFormulario] = useState(false);

  const [editandoId, setEditandoId] = useState(null);
  const [cargandoEdicion, setCargandoEdicion] = useState(false);
  const [eliminandoId, setEliminandoId] = useState(null);

  const [mensaje, setMensaje] = useState("");
  const [errorMsg, setErrorMsg] = useState("");
  const [enviando, setEnviando] = useState(false);

  async function cargarDepartamentos(esActivo = () => true) {
    try {
      if (esActivo()) {
        setDepartamentos(await getDepartamentos());
      }
    } catch (err) {
      if (esActivo()) {
        console.error(err);
      }
    }
  }

  async function cargarPaisesActivos(esActivo = () => true) {
    try {
      if (esActivo()) {
        setPaisesActivos(await getPaises(true));
      }
    } catch (err) {
      if (esActivo()) {
        console.error(err);
      }
    }
  }

  useEffect(() => {
    let activo = true;
    cargarDepartamentos(() => activo);
    cargarPaisesActivos(() => activo);
    return () => {
      activo = false;
    };
  }, []);

  function limpiarCamposDepartamento() {
    setEditandoId(null);
    setNombreDepartamento("");
    setIdPais("");
    setActivoDepartamento(1);
  }

  async function abrirNuevoDepartamento() {
    limpiarCamposDepartamento();
    setMensaje("");
    setErrorMsg("");
    await cargarPaisesActivos();
    setMostrarFormulario(true);
  }

  function cancelarFormulario() {
    limpiarCamposDepartamento();
    setErrorMsg("");
    setMostrarFormulario(false);
  }

  const guardarDepartamento = async (e) => {
    e.preventDefault();
    setMensaje("");
    setErrorMsg("");

    if (!idPais) {
      setErrorMsg("Debe seleccionar un pais");
      return;
    }

    const datosDepartamento = {
      Id_Pais: Number(idPais),
      nombre: nombreDepartamento.trim(),
      estado: Number(activoDepartamento),
    };

    const esEdicion = editandoId !== null;

    setEnviando(true);
    try {
      if (!esEdicion) {
        await crearDepartamento(datosDepartamento);
      } else {
        await actualizarDepartamento(editandoId, datosDepartamento);
      }

      limpiarCamposDepartamento();
      setMostrarFormulario(false);
      await cargarDepartamentos();
    } catch (err) {
      setErrorMsg(err.message);
    } finally {
      setEnviando(false);
    }
  };

  async function iniciarEdicion(departamento) {
    setMensaje("");
    setErrorMsg("");
    setCargandoEdicion(true);
    setMostrarFormulario(true);
    setEditandoId(departamento.Id_Departamento);

    await cargarPaisesActivos();

    setNombreDepartamento(departamento.nombre || "");
    setIdPais(departamento.Id_Pais ? String(departamento.Id_Pais) : "");
    setActivoDepartamento(departamento.estado ?? 1);

    setCargandoEdicion(false);
    window.scrollTo({ top: 0, behavior: "smooth" });
  }

  async function EliminarDepartamento(departamento) {
    const confirmado = window.confirm(
      `¿Seguro que deseas eliminar permanentemente a "${departamento.nombre}"? Esta accion no se puede deshacer.`
    );
    if (!confirmado) return;

    setMensaje("");
    setErrorMsg("");
    setEliminandoId(departamento.Id_Departamento);

    try {
      await eliminarDepartamento(departamento.Id_Departamento);

      if (editandoId === departamento.Id_Departamento) {
        limpiarCamposDepartamento();
        setMostrarFormulario(false);
      }

      await cargarDepartamentos();
    } catch (err) {
      setErrorMsg(err.message);
    } finally {
      setEliminandoId(null);
    }
  }

  const departamentosFiltrados = departamentos.filter((dep) => {
    const texto = busqueda.trim().toLowerCase();
    if (!texto) return true;
    const nombre = (dep.nombre || "").toLowerCase();
    const nombrePais = (dep.pais?.nombre || "").toLowerCase();
    return nombre.includes(texto) || nombrePais.includes(texto);
  });

  return (
    <div>
      <h2>Departamentos</h2>
      <p>Administra los Departamentos y sus datos</p>

      <div className="admin-buscador">
        <input
          type="text"
          placeholder="Buscar departamento por nombre o pais..."
          value={busqueda}
          onChange={(e) => setBusqueda(e.target.value)}
        />
      </div>

      <button
        type="button"
        className="admin-btn-nuevo"
        onClick={abrirNuevoDepartamento}
      >
        + Nuevo Departamento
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
            <form className="admin-formulario" onSubmit={guardarDepartamento}>
              <h3>
                {cargandoEdicion
                  ? "Cargando departamento..."
                  : editandoId !== null
                  ? "Editar departamento"
                  : "Nuevo departamento"}
              </h3>

              <label htmlFor="pais-departamento">* Pais</label>
              <select
                id="pais-departamento"
                value={idPais}
                onChange={(e) => setIdPais(e.target.value)}
                required
              >
                <option value="">Seleccione un pais</option>
                {paisesActivos.map((pais) => (
                  <option key={pais.Id_Pais} value={pais.Id_Pais}>
                    {pais.nombre} ({pais.codigo_iso})
                  </option>
                ))}
              </select>

              <label htmlFor="nombre-departamento">* Nombre del Departamento, Estado o Provincia</label>
              <input
                id="nombre-departamento"
                type="text"
                value={nombreDepartamento}
                onChange={(e) => setNombreDepartamento(e.target.value)}
                placeholder="Ej: Francisco Morazan"
                required
              />

              <label htmlFor="estado-departamento">* Estado</label>
              <select
                id="estado-departamento"
                value={activoDepartamento}
                onChange={(e) => setActivoDepartamento(Number(e.target.value))}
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
              <th>Nombre Departamento</th>
              <th>Pais</th>
              <th>Estado</th>
              <th>Acciones</th>
            </tr>
          </thead>

          <tbody>
            {departamentosFiltrados.map((dep) => (
              <tr key={dep.Id_Departamento}>
                <td>{dep.Id_Departamento}</td>
                <td>{dep.nombre}</td>
                <td>{dep.pais?.nombre || dep.Id_Pais}</td>
                <td>{dep.estado === 1 ? "Activo" : "Inactivo"}</td>
                <td>
                  <div style={{ display: "flex", gap: "8px" }}>
                    <button
                      type="button"
                      className="admin-btn-editar"
                      onClick={() => iniciarEdicion(dep)}
                    >
                      Editar
                    </button>
                    <button
                      type="button"
                      className="admin-btn-cancelar"
                      disabled={eliminandoId === dep.Id_Departamento}
                      onClick={() => EliminarDepartamento(dep)}
                    >
                      {eliminandoId === dep.Id_Departamento
                        ? "Eliminando..."
                        : "Eliminar"}
                    </button>
                  </div>
                </td>
              </tr>
            ))}

            {departamentosFiltrados.length === 0 && (
              <tr>
                <td colSpan={5}>No se encontraron registros.</td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}