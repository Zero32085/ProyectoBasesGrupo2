from sqlalchemy.orm import Session, joinedload
from fastapi import HTTPException, status
from app.models.models import Direccion, Ciudad, Departamento
from app.schemas.schemas import CiudadCreate, CiudadUpdate


def get_ciudad_por_nombre_en_departamento(
    db: Session, nombre: str, id_departamento: int, excluir_id: int | None = None
) -> Ciudad | None:
    query = db.query(Ciudad).filter(
        Ciudad.nombre == nombre,
        Ciudad.Id_Departamento == id_departamento,
    )
    if excluir_id is not None:
        query = query.filter(Ciudad.Id_Ciudad != excluir_id)
    return query.first()


def validar_departamento_existe(db: Session, id_departamento: int) -> Departamento:
    departamento = (
        db.query(Departamento)
        .filter(Departamento.Id_Departamento == id_departamento)
        .first()
    )
    if not departamento:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="El departamento seleccionado no existe",
        )
    return departamento


def registrar_ciudad(db: Session, data: CiudadCreate) -> Ciudad:
    nombre_limpio = data.nombre.strip()
    validar_departamento_existe(db, data.Id_Departamento)

    if get_ciudad_por_nombre_en_departamento(db, nombre_limpio, data.Id_Departamento):
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Ya existe una ciudad con ese nombre en el departamento seleccionado",
        )

    try:
        nueva_ciudad = Ciudad(
            Id_Departamento=data.Id_Departamento,
            nombre=nombre_limpio,
            estado=data.estado,
        )
        db.add(nueva_ciudad)
        db.flush()
        db.commit()
        db.refresh(nueva_ciudad)
        return nueva_ciudad
    except HTTPException:
        raise
    except Exception as e:
        db.rollback()
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail=f"Error al registrar la ciudad: {str(e)}",
        )


def obtener_ciudades(db: Session, solo_activos: bool = False):
    query = db.query(Ciudad).options(
        joinedload(Ciudad.departamento).joinedload(Departamento.pais)
    )
    if solo_activos:
        query = query.filter(Ciudad.estado == 1)
    return query.order_by(Ciudad.Id_Ciudad.desc()).all()


def actualizar_ciudad(
    db: Session, id_ciudad: int, data: CiudadUpdate
) -> Ciudad:
    ciudad = db.query(Ciudad).filter(Ciudad.Id_Ciudad == id_ciudad).first()
    if not ciudad:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Ciudad no encontrada",
        )

    nombre_limpio = data.nombre.strip()
    validar_departamento_existe(db, data.Id_Departamento)

    duplicado = get_ciudad_por_nombre_en_departamento(
        db, nombre_limpio, data.Id_Departamento, excluir_id=id_ciudad
    )
    if duplicado:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Ya existe otra ciudad con ese nombre en el departamento seleccionado",
        )

    try:
        ciudad.Id_Departamento = data.Id_Departamento
        ciudad.nombre = nombre_limpio
        ciudad.estado = data.estado
        db.flush()
        db.commit()
        db.refresh(ciudad)
        return ciudad
    except HTTPException:
        raise
    except Exception as e:
        db.rollback()
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail=f"Error al actualizar la ciudad: {str(e)}",
        )


def eliminar_ciudad(db: Session, id_ciudad: int) -> dict:
    ciudad = db.query(Ciudad).filter(Ciudad.Id_Ciudad == id_ciudad).first()
    if not ciudad:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Ciudad no encontrada",
        )

    tiene_direcciones = (
        db.query(Direccion)
        .filter(Direccion.Id_Ciudad == id_ciudad)
        .first()
    )
    if tiene_direcciones:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="No se puede eliminar la ciudad porque tiene direcciones asignadas",
        )

    try:
        db.delete(ciudad)
        db.flush()
        db.commit()
        return {
            "mensaje": "Ciudad eliminada correctamente",
            "id_ciudad": id_ciudad,
        }
    except HTTPException:
        raise
    except Exception as e:
        db.rollback()
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail=f"Error al eliminar la ciudad: {str(e)}",
        )