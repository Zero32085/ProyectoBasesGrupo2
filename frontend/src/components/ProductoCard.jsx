export default function ProductoCard({ producto, onAgregar }) {
  const precioBase = Number(producto.precio ?? 0);
  const precioConDescuento = Number(producto.precio_con_descuento ?? precioBase);
  const tieneDescuento = precioConDescuento < precioBase;
  const pctOferta = Number(producto.porcentaje_oferta ?? 0);

  return (
    <div className="producto-card">
      <div className="producto-img">{producto.imagen}</div>
      <div className="producto-info">
        <span className="producto-codigo">Cód: {producto.cod_barra}</span>
        <h3>{producto.nombre}</h3>
        <p className="producto-desc">{producto.descripcion}</p>

        {tieneDescuento && pctOferta > 0 && (
          <span className="badge-oferta">-{pctOferta}% Oferta</span>
        )}

        <div className="producto-footer">
          <div>
            {tieneDescuento ? (
              <>
                <span className="producto-precio-tachado">
                  L. {precioBase.toFixed(2)}
                </span>
                <span className="producto-precio producto-precio-descuento">
                  L. {precioConDescuento.toFixed(2)}
                </span>
              </>
            ) : (
              <span className="producto-precio">L. {precioBase.toFixed(2)}</span>
            )}

            {producto.porcentaje_isv > 0 && (
              <span className="badge-isv">+{producto.porcentaje_isv}% ISV</span>
            )}
          </div>

          <button
            className="btn-agregar"
            onClick={() => onAgregar(producto)}
            disabled={producto.stock_actual != null && Number(producto.stock_actual) <= 0}
          >
            + Agregar
          </button>
        </div>
      </div>
    </div>
  );
}