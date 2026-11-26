/* ==========================================================
   Sistema de Legajos — dia07.js
   Simuladores del Día 7 (Linux admin + archivos):
   - Calculadora de permisos (rwx, octal y setgid)
   - Las dos capas de Samba (smb.conf y chmod)
   - Compartido contra NTFS
   - Desafío: ¿qué pasa?
   Sin JavaScript se ven las versiones fijas (.d7-fija).
   ========================================================== */
(function () {
  "use strict";

  function $(sel, raiz) { return (raiz || document).querySelector(sel); }
  function $$(sel, raiz) { return Array.prototype.slice.call((raiz || document).querySelectorAll(sel)); }

  /* ---------- Calculadora de permisos ---------- */
  $$("[data-permisos]").forEach(function (sim) {
    var cajas = {};
    $$("input[data-p]", sim).forEach(function (c) { cajas[c.getAttribute("data-p")] = c; });
    var num = $("[data-perm-num]", sim), ls = $("[data-perm-ls]", sim), quien = $("[data-perm-quien]", sim);

    function valor(q) { return (cajas[q + "4"].checked ? 4 : 0) + (cajas[q + "2"].checked ? 2 : 0) + (cajas[q + "1"].checked ? 1 : 0); }
    function letras(q, sgid) {
      var r = cajas[q + "4"].checked ? "r" : "-";
      var w = cajas[q + "2"].checked ? "w" : "-";
      var x = cajas[q + "1"].checked;
      var ultima = x ? "x" : "-";
      if (sgid) { ultima = x ? "s" : "S"; }
      return r + w + ultima;
    }
    function puede(v) {
      if (!(v & 1)) { return "no entra"; }
      var t = (v & 4) ? "entra y ve la lista" : "entra, pero no ve la lista";
      if (v & 2) { t += "; crea y borra archivos"; } else { t += "; no crea archivos"; }
      return t;
    }
    function dibujar() {
      var s = cajas.s.checked;
      var u = valor("u"), g = valor("g"), o = valor("o");
      num.textContent = (s ? "2" : "") + u + "" + g + "" + o;
      ls.textContent = "d" + letras("u", false) + letras("g", s) + letras("o", false);
      quien.replaceChildren();
      [["docente1 (grupo docentes)", g], ["secretaria1 (el resto)", o]].forEach(function (par) {
        var li = document.createElement("li");
        var b = document.createElement("b");
        b.textContent = par[0] + ": ";
        li.appendChild(b);
        li.appendChild(document.createTextNode(puede(par[1])));
        quien.appendChild(li);
      });
      var li = document.createElement("li");
      li.textContent = s ? "Lo que se cree adentro queda con grupo docentes, lo suba quien lo suba."
                         : "Sin setgid, lo nuevo queda con el grupo principal de quien lo crea.";
      quien.appendChild(li);
      if (s && !(g & 1)) {
        var aviso = document.createElement("li");
        aviso.textContent = "S mayúscula: setgid puesto, pero el grupo no tiene x (no puede entrar).";
        quien.appendChild(aviso);
      }
    }
    Object.keys(cajas).forEach(function (k) { cajas[k].addEventListener("change", dibujar); });
    dibujar();
  });

  /* ---------- Las dos capas de Samba ---------- */
  $$("[data-capas7]").forEach(function (sim) {
    var ctl = {};
    $$("select[data-c7]", sim).forEach(function (s) { ctl[s.getAttribute("data-c7")] = s; });
    var capas = {};
    $$("[data-c7-capa]", sim).forEach(function (c) { capas[c.getAttribute("data-c7-capa")] = c; });

    var grupo = { docente1: "docentes", secretaria1: "secretaria" };

    function samba(u, carpeta, accion) {
      var g = grupo[u];
      if (carpeta === "docentes") {
        if (accion === "leer") { return [true, "valid users = @docentes @secretaria"]; }
        return g === "docentes" ? [true, "está en write list = @docentes"] : [false, "read only = yes y no está en write list"];
      }
      if (g !== "secretaria") { return [false, "no está en valid users = @secretaria"]; }
      return [true, "valid users = @secretaria · read only = no"];
    }
    function linux(u, carpeta, accion, modo) {
      var g = grupo[u];
      if (carpeta === "docentes") {
        if (g === "docentes") { return [true, "grupo docentes: rwx"]; }
        if (modo === "2770") { return [false, "el resto: --- (2770)"]; }
        return accion === "leer" ? [true, "el resto: r-x (2775)"] : [false, "el resto: r-x, sin w (2775)"];
      }
      return g === "secretaria" ? [true, "grupo secretaria: rwx"] : [false, "el resto: --- (2770)"];
    }
    function pintar(c, ok, por, final) {
      c.classList.toggle("cap7--si", ok);
      c.classList.toggle("cap7--no", !ok);
      $("[data-c7-estado]", c).textContent = final ? (ok ? "✅ Puede" : "❌ Acceso denegado") : (ok ? "✅ deja" : "❌ no deja");
      $("[data-c7-por]", c).textContent = por;
    }
    function dibujar() {
      var u = ctl.usuario.value, carpeta = ctl.carpeta.value, accion = ctl.accion.value, modo = ctl.modo.value;
      var s = samba(u, carpeta, accion), l = linux(u, carpeta, accion, modo);
      pintar(capas.samba, s[0], s[1]);
      pintar(capas.linux, l[0], l[1]);
      var ok = s[0] && l[0];
      var por = ok ? "las dos capas dejan" : (!s[0] && !l[0] ? "las dos niegan" : "frena " + (s[0] ? "Linux" : "Samba") + ": gana la más restrictiva");
      pintar(capas.final, ok, por, true);
    }
    Object.keys(ctl).forEach(function (k) { ctl[k].addEventListener("change", dibujar); });
    dibujar();
  });

  /* ---------- Compartido contra NTFS ---------- */
  $$("[data-ntfs]").forEach(function (sim) {
    var comp = $("[data-nt=comp]", sim), ntfs = $("[data-nt=ntfs]", sim), desde = $("[data-nt=desde]", sim);
    var res = $("[data-nt-res]", sim);
    var nombresNtfs = { 1: "Lectura", 2: "Modificar", 3: "Control total" };
    var nombresComp = { 1: "Lectura", 2: "Cambiar", 3: "Control total" };
    function dibujar() {
      var c = Number(comp.value), n = Number(ntfs.value);
      res.replaceChildren();
      var b = document.createElement("strong");
      if (desde.value === "local") {
        b.textContent = "Efectivo: " + nombresNtfs[n] + ". ";
        res.appendChild(b);
        res.appendChild(document.createTextNode("Sentado frente a la PC, el compartido no cuenta: vale solo NTFS."));
        return;
      }
      var m = Math.min(c, n);
      b.textContent = "Efectivo por la red: " + nombresNtfs[m] + ". ";
      res.appendChild(b);
      var t = c === n ? "Los dos dicen lo mismo." :
        "Compartido " + nombresComp[c] + " y NTFS " + nombresNtfs[n] + ": frena " + (c < n ? "el compartido" : "NTFS") + ", gana el más restrictivo.";
      res.appendChild(document.createTextNode(t));
    }
    [comp, ntfs, desde].forEach(function (s) { s.addEventListener("change", dibujar); });
    dibujar();
  });

  /* ---------- Desafío: ¿qué pasa? ---------- */
  var datos = null;
  try { datos = JSON.parse(($("#datos-dia7") || {}).textContent || "null"); } catch (e) { datos = null; }
  $$("[data-quiz7]").forEach(function (sim) {
    if (!datos || !datos.quiz) { return; }
    var lista = datos.quiz, i = 0, bien = 0;
    var cuenta = $(".quiz__cuenta", sim), cod = $(".quiz__cod code", sim), preg = $(".quiz__preg", sim);
    var ops = $(".quiz__ops", sim), res = $(".quiz__res", sim), sig = $("[data-quiz-sig]", sim);

    function mostrar() {
      var q = lista[i];
      cuenta.textContent = "Fragmento " + (i + 1) + " de " + lista.length + " · bien: " + bien;
      cod.textContent = q.h;
      preg.textContent = q.q;
      ops.replaceChildren();
      res.hidden = true; sig.hidden = true;
      q.op.forEach(function (texto, n) {
        var b = document.createElement("button");
        b.type = "button"; b.className = "boton boton--claro"; b.textContent = texto;
        b.addEventListener("click", function () { elegir(n, b); });
        ops.appendChild(b);
      });
    }
    function elegir(n, boton) {
      var q = lista[i];
      var botones = $$("button", ops);
      botones.forEach(function (b) { b.disabled = true; });
      botones[q.ok].classList.add("d7--ok");
      if (n === q.ok) { bien += 1; } else { boton.classList.add("d7--mal"); }
      res.className = "quiz__res " + (n === q.ok ? "quiz__res--ok" : "quiz__res--mal");
      res.textContent = (n === q.ok ? "¡Bien! " : "No: ") + q.x;
      res.hidden = false;
      cuenta.textContent = "Fragmento " + (i + 1) + " de " + lista.length + " · bien: " + bien;
      sig.hidden = false;
      sig.textContent = i + 1 < lista.length ? "Siguiente ▶" : "Empezar de nuevo ↺";
      sig.focus();
    }
    sig.addEventListener("click", function () {
      if (i + 1 < lista.length) { i += 1; } else { i = 0; bien = 0; }
      mostrar();
    });
    mostrar();
  });
})();
