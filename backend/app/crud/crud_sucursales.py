from sqlalchemy.orm import Session, joinedload
from fastapi import HTTPException, status
from app.models.models import Sucursal, Direccion, Ciudad, Departamento
from app.schemas.schemas import SucursalCreate, SucursalUpdate


def get_sucursal_por_nombre_en_direccion(
    db: Session, nombre_sucursal: str, id_direccion: int, excluir_id: int | None = None
) -> Sucursal | None:
    query = db.query(Sucursal).filter(
        Sucursal.nombre_sucursal == nombre_sucursal,
        Sucursal.Id_Direccion == id_direccion,
    )
    if excluir_id is not None:
        query = query.filter(Sucursal.Id_Sucursal != excluir_id)
    return query.first()


def validar_direccion_existe(db: Session, id_direccion: int) -> Direccion:
    direccion = (
        db.query(Direccion)
        .filter(Direccion.Id_Direccion == id_direccion)
        .first()
    )
    if not direccion:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="La direccion seleccionada no existe",
        )
    return direccion


def aplicar_datos_direccion(
    direccion: Direccion,
    nombre_sucursal: str,
    calle: str | None,
    referencia: str | None,
) -> None:
    calle_limpia = calle.strip() if calle and calle.strip() else None
    if referencia and referencia.strip():
        referencia_limpia = referencia.strip()
    elif direccion.referencia and direccion.referencia.strip():
        referencia_limpia = direccion.referencia.strip()
    else:
        referencia_limpia = f"Sucursal {nombre_sucursal} - {direccion.colonia}"

    direccion.calle = calle_limpia
    direccion.referencia = referencia_limpia


def _cargar_sucursal_completa(db: Session, id_sucursal: int) -> Sucursal | None:
    return (
        db.query(Sucursal)
        .options(
            joinedload(Sucursal.direccion)
            .joinedload(Direccion.ciudad)
            .joinedload(Ciudad.departamento)
            .joinedload(Departamento.pais)
        )
        .filter(Sucursal.Id_Sucursal == id_sucursal)
        .first()
    )


def registrar_sucursal(db: Session, data: SucursalCreate) -> Sucursal:
    nombre_limpio = data.nombre_sucursal.strip()
    telefono_limpio = data.telefono.strip()
    direccion = validar_direccion_existe(db, data.Id_Direccion)

    if get_sucursal_por_nombre_en_direccion(db, nombre_limpio, data.Id_Direccion):
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Ya existe una sucursal con ese nombre en la direccion seleccionada",
        )

    try:
        aplicar_datos_direccion(
            direccion,
            nombre_sucursal=nombre_limpio,
            calle=data.calle,
            referencia=data.referencia,
        )

        nueva_sucursal = Sucursal(
            Id_Direccion=data.Id_Direccion,
            nombre_sucursal=nombre_limpio,
            telefono=telefono_limpio,
            estado=data.estado,
        )
        db.add(nueva_sucursal)
        db.flush()
        db.commit()
        return _cargar_sucursal_completa(db, nueva_sucursal.Id_Sucursal)
    except HTTPException:
        raise
    except Exception as e:
        db.rollback()
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail=f"Error al registrar la sucursal: {str(e)}",
        )


def obtener_sucursales(db: Session, solo_activos: bool = False):
    query = db.query(Sucursal).options(
        joinedload(Sucursal.direccion)
        .joinedload(Direccion.ciudad)
        .joinedload(Ciudad.departamento)
        .joinedload(Departamento.pais)
    )
    if solo_activos:
        query = query.filter(Sucursal.estado == 1)
    return query.order_by(Sucursal.Id_Sucursal.desc()).all()


def actualizar_sucursal(
    db: Session, id_sucursal: int, data: SucursalUpdate
) -> Sucursal:
    sucursal = (
        db.query(Sucursal)
        .filter(Sucursal.Id_Sucursal == id_sucursal)
        .first()
    )
    if not sucursal:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Sucursal no encontrada",
        )

    nombre_limpio = data.nombre_sucursal.strip()
    telefono_limpio = data.telefono.strip()
    direccion = validar_direccion_existe(db, data.Id_Direccion)

    duplicado = get_sucursal_por_nombre_en_direccion(
        db, nombre_limpio, data.Id_Direccion, excluir_id=id_sucursal
    )
    if duplicado:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Ya existe otra sucursal con ese nombre en la direccion seleccionada",
        )

    try:
        aplicar_datos_direccion(
            direccion,
            nombre_sucursal=nombre_limpio,
            calle=data.calle,
            referencia=data.referencia,
        )

        sucursal.Id_Direccion = data.Id_Direccion
        sucursal.nombre_sucursal = nombre_limpio
        sucursal.telefono = telefono_limpio
        sucursal.estado = data.estado
        db.flush()
        db.commit()
        return _cargar_sucursal_completa(db, sucursal.Id_Sucursal)
    except HTTPException:
        raise
    except Exception as e:
        db.rollback()
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail=f"Error al actualizar la sucursal: {str(e)}",
        )


def eliminar_sucursal(db: Session, id_sucursal: int) -> dict:
    sucursal = (
        db.query(Sucursal)
        .filter(Sucursal.Id_Sucursal == id_sucursal)
        .first()
    )
    if not sucursal:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Sucursal no encontrada",
        )

    try:
        db.delete(sucursal)
        db.flush()
        db.commit()
        return {
            "mensaje": "Sucursal eliminada correctamente",
            "id_sucursal": id_sucursal,
        }
    except HTTPException:
        raise
    except Exception as e:
        db.rollback()
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail=f"Error al eliminar la sucursal: {str(e)}",
        )