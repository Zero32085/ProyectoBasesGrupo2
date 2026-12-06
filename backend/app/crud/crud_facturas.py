import unicodedata
from datetime import date
from decimal import Decimal, ROUND_HALF_UP
from pathlib import Path
from sqlalchemy import text
from fastapi import HTTPException
from sqlalchemy.orm import Session

from app.models.models import (
    AutorizacionesSAR,
    Caja,
    Categoria,
    Cliente,
    DetalleFactura,
    Empleado,
    Factura,
    Inventario,
    LoteVencimiento,
    MetodoPago,
    Oferta,
    PagoFactura,
    Persona,
    Producto,
    ProductoOferta,
    SesionCaja,
    Tarjeta,
)
from app.schemas.schemas import FacturaCreate


DOS_DECIMALES = Decimal("0.01")
CIEN = Decimal("100")
DESCUENTO_TERCERA_EDAD = Decimal("0.25")


def normalizar_categoria(nombre):
    if not nombre:
        return ""
    nombre = unicodedata.normalize("NFD", str(nombre).lower())
    return "".join(
        caracter
        for caracter in nombre
        if unicodedata.category(caracter) != "Mn"
    ).strip()


def obtener_categorias_autorizadas(db: Session) -> set[str]:
    filas = db.query(Categoria).all()
    if not filas:
        return set()

    autorizadas: set[str] = set()
    for cat in filas:
        estado = getattr(cat, "estado", 1)
        if estado not in (1, True, None):
            continue
        nombre = getattr(cat, "nombre", "") or getattr(cat, "descripcion", "")
        norm = normalizar_categoria(nombre)
        if norm:
            autorizadas.add(norm)
    return autorizadas


def dinero(valor):
    return Decimal(str(valor)).quantize(
        DOS_DECIMALES,
        rounding=ROUND_HALF_UP
    )


def normalizar_porcentaje_oferta(valor) -> Decimal:
    if valor is None:
        return Decimal("0")
    pct = Decimal(str(valor))
    if pct <= Decimal("0"):
        return Decimal("0")
    return pct * CIEN if pct <= Decimal("1") else pct


def obtener_porcentaje_oferta_activa(db: Session, id_producto: int) -> Decimal:
    filas = (
        db.query(ProductoOferta, Oferta)
        .join(Oferta, ProductoOferta.Id_Oferta == Oferta.Id_Oferta)
        .filter(
            ProductoOferta.Id_Productos == id_producto,
            ProductoOferta.estado == 1,
        )
        .all()
    )

    mayor_pct = Decimal("0")
    for _, oferta in filas:
        if getattr(oferta, "estado", 1) != 1:
            continue
        pct = normalizar_porcentaje_oferta(getattr(oferta, "porcentaje_descuento", 0))
        if pct > mayor_pct:
            mayor_pct = pct

    return mayor_pct


def calcular_edad(fecha_nacimiento):
    hoy = date.today()

    return (
        hoy.year
        - fecha_nacimiento.year
        - (
            (hoy.month, hoy.day)
            < (fecha_nacimiento.month, fecha_nacimiento.day)
        )
    )


def generar_numero_factura(autorizacion):
    inicial = autorizacion.rango_inicial
    final = autorizacion.rango_final

    prefijo = inicial[:-8]
    correlativo_final = int(final[-8:])
    correlativo = autorizacion.correlativo_actual

    if correlativo > correlativo_final:
        raise HTTPException(
            status_code=400,
            detail="Se agotó el rango de facturación autorizado."
        )

    return f"{prefijo}{correlativo:08d}"


