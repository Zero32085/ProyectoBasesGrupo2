from datetime import date
from decimal import Decimal

from pydantic import BaseModel, ConfigDict, EmailStr, Field
from typing import Annotated, Optional



class _OutBase(BaseModel):
    model_config = ConfigDict(from_attributes=True)


# ---------- Datos de persona (comunes a clientes y empleados) ----------
class PersonaBase(BaseModel):
    dni: str | None = Field(default=None, max_length=13)
    primer_nombre: str = Field(min_length=1, max_length=80)
    segundo_nombre: str | None = Field(default=None, max_length=80)
    primer_apellido: str = Field(min_length=1, max_length=80)
    segundo_apellido: str | None = Field(default=None, max_length=80)
    correo: EmailStr
    fecha_nacimiento: date | None = None
    telefono: str | None = Field(default=None, max_length=20)


class PersonaUpdateBase(BaseModel):
    dni: str | None = Field(default=None, max_length=13)
    primer_nombre: str | None = Field(default=None, min_length=1, max_length=80)
    segundo_nombre: str | None = Field(default=None, max_length=80)
    primer_apellido: str | None = Field(default=None, min_length=1, max_length=80)
    segundo_apellido: str | None = Field(default=None, max_length=80)
    correo: EmailStr | None = None
    fecha_nacimiento: date | None = None
    telefono: str | None = Field(default=None, max_length=20)
    password: str | None = Field(default=None, min_length=8, max_length=72)
    estado: int | None = Field(default=None, ge=0, le=1)


# ---------- Clientes ----------
class ClienteAdminCreate(PersonaBase):
    password: str = Field(min_length=8, max_length=72)
    Id_Direccion: int
    rtn: str | None = Field(default=None, max_length=14)
    razon_social: str | None = Field(default=None, max_length=200)


class ClienteAdminUpdate(PersonaUpdateBase):
    Id_Direccion: int | None = None
    rtn: str | None = Field(default=None, max_length=14)
    razon_social: str | None = Field(default=None, max_length=200)


class ClienteAdminOut(_OutBase):
    Id_Cliente: int
    Id_Persona: int
    Id_Direccion: int
    rtn: str | None = None
    razon_social: str | None = None
    dni: str | None = None
    primer_nombre: str | None = None
    segundo_nombre: str | None = None
    primer_apellido: str | None = None
    segundo_apellido: str | None = None
    correo: str | None = None
    fecha_nacimiento: date | None = None
    telefono: str | None = None
    estado: int


# ---------- Empleados ----------
class EmpleadoAdminCreate(PersonaBase):
    password: str = Field(min_length=8, max_length=72)
    codigo_empleado: str = Field(min_length=1, max_length=10)
    salario_base: Decimal = Field(gt=0, max_digits=10, decimal_places=2)
    fecha_contratacion: date
    Id_RolEmpleado: int
    Id_TurnoEmpleado: int
    Id_Sucursal: int


class EmpleadoAdminUpdate(PersonaUpdateBase):
    #codigo_empleado: str | None = Field(default=None, min_length=1, max_length=10)
    #salario_base: Decimal | None = Field(default=None, gt=0, max_digits=10, decimal_places=2)
    codigo_empleado: Optional[str] = Field(default=None, min_length=1, max_length=10)
    salario_base: Optional[Annotated[Decimal, Field(gt=0, max_digits=10, decimal_places=2)]] = None
    fecha_contratacion: date | None = None
    Id_RolEmpleado: int | None = None
    Id_TurnoEmpleado: int | None = None
    Id_Sucursal: int | None = None


class EmpleadoAdminOut(_OutBase):
    Id_Empleado: int
    codigo_empleado: str
    Id_Persona: int
    salario_base: Decimal
    fecha_contratacion: date
    Id_RolEmpleado: int
    rol: str | None = None
    Id_TurnoEmpleado: int
    turno: str | None = None
    Id_Sucursal: int
    sucursal: str | None = None
    dni: str | None = None
    primer_nombre: str | None = None
    segundo_nombre: str | None = None
    primer_apellido: str | None = None
    segundo_apellido: str | None = None
    correo: str | None = None
    fecha_nacimiento: date | None = None
    telefono: str | None = None
    estado: int


class RolCatalogo(BaseModel):
    Id_RolEmpleado: int
    nombre: str


class TurnoCatalogo(BaseModel):
    Id_TurnoEmpleado: int
    etiqueta: str


class SucursalCatalogo(BaseModel):
    Id_Sucursal: int
    nombre_sucursal: str


class EmpleadoCatalogosOut(BaseModel):
    roles: list[RolCatalogo]
    turnos: list[TurnoCatalogo]
    sucursales: list[SucursalCatalogo]
