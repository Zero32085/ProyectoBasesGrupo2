from sqlalchemy.orm import Session, joinedload
from fastapi import HTTPException, status
from app.models.models import Ciudad, Departamento, Pais
from app.schemas.schemas import DepartamentoCreate, DepartamentoUpdate


def get_departamento_por_nombre_en_pais(
    db: Session, nombre: str, id_pais: int, excluir_id: int | None = None
) -> Departamento | None:
    query = db.query(Departamento).filter(
        Departamento.nombre == nombre,
        Departamento.Id_Pais == id_pais,
    )
    if excluir_id is not None:
        query = query.filter(Departamento.Id_Departamento != excluir_id)
    return query.first()


def validar_pais_existe(db: Session, id_pais: int) -> Pais:
    pais = db.query(Pais).filter(Pais.Id_Pais == id_pais).first()
    if not pais:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="El pais seleccionado no existe",
        )
    return pais


def registrar_departamento(db: Session, data: DepartamentoCreate) -> Departamento:
    nombre_limpio = data.nombre.strip()
    validar_pais_existe(db, data.Id_Pais)

    if get_departamento_por_nombre_en_pais(db, nombre_limpio, data.Id_Pais):
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Ya existe un departamento con ese nombre en el pais seleccionado",
        )

    try:
        nuevo_departamento = Departamento(
            Id_Pais=data.Id_Pais,
            nombre=nombre_limpio,
            estado=data.estado,
        )
        db.add(nuevo_departamento)
        db.flush()
        db.commit()
        db.refresh(nuevo_departamento)
        return nuevo_departamento
    except HTTPException:
        raise
    except Exception as e:
        db.rollback()
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail=f"Error al registrar el departamento: {str(e)}",
        )


def obtener_departamentos(db: Session, solo_activos: bool = False):
    query = db.query(Departamento).options(joinedload(Departamento.pais))
    if solo_activos:
        query = query.filter(Departamento.estado == 1)
    return query.order_by(Departamento.Id_Departamento.desc()).all()


def actualizar_departamento(
    db: Session, id_departamento: int, data: DepartamentoUpdate
) -> Departamento:
    departamento = (
        db.query(Departamento)
        .filter(Departamento.Id_Departamento == id_departamento)
        .first()
    )
    if not departamento:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Departamento no encontrado",
        )

    nombre_limpio = data.nombre.strip()
    validar_pais_existe(db, data.Id_Pais)

    duplicado = get_departamento_por_nombre_en_pais(
        db, nombre_limpio, data.Id_Pais, excluir_id=id_departamento
    )
    if duplicado:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Ya existe otro departamento con ese nombre en el pais seleccionado",
        )

    try:
        departamento.Id_Pais = data.Id_Pais
        departamento.nombre = nombre_limpio
        departamento.estado = data.estado
        db.flush()
        db.commit()
        db.refresh(departamento)
        return departamento
    except HTTPException:
        raise
    except Exception as e:
        db.rollback()
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail=f"Error al actualizar el departamento: {str(e)}",
        )


def eliminar_departamento(db: Session, id_departamento: int) -> dict:
    departamento = (
        db.query(Departamento)
        .filter(Departamento.Id_Departamento == id_departamento)
        .first()
    )
    if not departamento:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Departamento no encontrado",
        )

    tiene_ciudades = (
        db.query(Ciudad)
        .filter(Ciudad.Id_Departamento == id_departamento)
        .first()
    )
    if tiene_ciudades:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="No se puede eliminar el departamento porque tiene ciudades asignadas",
        )

    try:
        db.delete(departamento)
        db.flush()
        db.commit()
        return {
            "mensaje": "Departamento eliminado correctamente",
            "id_departamento": id_departamento,
        }
    except HTTPException:
        raise
    except Exception as e:
        db.rollback()
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail=f"Error al eliminar el departamento: {str(e)}",
        )