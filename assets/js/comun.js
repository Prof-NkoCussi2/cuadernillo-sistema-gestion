/* ==========================================================
   Sistema de Legajos — comun.js
   Parte común a todas las páginas:
   - Botón "Guardar PDF" (impresión del navegador en A4)
   - Resalta en la barra la parte que se está viendo
   - Recuerda qué días se abrieron (solo en este dispositivo)
   - Botón "Copiar" en terminales (solo los comandos) y en el código
   Nada se envía a ningún servidor.
   ========================================================== */
(function () {
  "use strict";

  var CLAVE = "integrador-legajos:dia-visto-";   // prefijo propio: los cuadernillos comparten el dominio github.io

  function guardar(clave, valor) { try { window.localStorage.setItem(clave, valor); } catch (e) { /* sin almacenamiento */ } }
  function leer(clave) { try { return window.localStorage.getItem(clave); } catch (e) { return null; } }

  /* ---- Página de un día: registrar la visita ---- */
  var dia = document.body.getAttribute("data-dia");
  if (dia) { guardar(CLAVE + dia, "1"); }

  /* ---- Índice: mostrar los días ya abiertos ---- */
  Array.prototype.forEach.call(document.querySelectorAll("[data-visto]"), function (marca) {
    if (leer(CLAVE + marca.getAttribute("data-visto")) === "1") { marca.hidden = false; }
  });

  /* ---- Guardar PDF ---- */
  Array.prototype.forEach.call(document.querySelectorAll("[data-imprimir]"), function (b) {
    b.addEventListener("click", function () { window.print(); });
  });

  /* ---- Copiar ---- */
  function copiar(texto, boton) {
    function listo() {
      boton.textContent = "¡Copiado!";
      window.setTimeout(function () { boton.textContent = "Copiar"; }, 1600);
    }
    if (navigator.clipboard && window.isSecureContext) {
      navigator.clipboard.writeText(texto).then(listo, function () { boton.textContent = "No se pudo"; });
    } else {
      var area = document.createElement("textarea");
      area.value = texto; area.setAttribute("readonly", ""); area.style.position = "fixed"; area.style.opacity = "0";
      document.body.appendChild(area); area.select();
      try { document.execCommand("copy"); listo(); } catch (e) { boton.textContent = "No se pudo"; }
      document.body.removeChild(area);
    }
  }
  function crearBoton(etiqueta) {
    var b = document.createElement("button");
    b.type = "button"; b.className = "boton-cod"; b.textContent = "Copiar";
    b.setAttribute("aria-label", etiqueta);
    return b;
  }

  /* Terminal: copia solo los comandos (.t-cmd), sin el prompt ni la salida */
  Array.prototype.forEach.call(document.querySelectorAll("figure.terminal"), function (fig) {
    var cmds = fig.querySelectorAll(".t-cmd");
    var cab = fig.querySelector("figcaption");
    if (!cmds.length || !cab) { return; }
    var boton = crearBoton(cmds.length === 1 ? "Copiar el comando" : "Copiar los comandos");
    boton.addEventListener("click", function () {
      var lineas = Array.prototype.map.call(cmds, function (c) {
        var copia = c.cloneNode(true);
        Array.prototype.forEach.call(copia.querySelectorAll("[aria-hidden='true']"), function (n) { n.parentNode.removeChild(n); });
        return copia.textContent.trim();
      });
      copiar(lineas.join("\n"), boton);
    });
    cab.appendChild(boton);
  });

  /* Código: copia el archivo completo */
  Array.prototype.forEach.call(document.querySelectorAll("figure.codigo"), function (fig) {
    var pre = fig.querySelector("pre");
    var cab = fig.querySelector("figcaption");
    if (!pre || !cab) { return; }
    var archivo = (fig.querySelector(".codigo__archivo") || {}).textContent || "el archivo";
    var boton = crearBoton("Copiar el código de " + archivo);
    boton.addEventListener("click", function () { copiar(pre.textContent, boton); });
    cab.appendChild(boton);
  });

  /* ---- Barra de partes: resaltar la sección visible ---- */
  var enlaces = document.querySelectorAll(".partes a[href^='#']");
  if (!enlaces.length || !("IntersectionObserver" in window)) { return; }
  var porId = {};
  Array.prototype.forEach.call(enlaces, function (a) { porId[a.getAttribute("href").slice(1)] = a; });
  function marcar(id) {
    Array.prototype.forEach.call(enlaces, function (a) { a.setAttribute("aria-current", a === porId[id] ? "true" : "false"); });
    var activo = porId[id];
    var barra = activo && activo.parentNode;
    if (barra && barra.scrollWidth > barra.clientWidth) { barra.scrollLeft = activo.offsetLeft - 16; }
  }
  var obs = new IntersectionObserver(function (entradas) {
    entradas.forEach(function (e) { if (e.isIntersecting) { marcar(e.target.id); } });
  }, { rootMargin: "-45% 0px -50% 0px" });
  Object.keys(porId).forEach(function (id) { var s = document.getElementById(id); if (s) { obs.observe(s); } });
})();
