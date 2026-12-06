INSERT INTO Personas (
    dni, primer_nombre, segundo_nombre, primer_apellido, segundo_apellido,
    correo, contrasena_hash, fecha_nacimiento, telefono
) VALUES
('0801199901234', 'Carlos', 'Alberto', 'Martinez', 'Lopez', 'carlos.martinez@gmail.com', 'Cliente123*', '1995-05-12', '98765432'),
('0801200010123', 'Maria', 'Fernanda', 'Gomez', 'Reyes', 'maria.gomez@gmail.com', 'Maria_Gomez$', '2000-08-23', '97654321'),
('0509199803456', 'Jose', 'Antonio', 'Rodriguez', 'Castro', 'jose.rodriguez@gmail.com', 'Hola#123', '1998-03-15', '96543210'),
('0801200308522', 'Jennifer', 'Gabriela', 'Benitez', 'Nunez', 'jennifer.benitez@gmail.com', 'Jennifer#24', '2003-05-10', '89237059'),
('0801200004567', 'Ana', 'Lucia', 'Hernandez', 'Flores', 'ana.her@gmail.com', 'Perrito56_$', '2000-11-07', '87451200'),
('0501199705678', 'Luis', 'Fernando', 'Perez', 'Molina', 'luis.fer@gmail.com', 'Avatar_44', '1997-06-11', '95672395'),
('0801200206789', 'Sofia', 'Isabel', 'Ramirez', 'Torres', 'sofia.ramirez@gmail.com', 'S0f1@$26', '2002-09-28', '87457311'),
('0301199607890', 'Pedro', 'Enrique', 'Sanchez', 'Mejia', 'pedro.sanchez@gmail.com', 'Pedro456', '1996-02-14', '96702356'),
('0801200308901', 'Daniela', 'Alejandra', 'Cruz', 'Vargas', 'dan.cruz@gmail.com', 'Daniela2791', '2003-09-12', '88530917'),
('0501199509012', 'Miguel', 'Angel', 'Diaz', 'Aguilar', 'miguel.diaz@gmail.com', 'Miguel98', '1995-01-28', '99641099'),
('0801200110123', 'Valeria', 'Gabriela', 'Morales', 'Pineda', 'valeria.morales@gmail.com', 'val3r1a', '2001-04-18', '32179455'),
('0601199411234', 'Jorge', 'Eduardo', 'Alvarado', 'Nunez', 'jorge.alvarado@gmail.com', 'Jorge_65', '1994-10-09', '33459811'),
('0801200212345', 'Camila', 'Andrea', 'Ortiz', 'Herrera', 'camila@gmail.com', 'Camila*67', '2002-01-25', '94671267'),
('0501199913456', 'Ricardo', 'Daniel', 'Castillo', 'Ramos', 'ricardo.castillo@gmail.com', 'Ricardo67', '1999-08-11', '33781200'),
('0801200014567', 'Gabriela', 'Sofia', 'Benitez', 'Martinez', 'gabriela.benitez@gmail.com', 'Gabs$007', '2000-12-23', '89241801'),
('0301199815678', 'Fernando', 'Jose', 'Mendoza', 'Santos', 'fernando.mendoza@gmail.com', 'Mendoza_33', '1998-12-01', '94671298'),
('0801200316789', 'Paola', 'Michelle', 'Reyes', 'Espinoza', 'paola.reyes@gmail.com', 'Paola#25', '2003-06-16', '88741298'),
('0501199717890', 'Oscar', 'David', 'Flores', 'Benitez', 'oscar.flores@gmail.com', '0sc4r%', '1997-03-25', '96551423'),
('0801200418901', 'Natalia', 'Beatriz', 'Garcia', 'Figueroa', 'natalia.garcia@gmail.com', 'N4t4l1@', '2004-03-27', '89751278'),
('0601199619012', 'Roberto', 'Andres', 'Paz', 'Medina', 'roberto.paz@gmail.com', 'r0b3rtO', '1996-11-13', '96130619'),
('0801200220123', 'Andrea', 'Carolina', 'Lopez', 'Rivera', 'andrea.lopez@gmail.com', '4ndr3@', '2002-07-08', '98237059');

INSERT INTO Paises (nombre, codigo_iso, moneda) VALUES
('Honduras', 'HN', 'Lempira'),
('Guatemala', 'GT', 'Quetzal'),
('El Salvador', 'SV', 'Dolar estadounidense'),
('Nicaragua', 'NI', 'Cordoba'),
('Costa Rica', 'CR', 'Colon costarricense'),
('Panama', 'PA', 'Balboa'),
('Mexico', 'MX', 'Peso mexicano'),
('Estados Unidos', 'US', 'Dolar estadounidense'),
('Canada', 'CA', 'Dolar canadiense'),
('Colombia', 'CO', 'Peso colombiano'),
('Argentina', 'AR', 'Peso argentino'),
('Brasil', 'BR', 'Real Brasileno'),
('Chile', 'CL', 'Peso Chileno'),
('Peru', 'PE', 'Sol'),
('Ecuador', 'EC', 'Dolar estadounidense'),
('Espana', 'ES', 'Euro'),
('Francia', 'FR', 'Euro'),
('Alemania', 'DE', 'Euro'),
('Italia', 'IT', 'Euro'),
('Japon', 'JP', 'Yen japones');

INSERT INTO Departamentos (Id_Pais, nombre) VALUES
(1, 'Gracias a Dios'),
(1, 'Ocotepeque'),
(1, 'Copan'),
(1, 'Comayagua'),
(1, 'Yoro'),
(1, 'Choluteca'),
(1, 'Atlantida'),
(1, 'Valle'),
(1, 'Francisco Morazan'),
(1, 'Cortes'),
(1, 'Lempira'),
(1, 'La Paz'),
(1, 'Olancho'),
(1, 'El Paraiso'),
(1, 'Intibuca'),
(1, 'Santa Barbara'),
(1, 'Colon'),
(1, 'Islas de la Bahia');

INSERT INTO Ciudades (Id_Departamento, nombre) VALUES
(9, 'Tegucigalpa'),
(9, 'Comayaguela'),
(10, 'Choloma'),
(1, 'Puerto Lempira'),
(2, 'Ocotepeque'),
(3, 'Santa Rosa de Copan'),
(4, 'Comayagua'),
(5, 'El Progreso'),
(6, 'Choluteca'),
(7, 'La Ceiba'),
(8, 'Nacaome'),
(10, 'San Pedro Sula'),
(11, 'Gracias'),
(12, 'La Paz'),
(13, 'Juticalpa'),
(14, 'Yuscaran'),
(15, 'La Esperanza'),
(16, 'Santa Barbara'),
(17, 'Trujillo'),
(18, 'Roatan');

INSERT INTO Direcciones (Id_Ciudad, colonia, calle, referencia) VALUES
(1, 'Colonia Kennedy', 'Calle Principal', 'Frente a Farmacia'),
(1, 'Colonia Miraflores', 'Calle 5', 'A dos cuadras del parque'),
(1, 'Colonia Palmira', 'Avenida Republica de Chile', 'Cerca del hotel'),
(1, 'Colonia Lomas de Guijarro', 'Calle Principal', 'Frente a Edificio de oficinas'),
(1, 'Colonia Hato de Enmedio', 'Calle 3', 'Cerca de una pulperia'),
(1, 'Colonia El Trapiche', 'Calle 2', 'Frente a Residencial'),
(1, 'Colonia Florencia Norte', 'Bulevar Suyapa', 'Cerca de Centro comercial'),
(1, 'Colonia Las Minitas', 'Calle Principal', 'A una cuadra de una escuela'),
(1, 'Colonia Tres Caminos', 'Calle 4', 'Frente a una tienda'),
(1, 'Colonia Residencial Honduras', 'Calle Principal', 'Cerca de una iglesia'),
(2, 'Colonia El Pedregal', 'Calle Principal', 'Frente a una pulperia'),
(2, 'Colonia 21 de Octubre', 'Calle 2', 'Cerca de una escuela'),
(2, 'Colonia Villa Adela', 'Calle 5', 'A dos cuadras del parque'),
(2, 'Colonia El Carrizal', 'Calle Principal', 'Frente a iglesia'),
(2, 'Colonia Nueva Esperanza', 'Calle 4', 'Frente a una tienda'),
(2, 'Colonia La Pena', 'Calle Principal', 'Cerca de una cancha'),
(2, 'Colonia Las Brisas', 'Calle 6', 'A una cuadra de la pulperia'),
(2, 'Colonia El Reparto', 'Calle 2', 'Frente a casa de 2 pisos'),
(2, 'Colonia La Pradera', 'Calle 7', 'Cerca de una escuela'),
(2, 'Colonia Monterrey', 'Calle Principal', 'Frente a centro comunal');

