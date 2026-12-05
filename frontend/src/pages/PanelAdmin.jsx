import {useState} from "react";
import Productos from "./Productos";
import Inventario from "./Inventario";
import Categorias from "./Categorias";
import Marcas from "./Marcas";
import Ofertas from "./Ofertas";
import ProductosOfertas from "./ProductosOfertas";
import "./styles/PanelAdmin.css";
import logo from "../assets/Logo_blanco.png";
import Proveedores from "./Proveedores";
import Paises from "./Paises";
import Departamentos from "./Departamentos";
import Ciudades from "./Ciudades";
import Direcciones from "./Direcciones";
import Sucursales from "./Sucursales";
import Compras from "./Compras";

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

                    <button onClick={() => setPagina("compras")}>
                        Compras
                    </button>

                    <button onClick={() => setPagina("categorias")}>
                        Categorías
                    </button>

                    <button onClick={() => setPagina("marcas")}>
                        Marcas
                    </button>

                    <button onClick={() => setPagina("ofertas")}>
                        Ofertas
                    </button>

                    <button onClick={() => setPagina("productosOfertas")}>
                        Productos con Oferta
                    </button>
                    <button onClick={() => setPagina("proveedores")}>
                        Proveedores
                    </button>

                    <button onClick={() => setPagina("direcciones")}>
                        Direcciones
                    </button>

                    <button onClick={() => setPagina("sucursales")}>
                        Sucursales
                    </button>

                    <button onClick={() => setPagina("ciudades")}>
                        Ciudades
                    </button>

                    <button onClick={() => setPagina("departamentos")}>
                        Departamentos
                    </button>

                    <button onClick={() => setPagina("paises")}>
                        Paises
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
                                onClick={() => setPagina("compras")}>
                                <h3>Compras</h3>
                                <p>Realizar y Gestionar Compras</p>
                            </button>

                            <button className="admin-tarjeta"
                                onClick={() => setPagina("categorias")}>
                                <h3>Categorías</h3>
                                <p>Administrar categorías</p>
                            </button>

                             <button className="admin-tarjeta"
                                onClick={() => setPagina("marcas")}>
                                <h3>Marcas</h3>
                                <p>Administrar marcas</p>
                            </button>
                            <button className="admin-tarjeta"
                                onClick={() => setPagina("ofertas")}>
                                <h3>Ofertas</h3>
                                <p>Administrar ofertas</p>
                            </button>

                            <button className="admin-tarjeta"
                                onClick={() => setPagina("productosOfertas")}>
                                <h3>Productos con Ofertas</h3>
                                <p>Asignar ofertas a productos</p>
                            </button>

                            <button className="admin-tarjeta"
                                onClick={() => setPagina("proveedores")}>
                                <h3>Proveedores</h3>
                                <p>Administrar proveedores</p>
                            </button>

                            <button className="admin-tarjeta"
                                onClick={() => setPagina("direcciones")}>
                                <h3>Direcciones</h3>
                                <p>Administrar direcciones</p>
                            </button>

                            <button className="admin-tarjeta"
                                onClick={() => setPagina("sucursales")}>
                                <h3>Sucursales</h3>
                                <p>Administrar sucursales</p>
                            </button>

                            <button className="admin-tarjeta"
                                onClick={() => setPagina("ciudades")}>
                                <h3>Ciudades</h3>
                                <p>Administrar ciudades</p>
                            </button>

                            <button className="admin-tarjeta"
                                onClick={() => setPagina("departamentos")}>
                                <h3>Departamentos</h3>
                                <p>Administrar departamentos</p>
                            </button>

                            <button className="admin-tarjeta"
                                onClick={() => setPagina("paises")}>
                                <h3>Paises</h3>
                                <p>Administrar paises</p>
                            </button>
                        </div>
                    </>
                )}

                {pagina === "productos" && <Productos/>}

                {pagina === "inventario" && <Inventario/>}

                {pagina === "compras" && <Compras/>}

                {pagina === "categorias" && <Categorias/>}

                {pagina === "marcas" && <Marcas/>}
                
                {pagina === "ofertas" && <Ofertas/>}

                {pagina === "productosOfertas" && <ProductosOfertas/>}
                {pagina === "proveedores" && <Proveedores/>}
                
                {pagina === "direcciones" && <Direcciones/>}
                
                {pagina === "sucursales" && <Sucursales/>}
                
                {pagina === "ciudades" && <Ciudades/>}

                {pagina === "departamentos" && <Departamentos/>}
                
                {pagina === "paises" && <Paises/>}

            </main>
        </div>
    );
}