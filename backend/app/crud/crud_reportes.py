from datetime import date
from sqlalchemy import Date, func
from sqlalchemy.orm import Session
from app.models.models import Factura, Sucursal, DetalleFactura, Producto, Inventario, Sucursal


def obtener_dashboard_gerencial(db: Session):
    hoy = date.today()

    resumen_hoy = (
        db.query(
            func.coalesce(func.sum(Factura.total_pagar), 0).label("total_ingresos"),
            func.count(Factura.Id_Factura).label("cantidad_facturas"),
        )
        .filter(
            Factura.estado == 1,
            func.cast(Factura.fecha_emision, Date) == hoy,
        )
        .first()
    )

    ingresos_por_sucursal = (
        db.query(
            Sucursal.nombre_sucursal.label("sucursal"),
            func.coalesce(func.sum(Factura.total_pagar), 0).label("total"),
        )
        .join(Factura, Factura.Id_Sucursal == Sucursal.Id_Sucursal)
        .filter(
            Factura.estado == 1,
            func.cast(Factura.fecha_emision, Date) == hoy,
        )
        .group_by(Sucursal.Id_Sucursal, Sucursal.nombre_sucursal)
        .order_by(func.sum(Factura.total_pagar).desc())
        .all()
    )











    ingreso_expr = func.coalesce(
        func.sum(
            (DetalleFactura.cantidad * DetalleFactura.precio_unitario)
            - DetalleFactura.descuento_linea
        ),
        0,
    )
    costo_expr = func.coalesce(
        func.sum(DetalleFactura.cantidad * Producto.costo),
        0,
    )

    top_rows = (
        db.query(
            Producto.Id_Producto,
            Producto.nombre.label("producto"),
            func.coalesce(func.sum(DetalleFactura.cantidad), 0).label("unidades_vendidas"),
            ingreso_expr.label("ingresos"),
            costo_expr.label("costo_total"),
        )
        .join(DetalleFactura, DetalleFactura.Id_Producto == Producto.Id_Producto)
        .join(Factura, Factura.Id_Factura == DetalleFactura.Id_Factura)
        .filter(Factura.estado == 1)
        .group_by(Producto.Id_Producto, Producto.nombre)
        .order_by(func.sum(DetalleFactura.cantidad).desc())
        .limit(10)
        .all()
    )

    top_10 = []
    for r in top_rows:
        ingresos = float(r.ingresos or 0)
        costo_total = float(r.costo_total or 0)
        ganancia = round(ingresos - costo_total, 2)
        margen_pct = round(((ingresos - costo_total) / ingresos) * 100, 2) if ingresos > 0 else 0.0
        top_10.append({
            "id_producto": r.Id_Producto,
            "producto": r.producto,
            "unidades_vendidas": float(r.unidades_vendidas or 0),
            "ingresos": round(ingresos, 2),
            "costo_total": round(costo_total, 2),
            "ganancia": ganancia,
            "margen_pct": margen_pct,
        })













    stock_sum = func.coalesce(func.sum(Inventario.stock_actual), 0)

    bajo_stock_rows = (
        db.query(
            Producto.Id_Producto,
            Producto.nombre.label("producto"),
            Sucursal.Id_Sucursal,
            Sucursal.nombre_sucursal.label("sucursal"),
            stock_sum.label("stock_actual"),
            Producto.stock_minimo,
            Producto.stock_maximo,
        )
        .join(Inventario, Inventario.Id_Producto == Producto.Id_Producto)
        .join(Sucursal, Sucursal.Id_Sucursal == Inventario.Id_Sucursal)
        .filter(Producto.estado == 1)
        .group_by(
            Producto.Id_Producto,
            Producto.nombre,
            Sucursal.Id_Sucursal,
            Sucursal.nombre_sucursal,
            Producto.stock_minimo,
            Producto.stock_maximo,
        )
        .having(stock_sum <= Producto.stock_minimo)
        .order_by(stock_sum.asc())
        .all()
    )

    bajo_stock = []
    for b in bajo_stock_rows:
        actual = float(b.stock_actual or 0)
        minimo = float(b.stock_minimo or 0)
        objetivo = float(b.stock_maximo) if b.stock_maximo is not None else minimo
        sugerido = round(max(objetivo - actual, 0), 2)
        bajo_stock.append({
            "id_producto": b.Id_Producto,
            "producto": b.producto,
            "id_sucursal": b.Id_Sucursal,
            "sucursal": b.sucursal,
            "stock_actual": round(actual, 2),
            "stock_minimo": round(minimo, 2),
            "cantidad_sugerida": sugerido,
        })

    return {
        "ingresos_dia": {
            "total": round(float(resumen_hoy.total_ingresos or 0), 2),
            "cantidad_facturas": int(resumen_hoy.cantidad_facturas or 0),
            "por_sucursal": [
                {"sucursal": s.sucursal, "total": round(float(s.total or 0), 2)}
                for s in ingresos_por_sucursal
            ],
        },
        "top_10_productos": top_10,
        "bajo_stock_minimo": bajo_stock,
    }