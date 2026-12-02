from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session

from app.crud import crud_empleados
from app.crud.crud_personas import ErrorCRUD
from app.database import SessionLocal
from app.schemas.clientes_empleados import (
    EmpleadoAdminCreate,
    EmpleadoAdminOut,
    EmpleadoAdminUpdate,
    EmpleadoCatalogosOut,
)

router = APIRouter(prefix="/empleados", tags=["Empleados"])


def get_db():
    db = SessionLocal()
    try:
        yield db
    finally:
        db.close()


def _http(e: ErrorCRUD) -> HTTPException:
    return HTTPException(status_code=e.status_code, detail=e.detail)


@router.get("", response_model=list[EmpleadoAdminOut])
def listar_empleados(buscar: str | None = None, solo_activos: bool = False, db: Session = Depends(get_db)):
    return crud_empleados.listar_empleados(db, buscar, solo_activos)


# Esta ruta va ANTES de "/{id_empleado}" para que "catalogos" no se interprete como un id
@router.get("/catalogos", response_model=EmpleadoCatalogosOut)
def catalogos(db: Session = Depends(get_db)):
    """Roles, turnos y sucursales para llenar los select del formulario."""
    return crud_empleados.obtener_catalogos(db)


@router.get("/{id_empleado}", response_model=EmpleadoAdminOut)
def obtener_empleado(id_empleado: int, db: Session = Depends(get_db)):
    try:
        return crud_empleados.obtener_empleado(db, id_empleado)
    except ErrorCRUD as e:
        raise _http(e)


@router.post("/registro", response_model=EmpleadoAdminOut, status_code=201)
def crear_empleado(data: EmpleadoAdminCreate, db: Session = Depends(get_db)):
    try:
        return crud_empleados.crear_empleado(db, data)
    except ErrorCRUD as e:
        raise _http(e)


@router.put("/{id_empleado}", response_model=EmpleadoAdminOut)
def actualizar_empleado(id_empleado: int, data: EmpleadoAdminUpdate, db: Session = Depends(get_db)):
    try:
        return crud_empleados.actualizar_empleado(db, id_empleado, data)
    except ErrorCRUD as e:
        raise _http(e)


@router.delete("/{id_empleado}", response_model=EmpleadoAdminOut)
def desactivar_empleado(id_empleado: int, db: Session = Depends(get_db)):
    """Borrado lógico: deja a la persona con estado 0."""
    try:
        return crud_empleados.desactivar_empleado(db, id_empleado)
    except ErrorCRUD as e:
        raise _http(e)
