from fastapi import HTTPException
from sqlalchemy.orm import Session

from app.models.models import Cliente, Tarjeta
from app.schemas.schemas import TarjetaCreate


def crear_tarjeta(db: Session, data: TarjetaCreate) -> Tarjeta:
    cliente = db.query(Cliente).filter(Cliente.Id_Cliente == data.Id_Cliente).first()
    if not cliente:
        raise HTTPException(
            status_code=404,
            detail="No se encontró el cliente."
        )

    try:
        nueva_tarjeta = Tarjeta(
            Id_Cliente=data.Id_Cliente,
            nombre_titular=data.nombre_titular.strip(),
            final_tarjeta=data.final_tarjeta.strip(),
            mes=data.mes,
            anio=data.anio,
            marca=data.marca.strip(),
            token_generado=data.token_generado.strip(),
            estado=1,
        )
        db.add(nueva_tarjeta)
        db.commit()
        db.refresh(nueva_tarjeta)
        return nueva_tarjeta
    except Exception:
        db.rollback()
        raise


def listar_tarjetas_por_cliente(db: Session, id_cliente: int) -> list[Tarjeta]:
    return (
        db.query(Tarjeta)
        .filter(
            Tarjeta.Id_Cliente == id_cliente,
            Tarjeta.estado == 1,
        )
        .all()
    )