-- Datos por defecto (ubicaciones y Consumidor Final como Id_Cliente = 1)
INSERT INTO Paises (nombre, codigo_iso, moneda)
VALUES ('Sin determinar', '-', '-');

INSERT INTO Departamentos (Id_Pais, nombre)
VALUES (
    (SELECT Id_Pais FROM Paises WHERE nombre = 'Sin determinar' ORDER BY Id_Pais DESC LIMIT 1),
    'Sin determinar'
);

INSERT INTO Ciudades (Id_Departamento, nombre)
VALUES (
    (SELECT Id_Departamento FROM Departamentos WHERE nombre = 'Sin determinar' ORDER BY Id_Departamento DESC LIMIT 1),
    'Sin determinar'
);

INSERT INTO Direcciones (Id_Ciudad, colonia, calle, referencia)
VALUES (
    (SELECT Id_Ciudad FROM Ciudades WHERE nombre = 'Sin determinar' ORDER BY Id_Ciudad DESC LIMIT 1),
    'Sin dirección',
    NULL,
    'Sin dirección registrada'
);

INSERT INTO Personas (primer_nombre, primer_apellido, fecha_nacimiento, estado)
VALUES ('Consumidor', 'Final', '2000-01-01', 1);

INSERT INTO Clientes (Id_Persona, rtn, Id_Direccion, razon_social)
VALUES (
    (SELECT Id_Persona FROM Personas WHERE primer_nombre = 'Consumidor' AND primer_apellido = 'Final' ORDER BY Id_Persona DESC LIMIT 1),
    NULL,
    (SELECT Id_Direccion FROM Direcciones WHERE colonia = 'Sin dirección' ORDER BY Id_Direccion DESC LIMIT 1),
    'Consumidor Final'
);

INSERT INTO Clientes (Id_Persona, rtn, Id_Direccion, razon_social) VALUES
(1, NULL, 1, NULL),
(2, '08012000101234', 2, 'Comercial Gomez'),
(3, NULL, 3, NULL),
(4, '08012003085224', 20, 'Inversiones Benitez'),
(5, NULL, 5, NULL),
(6, '05011997056786', 6, 'Distribuidora Perez'),
(7, NULL, 7, NULL),
(8, '03011996078908', 8, 'Servicios Sanchez'),
(9, NULL, 9, NULL),
(10, '05011995090120', 10, 'Comercial Diaz'),
(11, NULL, 11, NULL),
(12, '06011994112342', 12, 'Inversiones Alvarado'),
(13, NULL, 13, NULL),
(14, '05011999134564', 14, 'Distribuidora Castillo'),
(15, NULL, 15, NULL),
(16, '03011998156786', 16, 'Servicios Mendoza'),
(17, NULL, 17, NULL),
(18, '05011997178908', 18, 'Comercial Flores'),
(19, NULL, 19, NULL),
(20, '08012002201230', 20, 'Inversiones Lopez');

INSERT INTO Roles_Empleados (nombre, descripcion) VALUES
('Administrador', 'Gestiona el sistema y configuraciones generales'),
('Gerente General', 'Supervisa las operaciones y el funcionamiento del supermercado'),
('Gerente de Sucursal', 'Administra el personal y operaciones de una sucursal'),
('Supervisor de caja', 'Supervisa las cajas y verifica los cierres de caja'),
('Cajero', 'Registra las ventas, procesa pagos y emite factura a los clientes'),
('Encargado de Inventario', 'Controla las existencias y disponibilidad de los productos'),
('Bodeguero', 'Almacena y organiza la mercaderia en bodega'),
('Encargado de Compras', 'Gestiona pedidos y relaciones con proveedores'),
('Reponedor', 'Abastece los estantes y verifica la presentacion de los productos'),
('Atencion al Cliente', 'Atiende consultas y reclamos de los clientes'),
('Subgerente de sucursal', 'Apoya al gerente en la administracion de la sucursal'),
('Auxiliar de caja', 'Apoya en el cobro de productos y atencion en caja'),
('Auditor Interno', 'Revisa operaciones financieras y el cumplimiento de protocolos'),
('Contador', 'Administra los registros contables y prepara informes financieros'),
('Encargado de recursos humanos', 'Gestiona todo tipo de contrataciones y documentacion laboral'),
('Encargado de Seguridad', 'Supervisa la seguridad de las instalaciones y del personal'),
('Encargado de Limpieza', 'Coordina las actividades de limpieza y mantenimiento de las instalaciones'),
('Encargado de Ofertas', 'Administra promociones, descuentos y ofertas en los productos'),
('Auxiliar de Bodega', 'Apoya en la recepcion, clasificacion y almacenamiento de mercaderia'),
('Encargado de Ventas en linea', 'Gestiona los pedidos de la pagina web');

INSERT INTO Turnos_Empleados (tipo_turno, hora_inicio, hora_finalizacion, descripcion) VALUES
('Matutino', '07:00:00', '15:00:00', 'Turno de apertura'),
('Matutino', '07:00:00', '15:00:00', 'Turno de atencion al cliente'),
('Matutino', '08:00:00', '16:00:00', 'Turno de ventas y cajas'),
('Matutino', '08:00:00', '16:00:00', 'Turno de reposicion de productos'),
('Matutino', '09:00:00', '17:00:00', 'Turno de apoyo en caja'),
('Vespertino', '13:00:00', '21:00:00', 'Turno de atencion al cliente vespertino'),
('Vespertino', '13:00:00', '21:00:00', 'Turno de Ventas y reposiciones'),
('Vespertino', '12:00:00', '20:00:00', 'Turno de supervision de operacion'),
('Vespertino', '11:00:00', '19:00:00', 'Turno de atencion en caja'),
('Vespertino', '13:00:00', '21:00:00', 'Turno de cierre de supermercado'),
('Completo', '07:00:00', '15:00:00', 'Jornada de administracion'),
('Completo', '08:00:00', '16:00:00', 'Jornada de Gerencia'),
('Completo', '09:00:00', '17:00:00', 'Jornada de supervision'),
('Completo', '10:00:00', '18:00:00', 'Jornada de inventario'),
('Completo', '11:00:00', '19:00:00', 'Jornada de control de mercaderia'),
('Matutino', '07:00:00', '15:00:00', 'Turno de recepcion de proveedores'),
('Matutino', '08:00:00', '16:00:00', 'Turno de organizacion de la bodega'),
('Vespertino', '13:00:00', '21:00:00', 'Supervision de caja'),
('Vespertino', '13:00:00', '21:00:00', 'Turno de limpieza y cierre'),
('Completo', '09:00:00', '17:00:00', 'Jornada de atencion administrativa');

INSERT INTO Sucursales (Id_Direccion, nombre_sucursal, telefono) VALUES
(1, 'Valora Kennedy', '22341001'),
(2, 'Valora Miraflores', '22341002'),
(3, 'Valora Palmira', '22341003'),
(4, 'Valora Lomas del Guijarro', '22341004'),
(5, 'Valora Hato de Enmedio', '22341005'),
(6, 'Valora El Trapiche', '22341006'),
(7, 'Valora Florencia Norte', '22341007'),
(8, 'Valora Las Minitas', '22341008'),
(9, 'Valora Tres Caminos', '22341009'),
(10, 'Valora Residencial Honduras', '22341010'),
(11, 'Valora El Pedregal', '22341011'),
(12, 'Valora 21 de Octubre', '22341012'),
(13, 'Valora Villa Adela', '22341013'),
(14, 'Valora El Carrizal', '22341014'),
(15, 'Valora Nueva Esperanza', '22341015'),
(16, 'Valora La Peña', '22341016'),
(17, 'Valora Las Brisas', '22341017'),
(18, 'Valora El Reparto', '22341018'),
(19, 'Valora La Pradera', '22341019'),
(20, 'Valora Monterrey', '22341020');

INSERT INTO Empleados (
    codigo_empleado, Id_Persona, salario_base, fecha_contratacion,
    Id_RolEmpleado, Id_TurnoEmpleado, Id_Sucursal
) VALUES
('EMP001', 1, 35000.00, '2023-01-15', 1, 1, 1),
('EMP002', 2, 45000.00, '2022-03-10', 2, 2, 2),
('EMP003', 3, 30000.00, '2023-06-20', 3, 3, 3),
('EMP004', 4, 22000.00, '2023-02-12', 4, 4, 4),
('EMP005', 5, 16500.00, '2024-03-12', 5, 5, 5),
('EMP006', 6, 14700.00, '2026-11-20', 6, 6, 6),
('EMP007', 7, 23500.00, '2025-05-10', 7, 7, 7),
('EMP008', 8, 17800.00, '2023-12-09', 8, 8, 8),
('EMP009', 9, 26000.00, '2020-02-14', 9, 9, 9),
('EMP010', 10, 18700.00, '2021-03-16', 10, 10, 10),
('EMP011', 11, 16200.00, '2022-02-15', 11, 11, 11),
('EMP012', 12, 13400.00, '2025-07-08', 12, 12, 12),
('EMP013', 13, 17100.00, '2024-08-24', 13, 13, 13),
('EMP014', 14, 20000.00, '2024-03-12', 14, 14, 14),
('EMP015', 15, 21000.00, '2022-03-10', 15, 15, 15),
('EMP016', 16, 17800.00, '2026-11-20', 16, 16, 16),
('EMP017', 17, 17600.00, '2022-03-10', 17, 17, 17),
('EMP018', 18, 21000.00, '2024-03-12', 18, 18, 18),
('EMP019', 19, 18000.00, '2026-11-20', 19, 19, 19),
('EMP020', 20, 21000.00, '2022-03-10', 20, 20, 20);

