import "./styles/DatosContacto.css";

export default function Footer() {
    return (
        <footer className="tienda-footer">

            <div className="footer-contacto">
                <h3>Contáctenos</h3>
                <p>Teléfono: +504 9557-4540</p>
                <p>Correo: contacto@valora.com</p>
                <p>Ubicación: Colonia Kennedy, Calle principal, frente a Farmacia Regis. </p>
            </div>

            <div className="footer-horario">
                <h3>Horario de atención</h3>
                <p>Lunes a domingo: 7:00 a. m. - 9:00 p. m.</p>
            </div>

        </footer>
    );
}