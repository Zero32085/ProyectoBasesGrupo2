import random
from datetime import datetime
from fastapi import APIRouter, Depends, HTTPException, status
from pydantic import BaseModel, Field
from sqlalchemy.orm import Session, joinedload
from app.database import get_db
from app.models.models import PedidoADomicilio, RepartidorExterno, Factura, Direccion

router = APIRouter(prefix="/pedidos-domicilio", tags=["Pedidos a Domicilio"])


class PedidoDomicilioCreate(BaseModel):
    Id_Factura: int
    nombre_destinatario: str = Field(..., min_length=1, max_length=50)
    tarifa: float = Field(default=50.00, gt=0)
    Id_Direccion: int
    Id_Repartidor: int | None = None


ESTADOS_ENTREGA = {
    1: "En camino (asignado a repartidor externo)",
    2: "Entregado",
}


def _nombre_repartidor(repartidor: RepartidorExterno | None) -> str | None:
    if not repartidor or not getattr(repartidor, "persona", None):
        return None
    p = repartidor.persona
    partes = [
        getattr(p, "primer_nombre", None),
        getattr(p, "primer_apellido", None),
    ]
    nombre = " ".join(x for x in partes if x)
    return nombre or None


def _serializar_pedido(
    pedido: PedidoADomicilio,
    repartidor: RepartidorExterno | None,
    direccion: Direccion | None,
) -> dict:
    return {
        "Id_PedidoADomicilio": pedido.Id_PedidoADomicilio,
        "Id_Factura": pedido.Id_Factura,
        "Id_Repartidor": pedido.Id_Repartidor,
        "nombre_repartidor": _nombre_repartidor(repartidor),
        "empresa_delivery": repartidor.empresa_Delivery if repartidor else "Reparto Externo",
        "tipo_vehiculo": repartidor.tipo_vehiculo if repartidor else None,
        "nombre_destinatario": pedido.nombre_destinatario,
        "tarifa": float(pedido.tarifa),
        "hora_salida": pedido.hora_salida.isoformat() if pedido.hora_salida else None,
        "hora_entrega": pedido.hora_entrega.isoformat() if pedido.hora_entrega else None,
        "Id_Direccion": pedido.Id_Direccion,
        "direccion_resumen": (
            f"{direccion.colonia}"
            + (f", {direccion.calle}" if direccion.calle else "")
            + (f" ({direccion.referencia})" if direccion.referencia else "")
            if direccion
            else ""
        ),
        "estado_entrega": pedido.estado_entrega,
        "estado_texto": ESTADOS_ENTREGA.get(pedido.estado_entrega, "En camino"),
    }


@router.post("", status_code=status.HTTP_201_CREATED)
def crear_pedido_domicilio(data: PedidoDomicilioCreate, db: Session = Depends(get_db)):
    factura = db.query(Factura).filter(Factura.Id_Factura == data.Id_Factura).first()
    if not factura:
        raise HTTPException(status_code=404, detail="Factura no encontrada")

    existente = (
        db.query(PedidoADomicilio)
        .filter(PedidoADomicilio.Id_Factura == data.Id_Factura)
        .first()
    )
    if existente:
        raise HTTPException(status_code=400, detail="Esta factura ya tiene un pedido a domicilio registrado")

    direccion = db.query(Direccion).filter(Direccion.Id_Direccion == data.Id_Direccion).first()
    if not direccion:
        raise HTTPException(status_code=400, detail="La dirección seleccionada no existe")

    if data.Id_Repartidor is not None:
        repartidor = (
            db.query(RepartidorExterno)
            .options(joinedload(RepartidorExterno.persona))
            .filter(RepartidorExterno.Id_RepartidorExterno == data.Id_Repartidor)
            .first()
        )
    else:
        todos = (
            db.query(RepartidorExterno)
            .options(joinedload(RepartidorExterno.persona))
            .all()
        )
        repartidor = random.choice(todos) if todos else None

    if not repartidor:
        raise HTTPException(status_code=400, detail="No hay repartidores externos disponibles")

    nuevo_pedido = PedidoADomicilio(
        Id_Repartidor=repartidor.Id_RepartidorExterno,
        Id_Factura=data.Id_Factura,
        nombre_destinatario=data.nombre_destinatario.strip()[:50],
        tarifa=data.tarifa,
        hora_salida=datetime.now(),
        hora_entrega=None,
        Id_Direccion=data.Id_Direccion,
        estado_entrega=1,
    )
    db.add(nuevo_pedido)
    db.commit()
    db.refresh(nuevo_pedido)
    return _serializar_pedido(nuevo_pedido, repartidor, direccion)


@router.get("/factura/{id_factura}")
def obtener_pedido_por_factura(id_factura: int, db: Session = Depends(get_db)):
    pedido = (
        db.query(PedidoADomicilio)
        .filter(PedidoADomicilio.Id_Factura == id_factura)
        .first()
    )
    if not pedido:
        raise HTTPException(status_code=404, detail="Pedido a domicilio no encontrado para esta factura")

    repartidor = (
        db.query(RepartidorExterno)
        .options(joinedload(RepartidorExterno.persona))
        .filter(RepartidorExterno.Id_RepartidorExterno == pedido.Id_Repartidor)
        .first()
    )
    direccion = (
        db.query(Direccion)
        .filter(Direccion.Id_Direccion == pedido.Id_Direccion)
        .first()
    )
    return _serializar_pedido(pedido, repartidor, direccion)