INSERT INTO Proveedores (
    Id_Direccion, nombre_o_razonSocial, rtn, nombre_contacto, correo, estado
) VALUES
(1, 'Lacthosa S.A.', '08019001123456', 'Carlos Mejía', 'ventas@lacthosa.hn', 1),
(2, 'Corporación Dinant', '08019002234567', 'Sofía Rivera', 'contacto@dinant.com', 1),
(3, 'Embotelladora de Sula', '05019003345678', 'Mario Zelaya', 'pedidos@emsula.hn', 1),
(4, 'Distribuidora del Istmo', '08019004456789', 'Elena Castro', 'info@dististmo.hn', 1),
(5, 'Alimentos Maravilla', '08019005567890', 'David Flores', 'compras@maravilla.hn', 1),
(6, 'Panificadora Nacional', '08019006678901', 'Patricia Paz', 'ventas@pannacional.hn', 1),
(7, 'Higiene y Hogar S. de R.L.', '08019007789012', 'Óscar Núñez', 'clientes@higienehogar.hn', 1),
(8, 'Agroindustrial del Valle', '05019008890123', 'Raquel Molina', 'agro@valle.hn', 1),
(9, 'Importadora Central', '08019009901234', 'Andrés Reyes', 'import@central.hn', 1),
(10, 'Avícola Centroamericana', '08019010112233', 'Lucía Vargas', 'avicola@ca.hn', 1),
(11, 'Lácteos del Norte', '05019011223344', 'Héctor Gómez', 'norte@lacteos.hn', 1),
(12, 'Bebidas Refrescantes S.A.', '08019012334455', 'Karla Ortiz', 'bebidas@refrescantes.hn', 1),
(13, 'Snacks y Más', '08019013445566', 'Diego Herrera', 'snacks@ymas.hn', 1),
(14, 'Cuidado Total Honduras', '08019014556677', 'Valeria Cruz', 'cuidadototal@hn.com', 1),
(15, 'Comercializadora del Sur', '06019015667788', 'Julio Aguilar', 'sur@comercializadora.hn', 1),
(16, 'Granos Básicos de Honduras', '08019016778899', 'Marta Pineda', 'granos@honduras.hn', 1),
(17, 'Licores Finos S.A.', '08019017889900', 'Fernando Díaz', 'licores@finos.hn', 1),
(18, 'Mascotas Felices HN', '08019018990011', 'Paola Figueroa', 'mascotas@felices.hn', 1),
(19, 'Papelera y Empaques', '08019019101112', 'Roberto Medina', 'empaques@papelera.hn', 1),
(20, 'Dulcería San José', '08019020121314', 'Andrea Espinoza', 'dulceria@sanjose.hn', 1);

INSERT INTO Telefonos_Proveedores (Id_Proveedor, telefono, estado) VALUES
(1, '22401001', 1),
(1, '98401001', 1),
(2, '22401002', 1),
(3, '25501003', 1),
(4, '22401004', 1),
(5, '22401005', 1),
(6, '22401006', 1),
(7, '22401007', 1),
(8, '25501008', 1),
(9, '22401009', 1),
(10, '22401010', 1),
(11, '25501011', 1),
(12, '22401012', 1),
(13, '22401013', 1),
(14, '22401014', 1),
(15, '27801015', 1),
(16, '22401016', 1),
(17, '22401017', 1),
(18, '22401018', 1),
(19, '22401019', 1);

INSERT INTO Categorias (nombre, descripcion, estado) VALUES
('Lácteos', 'Leche, quesos, mantequilla y yogures', 1),
('Carnes y Aves', 'Res, cerdo, pollo y cortes frescos', 1),
('Frutas y Verduras', 'Productos agrícolas frescos de temporada', 1),
('Panadería y Repostería', 'Pan dulce, pan molde, pasteles y galletas', 1),
('Bebidas', 'Refrescos, jugos, agua embotellada y café', 1),
('Abarrotes', 'Arroz, frijoles, azúcar, aceite y pastas', 1),
('Enlatados y Conservas', 'Salsas, atún, vegetales y sopas en lata', 1),
('Snacks y Dulces', 'Churros, chocolates, caramelos y frituras', 1),
('Cuidado Personal', 'Jabones, champú, pasta dental y desodorantes', 1),
('Limpieza del Hogar', 'Detergentes, cloro, desinfectantes y suavizantes', 1),
('Congelados', 'Helados, vegetales congelados y comidas listas', 1),
('Embutidos', 'Jamón, salchichas, chorizos y tocino', 1),
('Cereales y Desayuno', 'Avena, hojuelas de maíz, miel y mermeladas', 1),
('Condimentos y Salsas', 'Especias, consomé, aderezos y vinagres', 1),
('Mascotas', 'Alimento y accesorios para perros y gatos', 1),
('Bebés', 'Pañales, toallas húmedas y papillas', 1),
('Desechables', 'Platos, vasos, servilletas y bolsas', 1),
('Hogar y Cocina', 'Utensilios básicos, esponjas y focos', 1),
('Licores y Cervezas', 'Cervezas, vinos y bebidas de graduación', 1),
('Temporada', 'Artículos de temporada y escolares', 1);

INSERT INTO Marcas (nombre, pais_origen, estado) VALUES
('Sula', 'Honduras', 1),
('Leyde', 'Honduras', 1),
('Cargill', 'Estados Unidos', 1),
('Nestlé', 'Suiza', 1),
('Coca-Cola', 'Estados Unidos', 1),
('Pepsi', 'Estados Unidos', 1),
('Bimbo', 'México', 1),
('Unilever', 'Reino Unido', 1),
('Colgate', 'Estados Unidos', 1),
('Diana', 'El Salvador', 1),
('Maggi', 'Suiza', 1),
('Del Monte', 'Estados Unidos', 1),
('Yummies', 'Honduras', 1),
('Zambo', 'Honduras', 1),
('Clorox', 'Estados Unidos', 1),
('Procter & Gamble', 'Estados Unidos', 1),
('Maseca', 'México', 1),
('Lala', 'México', 1),
('Flor de Caña', 'Nicaragua', 1),
('Corona', 'México', 1);

