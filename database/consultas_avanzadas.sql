-- Active: 1795662717894@@127.0.0.1@5432@Proyecto


ALTER TABLE Paises ALTER COLUMN moneda TYPE VARCHAR(100);

CREATE OR REPLACE VIEW vw_productos AS
SELECT
    p.Id_Producto,
    p.Id_Sucursal,
    p.Id_Categoria,
    s.nombre_sucursal AS sucursal,
    p.Id_Marca,
    p.cod_barra,
    p.nombre,
    p.descripcion,
    c.nombre AS categoria,
    m.nombre AS marca,
    p.stock_minimo,
    p.stock_maximo,
    p.precio,
    p.costo,
    p.porcentaje_isv,
    p.estado
FROM Productos p
INNER JOIN Categorias c
    ON p.Id_Categoria = c.Id_Categoria
INNER JOIN Marcas m
    ON p.Id_Marca = m.Id_Marca
INNER JOIN Sucursales s
    ON p.Id_Sucursal = s.Id_Sucursal;


CREATE VIEW OR REPLACE vw_inventarios AS
SELECT
    i.Id_Inventario,
    i.Id_Producto,
    i.Id_Sucursal,
    i.Id_lote_vencimiento,
    p.nombre AS producto,
    s.nombre_sucursal AS sucursal,
    i.stock_actual
FROM Inventarios i
INNER JOIN Productos p
    ON i.Id_Producto = p.Id_Producto
INNER JOIN Sucursales s
    ON i.Id_Sucursal = s.Id_Sucursal;


ALTER TABLE Sesiones_Cajas DROP CONSTRAINT IF EXISTS sesiones_cajas_diferencia_check;


-- Vista v_cierre_caja (resumen por cajero y turno)
CREATE OR REPLACE VIEW v_cierre_caja AS
SELECT
    s.Id_Sesion,
    c.numero_caja,
    e.codigo_empleado,
    p.primer_nombre || ' ' || p.primer_apellido AS cajero,
    t.tipo_turno AS turno,
    s.fecha_apertura,
    s.fecha_cierre,
    s.monto_inicial,
    COALESCE(SUM(pf.monto_pagado) FILTER (WHERE mp.nombre ILIKE '%efectivo%'), 0) AS ventas_efectivo,
    COALESCE(SUM(pf.monto_pagado) FILTER (WHERE mp.nombre NOT ILIKE '%efectivo%'), 0) AS ventas_tarjeta,
    s.monto_esperado,
    s.monto_esperado + s.diferencia AS monto_contado,
    s.diferencia,
    CASE WHEN s.estado = 1 THEN 'ABIERTA' ELSE 'CERRADA' END AS estado_sesion
FROM Sesiones_Cajas s
JOIN Cajas c ON c.Id_Caja = s.Id_Caja
JOIN Empleados e ON e.Id_Empleado = s.Id_Empleado
JOIN Personas p ON p.Id_Persona = e.Id_Persona
JOIN Turnos_Empleados t ON t.Id_TurnoEmpleado = e.Id_TurnoEmpleado
LEFT JOIN Facturas f ON f.Id_Empleado = s.Id_Empleado
                    AND f.estado = 1
                    AND f.fecha_emision >= s.fecha_apertura
                    AND f.fecha_emision <= COALESCE(s.fecha_cierre, NOW())
LEFT JOIN Pagos_Facturas pf ON pf.Id_Factura = f.Id_Factura
LEFT JOIN Metodos_Pagos mp  ON mp.Id_Metodo_Pago = pf.Id_Metodo_Pago
GROUP BY s.Id_Sesion, c.Id_Caja, e.Id_Empleado, p.Id_Persona, t.Id_TurnoEmpleado;

ALTER TABLE productos_ofertas ADD estado INT NOT NULL DEFAULT 1;

--productos con ofertas
CREATE OR REPLACE VIEW vw_productos_ofertas AS
SELECT
    po.Id_ProductosOfertas,
    po.Id_Productos,
    po.Id_Oferta,
    p.nombre AS producto,
    o.nombre AS oferta,
    o.porcentaje_descuento,
	po.estado
FROM productos_ofertas po
INNER JOIN Productos p
    ON po.Id_Productos = p.Id_Producto
INNER JOIN Ofertas o
    ON po.Id_Oferta = o.Id_Oferta;

ALTER TABLE direcciones ADD estado INT NOT NULL DEFAULT 1;

