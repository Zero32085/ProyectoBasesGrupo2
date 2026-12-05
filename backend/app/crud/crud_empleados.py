from sqlalchemy import or_
from sqlalchemy.exc import IntegrityError
from sqlalchemy.orm import Session, contains_eager, joinedload

from app.crud.crud_personas import (
    ErrorCRUD,
    actualizar_persona,
    crear_persona,
    datos_persona,
    limpiar,
)
from app.models.models import (
    Empleado,
    Persona,
    RolEmpleado,
    SesionCaja,
    Sucursal,
    TurnoEmpleado,
)
from app.schemas.clientes_empleados import EmpleadoAdminCreate, EmpleadoAdminUpdate


def _etiqueta_turno(t: TurnoEmpleado | None) -> str | None:
    if not t:
        return None
    return f"{t.tipo_turno} ({t.hora_inicio:%H:%M}-{t.hora_finalizacion:%H:%M})"


def _empleado_dict(e: Empleado) -> dict:
    return {
        "Id_Empleado": e.Id_Empleado,
        "codigo_empleado": e.codigo_empleado,
        "Id_Persona": e.Id_Persona,
        "salario_base": e.salario_base,
        "fecha_contratacion": e.fecha_contratacion,
        "Id_RolEmpleado": e.Id_RolEmpleado,
        "rol": e.rol_empleado.nombre if e.rol_empleado else None,
        "Id_TurnoEmpleado": e.Id_TurnoEmpleado,
        "turno": _etiqueta_turno(e.turno_empleado),
        "Id_Sucursal": e.Id_Sucursal,
        "sucursal": e.sucursal.nombre_sucursal if e.sucursal else None,
        **datos_persona(e.persona),
    }


def _validar_relaciones(db: Session, id_rol=None, id_turno=None, id_sucursal=None) -> None:
    if id_rol is not None:
        rol = db.get(RolEmpleado, id_rol)
        if not rol:
            raise ErrorCRUD(400, "El rol seleccionado no existe")
        if rol.estado != 1:
            raise ErrorCRUD(400, "El rol seleccionado está inactivo")
    if id_turno is not None and not db.get(TurnoEmpleado, id_turno):
        raise ErrorCRUD(400, "El turno seleccionado no existe")
    if id_sucursal is not None:
        sucursal = db.get(Sucursal, id_sucursal)
        if not sucursal:
            raise ErrorCRUD(400, "La sucursal seleccionada no existe")
        if sucursal.estado != 1:
            raise ErrorCRUD(400, "La sucursal seleccionada está inactiva")


def _validar_codigo_unico(db: Session, codigo: str, excluir_id_empleado: int | None = None) -> None:
    q = db.query(Empleado).filter(Empleado.codigo_empleado == codigo)
    if excluir_id_empleado is not None:
        q = q.filter(Empleado.Id_Empleado != excluir_id_empleado)
    if q.first():
        raise ErrorCRUD(409, "El código de empleado ya está registrado")


def _validar_sin_caja_abierta(db: Session, id_empleado: int) -> None:
    abierta = (
        db.query(SesionCaja)
        .filter(
            SesionCaja.Id_Empleado == id_empleado,
            SesionCaja.estado == 1,
            SesionCaja.fecha_cierre.is_(None),
        )
        .first()
    )
    if abierta:
        raise ErrorCRUD(409, "El empleado tiene una caja abierta. Debe cerrarla antes de desactivarlo")


def _query_base(db: Session):
    return (
        db.query(Empleado)
        .join(Empleado.persona)
        .options(
            contains_eager(Empleado.persona),
            joinedload(Empleado.rol_empleado),
            joinedload(Empleado.turno_empleado),
            joinedload(Empleado.sucursal),
        )
    )


def listar_empleados(db: Session, buscar: str | None = None, solo_activos: bool = False) -> list[dict]:
    q = _query_base(db)
    if solo_activos:
        q = q.filter(Persona.estado == 1)
    if buscar and buscar.strip():
        patron = f"%{buscar.strip()}%"
        q = q.filter(
            or_(
                Empleado.codigo_empleado.ilike(patron),
                Persona.primer_nombre.ilike(patron),
                Persona.primer_apellido.ilike(patron),
                Persona.correo.ilike(patron),
                Persona.dni.ilike(patron),
            )
        )
    return [_empleado_dict(e) for e in q.order_by(Empleado.Id_Empleado).all()]


