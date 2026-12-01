from sqlalchemy.orm import Session, joinedload
from fastapi import HTTPException, status
from app.models.models import Ciudad, Cliente, Direccion
from app.schemas.schema_direcciones import DireccionCreate
from app.models.models import Direccion, Ciudad, Departamento, Proveedor, Sucursal
from app.schemas.schemas import DireccionCreate, DireccionUpdate


def get_direccion_por_colonia_en_ciudad(
    db: Session, colonia: str, id_ciudad: int, excluir_id: int | None = None
) -> Direccion | None:
    query = db.query(Direccion).filter(
        Direccion.colonia == colonia,
        Direccion.Id_Ciudad == id_ciudad,
    )
    if excluir_id is not None:
        query = query.filter(Direccion.Id_Direccion != excluir_id)
    return query.first()


def validar_ciudad_existe(db: Session, id_ciudad: int) -> Ciudad:
    ciudad = db.query(Ciudad).filter(Ciudad.Id_Ciudad == id_ciudad).first()
    if not ciudad:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="La ciudad seleccionada no existe",
        )
    return ciudad


def cargar_direccion_completa(db: Session, id_direccion: int) -> Direccion | None:
    return (
        db.query(Direccion)
        .options(
            joinedload(Direccion.ciudad)
            .joinedload(Ciudad.departamento)
            .joinedload(Departamento.pais)
        )
        .filter(Direccion.Id_Direccion == id_direccion)
        .first()
    )


def get_cliente_por_persona(db: Session, id_persona: int) -> Cliente | None:
    return db.query(Cliente).filter(Cliente.Id_Persona == id_persona).first()


def get_ciudad_por_id(db: Session, id_ciudad: int) -> Ciudad | None:
    return db.query(Ciudad).filter(Ciudad.Id_Ciudad == id_ciudad).first()


def asignar_direccion_cliente(
    db: Session,
    id_persona: int,
    data: DireccionCreate,
) -> dict | None:
    cliente = get_cliente_por_persona(db, id_persona)
    if not cliente:
        return None

    ciudad = get_ciudad_por_id(db, data.Id_Ciudad)
    if not ciudad:
        raise ValueError("La ciudad seleccionada no existe")

    try:
        nueva_direccion = Direccion(
            Id_Ciudad=data.Id_Ciudad,
            colonia=data.colonia.strip(),
            calle=data.calle.strip() if data.calle and data.calle.strip() else None,
            referencia=data.referencia.strip(),
            nombre_destinatario=(
                data.nombre_destinatario.strip()
                if data.nombre_destinatario and data.nombre_destinatario.strip()
                else None
            ),
        )
        db.add(nueva_direccion)
        db.flush()

        cliente.Id_Direccion = nueva_direccion.Id_Direccion
        db.commit()
        db.refresh(nueva_direccion)
        db.refresh(cliente)

        return {
            "Id_Cliente": cliente.Id_Cliente,
            "Id_Persona": cliente.Id_Persona,
            "Id_Direccion": nueva_direccion.Id_Direccion,
            "direccion": nueva_direccion,
        }
    except Exception:
        db.rollback()
        raise


def registrar_direccion(db: Session, data: DireccionCreate) -> Direccion:
    colonia_limpia = data.colonia.strip()
    validar_ciudad_existe(db, data.Id_Ciudad)

    if get_direccion_por_colonia_en_ciudad(db, colonia_limpia, data.Id_Ciudad):
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Ya existe esa zona o colonia registrada en la ciudad seleccionada",
        )

    referencia_limpia = (
        data.referencia.strip()
        if data.referencia and data.referencia.strip()
        else f"Zona/Colonia: {colonia_limpia}"
    )

    try:
        nueva_direccion = Direccion(
            Id_Ciudad=data.Id_Ciudad,
            colonia=colonia_limpia,
            calle=None,
            referencia=referencia_limpia,
            estado=data.estado,
        )
        db.add(nueva_direccion)
        db.flush()
        db.commit()
        db.refresh(nueva_direccion)
        return nueva_direccion
    except HTTPException:
        raise
    except Exception as e:
        db.rollback()
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail=f"Error al registrar la direccion: {str(e)}",
        )


def obtener_direcciones(db: Session):
    return (
        db.query(Direccion)
        .options(
            joinedload(Direccion.ciudad)
            .joinedload(Ciudad.departamento)
            .joinedload(Departamento.pais)
        )
        .order_by(Direccion.Id_Direccion.desc())
        .all()
    )


def actualizar_direccion(
    db: Session, id_direccion: int, data: DireccionUpdate
) -> Direccion:
    direccion = (
        db.query(Direccion)
        .filter(Direccion.Id_Direccion == id_direccion)
        .first()
    )
    if not direccion:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Direccion no encontrada",
        )

    colonia_limpia = data.colonia.strip()
    validar_ciudad_existe(db, data.Id_Ciudad)

    duplicado = get_direccion_por_colonia_en_ciudad(
        db, colonia_limpia, data.Id_Ciudad, excluir_id=id_direccion
    )
    if duplicado:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Ya existe otra direccion con esa zona o colonia en la ciudad seleccionada",
        )

    referencia_limpia = (
        data.referencia.strip()
        if data.referencia and data.referencia.strip()
        else (direccion.referencia or f"Zona/Colonia: {colonia_limpia}")
    )

    try:
        direccion.Id_Ciudad = data.Id_Ciudad
        direccion.colonia = colonia_limpia
        direccion.referencia = referencia_limpia
        direccion.estado = data.estado
        db.flush()
        db.commit()
        db.refresh(direccion)
        return direccion
    except HTTPException:
        raise
    except Exception as e:
        db.rollback()
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail=f"Error al actualizar la direccion: {str(e)}",
        )


def eliminar_direccion(db: Session, id_direccion: int) -> dict:
    direccion = (
        db.query(Direccion)
        .filter(Direccion.Id_Direccion == id_direccion)
        .first()
    )
    if not direccion:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Direccion no encontrada",
        )

    tiene_proveedores = (
        db.query(Proveedor)
        .filter(Proveedor.Id_Direccion == id_direccion)
        .first()
    )
    if tiene_proveedores:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="No se puede eliminar la direccion porque tiene proveedores asignados",
        )

    tiene_sucursales = (
        db.query(Sucursal)
        .filter(Sucursal.Id_Direccion == id_direccion)
        .first()
    )
    if tiene_sucursales:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="No se puede eliminar la direccion porque tiene una sucursal asignada",
        )

    try:
        db.delete(direccion)
        db.flush()
        db.commit()
        return {
            "mensaje": "Direccion eliminada correctamente",
            "id_direccion": id_direccion,
        }
    except HTTPException:
        raise
    except Exception as e:
        db.rollback()
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail=f"Error al eliminar la direccion: {str(e)}",
        )
