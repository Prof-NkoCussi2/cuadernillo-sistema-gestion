/* ==========================================================
   Sistema de Legajos — preguntas.js
   Autoevaluación: un reloj de 60 segundos para
   responder en voz alta antes de abrir la respuesta modelo.
   Sin JavaScript, la respuesta se abre igual con "Ver respuesta".
   ========================================================== */
(function () {
  "use strict";

  Array.prototype.forEach.call(document.querySelectorAll(".pregunta"), function (p) {
    var acc = p.querySelector(".pregunta__acc");
    var detalle = p.querySelector("details");
    if (!acc || !detalle) { return; }

    var boton = document.createElement("button");
    boton.type = "button";
    boton.className = "boton boton--red";
    boton.textContent = "▶ Responder en voz alta (60 s)";
    var reloj = document.createElement("span");
    reloj.className = "reloj";
    reloj.setAttribute("aria-live", "polite");
    acc.appendChild(boton);
    acc.appendChild(reloj);

    var tiempo = null;
    function parar(texto) {
      window.clearInterval(tiempo); tiempo = null;
      boton.textContent = "▶ Otra vez (60 s)";
      reloj.textContent = texto || "";
    }
    boton.addEventListener("click", function () {
      if (tiempo) { parar("Listo"); detalle.open = true; return; }
      var resta = 60;
      detalle.open = false;
      reloj.classList.remove("reloj--fin");
      reloj.textContent = "1:00";
      boton.textContent = "■ Terminé";
      tiempo = window.setInterval(function () {
        resta -= 1;
        reloj.textContent = "0:" + (resta < 10 ? "0" : "") + resta;
        if (resta <= 0) {
          parar("¡Tiempo! Compará con la respuesta");
          reloj.classList.add("reloj--fin");
          detalle.open = true;
        }
      }, 1000);
    });
  });
})();

/* Al imprimir, todas las respuestas abiertas */
window.addEventListener("beforeprint", function () {
  Array.prototype.forEach.call(document.querySelectorAll(".pregunta details"), function (d) { d.open = true; });
});