def obtener_empleado(db: Session, id_empleado: int) -> dict:
    empleado = db.get(Empleado, id_empleado)
    if not empleado:
        raise ErrorCRUD(404, "El empleado no existe")
    return _empleado_dict(empleado)


def crear_empleado(db: Session, data: EmpleadoAdminCreate) -> dict:
    codigo = data.codigo_empleado.strip().upper()
    if not codigo:
        raise ErrorCRUD(400, "El código de empleado es obligatorio")
    _validar_codigo_unico(db, codigo)
    _validar_relaciones(db, data.Id_RolEmpleado, data.Id_TurnoEmpleado, data.Id_Sucursal)
    try:
        persona = crear_persona(db, data)
        empleado = Empleado(
            codigo_empleado=codigo,
            Id_Persona=persona.Id_Persona,
            salario_base=data.salario_base,
            fecha_contratacion=data.fecha_contratacion,
            Id_RolEmpleado=data.Id_RolEmpleado,
            Id_TurnoEmpleado=data.Id_TurnoEmpleado,
            Id_Sucursal=data.Id_Sucursal,
        )
        db.add(empleado)
        db.commit()
    except ErrorCRUD:
        db.rollback()
        raise
    except IntegrityError:
        db.rollback()
        raise ErrorCRUD(409, "Ya existe un registro con esos datos (correo, DNI o código)")
    db.refresh(empleado)
    return _empleado_dict(empleado)


def actualizar_empleado(db: Session, id_empleado: int, data: EmpleadoAdminUpdate) -> dict:
    empleado = db.get(Empleado, id_empleado)
    if not empleado:
        raise ErrorCRUD(404, "El empleado no existe")

    cambios = data.model_dump(exclude_unset=True)
    try:
        if cambios.get("codigo_empleado") is not None:
            codigo = cambios["codigo_empleado"].strip().upper()
            if not codigo:
                raise ErrorCRUD(400, "El código de empleado no puede estar vacío")
            _validar_codigo_unico(db, codigo, excluir_id_empleado=empleado.Id_Empleado)
            empleado.codigo_empleado = codigo

        _validar_relaciones(
            db,
            cambios.get("Id_RolEmpleado"),
            cambios.get("Id_TurnoEmpleado"),
            cambios.get("Id_Sucursal"),
        )
        for campo in ("Id_RolEmpleado", "Id_TurnoEmpleado", "Id_Sucursal", "salario_base", "fecha_contratacion"):
            if cambios.get(campo) is not None:
                setattr(empleado, campo, cambios[campo])

        if cambios.get("estado") == 0:
            _validar_sin_caja_abierta(db, empleado.Id_Empleado)

        actualizar_persona(db, empleado.persona, cambios)
        db.commit()
    except ErrorCRUD:
        db.rollback()
        raise
    except IntegrityError:
        db.rollback()
        raise ErrorCRUD(409, "Ya existe un registro con esos datos (correo, DNI o código)")
    db.refresh(empleado)
    return _empleado_dict(empleado)


def desactivar_empleado(db: Session, id_empleado: int) -> dict:
    """Borrado lógico: el empleado tiene facturas y sesiones de caja asociadas."""
    empleado = db.get(Empleado, id_empleado)
    if not empleado:
        raise ErrorCRUD(404, "El empleado no existe")
    _validar_sin_caja_abierta(db, empleado.Id_Empleado)
    empleado.persona.estado = 0
    db.commit()
    db.refresh(empleado)
    return _empleado_dict(empleado)


def obtener_catalogos(db: Session) -> dict:
    roles = db.query(RolEmpleado).filter(RolEmpleado.estado == 1).order_by(RolEmpleado.nombre).all()
    turnos = db.query(TurnoEmpleado).order_by(TurnoEmpleado.Id_TurnoEmpleado).all()
    sucursales = db.query(Sucursal).filter(Sucursal.estado == 1).order_by(Sucursal.nombre_sucursal).all()
    return {
        "roles": [{"Id_RolEmpleado": r.Id_RolEmpleado, "nombre": r.nombre} for r in roles],
        "turnos": [
            {"Id_TurnoEmpleado": t.Id_TurnoEmpleado, "etiqueta": f"{t.descripcion or t.tipo_turno} · {_etiqueta_turno(t)}"}
            for t in turnos
        ],
        "sucursales": [
            {"Id_Sucursal": s.Id_Sucursal, "nombre_sucursal": s.nombre_sucursal} for s in sucursales
        ],
    }
