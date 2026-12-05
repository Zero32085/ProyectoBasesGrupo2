import { useState, useEffect } from "react";
import banner1 from "../assets/banner1.png";
import banner2 from "../assets/banner2.png";
import "./styles/Carrusel.css";
import flechaIzquierda from "../assets/flecha-izquierda.png";
import flechaDerecha from "../assets/flecha-derecha.png";

export default function Carrusel() {

  const banners = [banner1, banner2];
  const [actual, setActual] = useState(0);
  const [pausado, setPausado] = useState(false);

  useEffect(() => {
    if (pausado) return;

    const intervalo = setInterval(() => {
      setActual(prev => (prev + 1) % banners.length);
    }, 4000);

    return () => clearInterval(intervalo);
  }, [pausado, banners.length]);

  function siguiente() {
    setActual(prev => (prev + 1) % banners.length);
  }

  function anterior() {
    setActual(prev =>
      (prev - 1 + banners.length) % banners.length
    );
  }

  return (
    <div
      className="tienda-carrusel"
      onMouseEnter={() => setPausado(true)}
      onMouseLeave={() => setPausado(false)}
    >
      <div
        className="carrusel-imagenes"
        style={{
          transform: `translateX(-${actual * 100}%)`
        }}
      >
        {banners.map((banner, index) => (
            <img
                className="carrusel-banner"
                key={index}
                src={banner}
                alt={`Publicidad ${index + 1}`}
            />
        ))}
      </div>

      <button
        className="carrusel-anterior"
        onClick={anterior}
        aria-label="Publicidad anterior"
      >
        <img src={flechaIzquierda} alt="" />
      </button>


      <button
        className="carrusel-siguiente"
        onClick={siguiente}
        aria-label="Publicidad siguiente"
      >
        <img src={flechaDerecha} alt="" />
      </button>

      <div className="carrusel-indicadores">
        {banners.map((_, index) => (
          <button
            key={index}
            className={actual === index ? "activo" : ""}
            onClick={() => setActual(index)}
            aria-label={`Ver publicidad ${index + 1}`}
          />
        ))}
      </div>

    </div>
  );
}