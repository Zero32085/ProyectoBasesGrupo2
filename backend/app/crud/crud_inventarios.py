from fastapi import HTTPException, status
from sqlalchemy.exc import IntegrityError
from sqlalchemy.orm import Session
from app.models.models import Inventario
from app.schemas.schemas import InventarioCreate, InventarioUpdate

def get_inventarios(db: Session) -> list[Inventario]:
    return db.query(Inventario).all()

def get_inventarios_id(db: Session, id: int) -> Inventario | None:
    return db.query(Inventario).filter(Inventario.Id_Inventario == id).first()

# Seleccionar inventario por producto, sucursal y lote
def get_inventario_existente(db: Session, id_producto: int, id_sucursal: int, id_lote: int) -> Inventario | None:
    return db.query(Inventario).filter(
        Inventario.Id_Producto == id_producto,
        Inventario.Id_Sucursal == id_sucursal,
        Inventario.Id_lote_vencimiento == id_lote
    ).first()

def crear_inventarios(db: Session, data: InventarioCreate) -> Inventario | None:
    if get_inventario_existente(db, data.Id_Producto, data.Id_Sucursal, data.Id_lote_vencimiento):
        return None

    nuevo_inventario = Inventario(
        Id_Producto=data.Id_Producto,
        Id_Sucursal=data.Id_Sucursal,
        Id_lote_vencimiento=data.Id_lote_vencimiento,
        stock_actual=data.stock_actual
    )

    db.add(nuevo_inventario)
    db.commit()
    db.refresh(nuevo_inventario)

    return nuevo_inventario

def actualizar_inventarios(db: Session, id: int, data: InventarioUpdate) -> Inventario | None:
    inv = get_inventarios_id(db, id)

    if inv is None:
        return None

    inv.stock_actual = data.stock_actual

    db.commit()
    db.refresh(inv)

    return inv

def eliminar_inventario(db: Session, id_inventario: int) -> dict:
    inventario = (
        db.query(Inventario)
        .filter(Inventario.Id_Inventario == id_inventario)
        .first()
    )
    if not inventario:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Inventario no encontrado",
        )

    try:
        db.delete(inventario)
        db.commit()
        return {"mensaje": "Inventario eliminado correctamente", "id_inventario": id_inventario}
    except HTTPException:
        raise
    except IntegrityError:
        db.rollback()
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="No se puede eliminar el registro de inventario porque tiene movimientos asociados",
        )
    except Exception as e:
        db.rollback()
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail=f"Error al eliminar el inventario: {str(e)}",
        )