INSERT INTO Productos (
    Id_Sucursal, Id_Categoria, Id_Marca, cod_barra, nombre, descripcion,
    stock_minimo, stock_maximo, precio, costo, porcentaje_isv, estado
) VALUES
(1, 1, 1, '7421000000011', 'Leche Entera Bolsa 1L', 'Leche pasteurizada entera', 20.00, 300.00, 27.50, 22.00, 0.00, 1),
(2, 1, 2, '7421000000028', 'Queso Semiseco Libra', 'Queso fresco semiseco', 15.00, 200.00, 72.00, 58.00, 15.00, 1),
(3, 2, 3, '7421000000035', 'Pollo Entero Fresco Libra', 'Pollo fresco beneficiado', 20.00, 250.00, 41.00, 32.00, 0.00, 1),
(4, 3, 8, '7421000000042', 'Banano Madurito Unidad', 'Banano fresco nacional', 50.00, 800.00, 2.50, 1.50, 0.00, 1),
(5, 4, 7, '7421000000059', 'Pan Blanco Grande', 'Pan de molde blanco', 15.00, 180.00, 48.00, 38.00, 15.00, 1),
(1, 5, 5, '7421000000066', 'Coca-Cola 2.5 Litros', 'Refresco carbonatado botella', 25.00, 400.00, 54.00, 42.00, 15.00, 1),
(6, 5, 6, '7421000000073', 'Pepsi 2.5 Litros', 'Refresco de cola botella', 20.00, 350.00, 50.00, 39.00, 15.00, 1),
(2, 6, 17, '7421000000080', 'Arroz Blanco Precocido Libra', 'Arroz grano largo', 40.00, 600.00, 19.00, 14.00, 0.00, 1),
(3, 6, 17, '7421000000097', 'Frijoles Rojos Seleccionados Libra', 'Frijol rojo de cosecha', 30.00, 500.00, 32.00, 24.00, 0.00, 1),
(4, 7, 12, '7421000000103', 'Atún en Agua Lata 170g', 'Atún trozos en agua', 20.00, 300.00, 34.00, 25.00, 15.00, 1),
(5, 8, 13, '7421000000110', 'Churros Rancheros Bolsa Mediana', 'Snack horneado sabor queso', 25.00, 350.00, 17.00, 12.00, 15.00, 1),
(6, 9, 9, '7421000000127', 'Pasta Dental Triple Acción 100ml', 'Crema dental protección', 15.00, 220.00, 46.00, 35.00, 15.00, 1),
(7, 10, 15, '7421000000134', 'Cloro Original Galón', 'Blanqueador líquido desinfectante', 15.00, 200.00, 58.00, 45.00, 15.00, 1),
(7, 11, 18, '7421000000141', 'Helado Vainilla 1 Litro', 'Postre congelado sabor vainilla', 10.00, 120.00, 85.00, 65.00, 15.00, 1),
(8, 12, 3, '7421000000158', 'Jamón de Pavo Paquete 250g', 'Jamón cocido de pavo', 15.00, 180.00, 62.00, 48.00, 15.00, 1),
(8, 13, 4, '7421000000165', 'Avena en Hojuelas Bolsa 400g', 'Avena integral para desayuno', 20.00, 250.00, 37.00, 28.00, 0.00, 1),
(9, 14, 11, '7421000000172', 'Consomé de Pollo Caja 24 Cubos', 'Sazonador en cubos', 25.00, 300.00, 47.00, 36.00, 15.00, 1),
(9, 15, 4, '7421000000189', 'Alimento para Perro Adulto 2kg', 'Croquetas balanceadas para perro', 10.00, 140.00, 125.00, 95.00, 15.00, 1),
(10, 16, 16, '7421000000196', 'Pañales Etapa 3 Paquete 20u', 'Pañales desechables absorbentes', 12.00, 160.00, 142.00, 110.00, 15.00, 1),
(10, 19, 20, '7421000000202', 'Cerveza Corona Botella 355ml', 'Cerveza clara botella', 30.00, 400.00, 38.00, 28.00, 18.00, 1);

INSERT INTO Compras (
    Id_Proveedor, Id_Sucursal, fecha_compra, numero_factura,
    subtotal, impuesto, total, estado
) VALUES
(1, 1, '2026-10-20 09:00:00', '000-001-01-00000101', 2200.00, 0.00, 2200.00, 1),
(2, 2, '2026-10-21 09:30:00', '000-001-01-00000102', 2400.00, 360.00, 2760.00, 1),
(3, 1, '2026-10-22 10:00:00', '000-001-01-00000103', 4200.00, 630.00, 4830.00, 1),
(4, 4, '2026-10-23 10:15:00', '000-001-01-00000104', 2500.00, 375.00, 2875.00, 1),
(5, 5, '2026-10-24 11:00:00', '000-001-01-00000105', 1400.00, 210.00, 1610.00, 1),
(6, 5, '2026-10-25 11:20:00', '000-001-01-00000106', 1900.00, 285.00, 2185.00, 1),
(7, 7, '2026-10-26 12:00:00', '000-001-01-00000107', 2700.00, 405.00, 3105.00, 1),
(8, 4, '2026-10-27 12:30:00', '000-001-01-00000108', 1500.00, 0.00, 1500.00, 1),
(9, 9, '2026-10-28 13:00:00', '000-001-01-00000109', 1800.00, 270.00, 2070.00, 1),
(10, 3, '2026-10-29 13:45:00', '000-001-01-00000110', 3200.00, 0.00, 3200.00, 1),
(11, 2, '2026-10-30 14:00:00', '000-001-01-00000111', 2900.00, 435.00, 3335.00, 1),
(12, 6, '2026-11-01 08:30:00', '000-001-01-00000112', 1950.00, 292.50, 2242.50, 1),
(13, 5, '2026-11-02 09:15:00', '000-001-01-00000113', 1200.00, 180.00, 1380.00, 1),
(14, 6, '2026-11-03 10:10:00', '000-001-01-00000114', 1750.00, 262.50, 2012.50, 1),
(15, 10, '2026-11-04 11:05:00', '000-001-01-00000115', 2200.00, 330.00, 2530.00, 1),
(16, 2, '2026-11-05 12:40:00', '000-001-01-00000116', 2100.00, 0.00, 2100.00, 1),
(17, 10, '2026-11-06 14:20:00', '000-001-01-00000117', 2800.00, 504.00, 3304.00, 1),
(18, 9, '2026-11-07 15:00:00', '000-001-01-00000118', 1900.00, 285.00, 2185.00, 1),
(19, 7, '2026-11-08 15:30:00', '000-001-01-00000119', 1950.00, 292.50, 2242.50, 1),
(20, 3, '2026-11-09 16:00:00', '000-001-01-00000120', 1440.00, 0.00, 1440.00, 1);

INSERT INTO Detalle_Compras (
    Id_Compra, Id_Producto, cantidad, precio_unitario, descuento, subtotal_linea
) VALUES
(1, 1, 100.00, 22.00, 0.00, 2200.00),
(2, 15, 50.00, 48.00, 0.00, 2400.00),
(3, 6, 100.00, 42.00, 0.00, 4200.00),
(4, 10, 100.00, 25.00, 0.00, 2500.00),
(5, 11, 100.00, 14.00, 0.00, 1400.00),
(6, 5, 50.00, 38.00, 0.00, 1900.00),
(7, 13, 60.00, 45.00, 0.00, 2700.00),
(8, 4, 1000.00, 1.50, 0.00, 1500.00),
(9, 17, 50.00, 36.00, 0.00, 1800.00),
(10, 3, 100.00, 32.00, 0.00, 3200.00),
(11, 2, 50.00, 58.00, 0.00, 2900.00),
(12, 7, 50.00, 39.00, 0.00, 1950.00),
(13, 11, 100.00, 12.00, 0.00, 1200.00),
(14, 12, 50.00, 35.00, 0.00, 1750.00),
(15, 19, 20.00, 110.00, 0.00, 2200.00),
(16, 8, 150.00, 14.00, 0.00, 2100.00),
(17, 20, 100.00, 28.00, 0.00, 2800.00),
(18, 18, 20.00, 95.00, 0.00, 1900.00),
(19, 14, 30.00, 65.00, 0.00, 1950.00),
(20, 9, 60.00, 24.00, 0.00, 1440.00);

INSERT INTO Lotes_Vencimiento (
    Id_DetalleCompra, lote_codigo, fecha_fabricacion, fecha_vencimiento
) VALUES
(1, 'LOT-2026-001', '2026-10-15', '2026-12-15'),
(2, 'LOT-2026-002', '2026-10-10', '2027-01-10'),
(3, 'LOT-2026-003', '2026-09-01', '2027-06-01'),
(4, 'LOT-2026-004', '2026-08-15', '2028-08-15'),
(5, 'LOT-2026-005', '2026-10-01', '2027-04-01'),
(6, 'LOT-2026-006', '2026-10-20', '2026-12-05'),
(7, 'LOT-2026-007', '2026-07-10', '2028-07-10'),
(8, 'LOT-2026-008', '2026-10-24', '2026-12-10'),
(9, 'LOT-2026-009', '2026-09-12', '2027-09-12'),
(10, 'LOT-2026-010', '2026-10-25', '2026-12-12'),
(11, 'LOT-2026-011', '2026-10-18', '2026-12-28'),
(12, 'LOT-2026-012', '2026-09-05', '2027-05-05'),
(13, 'LOT-2026-013', '2026-10-05', '2027-03-05'),
(14, 'LOT-2026-014', '2026-08-01', '2029-08-01'),
(15, 'LOT-2026-015', '2026-09-20', '2029-09-20'),
(16, 'LOT-2026-016', '2026-10-01', '2027-10-01'),
(17, 'LOT-2026-017', '2026-09-15', '2027-09-15'),
(18, 'LOT-2026-018', '2026-09-10', '2027-12-10'),
(19, 'LOT-2026-019', '2026-10-01', '2027-06-01'),
(20, 'LOT-2026-020', '2026-10-02', '2027-10-02');

INSERT INTO Inventarios (
    Id_Producto, Id_Sucursal, id_lote_vencimiento, stock_actual
) VALUES
(1, 1, 1, 100.00),
(15, 2, 2, 50.00),
(6, 1, 3, 100.00),
(10, 4, 4, 100.00),
(11, 5, 5, 100.00),
(5, 5, 6, 50.00),
(13, 7, 7, 60.00),
(4, 4, 8, 1000.00),
(17, 9, 9, 50.00),
(3, 3, 10, 100.00),
(2, 2, 11, 50.00),
(7, 6, 12, 50.00),
(11, 5, 13, 100.00),
(12, 6, 14, 50.00),
(19, 10, 15, 20.00),
(8, 2, 16, 150.00),
(20, 10, 17, 100.00),
(18, 9, 18, 20.00),
(14, 7, 19, 30.00),
(9, 3, 20, 60.00);