def registrar_factura(db: Session, data: FacturaCreate):
    try:
        # 1. Bloquear la autorización para evitar
        # que dos ventas utilicen el mismo correlativo.
        autorizacion = (
            db.query(AutorizacionesSAR)
            .filter(
                AutorizacionesSAR.Id_autorizacion_sar
                == data.Id_autorizacion_sar
            )
            .with_for_update()
            .first()
        )

        if not autorizacion or autorizacion.estado != 1:
            raise HTTPException(
                status_code=400,
                detail="La autorización SAR no está disponible."
            )

        if autorizacion.fecha_limite_emision < date.today():
            raise HTTPException(
                status_code=400,
                detail="La autorización SAR está vencida."
            )

        if autorizacion.Id_Sucursal != data.Id_Sucursal:
            raise HTTPException(
                status_code=400,
                detail="La autorización no corresponde a esta sucursal."
            )

        # 2. Verificar empleado y cliente.
        empleado = (
            db.query(Empleado)
            .filter(Empleado.codigo_empleado == "WEB001")
            .first()
        )

        if not empleado:
            empleado = db.query(Empleado).filter(
                Empleado.Id_Empleado == data.Id_Empleado,
                Empleado.Id_Sucursal == data.Id_Sucursal
            ).first()

        if not empleado:
            raise HTTPException(
                status_code=404,
                detail="No se encontró el empleado en esta sucursal."
            )

        # Verificar que el empleado tenga una sesión de caja abierta
        # en la sucursal donde está realizando la venta (excepto tienda en línea WEB001).
        if empleado.codigo_empleado != "WEB001":
            sesion_abierta = (
                db.query(SesionCaja)
                .join(Caja, SesionCaja.Id_Caja == Caja.Id_Caja)
                .filter(
                    SesionCaja.Id_Empleado == empleado.Id_Empleado,
                    SesionCaja.estado == 1,
                    SesionCaja.fecha_cierre.is_(None),
                    Caja.Id_Sucursal == data.Id_Sucursal
                )
                .with_for_update()
                .first()
            )

            if not sesion_abierta:
                raise HTTPException(
                    status_code=409,
                    detail="No puedes registrar la venta porque no tienes una sesión de caja abierta en esta sucursal."
                )

        cliente = db.query(Cliente).filter(
            Cliente.Id_Cliente == data.Id_Cliente
        ).first()

        if not cliente:
            raise HTTPException(
                status_code=404,
                detail="No se encontró el cliente."
            )

        # 3. Verificar si corresponde el descuento.
        persona = db.query(Persona).filter(
            Persona.Id_Persona == cliente.Id_Persona
        ).first()

        es_tercera_edad = (
            persona is not None
            and persona.fecha_nacimiento is not None
            and calcular_edad(persona.fecha_nacimiento) >= 60
        )
        categorias_autorizadas = obtener_categorias_autorizadas(db) if es_tercera_edad else set()

        # 4. Preparar los importes.
        subtotal_exento = Decimal("0.00")
        subtotal_gravado_15 = Decimal("0.00")
        subtotal_gravado_18 = Decimal("0.00")
        isv_15 = Decimal("0.00")
        isv_18 = Decimal("0.00")
        descuento_total = Decimal("0.00")

        detalles_preparados = []
        cantidades_por_producto = {}

        for item in data.detalles:
            producto = db.query(Producto).filter(
                Producto.Id_Producto == item.Id_Producto,
                Producto.estado == 1
            ).first()

            if not producto:
                raise HTTPException(
                    status_code=404,
                    detail=f"Producto {item.Id_Producto} no disponible."
                )

            cantidad = Decimal(str(item.cantidad))
            precio = dinero(producto.precio)
            bruto = dinero(precio * cantidad)

            pct_oferta = obtener_porcentaje_oferta_activa(db, producto.Id_Producto)

            descuento_oferta = (
                dinero(bruto * pct_oferta / CIEN)
                if pct_oferta > Decimal("0")
                else Decimal("0.00")
            )
            tras_oferta = dinero(bruto - descuento_oferta)

            categoria_producto = (
                normalizar_categoria(producto.categoria.nombre)
                if producto.categoria is not None
                else ""
            )

            aplica_descuento_producto = (
                es_tercera_edad
                and categoria_producto in categorias_autorizadas
            )

            descuento_tercera_edad = (
                dinero(tras_oferta * DESCUENTO_TERCERA_EDAD)
                if aplica_descuento_producto
                else Decimal("0.00")
            )

            descuento_linea = dinero(descuento_oferta + descuento_tercera_edad)
            base = dinero(tras_oferta - descuento_tercera_edad)
            porcentaje = Decimal(str(producto.porcentaje_isv))

            impuesto = dinero(base * porcentaje / CIEN)

            if porcentaje == 0:
                subtotal_exento += base
            elif porcentaje == 15:
                subtotal_gravado_15 += base
                isv_15 += impuesto
            elif porcentaje == 18:
                subtotal_gravado_18 += base
                isv_18 += impuesto
            else:
                raise HTTPException(
                    status_code=400,
                    detail=f"Porcentaje ISV no válido para {producto.nombre}."
                )

            descuento_total += descuento_linea

            detalles_preparados.append({
                "Id_Producto": producto.Id_Producto,
                "cantidad": cantidad,
                "precio_unitario": precio,
                "descuento_oferta": descuento_oferta,
                "descuento_tercera_edad": descuento_tercera_edad,
                "descuento_linea": descuento_linea,
                "impuesto_linea": impuesto,
                "subtotal_linea": base,
            })

            cantidades_por_producto[producto.Id_Producto] = (
                cantidades_por_producto.get(
                    producto.Id_Producto,
                    Decimal("0.00")
                ) + cantidad
            )

        impuesto_total = dinero(isv_15 + isv_18)

        total_pagar = dinero(
            subtotal_exento
            + subtotal_gravado_15
            + subtotal_gravado_18
            + impuesto_total
        )

        # 5. Verificar los pagos.
        total_pagado = sum(
            (Decimal(str(pago.monto_pagado)) for pago in data.pagos),
            Decimal("0.00")
        )

        if dinero(total_pagado) < total_pagar:
            raise HTTPException(
                status_code=400,
                detail="El monto recibido no cubre el total de la venta."
            )

        for pago in data.pagos:
            metodo = db.query(MetodoPago).filter(
                MetodoPago.Id_Metodo_Pago == pago.Id_Metodo_Pago,
                MetodoPago.estado == 1
            ).first()

            if not metodo:
                raise HTTPException(
                    status_code=400,
                    detail="El método de pago no está disponible."
                )

            if pago.Id_Tarjeta is not None:
                tarjeta = db.query(Tarjeta).filter(
                    Tarjeta.Id_Tarjeta == pago.Id_Tarjeta,
                    Tarjeta.Id_Cliente == data.Id_Cliente,
                    Tarjeta.estado == 1
                ).first()

                if not tarjeta:
                    raise HTTPException(
                        status_code=400,
                        detail="La tarjeta no corresponde al cliente."
                    )

        # 6. Verificar existencias de la sucursal.
        for id_producto, cantidad in cantidades_por_producto.items():
            inventarios = (
                db.query(Inventario)
                .join(
                    LoteVencimiento,
                    Inventario.Id_LoteVencimiento
                    == LoteVencimiento.Id_LoteVencimiento
                )
                .filter(
                    Inventario.Id_Producto == id_producto,
                    Inventario.Id_Sucursal == data.Id_Sucursal
                )
                .order_by(LoteVencimiento.fecha_vencimiento.asc())
                .with_for_update()
                .all()
            )

            disponible = sum(
                (Decimal(str(inv.stock_actual)) for inv in inventarios),
                Decimal("0.00")
            )

            if disponible < cantidad:
                raise HTTPException(
                    status_code=400,
                    detail=f"Existencias insuficientes para el producto {id_producto}."
                )

            restante = cantidad

            for inventario in inventarios:
                if restante <= 0:
                    break

                existencia = Decimal(str(inventario.stock_actual))
                descontar = min(existencia, restante)

                inventario.stock_actual = existencia - descontar
                restante -= descontar

        # 7. Generar el número de factura y guardarla.
        numero_factura = generar_numero_factura(autorizacion)

        factura = Factura(
            Id_Sucursal=data.Id_Sucursal,
            Id_Cliente=data.Id_Cliente,
            Id_Empleado=empleado.Id_Empleado,
            Id_autorizacion_sar=data.Id_autorizacion_sar,
            numero_factura=numero_factura,
            cai=autorizacion.cai,
            subtotal_exento=dinero(subtotal_exento),
            subtotal_gravado_15=dinero(subtotal_gravado_15),
            subtotal_gravado_18=dinero(subtotal_gravado_18),
            isv_15=dinero(isv_15),
            isv_18=dinero(isv_18),
            impuesto_total=impuesto_total,
            descuento_total=dinero(descuento_total),
            total_pagar=total_pagar,
            numero_orden_compra_exenta=data.numero_orden_compra_exenta,
            numero_constancia_registro_exonerado=(
                data.numero_constancia_registro_exonerado
            ),
            estado=1
        )

        db.add(factura)
        db.flush()

        # 8. Guardar los detalles.
        for detalle in detalles_preparados:
            db.add(
                DetalleFactura(
                    Id_Factura=factura.Id_Factura,
                    **detalle
                )
            )

        # 9. Guardar los pagos.
        for pago in data.pagos:
            db.add(
                PagoFactura(
                    Id_Factura=factura.Id_Factura,
                    Id_Metodo_Pago=pago.Id_Metodo_Pago,
                    Id_Tarjeta=pago.Id_Tarjeta,
                    monto_pagado=pago.monto_pagado,
                    referencia_transaccion=pago.referencia_transaccion
                )
            )

        # 10. Avanzar el correlativo.
        autorizacion.correlativo_actual += 1

        # Confirmar todas las operaciones juntas.
        db.commit()
        db.refresh(factura)

        return factura

    except Exception:
        db.rollback()
        raise


