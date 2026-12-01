
from datetime import date

from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy import or_
from sqlalchemy.orm import Session

from app.database import SessionLocal
from app.models.models import (
    AutorizacionesSAR,
    Cliente,
    MetodoPago,
    Persona,
)
from app.schemas.schemas import FacturaCreate, FacturaOut, MetodoPagoOut
from app.crud.crud_facturas import registrar_factura

router = APIRouter(tags=["Facturación"])


def get_db():
    db = SessionLocal()
    try:
        yield db
    finally:
        db.close()

@router.get("/clientes/buscar/{identificacion}")
def buscar_cliente(
    identificacion: str,
    db: Session = Depends(get_db)
):
    identificacion = identificacion.strip()

    if not identificacion:
        raise HTTPException(
            status_code=400,
            detail="Debes ingresar un DNI o RTN."
        )

    resultado = (
        db.query(Cliente, Persona)
        .join(Persona, Cliente.Id_Persona == Persona.Id_Persona)
        .filter(
            Persona.estado == 1,
            or_(
                Persona.dni == identificacion,
                Cliente.rtn == identificacion
            )
        )
        .first()
    )

    if not resultado:
        raise HTTPException(
            status_code=404,
            detail="No se encontró un cliente con ese DNI o RTN."
        )

    cliente, persona = resultado

    edad = None

    if persona.fecha_nacimiento:
        hoy = date.today()
        edad = (
            hoy.year
            - persona.fecha_nacimiento.year
            - (
                (hoy.month, hoy.day)
                < (
                    persona.fecha_nacimiento.month,
                    persona.fecha_nacimiento.day
                )
            )
        )

    nombre_completo = " ".join(
        parte for parte in [
            persona.primer_nombre,
            persona.segundo_nombre,
            persona.primer_apellido,
            persona.segundo_apellido
        ]
        if parte
    )

    return {
        "Id_Cliente": cliente.Id_Cliente,
        "Id_Persona": persona.Id_Persona,
        "dni": persona.dni,
        "rtn": cliente.rtn,
        "razon_social": cliente.razon_social,
        "nombre_completo": nombre_completo,
        "fecha_nacimiento": persona.fecha_nacimiento,
        "edad": edad,
        "es_tercera_edad": edad is not None and edad >= 60
    }

@router.get("/metodos-pago", response_model=list[MetodoPagoOut])
def listar_metodos_pago(db: Session = Depends(get_db)):
    return (
        db.query(MetodoPago)
        .filter(MetodoPago.estado == 1)
        .order_by(MetodoPago.Id_Metodo_Pago)
        .all()
    )


@router.get("/autorizaciones-sar/activa/{id_sucursal}")
def obtener_autorizacion_activa(
    id_sucursal: int,
    db: Session = Depends(get_db)
):
    autorizacion = (
        db.query(AutorizacionesSAR)
        .filter(
            AutorizacionesSAR.Id_Sucursal == id_sucursal,
            AutorizacionesSAR.estado == 1,
            AutorizacionesSAR.fecha_limite_emision >= date.today()
        )
        .order_by(AutorizacionesSAR.Id_autorizacion_sar.desc())
        .first()
    )

    if not autorizacion:
        raise HTTPException(
            status_code=404,
            detail="No hay una autorización SAR vigente para esta sucursal."
        )

    return {
        "Id_autorizacion_sar": autorizacion.Id_autorizacion_sar,
        "Id_Sucursal": autorizacion.Id_Sucursal,
        "cai": autorizacion.cai,
        "fecha_limite_emision": autorizacion.fecha_limite_emision,
        "rango_inicial": autorizacion.rango_inicial,
        "rango_final": autorizacion.rango_final,
        "correlativo_actual": autorizacion.correlativo_actual,
        "estado": autorizacion.estado
    }


@router.post("/facturas/registro", response_model=FacturaOut, status_code=201)
def crear_factura(data: FacturaCreate, db: Session = Depends(get_db)):
    try:
        return registrar_factura(db, data)
    except HTTPException:
        raise
    except Exception as error:
        raise HTTPException(
            status_code=500,
            detail=f"No se pudo registrar la venta: {str(error)}"
        )

