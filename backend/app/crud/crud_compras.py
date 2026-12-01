from decimal import Decimal, ROUND_HALF_UP
from datetime import timedelta
from fastapi import HTTPException
from datetime import date, timedelta
from sqlalchemy.orm import Session, joinedload
from app.models.models import (
    Compra,
    Producto,
    Sucursal,
    Inventario,
    LoteVencimiento,
    DetalleCompra,
)
from app.schemas.schemas import CompraCreate

def redondear(valor: Decimal) -> Decimal:
    return valor.quantize(Decimal("0.01"), rounding=ROUND_HALF_UP)

def tasa_isv(porcentaje_isv) -> Decimal:
    if porcentaje_isv is None:
        return Decimal("0.00")
    valor = Decimal(str(porcentaje_isv))
    if valor > Decimal("1"):
        return valor / Decimal("100")
    return valor


def crear_compra(db: Session, datos: CompraCreate):
    try:
        subtotal_general = Decimal("0.00")
        impuesto_general = Decimal("0.00")
        lineas_calculadas = []

        for item in datos.detalles:
            producto = (
                db.query(Producto)
                .filter(Producto.Id_Producto == item.Id_Producto)
                .first()
            )
            if not producto:
                raise HTTPException(
                    status_code=404,
                    detail=f"Producto #{item.Id_Producto} no encontrado.",
                )

            hoy = date.today()

            if item.fecha_fabricacion and item.fecha_fabricacion > hoy:
                raise HTTPException(
                    status_code=400,
                    detail="La fecha de fabricación no puede ser mayor que la fecha actual.",
                )

            if item.fecha_vencimiento < hoy:
                raise HTTPException(
                    status_code=400,
                    detail="La fecha de vencimiento no puede ser menor que la fecha actual.",
                )

            fecha_fab = item.fecha_fabricacion or (
                item.fecha_vencimiento - timedelta(days=1)
            )
            if item.fecha_vencimiento <= fecha_fab:
                raise HTTPException(
                    status_code=400,
                    detail="La fecha de vencimiento debe ser mayor a la de fabricacion.",
                )

            bruto = item.cantidad * item.precio_unitario
            if item.descuento > bruto:
                raise HTTPException(
                    status_code=400,
                    detail="El descuento no puede superar el monto bruto de la linea.",
                )

            subtotal_linea = redondear(bruto - item.descuento)
            tasa_linea = tasa_isv(getattr(producto, "porcentaje_isv", 0))
            impuesto_linea = redondear(subtotal_linea * tasa_linea)

            subtotal_general += subtotal_linea
            impuesto_general += impuesto_linea
            lineas_calculadas.append((item, fecha_fab, subtotal_linea))

        subtotal_general = redondear(subtotal_general)
        impuesto_general = redondear(impuesto_general)
        total_general = redondear(subtotal_general + impuesto_general)

        #Cabecera en compras
        nueva_compra = Compra(
            Id_Proveedor=datos.Id_Proveedor,
            Id_Sucursal=datos.Id_Sucursal,
            numero_factura=datos.numero_factura.strip(),
            subtotal=subtotal_general,
            impuesto=impuesto_general,
            total=total_general,
            estado=datos.estado,
        )
        db.add(nueva_compra)
        db.flush()

        # 2. Detalle -> Lote -> Inventario
        for item, fecha_fab, subtotal_linea in lineas_calculadas:
            detalle = DetalleCompra(
                Id_Compra=nueva_compra.Id_Compra,
                Id_Producto=item.Id_Producto,
                cantidad=item.cantidad,
                precio_unitario=item.precio_unitario,
                descuento=item.descuento,
                subtotal_linea=subtotal_linea,
            )
            db.add(detalle)
            db.flush()

            lote = LoteVencimiento(
                Id_DetalleCompra=detalle.Id_Detalle_Compras,
                lote_codigo=item.lote_codigo.strip(),
                fecha_fabricacion=fecha_fab,
                fecha_vencimiento=item.fecha_vencimiento,
            )
            db.add(lote)
            db.flush()

            inventario = Inventario(
                Id_Producto=item.Id_Producto,
                Id_Sucursal=datos.Id_Sucursal,
                Id_LoteVencimiento=lote.Id_LoteVencimiento,
                stock_actual=item.cantidad,
            )
            db.add(inventario)

        db.commit()
        db.refresh(nueva_compra)

        return (
            db.query(Compra)
            .options(
                joinedload(Compra.proveedor),
                joinedload(Compra.sucursal),
            )
            .filter(Compra.Id_Compra == nueva_compra.Id_Compra)
            .first()
        )

    except HTTPException:
        db.rollback()
        raise
    except Exception as exc:
        db.rollback()
        raise HTTPException(
            status_code=500,
            detail=f"Error al registrar la compra: {str(exc)}",
        )


    # Obtiene las compras mas recientes primero junto con proveedor y sucursal
