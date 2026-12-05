from datetime import date
from sqlalchemy.orm import Session
from app.models.models import Inventario, LoteVencimiento, Producto, Sucursal

# la peticion se realiza

def monitor_vencimientos(db: Session):
    hoy = date.today()

    filas = (
        db.query(
            Inventario.Id_Inventario.label("id_inventario"),
            Inventario.Id_Producto.label("id_producto"),
            Producto.nombre.label("producto"),
            Inventario.Id_Sucursal.label("id_sucursal"),
            Sucursal.nombre_sucursal.label("sucursal"),
            Inventario.Id_LoteVencimiento.label("id_lotevencimiento"),
            LoteVencimiento.lote_codigo.label("lote_codigo"),
            LoteVencimiento.fecha_fabricacion.label("fecha_fabricacion"),
            LoteVencimiento.fecha_vencimiento.label("fecha_vencimiento"),
            Inventario.stock_actual.label("stock_actual"),
        )
        .join(LoteVencimiento, Inventario.Id_LoteVencimiento == LoteVencimiento.Id_LoteVencimiento)
        .join(Producto, Inventario.Id_Producto == Producto.Id_Producto)
        .join(Sucursal, Inventario.Id_Sucursal == Sucursal.Id_Sucursal)
        .filter(Inventario.stock_actual > 0)
        .order_by(LoteVencimiento.fecha_vencimiento.asc())
        .all()
    )

    resultado = []
    for f in filas:
        dias_restantes = (f.fecha_vencimiento - hoy).days if f.fecha_vencimiento else None
        if dias_restantes is not None and dias_restantes <= 30:
            resultado.append({
                "id_inventario": f.id_inventario,
                "id_producto": f.id_producto,
                "producto": f.producto,
                "id_sucursal": f.id_sucursal,
                "sucursal": f.sucursal,
                "id_lotevencimiento": f.id_lotevencimiento,
                "lote_codigo": f.lote_codigo,
                "fecha_fabricacion": f.fecha_fabricacion,
                "fecha_vencimiento": f.fecha_vencimiento,
                "dias_restantes": dias_restantes,
                "stock_actual": float(f.stock_actual),
            })

    return resultado