--nombre: Listado_de_Facturas
SELECT
    f.id_factura,
    f.numero_factura,
    f.cai,
    f.fecha_emision,
    f.subtotal_exento,
    f.subtotal_gravado_15,
    f.subtotal_gravado_18,
    f.isv_15,
    f.isv_18,
    f.impuesto_total,
    f.descuento_total,
    f.total_pagar,
    f.estado,
    s.nombre_sucursal,
    COALESCE(
        NULLIF(TRIM(CONCAT_WS(' ',
        pr.primer_nombre,
        pr.segundo_nombre,
        pr.primer_apellido,
        pr.segundo_apellido)),''),
        cl.razon_social,
        'Consumidor Final'
    ) As cliente_nombre
From facturas AS f
JOIN sucursales AS s 
ON s.id_sucursal = f.id_sucursal
LEFT JOIN clientes AS cl
ON cl.id_cliente = f.id_cliente
LEFT JOIN personas AS pr
ON pr.id_persona = cl.id_persona
ORDER BY f.id_factura ASC;

--nombre: Encabezado_de_la_Factura
SELECT
    f.id_factura,
    f.id_sucursal,
    f.id_cliente,
    f.id_empleado,
    f.id_autorizacion_sar,
    f.numero_factura,
    f.cai,
    f.fecha_emision,
    f.subtotal_exento,
    f.subtotal_gravado_15,
    f.subtotal_gravado_18,
    f.isv_15,
    f.isv_18,
    f.impuesto_total,
    f.descuento_total,
    f.total_pagar,
    f.numero_orden_compra_exenta,
    f.numero_constancia_registro_exonerado,
    f.estado,
    s.nombre_sucursal,
    s.telefono AS telefono_sucursal,
    asa.fecha_limite_emision,
    asa.rango_inicial,
    asa.rango_final,
    cl.rtn AS cliente_rtn,
    cl.razon_social,
    pr.dni AS cliente_dni,
    COALESCE(
        NULLIF(TRIM(CONCAT_WS(' ',
        pr.primer_nombre,
        pr.segundo_nombre,
        pr.primer_apellido,
        pr.segundo_apellido)),''),
        cl.razon_social,
        'Consumidor Final'
    ) As cliente_nombre,
    mp.nombre AS metodo_pago,
    pf.monto_pagado,
    pf.referencia_transaccion,
    ta.final_tarjeta,
    ta.marca AS marca_tarjeta
FROM facturas AS f
JOIN sucursales AS s
ON s.id_sucursal = f.id_sucursal
JOIN autorizaciones_sar AS asa
ON asa.id_autorizacion_sar = f.id_autorizacion_sar
LEFT JOIN clientes AS cl
ON cl.id_cliente = f.id_cliente
LEFT JOIN personas AS pr
ON pr.id_persona = cl.id_persona
LEFT JOIN pagos_facturas AS pf
ON pf.id_factura = f.id_factura
LEFT JOIN metodos_pagos mp
ON mp.id_metodo_pago = pf.id_metodo_pago
LEFT JOIN tarjetas AS ta
ON ta.id_tarjeta = pf.id_tarjeta
WHERE f.id_factura = :id_factura
LIMIT 1;

--nombre: Alterar descuentos de facturas
ALTER TABLE detalle_facturas
    ADD COLUMN IF NOT EXISTS descuento_oferta NUMERIC(8, 2) NOT NULL DEFAULT 0.00,
    ADD COLUMN IF NOT EXISTS descuento_tercera_edad NUMERIC(8, 2) NOT NULL DEFAULT 0.00,
    ADD CONSTRAINT ck_detalle_fact_desc_oferta CHECK (descuento_oferta >= 0),
    ADD CONSTRAINT ck_detalle_fact_desc_3ra_edad CHECK (descuento_tercera_edad >= 0);

--nombre: Detalle_de_Factura
SELECT
    df.id_detalle,
    df.id_producto,
    pro.cod_barra,
    pro.nombre AS producto_nombre,
    pro.porcentaje_isv,
    df.cantidad,
    df.precio_unitario,
    df.descuento_oferta,
    df.descuento_tercera_edad,
    df.descuento_linea,
    df.impuesto_linea,
    df.subtotal_linea
FROM detalle_facturas AS df
JOIN productos AS pro
ON pro.id_producto = df.id_producto
WHERE df.id_factura = :id_factura
ORDER BY df.id_detalle ASC;