def obtener_compras(db: Session):
    return (
        db.query(Compra)
        .options(
            joinedload(Compra.proveedor),
            joinedload(Compra.sucursal),
        )
        .order_by(Compra.Id_Compra.desc())
        .all()
    )


    # Busca la compra y carga sus detalles junto con producto y lote
def obtener_compra_con_detalles(db: Session, id_compra: int):
    compra = (
        db.query(Compra)
        .options(
            joinedload(Compra.proveedor),
            joinedload(Compra.sucursal),
        )
        .filter(Compra.Id_Compra == id_compra)
        .first()
    )
    if not compra:
        raise HTTPException(status_code=404, detail="Compra no encontrada")

    filas_detalle = (
        db.query(DetalleCompra, Producto, LoteVencimiento)
        .join(Producto, DetalleCompra.Id_Producto == Producto.Id_Producto)
        .outerjoin(
            LoteVencimiento,
            LoteVencimiento.Id_DetalleCompra == DetalleCompra.Id_Detalle_Compras,
        )
        .filter(DetalleCompra.Id_Compra == id_compra)
        .order_by(DetalleCompra.Id_Detalle_Compras.asc())
        .all()
    )

    detalles_formateados = []
    for det, prod, lote in filas_detalle:
        detalles_formateados.append(
            {
                "Id_Detalle_Compras": det.Id_Detalle_Compras,
                "Id_Producto": det.Id_Producto,
                "nombre_producto": getattr(prod, "nombre", f"Producto #{det.Id_Producto}"),
                "cantidad": det.cantidad,
                "precio_unitario": det.precio_unitario,
                "descuento": det.descuento or Decimal("0.00"),
                "subtotal_linea": det.subtotal_linea,
                "lote_codigo": lote.lote_codigo if lote else "—",
                "fecha_fabricacion": lote.fecha_fabricacion if lote else None,
                "fecha_vencimiento": lote.fecha_vencimiento if lote else None,
            }
        )

    return {
        "Id_Compra": compra.Id_Compra,
        "Id_Proveedor": compra.Id_Proveedor,
        "Id_Sucursal": compra.Id_Sucursal,
        "numero_factura": compra.numero_factura,
        "subtotal": compra.subtotal,
        "impuesto": compra.impuesto,
        "total": compra.total,
        "estado": compra.estado,
        "detalles": detalles_formateados,
    }

def eliminar_compra(db: Session, id_compra: int):
    try:
        compra = (
            db.query(Compra)
            .filter(Compra.Id_Compra == id_compra)
            .first()
        )
        if not compra:
            raise HTTPException(
                status_code=404,
                detail=f"Compra #{id_compra} no encontrada.",
            )

        detalles = (
            db.query(DetalleCompra)
            .filter(DetalleCompra.Id_Compra == id_compra)
            .all()
        )
        detalle_ids = [d.Id_Detalle_Compras for d in detalles]

        lotes = []
        if detalle_ids:
            lotes = (
                db.query(LoteVencimiento)
                .filter(LoteVencimiento.Id_DetalleCompra.in_(detalle_ids))
                .all()
            )
        lote_ids = [l.Id_LoteVencimiento for l in lotes]

        if lote_ids:
            inventarios = (
                db.query(Inventario)
                .filter(Inventario.Id_LoteVencimiento.in_(lote_ids))
                .all()
            )
            # Evita borrar inventario si ya se consumio parte del stock ingresado
            for inv in inventarios:
                det_correspondiente = next(
                    (
                        d
                        for d in detalles
                        if any(
                            l.Id_LoteVencimiento == inv.Id_LoteVencimiento
                            and l.Id_DetalleCompra == d.Id_Detalle_Compras
                            for l in lotes
                        )
                    ),
                    None,
                )
                if (
                    det_correspondiente is not None
                    and Decimal(str(inv.stock_actual)) < Decimal(str(det_correspondiente.cantidad))
                ):
                    raise HTTPException(
                        status_code=400,
                        detail=(
                            "No se puede eliminar la compra porque parte del inventario "
                            "de sus lotes ya fue consumido o descontado."
                        ),
                    )

            
            db.query(Inventario).filter(
                Inventario.Id_LoteVencimiento.in_(lote_ids)
            ).delete(synchronize_session=False)

        if detalle_ids:
            db.query(LoteVencimiento).filter(
                LoteVencimiento.Id_DetalleCompra.in_(detalle_ids)
            ).delete(synchronize_session=False)

        db.query(DetalleCompra).filter(
            DetalleCompra.Id_Compra == id_compra
        ).delete(synchronize_session=False)

        db.delete(compra)

        db.commit()
        return {"mensaje": f"Compra #{id_compra} eliminada correctamente."}

    except HTTPException:
        db.rollback()
        raise
    except Exception as exc:
        db.rollback()
        raise HTTPException(
            status_code=500,
            detail=f"Error al eliminar la compra: {str(exc)}",
        )