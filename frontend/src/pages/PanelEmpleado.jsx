import "./styles/PanelEmpleado.css";

export default function PanelEmpleado({
    usuario,
    sesionCaja,
    onAperturarCaja,
    onArqueoCierre,
    onPuntoVenta,
    onCerrarSesion,
}) {
    const nombreVisible = usuario?.primer_nombre ?? usuario?.codigo_empleado ?? "Empleado";

    return (
        <div className="panel-empleado-page">
            <div className="panel-empleado-container">
                <header className="panel-empleado-header">
                    <div>
                        <h1 className="panel-empleado-titulo">Panel de Empleado</h1>
                        <p className="panel-empleado-subtitulo">Bienvenido, {nombreVisible}</p>
                        <p className="panel-empleado-codigo">
                            Código de empleado: {usuario?.codigo_empleado}
                        </p>
                    </div>

                    <span
                        className={`panel-empleado-badge ${
                            sesionCaja
                                ? "panel-empleado-badge--abierta"
                                : "panel-empleado-badge--cerrada"
                        }`}
                    >
                        {sesionCaja ? "Caja abierta" : "Sin caja abierta"}
                    </span>
                </header>

                {!sesionCaja ? (
                    <section className="panel-empleado-seccion">
                        <h2>Estado de caja</h2>
                        <p>No tienes ninguna caja abierta.</p>
                        <div className="panel-empleado-acciones">
                            <button
                                type="button"
                                className="btn-empleado btn-empleado--primario"
                                onClick={onAperturarCaja}
                            >
                                Aperturar Caja
                            </button>
                        </div>
                    </section>
                ) : (
                    <section className="panel-empleado-seccion">
                        <h2>Caja abierta</h2>
                        <p>Número de caja: {sesionCaja.numero_caja}</p>
                        <p>Ya tienes una sesión de caja activa.</p>
                        <div className="panel-empleado-acciones">
                            <button
                                type="button"
                                className="btn-empleado btn-empleado--primario"
                                onClick={onPuntoVenta}
                            >
                                Punto de Venta
                            </button>
                            <button
                                type="button"
                                className="btn-empleado btn-empleado--secundario"
                                onClick={onArqueoCierre}
                            >
                                Arqueo y cierre de caja
                            </button>
                        </div>
                    </section>
                )}

                <footer className="panel-empleado-footer">
                    <button
                        type="button"
                        className="btn-empleado btn-empleado--peligro"
                        onClick={onCerrarSesion}
                    >
                        Cerrar sesión
                    </button>
                </footer>
            </div>
        </div>
    );
}