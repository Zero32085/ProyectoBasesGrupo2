import { useEffect, useRef, useState } from "react";
import "./styles/SelectorCategorias.css";

export default function SelectorSucursales({
    sucursales,
    idSucursalActiva,
    onSeleccionar
}) {
    const [abierto, setAbierto] = useState(false);
    const contenedorRef = useRef(null);

    const sucursalSeleccionada = sucursales.find(
        (suc) => String(suc.Id_Sucursal ?? suc.id_sucursal) === String(idSucursalActiva)
    );

    useEffect(() => {
        const manejarClickFuera = (e) => {
            if (contenedorRef.current && !contenedorRef.current.contains(e.target)) {
                setAbierto(false);
            }
        };

        const manejarEscape = (e) => {
            if (e.key === "Escape") setAbierto(false);
        };

        document.addEventListener("mousedown", manejarClickFuera);
        document.addEventListener("keydown", manejarEscape);

        return () => {
            document.removeEventListener("mousedown", manejarClickFuera);
            document.removeEventListener("keydown", manejarEscape);
        };
    }, []);

    const elegirSucursal = (idSucursal) => {
        onSeleccionar(String(idSucursal));
        setAbierto(false);
    };

    return (
        <div className="selector-categorias-bar" ref={contenedorRef}>
            <div className="dropdown-categorias">
                <button
                    type="button"
                    className="dropdown-trigger"
                    aria-expanded={abierto}
                    onClick={() => setAbierto((prev) => !prev)}
                >
                    <span className="dropdown-etiqueta">Sucursal:</span>

                    <strong className="dropdown-valor">
                        {sucursalSeleccionada?.nombre_sucursal || "Seleccionar"}
                    </strong>

                    <span className={`dropdown-flecha ${abierto ? "rotada" : ""}`}>
                        ▾
                    </span>
                </button>

                {abierto && (
                    <ul className="dropdown-menu-lista" role="listbox">
                        {sucursales.map((suc) => {
                            const id = suc.Id_Sucursal ?? suc.id_sucursal;
                            const activa = String(id) === String(idSucursalActiva);

                            return (
                                <li key={id}>
                                    <button
                                        type="button"
                                        role="option"
                                        aria-selected={activa}
                                        className={`dropdown-opcion ${activa ? "activa" : ""}`}
                                        onClick={() => elegirSucursal(id)}
                                    >
                                        <span>{suc.nombre_sucursal}</span>
                                        {activa && <span className="opcion-check">✓</span>}
                                    </button>
                                </li>
                            );
                        })}
                    </ul>
                )}
            </div>
        </div>
    );
}