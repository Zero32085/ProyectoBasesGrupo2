import {useState, useEffect} from "react";
import {
    getVistaProductosOfertas,
    crearProductoOferta,
    actualizarProductoOferta,
    eliminarProductoOferta
} from "../services/productoOfertaService";

import {getVistaProductos} from "../services/productosService";
import {getOfertas} from "../services/ofertaService";

export default function ProductosOfertas(){

    const [productosOfertas, setProductosOfertas] = useState([]);
    const [productos, setProductos] = useState([]);
    const [ofertas, setOfertas] = useState([]);
    const [busqueda, setBusqueda] = useState("");
    const [error, setError] = useState("");
    const [mostrarFormulario, setMostrarFormulario] = useState(false);
    const [idProductoOferta, setIdProductoOferta] = useState(null);

    const datosIniciales = {
        Id_Productos: "",
        Id_Oferta: "",
        estado: 1
    };

    const [formulario, setFormulario] = useState(datosIniciales);

    async function cargarProductosOfertas(){
        try{
            setProductosOfertas(await getVistaProductosOfertas());
            setProductos(await getVistaProductos());
            setOfertas(await getOfertas());
        }catch(error){
            setError(error.message);
        }
    }

    useEffect(() => {
        cargarProductosOfertas();
    }, []);

    const productosOfertasFiltrados = productosOfertas.filter(
        productoOferta => (
            productoOferta.producto + " " + productoOferta.oferta
        ).toLowerCase()
            .normalize("NFD")
            .replace(/[\u0300-\u036f]/g, "")
            .includes(
                busqueda.toLowerCase()
                    .normalize("NFD")
                    .replace(/[\u0300-\u036f]/g, "")
            )
    );

    function nuevoProductoOferta(){
        setIdProductoOferta(null);
        setFormulario(datosIniciales);
        setError("");
        setMostrarFormulario(true);
    }

    function editarProductoOferta(productoOferta){
        setIdProductoOferta(productoOferta.id_productosofertas);

        setFormulario({
            Id_Productos: productoOferta.id_productos,
            Id_Oferta: productoOferta.id_oferta,
            estado: productoOferta.estado
        });

        setError("");
        setMostrarFormulario(true);
    }

    function cambiarCampo(e){
        setFormulario({
            ...formulario,
            [e.target.name]: e.target.value
        });
    }

    async function guardarProductoOferta(e){
        e.preventDefault();
        setError("");

        const datos = {
            Id_Productos: Number(formulario.Id_Productos),
            Id_Oferta: Number(formulario.Id_Oferta),
            estado: Number(formulario.estado)
        };

        try{
            if(idProductoOferta === null){
                await crearProductoOferta(datos);
            }else{
                await actualizarProductoOferta(idProductoOferta, datos);
            }

            setMostrarFormulario(false);
            await cargarProductosOfertas();

        }catch(error){
            setError(error.message);
        }
    }

    async function borrarProductoOferta(id){
        setError("");

        if(!window.confirm("¿Está seguro de eliminar esta asignación?")){
            return;
        }

        try{
            await eliminarProductoOferta(id);
            await cargarProductosOfertas();

        }catch(error){
            setError(error.message);
        }
    }

    return(
        <div>
            <h2>Productos con Ofertas</h2>

            <div className="admin-buscador">
                <input
                    type="text"
                    placeholder="Buscar producto u oferta..."
                    value={busqueda}
                    onChange={e => setBusqueda(e.target.value)}
                />
            </div>

            <button
                className="admin-btn-nuevo"
                onClick={nuevoProductoOferta}
            >
                + Asignar oferta
            </button>

            {error && !mostrarFormulario && (
                <p className="admin-error">{error}</p>
            )}

            {mostrarFormulario && (
                    <div className="admin-modal" onClick={() => {
                        setMostrarFormulario(false);
                        setError("");
                    }}>
                        <form
                            className="admin-formulario admin-formulario-amplio"
                            onSubmit={guardarProductoOferta}
                            onClick={e => e.stopPropagation()}
                        >
                    <h3>
                        {idProductoOferta === null
                            ? "Asignar oferta"
                            : "Editar asignación"}
                    </h3>

                    <div className="admin-campos">

                        <div>
                            <label>Producto</label>

                            <select
                                name="Id_Productos"
                                value={formulario.Id_Productos}
                                onChange={cambiarCampo}
                                required
                            >
                                <option value="">
                                    Seleccione un producto
                                </option>

                                {productos.filter(p =>
                                    p.estado === 1 ||
                                    p.id_producto === Number(formulario.Id_Productos)
                                ).map(producto => (
                                    <option
                                        key={producto.id_producto}
                                        value={producto.id_producto}
                                    >
                                        {producto.nombre}
                                    </option>
                                ))}
                            </select>
                        </div>

                        <div>
                            <label>Oferta</label>

                            <select
                                name="Id_Oferta"
                                value={formulario.Id_Oferta}
                                onChange={cambiarCampo}
                                required
                            >
                                <option value="">
                                    Seleccione una oferta
                                </option>

                                {ofertas.filter(o =>
                                    o.estado === 1 ||
                                    o.Id_Oferta === Number(formulario.Id_Oferta)
                                ).map(oferta => (
                                    <option
                                        key={oferta.Id_Oferta}
                                        value={oferta.Id_Oferta}
                                    >
                                        {oferta.nombre}
                                    </option>
                                ))}
                            </select>
                        </div>

                        <div>
                            <label>Estado</label>
                            <select
                                name="estado"
                                value={formulario.estado}
                                onChange={cambiarCampo}
                            >
                                <option value={1}>Activo</option>
                                <option value={0}>Inactivo</option>
                            </select>
                        </div>

                    </div>
                    
                    {error && (
                        <p className="admin-error">{error}</p>
                    )}

                    <div className="admin-formulario-botones">
                        <button
                            type="submit"
                            className="admin-btn-nuevo"
                        >
                            Guardar
                        </button>

                        <button
                            type="button"
                            className="admin-btn-cancelar"
                            onClick={() => {
                                setMostrarFormulario(false);
                                setError("");
                            }}
                        >
                            Cancelar
                        </button>
                    </div>
                </form>
                </div>
            )}

            <div className="admin-tabla-contenedor">
                <table className="admin-tabla">

                    <thead>
                        <tr>
                            <th>ID</th>
                            <th>Producto</th>
                            <th>Oferta</th>
                            <th>Descuento</th>
                            <th>Estado</th>
                            <th>Acciones</th>
                        </tr>
                    </thead>

                    <tbody>
                        {productosOfertasFiltrados.map(productoOferta => (
                            <tr key={productoOferta.id_productosofertas}>

                                <td>
                                    {productoOferta.id_productosofertas}
                                </td>

                                <td>
                                    {productoOferta.producto}
                                </td>

                                <td>
                                    {productoOferta.oferta}
                                </td>

                                <td>
                                    {(Number(productoOferta.porcentaje_descuento) * 100).toFixed(2)}%
                                </td>

                                <td>
                                    {productoOferta.estado === 1
                                        ? "Activo"
                                        : "Inactivo"}
                                </td>

                                <td>
                                    <button
                                        className="admin-btn-editar"
                                        onClick={() => editarProductoOferta(productoOferta)}
                                    >
                                        Editar
                                    </button>

                                    <button
                                        className="admin-btn-eliminar"
                                        onClick={() => borrarProductoOferta(productoOferta.id_productosofertas)}
                                    >
                                        Eliminar
                                    </button>
                                </td>

                            </tr>
                        ))}

                        {productosOfertasFiltrados.length === 0 && (
                            <tr>
                                <td colSpan={5}>
                                    No se encontraron productos con ofertas.
                                </td>
                            </tr>
                        )}
                    </tbody>

                </table>
            </div>
        </div>
    );
}