INSERT INTO Autorizaciones_SAR (
    id_sucursal, cai, fecha_limite_emision, rango_inicial,
    rango_final, correlativo_actual, estado
) VALUES
(1, 'A1B2C3-D4E5F6-G7H8I9-J0K1L2-M3N4O5-01', '2027-06-30', '000-001-01-00000001', '000-001-01-00005000', 20, 1),
(2, 'A1B2C3-D4E5F6-G7H8I9-J0K1L2-M3N4O5-02', '2027-06-30', '000-002-01-00000001', '000-002-01-00005000', 20, 1),
(3, 'A1B2C3-D4E5F6-G7H8I9-J0K1L2-M3N4O5-03', '2027-06-30', '000-003-01-00000001', '000-003-01-00005000', 20, 1),
(4, 'A1B2C3-D4E5F6-G7H8I9-J0K1L2-M3N4O5-04', '2027-06-30', '000-004-01-00000001', '000-004-01-00005000', 20, 1),
(5, 'A1B2C3-D4E5F6-G7H8I9-J0K1L2-M3N4O5-05', '2027-06-30', '000-005-01-00000001', '000-005-01-00005000', 20, 1),
(6, 'A1B2C3-D4E5F6-G7H8I9-J0K1L2-M3N4O5-06', '2027-06-30', '000-006-01-00000001', '000-006-01-00005000', 20, 1),
(7, 'A1B2C3-D4E5F6-G7H8I9-J0K1L2-M3N4O5-07', '2027-06-30', '000-007-01-00000001', '000-007-01-00005000', 20, 1),
(8, 'A1B2C3-D4E5F6-G7H8I9-J0K1L2-M3N4O5-08', '2027-06-30', '000-008-01-00000001', '000-008-01-00005000', 20, 1),
(9, 'A1B2C3-D4E5F6-G7H8I9-J0K1L2-M3N4O5-09', '2027-06-30', '000-009-01-00000001', '000-009-01-00005000', 20, 1),
(10, 'A1B2C3-D4E5F6-G7H8I9-J0K1L2-M3N4O5-10', '2027-06-30', '000-010-01-00000001', '000-010-01-00005000', 20, 1),
(11, 'A1B2C3-D4E5F6-G7H8I9-J0K1L2-M3N4O5-11', '2027-06-30', '000-011-01-00000001', '000-011-01-00005000', 1, 1),
(12, 'A1B2C3-D4E5F6-G7H8I9-J0K1L2-M3N4O5-12', '2027-06-30', '000-012-01-00000001', '000-012-01-00005000', 1, 1),
(13, 'A1B2C3-D4E5F6-G7H8I9-J0K1L2-M3N4O5-13', '2027-06-30', '000-013-01-00000001', '000-013-01-00005000', 1, 1),
(14, 'A1B2C3-D4E5F6-G7H8I9-J0K1L2-M3N4O5-14', '2027-06-30', '000-014-01-00000001', '000-014-01-00005000', 1, 1),
(15, 'A1B2C3-D4E5F6-G7H8I9-J0K1L2-M3N4O5-15', '2027-06-30', '000-015-01-00000001', '000-015-01-00005000', 1, 1),
(16, 'A1B2C3-D4E5F6-G7H8I9-J0K1L2-M3N4O5-16', '2027-06-30', '000-016-01-00000001', '000-016-01-00005000', 1, 1),
(17, 'A1B2C3-D4E5F6-G7H8I9-J0K1L2-M3N4O5-17', '2027-06-30', '000-017-01-00000001', '000-017-01-00005000', 1, 1),
(18, 'A1B2C3-D4E5F6-G7H8I9-J0K1L2-M3N4O5-18', '2027-06-30', '000-018-01-00000001', '000-018-01-00005000', 1, 1),
(19, 'A1B2C3-D4E5F6-G7H8I9-J0K1L2-M3N4O5-19', '2027-06-30', '000-019-01-00000001', '000-019-01-00005000', 1, 1),
(20, 'A1B2C3-D4E5F6-G7H8I9-J0K1L2-M3N4O5-20', '2027-06-30', '000-020-01-00000001', '000-020-01-00005000', 1, 1);

INSERT INTO Facturas (
    Id_Sucursal, Id_Cliente, Id_Empleado, Id_autorizacion_sar,
    numero_factura, cai, fecha_emision,
    subtotal_exento, subtotal_gravado_15, subtotal_gravado_18,
    isv_15, isv_18, impuesto_total, descuento_total, total_pagar,
    numero_orden_compra_exenta, numero_constancia_registro_exonerado, estado
) VALUES
(1, 2, 5, 1, '000-001-01-00000001', 'A1B2C3-D4E5F6-G7H8I9-J0K1L2-M3N4O5-01', '2026-11-01 09:15:00', 55.00, 0.00, 0.00, 0.00, 0.00, 0.00, 0.00, 55.00, NULL, NULL, 1),
(1, 3, 5, 1, '000-001-01-00000002', 'A1B2C3-D4E5F6-G7H8I9-J0K1L2-M3N4O5-01', '2026-11-01 10:30:00', 0.00, 108.00, 0.00, 16.20, 0.00, 16.20, 0.00, 124.20, NULL, NULL, 1),
(2, 4, 5, 2, '000-002-01-00000001', 'A1B2C3-D4E5F6-G7H8I9-J0K1L2-M3N4O5-02', '2026-11-02 11:05:00', 0.00, 144.00, 0.00, 21.60, 0.00, 21.60, 0.00, 165.60, NULL, NULL, 1),
(2, 5, 5, 2, '000-002-01-00000002', 'A1B2C3-D4E5F6-G7H8I9-J0K1L2-M3N4O5-02', '2026-11-02 14:20:00', 190.00, 0.00, 0.00, 0.00, 0.00, 0.00, 0.00, 190.00, NULL, NULL, 1),
(3, 6, 5, 3, '000-003-01-00000001', 'A1B2C3-D4E5F6-G7H8I9-J0K1L2-M3N4O5-03', '2026-11-03 15:45:00', 164.00, 0.00, 0.00, 0.00, 0.00, 0.00, 0.00, 164.00, NULL, NULL, 1),
(3, 7, 5, 3, '000-003-01-00000002', 'A1B2C3-D4E5F6-G7H8I9-J0K1L2-M3N4O5-03', '2026-11-03 16:10:00', 160.00, 0.00, 0.00, 0.00, 0.00, 0.00, 0.00, 160.00, NULL, NULL, 1),
(4, 8, 5, 4, '000-004-01-00000001', 'A1B2C3-D4E5F6-G7H8I9-J0K1L2-M3N4O5-04', '2026-11-04 08:50:00', 125.00, 0.00, 0.00, 0.00, 0.00, 0.00, 0.00, 125.00, NULL, NULL, 1),
(4, 9, 5, 4, '000-004-01-00000002', 'A1B2C3-D4E5F6-G7H8I9-J0K1L2-M3N4O5-04', '2026-11-04 12:00:00', 0.00, 170.00, 0.00, 25.50, 0.00, 25.50, 0.00, 195.50, NULL, NULL, 1),
(5, 10, 5, 5, '000-005-01-00000001', 'A1B2C3-D4E5F6-G7H8I9-J0K1L2-M3N4O5-05', '2026-11-05 13:25:00', 0.00, 144.00, 0.00, 21.60, 0.00, 21.60, 0.00, 165.60, NULL, NULL, 1),
(5, 11, 5, 5, '000-005-01-00000002', 'A1B2C3-D4E5F6-G7H8I9-J0K1L2-M3N4O5-05', '2026-11-05 17:40:00', 0.00, 85.00, 0.00, 12.75, 0.00, 12.75, 0.00, 97.75, NULL, NULL, 1),
(6, 12, 5, 6, '000-006-01-00000001', 'A1B2C3-D4E5F6-G7H8I9-J0K1L2-M3N4O5-06', '2026-11-06 09:40:00', 0.00, 150.00, 0.00, 22.50, 0.00, 22.50, 0.00, 172.50, NULL, NULL, 1),
(6, 13, 5, 6, '000-006-01-00000002', 'A1B2C3-D4E5F6-G7H8I9-J0K1L2-M3N4O5-06', '2026-11-06 11:55:00', 0.00, 138.00, 0.00, 20.70, 0.00, 20.70, 0.00, 158.70, NULL, NULL, 1),
(7, 14, 5, 7, '000-007-01-00000001', 'A1B2C3-D4E5F6-G7H8I9-J0K1L2-M3N4O5-07', '2026-11-07 10:15:00', 0.00, 116.00, 0.00, 17.40, 0.00, 17.40, 0.00, 133.40, NULL, NULL, 1),
(7, 15, 5, 7, '000-007-01-00000002', 'A1B2C3-D4E5F6-G7H8I9-J0K1L2-M3N4O5-07', '2026-11-07 16:30:00', 0.00, 170.00, 0.00, 25.50, 0.00, 25.50, 0.00, 195.50, NULL, NULL, 1),
(8, 16, 5, 8, '000-008-01-00000001', 'A1B2C3-D4E5F6-G7H8I9-J0K1L2-M3N4O5-08', '2026-11-08 12:20:00', 0.00, 124.00, 0.00, 18.60, 0.00, 18.60, 0.00, 142.60, NULL, NULL, 1),
(8, 17, 5, 8, '000-008-01-00000002', 'A1B2C3-D4E5F6-G7H8I9-J0K1L2-M3N4O5-08', '2026-11-08 18:05:00', 111.00, 0.00, 0.00, 0.00, 0.00, 0.00, 0.00, 111.00, NULL, NULL, 1),
(9, 18, 5, 9, '000-009-01-00000001', 'A1B2C3-D4E5F6-G7H8I9-J0K1L2-M3N4O5-09', '2026-11-09 09:05:00', 0.00, 141.00, 0.00, 21.15, 0.00, 21.15, 0.00, 162.15, NULL, NULL, 1),
(9, 19, 5, 9, '000-009-01-00000002', 'A1B2C3-D4E5F6-G7H8I9-J0K1L2-M3N4O5-09', '2026-11-09 15:10:00', 0.00, 250.00, 0.00, 37.50, 0.00, 37.50, 0.00, 287.50, NULL, NULL, 1),
(10, 20, 5, 10, '000-010-01-00000001', 'A1B2C3-D4E5F6-G7H8I9-J0K1L2-M3N4O5-10', '2026-11-10 11:45:00', 0.00, 284.00, 0.00, 42.60, 0.00, 42.60, 0.00, 326.60, NULL, NULL, 1),
(10, 21, 5, 10, '000-010-01-00000002', 'A1B2C3-D4E5F6-G7H8I9-J0K1L2-M3N4O5-10', '2026-11-10 19:20:00', 0.00, 0.00, 152.00, 0.00, 27.36, 27.36, 0.00, 179.36, NULL, NULL, 1);

