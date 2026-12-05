from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session

from app.crud import crud_clientes
from app.crud.crud_personas import ErrorCRUD
from app.database import SessionLocal
from app.schemas.clientes_empleados import (
    ClienteAdminCreate,
    ClienteAdminOut,
    ClienteAdminUpdate,
)

router = APIRouter(prefix="/clientes", tags=["Clientes"])


def get_db():
    db = SessionLocal()
    try:
        yield db
    finally:
        db.close()


def _http(e: ErrorCRUD) -> HTTPException:
    return HTTPException(status_code=e.status_code, detail=e.detail)


@router.get("", response_model=list[ClienteAdminOut])
def listar_clientes(buscar: str | None = None, solo_activos: bool = False, db: Session = Depends(get_db)):
    return crud_clientes.listar_clientes(db, buscar, solo_activos)


@router.get("/{id_cliente}", response_model=ClienteAdminOut)
def obtener_cliente(id_cliente: int, db: Session = Depends(get_db)):
    try:
        return crud_clientes.obtener_cliente(db, id_cliente)
    except ErrorCRUD as e:
        raise _http(e)


@router.post("/registro", response_model=ClienteAdminOut, status_code=201)
def crear_cliente(data: ClienteAdminCreate, db: Session = Depends(get_db)):
    try:
        return crud_clientes.crear_cliente(db, data)
    except ErrorCRUD as e:
        raise _http(e)


@router.put("/{id_cliente}", response_model=ClienteAdminOut)
def actualizar_cliente(id_cliente: int, data: ClienteAdminUpdate, db: Session = Depends(get_db)):
    try:
        return crud_clientes.actualizar_cliente(db, id_cliente, data)
    except ErrorCRUD as e:
        raise _http(e)


@router.delete("/{id_cliente}", response_model=ClienteAdminOut)
def desactivar_cliente(id_cliente: int, db: Session = Depends(get_db)):
    """Borrado lógico: deja a la persona con estado 0."""
    try:
        return crud_clientes.desactivar_cliente(db, id_cliente)
    except ErrorCRUD as e:
        raise _http(e)
