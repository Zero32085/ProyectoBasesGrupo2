from sqlalchemy.orm import Session, joinedload
from fastapi import HTTPException, status
from decimal import Decimal, ROUND_HALF_UP
from datetime import timedelta
from app.models.models import Pais, Departamento
from app.schemas.schemas import PaisCreate, PaisUpdate, PaisOut

def get_pais_por_nombre(db: Session, nombre: str)-> Pais | None:
    return db.query(Pais).filter(Pais.nombre == nombre).first()

def get_pais_por_codigoIso(db: Session, codigo_iso: str)-> Pais | None:
    return db.query(Pais).filter(Pais.codigo_iso == codigo_iso).first()


def registrar_pais(db: Session, data: PaisCreate) -> Pais:
    
    if get_pais_por_nombre(db, data.nombre.strip()):
        raise HTTPException(
            status_code=400, detail="Ya existe un pais registrado con ese nombre"
            )

    if get_pais_por_codigoIso(db, data.codigo_iso.strip()):
        raise HTTPException(
            status_code=400, detail="Ya existe un pais registrado con ese codigo ISO"
            )


    try:
    
        nuevo_pais = Pais(
            nombre = data.nombre.strip(),
            codigo_iso = data.codigo_iso.strip(),
            moneda = data.moneda.strip(),
            estado = data.estado
        )
        db.add(nuevo_pais)
        db.flush() 
        db.commit()
        db.refresh(nuevo_pais)
        return nuevo_pais

    except HTTPException:
        raise
    except Exception as e:
        db.rollback()
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail=f"Error al registrar el pais: {str(e)}"
        )


def obtener_paises(db: Session, solo_activos: bool = False):
    query = db.query(Pais)
    if solo_activos:
        query = query.filter(Pais.estado == 1)
    return (query.order_by(Pais.Id_Pais.desc()).all())

def actualizar_pais(db: Session, id_pais: int, data: PaisUpdate) -> Pais:
    pais = db.query(Pais).filter(Pais.Id_Pais == id_pais).first()
    if not pais:
        raise HTTPException(
            status_code=404, detail="Pais no encontrado"
        )

    codigoIso_limpio = data.codigo_iso.strip()
    duplicado = (
        db.query(Pais)
        .filter(Pais.codigo_iso == codigoIso_limpio, Pais.Id_Pais != id_pais)
        .first()
    )
    if duplicado:
        raise HTTPException(
            status_code=400, detail="Ya existe otro pais registrado con ese codigoIso"
        )

    try:

        pais.nombre = data.nombre.strip()
        pais.codigo_iso = codigoIso_limpio
        pais.moneda = data.moneda.strip()
        pais.estado = data.estado
        db.flush()
        db.commit()
        db.refresh(pais)
        return pais

    except HTTPException:
        raise
    except Exception as e:
        db.rollback()
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail=f"Error al actualizar el pais: {str(e)}",
        )

def eliminar_pais(db: Session, id_pais: int) -> dict:
    pais = (
        db.query(Pais)
        .filter(Pais.Id_Pais == id_pais)
        .first()
    )
    if not pais:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Pais no encontrado",
        )

    tiene_departamentos = (
        db.query(Departamento)
        .filter(Departamento.Id_Pais == id_pais)
        .first()
    )
    if tiene_departamentos:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="No se puede eliminar el pais porque tiene departamentos asignados",
        )

    try:
        db.delete(pais)
        db.flush()
        db.commit()
        return {"mensaje": "Pais eliminado correctamente", "id_pais": id_pais}

    except HTTPException:
        raise
    except Exception as e:
        db.rollback()
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail=f"Error al eliminar el pais: {str(e)}",
        )