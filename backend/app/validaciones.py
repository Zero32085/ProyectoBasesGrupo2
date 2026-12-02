from datetime import date, datetime
from decimal import Decimal
from pydantic import model_validator
import re
from pydantic import BaseModel, field_validator


class CorreoNormalizadoMixin(BaseModel):
    @field_validator("correo", check_fields=False)
    @classmethod
    def normalizar_y_validar_correo(cls, v: str | None) -> str | None:
        if v is None:
            return None
        correo_limpio = v.strip().lower()
        if not correo_limpio:
            return None
        if not re.match(r"^[^@\s]+@[^@\s]+\.[^@\s]+$", correo_limpio):
            raise ValueError("El correo electrónico no tiene un formato válido")
        return correo_limpio


class DocumentoIdentidadMixin(BaseModel):
    @field_validator("dni", check_fields=False)
    @classmethod
    def validar_documento(cls, v: str) -> str:
        doc_limpio = re.sub(r"\s+", "", v.strip())
        if not doc_limpio or len(doc_limpio) < 5 or len(doc_limpio) > 13:
            raise ValueError(
                "El documento de identidad debe tener entre 5 y 13 caracteres"
            )
        if not re.match(r"^[A-Za-z0-9-]+$", doc_limpio):
            raise ValueError(
                "El documento de identidad solo puede contener letras, números o guiones"
            )
        return doc_limpio.upper()


class RtnOpcionalMixin(BaseModel):
    @field_validator("rtn", check_fields=False)
    @classmethod
    def validar_rtn_opcional(cls, v: str | None) -> str | None:
        if v is None:
            return None
        rtn_limpio = re.sub(r"[\s-]", "", v.strip())
        if rtn_limpio == "":
            return None
        if not rtn_limpio.isdigit() or len(rtn_limpio) != 14:
            raise ValueError("El RTN debe contener exactamente 14 dígitos")
        return rtn_limpio


class TelefonoOpcionalMixin(BaseModel):
    @field_validator("telefono", check_fields=False)
    @classmethod
    def validar_telefono_opcional(cls, v: str | None) -> str | None:
        if v is None:
            return None
        tel_limpio = v.strip()
        if tel_limpio == "":
            return None
        if not re.match(r"^[0-9+\-\s()]{7,20}$", tel_limpio):
            raise ValueError("El teléfono no tiene un formato válido")
        return tel_limpio


class PasswordMinimoMixin(BaseModel):
    @field_validator("password", check_fields=False)
    @classmethod
    def validar_password(cls, v: str) -> str:
        if not v or len(v.strip()) < 6:
            raise ValueError("La contraseña debe tener al menos 6 caracteres")
        return v


class CodigoEmpleadoMixin(BaseModel):
    @field_validator("codigo_empleado", check_fields=False)
    @classmethod
    def validar_codigo_empleado(cls, v: str) -> str:
        codigo_limpio = v.strip()
        if not codigo_limpio:
            raise ValueError("El código de empleado no puede estar vacío")
        return codigo_limpio


class TextoTrimMixin(BaseModel):
    @field_validator(
        "primer_nombre",
        "segundo_nombre",
        "primer_apellido",
        "segundo_apellido",
        "razon_social",
        check_fields=False,
    )
    @classmethod
    def limpiar_textos(cls, v: str | None) -> str | None:
        if v is None:
            return None
        limpio = v.strip()
        return limpio if limpio != "" else None

class ValidacionProductoMixin:
    @model_validator(mode="after")
    def validar_producto(self):
        precio = getattr(self, "precio", None)
        costo = getattr(self, "costo", None)
        stock_min = getattr(self, "stock_minimo", None)
        stock_max = getattr(self, "stock_maximo", None)

        if precio is not None and costo is not None and precio <= costo:
            raise ValueError("El precio de venta debe ser mayor que el costo")

        if stock_min is not None and stock_max is not None and stock_max < stock_min:
            raise ValueError("stock_maximo no puede ser menor que stock_minimo")

        return self

class ValidacionOfertaFechasMixin:
    @model_validator(mode="after")
    def validar_fechas_oferta(self):
        inicio = getattr(self, "fecha_inicio", None)
        fin = getattr(self, "fecha_fin", None)

        if inicio is not None and fin is not None and fin <= inicio:
            raise ValueError("fecha_fin debe ser posterior a fecha_inicio")

        return self

class ValidacionDetalleCompraMixin:
    @model_validator(mode="after")
    def validar_detalle_compra(self):
        if self.fecha_fabricacion is not None and self.fecha_vencimiento < self.fecha_fabricacion:
            raise ValueError("fecha_vencimiento no puede ser anterior a fecha_fabricacion")

        subtotal_bruto = self.cantidad * self.precio_unitario
        descuento = self.descuento or Decimal("0.00")
        if descuento > subtotal_bruto:
            raise ValueError("El descuento no puede ser mayor que cantidad * precio_unitario")

        return self

class ValidacionTurnoMixin:
    @model_validator(mode="after")
    def validar_horas_turno(self):
        if self.hora_finalizacion <= self.hora_inicio:
            raise ValueError("hora_finalizacion debe ser posterior a hora_inicio")
        return self

class ValidacionTarjetaMixin:
    @model_validator(mode="after")
    def validar_vencimiento_tarjeta(self):
        hoy = date.today()
        if (self.anio, self.mes) < (hoy.year, hoy.month):
            raise ValueError("La tarjeta está vencida")
        return self

class ValidacionFacturaMixin:
    @model_validator(mode="after")
    def validar_factura(self):
        ids_productos = [item.Id_Producto for item in self.detalles]
        if len(ids_productos) != len(set(ids_productos)):
            raise ValueError("No se permite repetir el mismo Id_Producto en detalles")

        for pago in self.pagos:
            if pago.monto_pagado <= Decimal("0.00"):
                raise ValueError("El monto_pagado de cada pago debe ser mayor que 0")

        return self

class ValidacionPedidoDomicilioMixin:
    @model_validator(mode="after")
    def validar_horas_entrega(self):
        if (
            self.hora_salida is not None
            and self.hora_entrega is not None
            and self.hora_entrega < self.hora_salida
        ):
            raise ValueError("hora_entrega no puede ser anterior a hora_salida")
        return self