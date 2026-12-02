"""Piezas compartidas por el CRUD de clientes y el de empleados (datos de la tabla personas)."""
from sqlalchemy import func
from sqlalchemy.orm import Session

from app.crud.crud import _hash_password
from app.models.models import Persona

CAMPOS_OBLIGATORIOS = ("primer_nombre", "primer_apellido", "correo")
CAMPOS_OPCIONALES = ("dni", "segundo_nombre", "segundo_apellido", "fecha_nacimiento", "telefono")


class ErrorCRUD(Exception):
    """Error de regla de negocio; el router lo convierte en HTTPException."""

    def __init__(self, status_code: int, detail: str):
        self.status_code = status_code
        self.detail = detail
        super().__init__(detail)


def limpiar(valor):
    """Quita espacios; un texto vacío pasa a None (importante para columnas UNIQUE como dni o rtn)."""
    if isinstance(valor, str):
        valor = valor.strip()
        return valor or None
    return valor


def validar_persona_unica(
    db: Session,
    correo: str | None = None,
    dni: str | None = None,
    excluir_id_persona: int | None = None,
) -> None:
    if correo:
        q = db.query(Persona).filter(func.lower(Persona.correo) == correo.lower())
        if excluir_id_persona is not None:
            q = q.filter(Persona.Id_Persona != excluir_id_persona)
        if q.first():
            raise ErrorCRUD(409, "El correo ya está registrado")
    if dni:
        q = db.query(Persona).filter(Persona.dni == dni)
        if excluir_id_persona is not None:
            q = q.filter(Persona.Id_Persona != excluir_id_persona)
        if q.first():
            raise ErrorCRUD(409, "El DNI ya está registrado")


def crear_persona(db: Session, data) -> Persona:
    """Inserta (flush, sin commit) una persona nueva con la contraseña en bcrypt."""
    correo = data.correo.strip().lower()
    dni = limpiar(data.dni)
    validar_persona_unica(db, correo, dni)
    persona = Persona(
        dni=dni,
        primer_nombre=data.primer_nombre.strip(),
        segundo_nombre=limpiar(data.segundo_nombre),
        primer_apellido=data.primer_apellido.strip(),
        segundo_apellido=limpiar(data.segundo_apellido),
        correo=correo,
        contrasena_hash=_hash_password(data.password),
        fecha_nacimiento=data.fecha_nacimiento,
        telefono=limpiar(data.telefono),
        estado=1,
    )
    db.add(persona)
    db.flush()
    return persona


def actualizar_persona(db: Session, persona: Persona, cambios: dict) -> None:
    """Aplica solo los campos enviados. Los obligatorios no se pueden dejar en blanco."""
    cambios = dict(cambios)

    for campo in CAMPOS_OBLIGATORIOS:
        if campo in cambios:
            valor = limpiar(cambios[campo])
            if valor is None:
                cambios.pop(campo)
            else:
                cambios[campo] = valor.lower() if campo == "correo" else valor

    for campo in CAMPOS_OPCIONALES:
        if campo in cambios:
            cambios[campo] = limpiar(cambios[campo])

    validar_persona_unica(
        db,
        correo=cambios.get("correo"),
        dni=cambios.get("dni"),
        excluir_id_persona=persona.Id_Persona,
    )

    for campo in CAMPOS_OBLIGATORIOS + CAMPOS_OPCIONALES:
        if campo in cambios:
            setattr(persona, campo, cambios[campo])

    if cambios.get("password"):
        persona.contrasena_hash = _hash_password(cambios["password"])
    if cambios.get("estado") is not None:
        persona.estado = cambios["estado"]


def datos_persona(persona: Persona) -> dict:
    return {
        "dni": persona.dni,
        "primer_nombre": persona.primer_nombre,
        "segundo_nombre": persona.segundo_nombre,
        "primer_apellido": persona.primer_apellido,
        "segundo_apellido": persona.segundo_apellido,
        "correo": persona.correo,
        "fecha_nacimiento": persona.fecha_nacimiento,
        "telefono": persona.telefono,
        "estado": persona.estado,
    }