INSERT INTO Detalle_Facturas (
    Id_Factura, Id_Producto, cantidad, precio_unitario,
    descuento_linea, impuesto_linea, subtotal_linea
) VALUES
(1, 1, 2.00, 27.50, 0.00, 0.00, 55.00),
(2, 6, 2.00, 54.00, 0.00, 16.20, 108.00),
(3, 2, 2.00, 72.00, 0.00, 21.60, 144.00),
(4, 8, 10.00, 19.00, 0.00, 0.00, 190.00),
(5, 3, 4.00, 41.00, 0.00, 0.00, 164.00),
(6, 9, 5.00, 32.00, 0.00, 0.00, 160.00),
(7, 4, 50.00, 2.50, 0.00, 0.00, 125.00),
(8, 10, 5.00, 34.00, 0.00, 25.50, 170.00),
(9, 5, 3.00, 48.00, 0.00, 21.60, 144.00),
(10, 11, 5.00, 17.00, 0.00, 12.75, 85.00),
(11, 7, 3.00, 50.00, 0.00, 22.50, 150.00),
(12, 12, 3.00, 46.00, 0.00, 20.70, 138.00),
(13, 13, 2.00, 58.00, 0.00, 17.40, 116.00),
(14, 14, 2.00, 85.00, 0.00, 25.50, 170.00),
(15, 15, 2.00, 62.00, 0.00, 18.60, 124.00),
(16, 16, 3.00, 37.00, 0.00, 0.00, 111.00),
(17, 17, 3.00, 47.00, 0.00, 21.15, 141.00),
(18, 18, 2.00, 125.00, 0.00, 37.50, 250.00),
(19, 19, 2.00, 142.00, 0.00, 42.60, 284.00),
(20, 20, 4.00, 38.00, 0.00, 27.36, 152.00);

INSERT INTO Metodos_Pagos (nombre, descripcion, estado) VALUES
('Efectivo', 'Pago en billetes y monedas de lempiras', 1),
('Tarjeta de Débito', 'Pago mediante tarjeta de débito en POS', 1),
('Tarjeta de Crédito', 'Pago mediante tarjeta de crédito en POS', 1),
('Transferencia Bancaria', 'Transferencia electrónica interbancaria', 1),
('Pago Móvil', 'Billetera electrónica o banca móvil', 1),
('Vale de Alimentación', 'Cupón o vale corporativo para alimentos', 1),
('Nota de Crédito', 'Saldo a favor aplicado a factura', 1),
('Cheque Corporativo', 'Cheque empresarial autorizado', 1),
('Dólares Estadounidenses', 'Pago en efectivo en USD al tipo de cambio', 1),
('QR Bancario', 'Pago escaneando código QR en caja', 1),
('Puntos de Lealtad', 'Canje de puntos acumulados del cliente', 1),
('Débito Automático', 'Cargo programado a cuenta afiliada', 1),
('Enlace de Pago', 'Pago en línea para pedidos web', 1),
('Contra Entrega Efectivo', 'Pago en efectivo al recibir pedido a domicilio', 1),
('Contra Entrega POS', 'Pago con tarjeta portátil al recibir pedido', 1),
('Gift Card', 'Tarjeta de regalo Valora', 1),
('Convenio Empresarial', 'Facturación a crédito para empresas convenio', 1),
('Bono Solidario', 'Bono o subsidio autorizado', 1),
('Pago Mixto', 'Combinación de dos o más métodos de pago', 1),
('Depósito Bancario', 'Comprobante de depósito en cuenta', 1);

INSERT INTO Tarjetas (
    Id_Cliente, nombre_titular, final_tarjeta, mes, anio, marca, token_generado, estado
) VALUES
(2, 'CARLOS A MARTINEZ', '1001', 12, 2028, 'VISA', 'tok_valora_000001', 1),
(3, 'MARIA F GOMEZ', '1002', 10, 2027, 'MASTERCARD', 'tok_valora_000002', 1),
(4, 'JOSE A RODRIGUEZ', '1003', 5, 2029, 'VISA', 'tok_valora_000003', 1),
(5, 'JENNIFER G BENITEZ', '1004', 8, 2027, 'AMEX', 'tok_valora_000004', 1),
(6, 'ANA L HERNANDEZ', '1005', 3, 2028, 'VISA', 'tok_valora_000005', 1),
(7, 'LUIS F PEREZ', '1006', 11, 2026, 'MASTERCARD', 'tok_valora_000006', 1),
(8, 'SOFIA I RAMIREZ', '1007', 7, 2029, 'VISA', 'tok_valora_000007', 1),
(9, 'PEDRO E SANCHEZ', '1008', 9, 2027, 'MASTERCARD', 'tok_valora_000008', 1),
(10, 'DANIELA A CRUZ', '1009', 1, 2028, 'VISA', 'tok_valora_000009', 1),
(11, 'MIGUEL A DIAZ', '1010', 6, 2029, 'VISA', 'tok_valora_000010', 1),
(12, 'VALERIA G MORALES', '1011', 4, 2027, 'MASTERCARD', 'tok_valora_000011', 1),
(13, 'JORGE E ALVARADO', '1012', 2, 2028, 'VISA', 'tok_valora_000012', 1),
(14, 'CAMILA A ORTIZ', '1013', 8, 2029, 'MASTERCARD', 'tok_valora_000013', 1),
(15, 'RICARDO D CASTILLO', '1014', 10, 2027, 'VISA', 'tok_valora_000014', 1),
(16, 'GABRIELA S BENITEZ', '1015', 12, 2028, 'VISA', 'tok_valora_000015', 1),
(17, 'FERNANDO J MENDOZA', '1016', 5, 2027, 'MASTERCARD', 'tok_valora_000016', 1),
(18, 'PAOLA M REYES', '1017', 7, 2028, 'VISA', 'tok_valora_000017', 1),
(19, 'OSCAR D FLORES', '1018', 11, 2029, 'MASTERCARD', 'tok_valora_000018', 1),
(20, 'NATALIA B GARCIA', '1019', 9, 2027, 'VISA', 'tok_valora_000019', 1),
(21, 'ROBERTO A PAZ', '1020', 3, 2029, 'VISA', 'tok_valora_000020', 1);

