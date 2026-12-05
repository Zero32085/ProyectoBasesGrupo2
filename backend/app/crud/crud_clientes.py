from sqlalchemy import or_
from sqlalchemy.exc import IntegrityError
from sqlalchemy.orm import Session, contains_eager

from app.crud.crud_personas import (
    ErrorCRUD,
    actualizar_persona,
    crear_persona,
    datos_persona,
    limpiar,
)
from app.models.models import Cliente, Direccion, Persona
from app.schemas.clientes_empleados import ClienteAdminCreate, ClienteAdminUpdate


def _cliente_dict(cliente: Cliente) -> dict:
    return {
        "Id_Cliente": cliente.Id_Cliente,
        "Id_Persona": cliente.Id_Persona,
        "Id_Direccion": cliente.Id_Direccion,
        "rtn": cliente.rtn,
        "razon_social": cliente.razon_social,
        **datos_persona(cliente.persona),
    }


def _validar_direccion(db: Session, id_direccion: int) -> None:
    if not db.get(Direccion, id_direccion):
        raise ErrorCRUD(400, "La dirección seleccionada no existe")


def _validar_rtn_unico(db: Session, rtn: str | None, excluir_id_cliente: int | None = None) -> None:
    if not rtn:
        return
    q = db.query(Cliente).filter(Cliente.rtn == rtn)
    if excluir_id_cliente is not None:
        q = q.filter(Cliente.Id_Cliente != excluir_id_cliente)
    if q.first():
        raise ErrorCRUD(409, "El RTN ya está registrado")


def listar_clientes(db: Session, buscar: str | None = None, solo_activos: bool = False) -> list[dict]:
    q = db.query(Cliente).join(Cliente.persona).options(contains_eager(Cliente.persona))
    if solo_activos:
        q = q.filter(Persona.estado == 1)
    if buscar and buscar.strip():
        patron = f"%{buscar.strip()}%"
        q = q.filter(
            or_(
                Persona.primer_nombre.ilike(patron),
                Persona.primer_apellido.ilike(patron),
                Persona.correo.ilike(patron),
                Persona.dni.ilike(patron),
                Cliente.rtn.ilike(patron),
                Cliente.razon_social.ilike(patron),
            )
        )
    return [_cliente_dict(c) for c in q.order_by(Cliente.Id_Cliente).all()]


def obtener_cliente(db: Session, id_cliente: int) -> dict:
    cliente = db.get(Cliente, id_cliente)
    if not cliente:
        raise ErrorCRUD(404, "El cliente no existe")
    return _cliente_dict(cliente)


def crear_cliente(db: Session, data: ClienteAdminCreate) -> dict:
    _validar_direccion(db, data.Id_Direccion)
    rtn = limpiar(data.rtn)
    _validar_rtn_unico(db, rtn)
    try:
        persona = crear_persona(db, data)
        cliente = Cliente(
            Id_Persona=persona.Id_Persona,
            Id_Direccion=data.Id_Direccion,
            rtn=rtn,
            razon_social=limpiar(data.razon_social),
        )
        db.add(cliente)
        db.commit()
    except ErrorCRUD:
        db.rollback()
        raise
    except IntegrityError:
        db.rollback()
        raise ErrorCRUD(409, "Ya existe un registro con esos datos (correo, DNI o RTN)")
    db.refresh(cliente)
    return _cliente_dict(cliente)


def actualizar_cliente(db: Session, id_cliente: int, data: ClienteAdminUpdate) -> dict:
    cliente = db.get(Cliente, id_cliente)
    if not cliente:
        raise ErrorCRUD(404, "El cliente no existe")

    cambios = data.model_dump(exclude_unset=True)
    try:
        if cambios.get("Id_Direccion") is not None:
            _validar_direccion(db, cambios["Id_Direccion"])
            cliente.Id_Direccion = cambios["Id_Direccion"]
        if "rtn" in cambios:
            rtn = limpiar(cambios["rtn"])
            _validar_rtn_unico(db, rtn, excluir_id_cliente=cliente.Id_Cliente)
            cliente.rtn = rtn
        if "razon_social" in cambios:
            cliente.razon_social = limpiar(cambios["razon_social"])

        actualizar_persona(db, cliente.persona, cambios)
        db.commit()
    except ErrorCRUD:
        db.rollback()
        raise
    except IntegrityError:
        db.rollback()
        raise ErrorCRUD(409, "Ya existe un registro con esos datos (correo, DNI o RTN)")
    db.refresh(cliente)
    return _cliente_dict(cliente)


def desactivar_cliente(db: Session, id_cliente: int) -> dict:
    """Borrado lógico: el cliente tiene facturas y pedidos, así que no se elimina la fila."""
    cliente = db.get(Cliente, id_cliente)
    if not cliente:
        raise ErrorCRUD(404, "El cliente no existe")
    cliente.persona.estado = 0
    db.commit()
    db.refresh(cliente)
    return _cliente_dict(cliente)