def cargar_consultas_sql() -> dict[str, str]:
    ruta_sql = Path(__file__).resolve().parents[3] / "database" / "consultas_avanzadas.sql"
    contenido = ruta_sql.read_text(encoding="utf-8")

    consultas: dict[str, str] = {}
    nombre_actual: str | None = None
    lineas_actuales: list[str] = []

    for linea in contenido.splitlines():
        linea_limpia = linea.strip()
        if linea_limpia.startswith("--nombre:"):
            if nombre_actual:
                consultas[nombre_actual] = "\n".join(lineas_actuales).strip()
            nombre_actual = linea_limpia.replace("--nombre:", "", 1).strip()
            lineas_actuales = []
        elif nombre_actual is not None:
            lineas_actuales.append(linea)

    if nombre_actual:
        consultas[nombre_actual] = "\n".join(lineas_actuales).strip()

    return consultas


CONSULTAS = cargar_consultas_sql()


def listar_facturas(db: Session) -> list[dict]:
    filas = db.execute(text(CONSULTAS["Listado_de_Facturas"])).mappings().all()
    return [dict(fila) for fila in filas]


def obtener_factura_completa(db: Session, id_factura: int) -> dict | None:
    encabezado = (
        db.execute(
            text(CONSULTAS["Encabezado_de_la_Factura"]),
            {"id_factura": id_factura},
        )
        .mappings()
        .first()
    )
    if not encabezado:
        return None

    items = (
        db.execute(
            text(CONSULTAS["Detalle_de_Factura"]),
            {"id_factura": id_factura},
        )
        .mappings()
        .all()
    )

    resultado = dict(encabezado)
    resultado["items"] = [dict(item) for item in items]
    return resultado