from fastapi import APIRouter, Depends, status
from sqlalchemy.orm import Session

from app.crud.crud_tarjeta import crear_tarjeta, listar_tarjetas_por_cliente
from app.database import SessionLocal
from app.schemas.schemas import TarjetaCreate, TarjetaOut

router = APIRouter(
    prefix="/tarjetas",
    tags=["Tarjetas"],
)


def get_db():
    db = SessionLocal()
    try:
        yield db
    finally:
        db.close()


@router.post("/registro", response_model=TarjetaOut, status_code=status.HTTP_201_CREATED)
def registrar_tarjeta(data: TarjetaCreate, db: Session = Depends(get_db)):
    return crear_tarjeta(db, data)


@router.get("/cliente/{id_cliente}", response_model=list[TarjetaOut])
def obtener_tarjetas_cliente(id_cliente: int, db: Session = Depends(get_db)):
    return listar_tarjetas_por_cliente(db, id_cliente)