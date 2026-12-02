import {useState} from "react";
import Productos from "./Productos";
import Inventario from "./Inventario";
import Categorias from "./Categorias";
import "./styles/PanelAdmin.css";
import logo from "../assets/Logo_blanco.png";

export default function PanelAdmin({onCerrarSesion}){

    const [pagina, setPagina] = useState("inicio");

    return(
        <div className="admin-panel">

            <aside className="admin-menu">
                <img
                    src={logo}
                    alt="Valora"
                    classname="admin-logo"
                />
                <p>Administrador</p>

                <nav>
                    <button onClick={() => setPagina("inicio")}>
                        Inicio
                    </button>

                    <button onClick={() => setPagina("productos")}>
                        Productos
                    </button>

                    <button onClick={() => setPagina("inventario")}>
                        Inventario
                    </button>

                    <button onClick={() => setPagina("categorias")}>
                        Categorías
                    </button>

                    <button onClick={() => setPagina("categorias")}>
                        Marcas
                    </button>

                    <button onClick={() => setPagina("categorias")}>
                        Ofertas
                    </button>

                    <button onClick={() => setPagina("categorias")}>
                        Productos con Oferta
                    </button>
                </nav>

                <button className="admin-salir" onClick={onCerrarSesion}>
                    Cerrar sesión
                </button>
            </aside>

            <main className="admin-contenido">

                {pagina === "inicio" && (
                    <>
                        <h2>Panel administrativo</h2>
                        <p>Bienvenido al sistema de Valora</p>

                        <div className="admin-tarjetas">

                            <button className="admin-tarjeta"
                                onClick={() => setPagina("productos")}>
                                <h3>Productos</h3>
                                <p>Administrar productos</p>
                            </button>

                            <button className="admin-tarjeta"
                                onClick={() => setPagina("inventario")}>
                                <h3>Inventario</h3>
                                <p>Consultar existencias</p>
                            </button>

                            <button className="admin-tarjeta"
                                onClick={() => setPagina("categorias")}>
                                <h3>Categorías</h3>
                                <p>Administrar categorías</p>
                            </button>

                             <button className="admin-tarjeta"
                                onClick={() => setPagina("categorias")}>
                                <h3>Marcas</h3>
                                <p>Administrar categorías</p>
                            </button>

                             <button className="admin-tarjeta"
                                onClick={() => setPagina("categorias")}>
                                <h3>Ofertas</h3>
                                <p>Administrar categorías</p>
                            </button>

                             <button className="admin-tarjeta"
                                onClick={() => setPagina("categorias")}>
                                <h3>Productos con Ofertas</h3>
                                <p>Administrar categorías</p>
                            </button>

                        </div>
                    </>
                )}

                {pagina === "productos" && <Productos/>}

                {pagina === "inventario" && <Inventario/>}

                {pagina === "categorias" && <Categorias/>}

            </main>
        </div>
    );
}