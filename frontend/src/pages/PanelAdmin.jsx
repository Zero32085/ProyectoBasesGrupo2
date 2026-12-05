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
import MonitorLotes from "./MonitorLotes";
import DashboardGerencial from "./DashboardGerencial";
import "./styles/PanelAdmin.css";
import PedidosDomicilio from "./PedidosDomicilio";
import Empleados from "./Empleados";
import Clientes from "./Clientes";

export default function PanelAdmin({onCerrarSesion}){

    const [pagina, setPagina] = useState("inicio");

    return(
        <div className="admin-panel">

            <aside className="admin-menu">
                <img
                    src={logo}
                    alt="Valora"
                    className="admin-logo"
                />

                <nav>
    
                    <button onClick={() => setPagina("inicio")}>
                        Inicio
                    </button>

                    <button onClick={() => setPagina("productos")}>
                        Productos
                    </button>

                    <button onClick={() => setPagina("ofertas")}>
                        Ofertas
                    </button>

                    <button onClick={() => setPagina("productos_ofertas")}>
                        Productos en oferta
                    </button>

                    <button onClick={() => setPagina("inventario")}>
                        Inventario
                    </button>

                    <button onClick={() => setPagina("monitor_lotes")}>
                        Monitor de lotes
                    </button>
                    <button onClick={() => setPagina("pedidos_domicilio")}>
                        Pedidos a domicilio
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

                    <button onClick={() => setPagina("proveedores")}>
                        Proveedores
                    </button>

                    <button onClick={() => setPagina("empleados")}>
                        Empleados
                    </button>

                    <button onClick={() => setPagina("clientes")}>
                        Clientes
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

                    <button onClick={() => setPagina("dashboard_gerencial")}>
                        Dashboard Gerencial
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
                                onClick={() => setPagina("ofertas")}>
                                <h3>Ofertas</h3>
                                <p>Administrar ofertas</p>
                            </button>

                            <button className="admin-tarjeta"
                                onClick={() => setPagina("productos_ofertas")}>
                                <h3>Productos en oferta</h3>
                                <p>Administrar productos en oferta</p>
                            </button>

                            <button className="admin-tarjeta"
                                onClick={() => setPagina("inventario")}>
                                <h3>Inventario</h3>
                                <p>Consultar existencias</p>
                            </button>

                            <button className="admin-tarjeta"
                                onClick={() => setPagina("monitor_lotes")}>
                                <h3>Monitor de lotes</h3>
                                <p>Consultar lotes proximos a vencer</p>
                            </button>

                            <button className="admin-tarjeta"
                                onClick={() => setPagina("compras")}>
                                <h3>Compras</h3>
                                <p>Realizar y Gestionar Compras</p>
                            </button>

                            <button className="admin-tarjeta"
                                onClick={() => setPagina("marcas")}>
                                <h3>Marcas</h3>
                                <p>Administrar marcas</p>
                            </button>

                            <button className="admin-tarjeta"
                                onClick={() => setPagina("categorias")}>
                                <h3>Categorías</h3>
                                <p>Administrar categorías</p>
                            </button>
                         
                            <button className="admin-tarjeta"
                                onClick={() => setPagina("proveedores")}>
                                <h3>Proveedores</h3>
                                <p>Administrar proveedores</p>
                            </button>

                            <button className="admin-tarjeta"
                                onClick={() => setPagina("empleados")}>
                                <h3>Empleados</h3>
                                <p>Administrar empleados</p>
                            </button>

                            <button className="admin-tarjeta"
                                onClick={() => setPagina("clientes")}>
                                <h3>Clientes</h3>
                                <p>Administrar clientes</p>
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

                            <button className="admin-tarjeta"
                                onClick={() => setPagina("dashboard_gerencial")}>
                                <h3>Dashboard Gerencial</h3>
                                <p>Visualizar métricas y reportes</p>
                            </button>
                        </div>
                    </>
                )}

                {pagina === "dashboard_gerencial" && <DashboardGerencial/>}
                
                {pagina === "productos" && <Productos/>}

                {pagina === "productos_ofertas" && <ProductosOfertas/>}

                {pagina === "ofertas" && <Ofertas/>}

                {pagina === "inventario" && <Inventario/>}

                {pagina === "monitor_lotes" && <MonitorLotes/>}

                {pagina === "pedidos_domicilio" && <PedidosDomicilio/>}

                {pagina === "compras" && <Compras/>}

                {pagina === "categorias" && <Categorias/>}

                {pagina === "marcas" && <Marcas/>}
                {pagina === "proveedores" && <Proveedores/>}
                
                {pagina === "empleados" && <Empleados/>}
                
                {pagina === "clientes" && <Clientes/>}

                {pagina === "direcciones" && <Direcciones/>}

                {pagina === "sucursales" && <Sucursales/>}

                {pagina === "ciudades" && <Ciudades/>}

                {pagina === "departamentos" && <Departamentos/>}

                {pagina === "paises" && <Paises/>}

            </main>
        </div>
    );
}