INSERT INTO Pagos_Facturas (
    Id_Factura, Id_Metodo_Pago, Id_Tarjeta, monto_pagado, referencia_transaccion, fecha_pago
) VALUES
(1, 1, NULL, 55.00, NULL, '2026-11-01 09:16:00'),
(2, 2, 3, 124.20, 'REF-POS-000002', '2026-11-01 10:31:00'),
(3, 3, 4, 165.60, 'REF-POS-000003', '2026-11-02 11:06:00'),
(4, 1, NULL, 190.00, NULL, '2026-11-02 14:21:00'),
(5, 4, NULL, 164.00, 'TRF-BNK-000005', '2026-11-03 15:46:00'),
(6, 2, 7, 160.00, 'REF-POS-000006', '2026-11-03 16:11:00'),
(7, 1, NULL, 125.00, NULL, '2026-11-04 08:51:00'),
(8, 5, NULL, 195.50, 'MOV-000008', '2026-11-04 12:01:00'),
(9, 1, NULL, 165.60, NULL, '2026-11-05 13:26:00'),
(10, 3, 11, 97.75, 'REF-POS-000010', '2026-11-05 17:41:00'),
(11, 2, 12, 172.50, 'REF-POS-000011', '2026-11-06 09:41:00'),
(12, 1, NULL, 158.70, NULL, '2026-11-06 11:56:00'),
(13, 1, NULL, 133.40, NULL, '2026-11-07 10:16:00'),
(14, 2, 15, 195.50, 'REF-POS-000014', '2026-11-07 16:31:00'),
(15, 1, NULL, 142.60, NULL, '2026-11-08 12:21:00'),
(16, 3, 17, 111.00, 'REF-POS-000016', '2026-11-08 18:06:00'),
(17, 1, NULL, 162.15, NULL, '2026-11-09 09:06:00'),
(18, 2, 19, 287.50, 'REF-POS-000018', '2026-11-09 15:11:00'),
(19, 3, 20, 326.60, 'REF-POS-000019', '2026-11-10 11:46:00'),
(20, 1, NULL, 179.36, NULL, '2026-11-10 19:21:00');

INSERT INTO Ofertas (
    nombre, descripcion, porcentaje_descuento, fecha_inicio, fecha_fin, estado
) VALUES
('Oferta Lácteos 10%', 'Descuento en lácteos seleccionados', 0.10, '2026-11-01 00:00:00', '2026-12-31 23:59:59', 1),
('Fin de Semana Bebidas', 'Descuento especial en refrescos', 0.15, '2026-11-01 00:00:00', '2026-12-31 23:59:59', 1),
('Ahorro Canasta Básica', 'Descuento en granos básicos', 0.05, '2026-11-01 00:00:00', '2026-12-31 23:59:59', 1),
('Higiene al Día', 'Descuento en cuidado personal', 0.12, '2026-11-01 00:00:00', '2026-12-31 23:59:59', 1),
('Limpieza Profunda', 'Descuento en productos de limpieza', 0.10, '2026-11-01 00:00:00', '2026-12-31 23:59:59', 1),
('Desayuno Saludable', 'Descuento en cereales y avena', 0.08, '2026-11-01 00:00:00', '2026-12-31 23:59:59', 1),
('Snacks para Compartir', 'Descuento en bolsas de snacks', 0.15, '2026-11-01 00:00:00', '2026-12-31 23:59:59', 1),
('Mascotas Felices', 'Descuento en alimento para mascotas', 0.10, '2026-11-01 00:00:00', '2026-12-31 23:59:59', 1),
('Bebés Consentidos', 'Descuento en pañales seleccionados', 0.12, '2026-11-01 00:00:00', '2026-12-31 23:59:59', 1),
('Panadería Fresca', 'Descuento en pan de molde', 0.10, '2026-11-01 00:00:00', '2026-12-31 23:59:59', 1),
('Carnes de la Casa', 'Descuento en pollo fresco', 0.08, '2026-11-01 00:00:00', '2026-12-31 23:59:59', 1),
('Frutas de Temporada', 'Descuento en frutas frescas', 0.15, '2026-11-01 00:00:00', '2026-12-31 23:59:59', 1),
('Enlatados Listos', 'Descuento en conservas y atún', 0.10, '2026-11-01 00:00:00', '2026-12-31 23:59:59', 1),
('Sabor en tu Mesa', 'Descuento en consomés y salsas', 0.10, '2026-11-01 00:00:00', '2026-12-31 23:59:59', 1),
('Postres Fríos', 'Descuento en helados por litro', 0.20, '2026-11-01 00:00:00', '2026-12-31 23:59:59', 1),
('Embutidos del Día', 'Descuento en jamones seleccionados', 0.12, '2026-11-01 00:00:00', '2026-12-31 23:59:59', 1),
('Black November Bebidas', 'Promoción especial en bebidas', 0.25, '2026-11-01 00:00:00', '2026-12-31 23:59:59', 1),
('Cliente Frecuente', 'Descuento especial por fidelidad', 0.05, '2026-11-01 00:00:00', '2026-12-31 23:59:59', 1),
('Martes de Despensa', 'Descuento de martes en despensa', 0.10, '2026-11-01 00:00:00', '2026-12-31 23:59:59', 1),
('Cierre de Mes Valora', 'Liquidación de fin de mes', 0.18, '2026-11-01 00:00:00', '2026-12-31 23:59:59', 1);

INSERT INTO Productos_Ofertas (Id_Productos, Id_Oferta) VALUES
(1, 1),
(2, 1),
(6, 2),
(7, 2),
(8, 3),
(9, 3),
(12, 4),
(13, 5),
(16, 6),
(11, 7),
(18, 8),
(19, 9),
(5, 10),
(3, 11),
(4, 12),
(10, 13),
(17, 14),
(14, 15),
(15, 16),
(20, 17);

INSERT INTO Cajas (Id_Sucursal, numero_caja, descripcion, estado) VALUES
(1, 'CAJ-01-01', 'Caja principal 1 Kennedy', 1),
(1, 'CAJ-01-02', 'Caja rápida 2 Kennedy', 1),
(2, 'CAJ-02-01', 'Caja principal 1 Miraflores', 1),
(2, 'CAJ-02-02', 'Caja rápida 2 Miraflores', 1),
(3, 'CAJ-03-01', 'Caja principal 1 Palmira', 1),
(3, 'CAJ-03-02', 'Caja rápida 2 Palmira', 1),
(4, 'CAJ-04-01', 'Caja principal 1 Lomas', 1),
(4, 'CAJ-04-02', 'Caja rápida 2 Lomas', 1),
(5, 'CAJ-05-01', 'Caja principal 1 Hato', 1),
(5, 'CAJ-05-02', 'Caja rápida 2 Hato', 1),
(6, 'CAJ-06-01', 'Caja principal 1 Trapiche', 1),
(6, 'CAJ-06-02', 'Caja rápida 2 Trapiche', 1),
(7, 'CAJ-07-01', 'Caja principal 1 Florencia', 1),
(7, 'CAJ-07-02', 'Caja rápida 2 Florencia', 1),
(8, 'CAJ-08-01', 'Caja principal 1 Minitas', 1),
(8, 'CAJ-08-02', 'Caja rápida 2 Minitas', 1),
(9, 'CAJ-09-01', 'Caja principal 1 Tres Caminos', 1),
(9, 'CAJ-09-02', 'Caja rápida 2 Tres Caminos', 1),
(10, 'CAJ-10-01', 'Caja principal 1 Res. Honduras', 1),
(10, 'CAJ-10-02', 'Caja rápida 2 Res. Honduras', 1);

