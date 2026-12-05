import random
from datetime import datetime
from decimal import Decimal

from fastapi import APIRouter, Depends, HTTPException, status
from pydantic import BaseModel, Field
from sqlalchemy.orm import Session, joinedload

from app.database import SessionLocal
from app.models.models import PedidoADomicilio, RepartidorExterno, Factura, Direccion

router = APIRouter(prefix="/pedidos-domicilio", tags=["Pedidos a Domicilio"])

TARIFA_ENVIO = Decimal("50.00")

ESTADO_EN_CAMINO = 1
ESTADO_ENTREGADO = 2

ESTADOS_ENTREGA = {
    ESTADO_EN_CAMINO: "En camino (asignado a repartidor externo)",
    ESTADO_ENTREGADO: "Entregado",
}


def get_db():
    db = SessionLocal()
    try:
        yield db
    finally:
        db.close()


class PedidoDomicilioCreate(BaseModel):
    Id_Factura: int
    nombre_destinatario: str = Field(..., min_length=1, max_length=50)
    tarifa: float | None = None
    Id_Direccion: int
    Id_Repartidor: int | None = None


# ---------- utilidades ----------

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


def _resumen_direccion(direccion: Direccion | None) -> str:
    if not direccion:
        return ""
    texto = f"{direccion.colonia}"
    if direccion.calle:
        texto += f", {direccion.calle}"
    if direccion.referencia:
        texto += f" ({direccion.referencia})"
    return texto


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
        "empresa_delivery": repartidor.empresa_delivery if repartidor else "Reparto Externo",
        "tipo_vehiculo": repartidor.tipo_vehiculo if repartidor else None,
        "nombre_destinatario": pedido.nombre_destinatario,
        "tarifa": float(pedido.tarifa),
        "hora_salida": pedido.hora_salida.isoformat() if pedido.hora_salida else None,
        "hora_entrega": pedido.hora_entrega.isoformat() if pedido.hora_entrega else None,
        "Id_Direccion": pedido.Id_Direccion,
        "direccion_resumen": _resumen_direccion(direccion),
        "estado_entrega": pedido.estado_entrega,
        "estado_texto": ESTADOS_ENTREGA.get(pedido.estado_entrega, "En camino"),
    }


def _cargar_repartidor(db: Session, id_repartidor: int) -> RepartidorExterno | None:
    return (
        db.query(RepartidorExterno)
        .options(joinedload(RepartidorExterno.persona))
        .filter(RepartidorExterno.Id_RepartidorExterno == id_repartidor)
        .first()
    )


def _cargar_direccion(db: Session, id_direccion: int) -> Direccion | None:
    return db.query(Direccion).filter(Direccion.Id_Direccion == id_direccion).first()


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
        raise HTTPException(
            status_code=400,
            detail="Esta factura ya tiene un pedido a domicilio registrado",
        )

    destinatario = data.nombre_destinatario.strip()
    if not destinatario:
        raise HTTPException(status_code=400, detail="El nombre del destinatario es obligatorio")

    direccion = _cargar_direccion(db, data.Id_Direccion)
    if not direccion:
        raise HTTPException(status_code=400, detail="La dirección seleccionada no existe")

    if data.Id_Repartidor is not None:
        repartidor = _cargar_repartidor(db, data.Id_Repartidor)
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
        nombre_destinatario=destinatario[:50],
        tarifa=TARIFA_ENVIO,
        hora_salida=datetime.now(),
        hora_entrega=None,
        Id_Direccion=data.Id_Direccion,
        estado_entrega=ESTADO_EN_CAMINO,
    )
    try:
        db.add(nuevo_pedido)
        db.commit()
    except Exception:
        db.rollback()
        raise HTTPException(status_code=500, detail="No se pudo registrar el pedido a domicilio")

    db.refresh(nuevo_pedido)
    return _serializar_pedido(nuevo_pedido, repartidor, direccion)


@router.get("")
def listar_pedidos_domicilio(estado: int | None = None, db: Session = Depends(get_db)):
    """Lista los pedidos (más recientes primero). Con ?estado=1 solo los 'En camino'."""
    consulta = db.query(PedidoADomicilio)
    if estado is not None:
        consulta = consulta.filter(PedidoADomicilio.estado_entrega == estado)
    pedidos = consulta.order_by(PedidoADomicilio.Id_PedidoADomicilio.desc()).all()
    if not pedidos:
        return []

    ids_repartidores = {p.Id_Repartidor for p in pedidos}
    ids_direcciones = {p.Id_Direccion for p in pedidos}

    repartidores = {
        r.Id_RepartidorExterno: r
        for r in db.query(RepartidorExterno)
        .options(joinedload(RepartidorExterno.persona))
        .filter(RepartidorExterno.Id_RepartidorExterno.in_(ids_repartidores))
        .all()
    }
    direcciones = {
        d.Id_Direccion: d
        for d in db.query(Direccion)
        .filter(Direccion.Id_Direccion.in_(ids_direcciones))
        .all()
    }

    return [
        _serializar_pedido(p, repartidores.get(p.Id_Repartidor), direcciones.get(p.Id_Direccion))
        for p in pedidos
    ]


@router.get("/factura/{id_factura}")
def obtener_pedido_por_factura(id_factura: int, db: Session = Depends(get_db)):
    pedido = (
        db.query(PedidoADomicilio)
        .filter(PedidoADomicilio.Id_Factura == id_factura)
        .first()
    )
    if not pedido:
        raise HTTPException(
            status_code=404,
            detail="Pedido a domicilio no encontrado para esta factura",
        )

    return _serializar_pedido(
        pedido,
        _cargar_repartidor(db, pedido.Id_Repartidor),
        _cargar_direccion(db, pedido.Id_Direccion),
    )


@router.patch("/{id_pedido}/entregar")
def marcar_pedido_entregado(id_pedido: int, db: Session = Depends(get_db)):
    """Pasa el pedido de 'En camino' (1) a 'Entregado' (2) y registra la hora de entrega."""
    pedido = (
        db.query(PedidoADomicilio)
        .filter(PedidoADomicilio.Id_PedidoADomicilio == id_pedido)
        .with_for_update()
        .first()
    )
    if not pedido:
        raise HTTPException(status_code=404, detail="Pedido a domicilio no encontrado")

    if pedido.estado_entrega == ESTADO_ENTREGADO:
        raise HTTPException(status_code=400, detail="Este pedido ya fue entregado")

    ahora = datetime.now()
    if pedido.hora_salida is None:
        pedido.hora_salida = ahora
    elif ahora < pedido.hora_salida:
        ahora = pedido.hora_salida

    pedido.estado_entrega = ESTADO_ENTREGADO
    pedido.hora_entrega = ahora
    try:
        db.commit()
    except Exception:
        db.rollback()
        raise HTTPException(status_code=500, detail="No se pudo actualizar el pedido")

    db.refresh(pedido)
    return _serializar_pedido(
        pedido,
        _cargar_repartidor(db, pedido.Id_Repartidor),
        _cargar_direccion(db, pedido.Id_Direccion),
    )