INSERT INTO Sesiones_Cajas (
    Id_Caja, Id_Empleado, fecha_apertura, monto_inicial,
    fecha_cierre, monto_esperado, diferencia, estado
) VALUES
(1, 5, '2026-11-01 08:00:00', 2000.00, '2026-11-01 16:00:00', 2179.20, 0.00, 0),
(2, 12, '2026-11-01 08:00:00', 1500.00, '2026-11-01 16:00:00', 1500.00, 0.00, 0),
(3, 5, '2026-11-02 08:00:00', 2000.00, '2026-11-02 16:00:00', 2355.60, 0.00, 0),
(4, 12, '2026-11-02 08:00:00', 1500.00, '2026-11-02 16:00:00', 1500.00, 0.00, 0),
(5, 5, '2026-11-03 08:00:00', 2000.00, '2026-11-03 16:00:00', 2324.00, 0.00, 0),
(6, 12, '2026-11-03 08:00:00', 1500.00, '2026-11-03 16:00:00', 1500.00, 0.00, 0),
(7, 5, '2026-11-04 08:00:00', 2000.00, '2026-11-04 16:00:00', 2320.50, 0.00, 0),
(8, 12, '2026-11-04 08:00:00', 1500.00, '2026-11-04 16:00:00', 1500.00, 0.00, 0),
(9, 5, '2026-11-05 08:00:00', 2000.00, '2026-11-05 16:00:00', 2263.35, 0.00, 0),
(10, 12, '2026-11-05 08:00:00', 1500.00, '2026-11-05 16:00:00', 1500.00, 0.00, 0),
(11, 5, '2026-11-06 08:00:00', 2000.00, '2026-11-06 16:00:00', 2331.20, 0.00, 0),
(12, 12, '2026-11-06 08:00:00', 1500.00, '2026-11-06 16:00:00', 1500.00, 0.00, 0),
(13, 5, '2026-11-07 08:00:00', 2000.00, '2026-11-07 16:00:00', 2328.90, 0.00, 0),
(14, 12, '2026-11-07 08:00:00', 1500.00, '2026-11-07 16:00:00', 1500.00, 0.00, 0),
(15, 5, '2026-11-08 08:00:00', 2000.00, '2026-11-08 16:00:00', 2253.60, 0.00, 0),
(16, 12, '2026-11-08 08:00:00', 1500.00, '2026-11-08 16:00:00', 1500.00, 0.00, 0),
(17, 5, '2026-11-09 08:00:00', 2000.00, '2026-11-09 16:00:00', 2449.65, 0.00, 0),
(18, 12, '2026-11-09 08:00:00', 1500.00, '2026-11-09 16:00:00', 1500.00, 0.00, 0),
(19, 5, '2026-11-10 08:00:00', 2000.00, '2026-11-10 16:00:00', 2505.96, 0.00, 0),
(20, 12, '2026-11-10 08:00:00', 1500.00, NULL, 1500.00, 0.00, 1);

INSERT INTO Repartidor_Externo (Id_Persona, empresa_Delivery, tipo_vehiculo) VALUES
(1, 'Hugo Express', 'Motocicleta'),
(2, 'PedidosYa', 'Motocicleta'),
(3, 'Hugo Express', 'Automóvil'),
(4, 'PedidosYa', 'Motocicleta'),
(5, 'Valora Envíos', 'Motocicleta'),
(6, 'Hugo Express', 'Motocicleta'),
(7, 'PedidosYa', 'Motocicleta'),
(8, 'Valora Envíos', 'Automóvil'),
(9, 'Hugo Express', 'Motocicleta'),
(10, 'PedidosYa', 'Motocicleta'),
(11, 'Valora Envíos', 'Motocicleta'),
(12, 'Hugo Express', 'Motocicleta'),
(13, 'PedidosYa', 'Automóvil'),
(14, 'Hugo Express', 'Motocicleta'),
(15, 'PedidosYa', 'Motocicleta'),
(16, 'Valora Envíos', 'Motocicleta'),
(17, 'Hugo Express', 'Motocicleta'),
(18, 'PedidosYa', 'Motocicleta'),
(19, 'Valora Envíos', 'Automóvil'),
(20, 'Hugo Express', 'Motocicleta');

INSERT INTO Pedido_A_Domicilio (
    Id_Repartidor, Id_Factura, nombre_destinatario, tarifa,
    hora_salida, hora_entrega, Id_Direccion, estado_entrega
) VALUES
(1, 1, 'Carlos Martínez', 45.00, '2026-11-01 09:30:00', '2026-11-01 10:05:00', 1, 2),
(2, 2, 'María Gómez', 50.00, '2026-11-01 10:45:00', '2026-11-01 11:20:00', 2, 2),
(3, 3, 'José Rodríguez', 45.00, '2026-11-02 11:20:00', '2026-11-02 11:55:00', 3, 2),
(4, 4, 'Jennifer Benítez', 60.00, '2026-11-02 14:35:00', '2026-11-02 15:15:00', 20, 2),
(5, 5, 'Ana Hernández', 40.00, '2026-11-03 16:00:00', '2026-11-03 16:30:00', 5, 2),
(6, 6, 'Luis Pérez', 45.00, '2026-11-03 16:25:00', '2026-11-03 17:00:00', 6, 2),
(7, 7, 'Sofía Ramírez', 50.00, '2026-11-04 09:05:00', '2026-11-04 09:40:00', 7, 2),
(8, 8, 'Pedro Sánchez', 45.00, '2026-11-04 12:15:00', '2026-11-04 12:50:00', 8, 2),
(9, 9, 'Daniela Cruz', 40.00, '2026-11-05 13:40:00', '2026-11-05 14:10:00', 9, 2),
(10, 10, 'Miguel Díaz', 45.00, '2026-11-05 17:55:00', '2026-11-05 18:30:00', 10, 2),
(11, 11, 'Valeria Morales', 50.00, '2026-11-06 09:55:00', '2026-11-06 10:30:00', 11, 2),
(12, 12, 'Jorge Alvarado', 45.00, '2026-11-06 12:10:00', '2026-11-06 12:45:00', 12, 2),
(13, 13, 'Camila Ortiz', 50.00, '2026-11-07 10:30:00', '2026-11-07 11:05:00', 13, 2),
(14, 14, 'Ricardo Castillo', 45.00, '2026-11-07 16:45:00', '2026-11-07 17:20:00', 14, 2),
(15, 15, 'Gabriela Benítez', 40.00, '2026-11-08 12:35:00', '2026-11-08 13:05:00', 15, 2),
(16, 16, 'Fernando Mendoza', 45.00, '2026-11-08 18:20:00', '2026-11-08 18:55:00', 16, 2),
(17, 17, 'Paola Reyes', 50.00, '2026-11-09 09:20:00', '2026-11-09 09:55:00', 17, 2),
(18, 18, 'Óscar Flores', 45.00, '2026-11-09 15:25:00', '2026-11-09 16:00:00', 18, 2),
(19, 19, 'Natalia García', 50.00, '2026-11-10 12:00:00', '2026-11-10 12:35:00', 19, 2),
(20, 20, 'Roberto Paz', 55.00, '2026-11-10 19:35:00', NULL, 20, 1);

INSERT INTO Inventarios (
    Id_Producto, Id_Sucursal, id_lote_vencimiento, stock_actual
)
SELECT
    p.Id_Producto,
    s.Id_Sucursal,
    ((p.Id_Producto + s.Id_Sucursal - 2) % 20) + 1 AS id_lote_vencimiento,
    50.00::NUMERIC(8, 2) AS stock_actual
FROM Productos p
CROSS JOIN Sucursales s
WHERE NOT EXISTS (
    SELECT 1
    FROM Inventarios i
    WHERE i.Id_Producto = p.Id_Producto
      AND i.Id_Sucursal = s.Id_Sucursal
);

INSERT INTO Roles_Empleados (nombre, descripcion, estado)
VALUES ('Tienda en Linea', 'Canal de ventas web', 1);

INSERT INTO Turnos_Empleados (tipo_turno, hora_inicio, hora_finalizacion, descripcion)
VALUES ('Virtual', '00:00:00', '23:59:59', 'Operacion continua en linea');

INSERT INTO Personas (
    dni, primer_nombre, segundo_nombre, primer_apellido, segundo_apellido,
    correo, contrasena_hash, fecha_nacimiento, estado, telefono
) VALUES (
    NULL, 'Tienda', 'En', 'Linea', NULL,
    'tienda.linea@valora.hn', NULL, NULL, 1, NULL
);

INSERT INTO Empleados (
    codigo_empleado, Id_Persona, salario_base, fecha_contratacion,
    Id_RolEmpleado, Id_TurnoEmpleado, Id_Sucursal
) VALUES (
    'WEB001',
    (SELECT Id_Persona FROM Personas WHERE correo = 'tienda.linea@valora.hn' ORDER BY Id_Persona DESC LIMIT 1),
    1.00,
    CURRENT_DATE,
    (SELECT Id_RolEmpleado FROM Roles_Empleados WHERE nombre = 'Tienda en Linea' ORDER BY Id_RolEmpleado DESC LIMIT 1),
    (SELECT Id_TurnoEmpleado FROM Turnos_Empleados WHERE tipo_turno = 'Virtual' ORDER BY Id_TurnoEmpleado DESC LIMIT 1),
    1
);

INSERT INTO Personas (
    dni, primer_nombre, segundo_nombre, primer_apellido, segundo_apellido,
    correo, contrasena_hash, fecha_nacimiento, telefono
) VALUES (
    '0806196000023', 'Maria', 'Alejandra', 'Matute', 'Lopez',
    'maria.matute@gmail.com', 'm445yi89', '1960-07-08', '99990999'
);

INSERT INTO Clientes (Id_Persona, Id_Direccion)
VALUES (
    (SELECT Id_Persona FROM Personas WHERE dni = '0806196000023' LIMIT 1),
    1
);
