/* ==========================================================
   Sistema de Legajos — dia03.js
   Simuladores del Día 3 (PHP básico):
   1. Paso a paso: PHP ejecuta, el navegador recibe   [data-paso]
   2. ¿Qué imprime?                                    [data-quiz]
   3. Explorador de arrays                             [data-arrays]
   4. switch con y sin break                           [data-switch]
   5. Armá tu date()                                   [data-fecha]
   6. ¿Por dónde viaja el formulario? GET y POST       [data-form]
   7. Con y sin htmlspecialchars                       [data-escape]
   Los datos están en <script id="datos-dia3">.
   Todo es una simulación: nada sale del navegador.
   ========================================================== */
(function () {
  "use strict";

  function $(sel, raiz) { return (raiz || document).querySelector(sel); }
  function $$(sel, raiz) { return Array.prototype.slice.call((raiz || document).querySelectorAll(sel)); }
  function esc(t) { return String(t).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;"); }
  /* Lo mismo que htmlspecialchars($t, ENT_QUOTES, 'UTF-8') */
  function hsc(t) { return esc(t).replace(/"/g, "&quot;").replace(/'/g, "&#039;"); }
  function bytes(t) { return new TextEncoder().encode(t).length; }

  var nodoDatos = document.getElementById("datos-dia3");
  if (!nodoDatos) { return; }
  var DATOS = JSON.parse(nodoDatos.textContent);

  /* ========================================================
     1. Paso a paso
     ======================================================== */
  $$("[data-paso]").forEach(function (raiz) {
    var pasos = DATOS.pasos[raiz.getAttribute("data-paso")];
    var lineas = $$(".lineas li", raiz);
    var vars = $(".paso__vars", raiz), salida = $(".paso__salida", raiz), exp = $(".paso__exp", raiz);
    var ant = $("[data-paso-ant]", raiz), sig = $("[data-paso-sig]", raiz), reset = $("[data-paso-reset]", raiz);
    var i = -1;

    function pintar() {
      var p = pasos[i] || { l: [], v: [], o: "", x: "" };
      var antes = pasos[i - 1] ? pasos[i - 1].v.map(function (v) { return v[0] + v[2]; }) : [];
      lineas.forEach(function (li) { li.classList.toggle("on", p.l.indexOf(+li.getAttribute("data-l")) !== -1); });
      vars.innerHTML = p.v.length ? p.v.map(function (v) {
        var nueva = antes.indexOf(v[0] + v[2]) === -1;
        return '<div class="' + (nueva ? "v-nueva" : "") + '"><span class="v-n">' + esc(v[0]) + '</span><span class="v-t">' +
          esc(v[1]) + '</span><span class="v-v">' + esc(v[2]) + "</span></div>";
      }).join("") : '<p class="paso__vacio">(vacía)</p>';
      salida.textContent = p.o;
      if (i < 0) {
        exp.innerHTML = "Tocá <b>Siguiente</b> para ejecutar el código línea por línea.";
      } else {
        exp.innerHTML = "<b>Paso " + (i + 1) + "/" + pasos.length + "</b>" + esc(p.x);
      }
      ant.disabled = i < 0;
      sig.disabled = i >= pasos.length - 1;
    }
    sig.addEventListener("click", function () { if (i < pasos.length - 1) { i += 1; pintar(); } });
    ant.addEventListener("click", function () { if (i >= 0) { i -= 1; pintar(); } });
    reset.addEventListener("click", function () { i = -1; pintar(); });
    pintar();
  });

  /* ========================================================
     2. ¿Qué imprime?
     ======================================================== */
  $$("[data-quiz]").forEach(function (raiz) {
    var preguntas = DATOS.quiz[raiz.getAttribute("data-quiz")];
    var cuenta = $(".quiz__cuenta", raiz), codigo = $(".quiz__cod code", raiz), preg = $(".quiz__preg", raiz);
    var ops = $(".quiz__ops", raiz), res = $(".quiz__res", raiz), sig = $("[data-quiz-sig]", raiz);
    var i = 0, bien = 0;

    function mostrar() {
      if (i >= preguntas.length) {
        cuenta.textContent = "Terminado";
        codigo.innerHTML = "";
        preg.textContent = bien + " de " + preguntas.length + " bien." + (bien === preguntas.length ? " ¡Perfecto!" : " Repasá las que fallaste y probá otra vez.");
        ops.innerHTML = "";
        res.hidden = true;
        sig.hidden = false;
        sig.textContent = "↺ Empezar de nuevo";
        return;
      }
      var q = preguntas[i];
      cuenta.textContent = "Fragmento " + (i + 1) + " de " + preguntas.length + " · " + bien + " bien";
      codigo.innerHTML = q.h;
      preg.textContent = q.q || "¿Qué imprime?";
      ops.innerHTML = "";
      q.op.forEach(function (texto, n) {
        var b = document.createElement("button");
        b.type = "button"; b.className = "boton boton--claro"; b.textContent = texto;
        b.addEventListener("click", function () { responder(n); });
        ops.appendChild(b);
      });
      res.hidden = true;
      sig.hidden = true;
    }
    function responder(n) {
      var q = preguntas[i];
      var botones = $$("button", ops);
      botones.forEach(function (b, k) {
        b.disabled = true;
        if (k === q.ok) { b.classList.add("d3--ok"); } else if (k === n) { b.classList.add("d3--mal"); }
      });
      if (n === q.ok) { bien += 1; }
      res.className = "quiz__res " + (n === q.ok ? "quiz__res--ok" : "quiz__res--mal");
      res.innerHTML = "<strong>" + (n === q.ok ? "¡Bien! " : "No: imprime " + esc(q.op[q.ok]) + ". ") + "</strong>" + esc(q.x);
      res.hidden = false;
      sig.hidden = false;
      sig.textContent = i === preguntas.length - 1 ? "Ver resultado ▶" : "Siguiente ▶";
      sig.focus();
    }
    sig.addEventListener("click", function () {
      if (i >= preguntas.length) { i = 0; bien = 0; } else { i += 1; }
      mostrar();
    });
    mostrar();
  });

  /* ========================================================
     3. Explorador de arrays
     ======================================================== */
  $$("[data-arrays]").forEach(function (raiz) {
    var ruta = $(".arrays__ruta", raiz), salida = $(".arrays__salida", raiz), exp = $(".arrays__exp", raiz);
    var botones = $$(".arbol button", raiz);

    function clave(k) { return typeof k === "number" ? String(k) : "'" + k + "'"; }
    function expr(r) { return "$especialidades" + r.map(function (k) { return "[" + clave(k) + "]"; }).join(""); }
    /* Igual que print_r de PHP */
    function printR(v, sangria) {
      if (typeof v !== "object") { return String(v); }
      var pad = new Array(sangria + 1).join(" ");
      var s = "Array\n" + pad + "(\n";
      Object.keys(v).forEach(function (k) { s += pad + "    [" + k + "] => " + printR(v[k], sangria + 8) + "\n"; });
      return s + pad + ")\n";
    }
    function ir(r) {
      var v = DATOS.especialidades, falta = null;
      r.forEach(function (k) {
        if (falta !== null) { return; }
        if (v && typeof v === "object" && Object.prototype.hasOwnProperty.call(v, k)) { v = v[k]; } else { falta = k; }
      });
      ruta.textContent = "echo " + expr(r) + ";";
      if (falta !== null) {
        salida.innerHTML = '<span class="t-mal">Warning: Undefined array key ' + esc(clave(falta)) + "</span>";
        exp.innerHTML = "Esa clave no existe. Para que no aparezca el Warning: <code>" + esc(expr(r)) + " ?? 'No hay'</code> imprime <code>No hay</code>.";
      } else if (typeof v === "object") {
        salida.innerHTML = '<span class="t-mal">Warning: Array to string conversion</span>\nArray';
        exp.innerHTML = "Es un array: <code>echo</code> no lo puede mostrar. Para revisarlo se usa <code>print_r()</code>:";
        var pre = document.createElement("pre");
        pre.className = "arrays__salida";
        pre.textContent = printR(v, 0);
        exp.appendChild(pre);
      } else {
        salida.textContent = v;
        exp.innerHTML = r.length > 1 ? "Se entra de afuera hacia adentro: " + r.length + " claves, una por vez." : "";
      }
    }
    botones.forEach(function (b) {
      b.setAttribute("aria-pressed", "false");
      b.addEventListener("click", function () {
        botones.forEach(function (o) { o.setAttribute("aria-pressed", o === b ? "true" : "false"); });
        ir(JSON.parse(b.getAttribute("data-ruta")));
      });
    });
    $("[data-arrays-falta]", raiz).addEventListener("click", function () {
      botones.forEach(function (o) { o.setAttribute("aria-pressed", "false"); });
      ir(["programacion", "materias", 8]);
    });
    ir(["programacion", "materias", 5, 1]);
  });

  /* ========================================================
     4. switch con y sin break
     ======================================================== */
  $$("[data-switch]").forEach(function (raiz) {
    var S = DATOS["switch"];
    var lineas = {}; $$(".lineas li", raiz).forEach(function (li) { lineas[li.getAttribute("data-l")] = li; });
    var sel = $("[data-sw-tipo]", raiz), valor = $("[data-sw-valor]", raiz);
    var traza = $(".sw__traza", raiz), salida = $(".sw__salida", raiz), exp = $(".sw__exp", raiz);
    var botonesBreak = $$("[data-sw-break]", raiz);
    var conBreak = true;

    function correr() {
      var tipo = sel.value;
      var pasos = [{ l: S.inicio }], titulo = null, idx = -1;
      valor.textContent = "'" + tipo + "'";
      S.casos.forEach(function (c, n) {
        if (idx !== -1) { return; }
        var si = c.v === tipo;
        pasos.push({ l: c.l, si: si, no: !si });
        if (si) { idx = n; }
      });
      if (idx === -1) {
        pasos.push({ l: S.def.l, si: true });
        pasos.push({ l: S.def.cuerpo }); titulo = S.def.t;
      } else {
        var corto = false;
        for (var k = idx; k < S.casos.length; k += 1) {
          pasos.push({ l: S.casos[k].cuerpo }); titulo = S.casos[k].t;
          if (conBreak) { pasos.push({ l: S.casos[k].brk }); corto = true; break; }
        }
        if (!corto) { pasos.push({ l: S.def.cuerpo }); titulo = S.def.t; }
      }
      pasos.push({ l: S.fin });

      Object.keys(lineas).forEach(function (n) { lineas[n].classList.remove("on", "salteada", "tachada"); });
      S.casos.forEach(function (c) { if (!conBreak) { lineas[c.brk].classList.add("tachada"); } });
      pasos.forEach(function (p) { lineas[p.l].classList.add(p.no ? "salteada" : "on"); });
      traza.innerHTML = pasos.map(function (p) {
        return p.no ? '<span class="no">' + p.l + "✗</span>" : (p.si ? '<span class="si">' + p.l + "✓</span>" : String(p.l));
      }).join(" → ");
      salida.textContent = titulo;
      if (idx === -1) {
        exp.textContent = "Ningún case coincide con '" + tipo + "': entra al default. Sin default, $titulo quedaría sin definir.";
      } else if (conBreak) {
        exp.textContent = "Compara de arriba hacia abajo. Coincide en la línea " + S.casos[idx].l + ", ejecuta su caso y el break lo saca del switch.";
      } else {
        exp.textContent = "Sin break, después del caso que coincide sigue de largo: ejecuta los de abajo (sin volver a comparar) y $titulo termina en 'Tipo no válido'. Error clásico.";
      }
    }
    sel.addEventListener("change", correr);
    botonesBreak.forEach(function (b) {
      b.addEventListener("click", function () {
        conBreak = b.getAttribute("data-sw-break") === "1";
        botonesBreak.forEach(function (o) { o.setAttribute("aria-pressed", o === b ? "true" : "false"); });
        correr();
      });
    });
    correr();
  });

  /* ========================================================
     5. Armá tu date()
     ======================================================== */
  $$("[data-fecha]").forEach(function (raiz) {
    var entrada = $("[data-fecha-formato]", raiz), salida = $(".fecha__salida", raiz), es = $(".fecha__es", raiz);
    var zonas = $$("[data-fecha-zona]", raiz);
    var desfase = 0;
    var DIAS = ["Sunday", "Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday"];
    var MESES = ["January", "February", "March", "April", "May", "June", "July", "August", "September", "October", "November", "December"];
    var MESES_ES = ["enero", "febrero", "marzo", "abril", "mayo", "junio", "julio", "agosto", "septiembre", "octubre", "noviembre", "diciembre"];
    function dos(n) { return (n < 10 ? "0" : "") + n; }

    /* Las letras más usadas de date(); \ hace que la letra siguiente salga tal cual */
    function formatear(f, d) {
      var h = d.getUTCHours(), out = "";
      var letras = {
        d: dos(d.getUTCDate()), j: d.getUTCDate(), D: DIAS[d.getUTCDay()].slice(0, 3), l: DIAS[d.getUTCDay()],
        N: d.getUTCDay() || 7, w: d.getUTCDay(), m: dos(d.getUTCMonth() + 1), n: d.getUTCMonth() + 1,
        M: MESES[d.getUTCMonth()].slice(0, 3), F: MESES[d.getUTCMonth()], Y: d.getUTCFullYear(), y: String(d.getUTCFullYear()).slice(2),
        H: dos(h), G: h, h: dos(h % 12 || 12), g: h % 12 || 12, i: dos(d.getUTCMinutes()), s: dos(d.getUTCSeconds()),
        A: h < 12 ? "AM" : "PM", a: h < 12 ? "am" : "pm"
      };
      for (var k = 0; k < f.length; k += 1) {
        var c = f.charAt(k);
        if (c === "\\" && k + 1 < f.length) { k += 1; out += f.charAt(k); }
        else { out += Object.prototype.hasOwnProperty.call(letras, c) ? letras[c] : c; }
      }
      return out;
    }
    function pintar() {
      var d = new Date(Date.now() + desfase * 3600000);
      salida.textContent = formatear(entrada.value, d);
      var otra = new Date(Date.now() + (desfase === 0 ? -3 : 0) * 3600000);
      es.innerHTML = "Con el array <code>$meses</code>: <strong>" + d.getUTCDate() + " de " + MESES_ES[d.getUTCMonth()] + " de " + d.getUTCFullYear() +
        "</strong>. En " + (desfase === 0 ? "Ushuaia" : "UTC") + " ahora son las " + dos(otra.getUTCHours()) + ":" + dos(otra.getUTCMinutes()) +
        (otra.getUTCDate() !== d.getUTCDate() ? " <strong>y es otro día</strong>." : ".");
    }
    entrada.addEventListener("input", pintar);
    zonas.forEach(function (b) {
      b.addEventListener("click", function () {
        desfase = +b.getAttribute("data-fecha-zona");
        zonas.forEach(function (o) { o.setAttribute("aria-pressed", o === b ? "true" : "false"); });
        pintar();
      });
    });
    $$("[data-fecha-ej]", raiz).forEach(function (b) {
      b.addEventListener("click", function () { entrada.value = b.getAttribute("data-fecha-ej"); pintar(); });
    });
    pintar();
    window.setInterval(pintar, 1000);
  });

  /* ========================================================
     6. ¿Por dónde viaja el formulario?
     ======================================================== */
  $$("[data-form]").forEach(function (raiz) {
    var form = $("form", raiz), res = $(".form__res", raiz);
    var url = $(".navfalso__url", raiz), pedido = $(".form__pedido", raiz), php = $(".form__php", raiz), exp = $(".form__exp", raiz);
    var botones = $$("[data-form-metodo]", raiz);
    var metodo = "post";

    /* Igual que var_dump de PHP para un array de strings (cuenta bytes, como strlen) */
    function varDump(pares) {
      if (!pares.length) { return "array(0) {\n}"; }
      return "array(" + pares.length + ") {\n" + pares.map(function (p) {
        return '  ["' + p[0] + '"]=>\n  string(' + bytes(p[1]) + ') "' + p[1] + '"';
      }).join("\n") + "\n}";
    }
    function enviar() {
      var pares = $$("input[name]", form).map(function (i) { return [i.name, i.value]; });
      var cuerpo = new URLSearchParams(pares).toString();
      var get = metodo === "get";
      url.innerHTML = esc("http://192.168.1.29/portal/contacto.php") + (get ? "<mark>?" + esc(cuerpo) + "</mark>" : "");
      pedido.innerHTML = get
        ? "GET /portal/contacto.php<mark>?" + esc(cuerpo) + "</mark> HTTP/1.1\nHost: 192.168.1.29"
        : "POST /portal/contacto.php HTTP/1.1\nHost: 192.168.1.29\nContent-Type: application/x-www-form-urlencoded\nContent-Length: " + bytes(cuerpo) + "\n\n<mark>" + esc(cuerpo) + "</mark>";
      php.textContent = "var_dump($_GET);\n" + varDump(get ? pares : []) + "\n\nvar_dump($_POST);\n" + varDump(get ? [] : pares);
      exp.innerHTML = get
        ? "Con GET, el mensaje queda <strong>a la vista en la URL</strong>, en el historial y en el <code>access.log</code> de Apache. Para un contacto está mal elegido; para <code>horarios.php?curso=4-1</code> es perfecto."
        : "Con POST, los datos van <strong>en el cuerpo</strong> del pedido, después de una línea en blanco: la URL queda limpia. Ojo: sin HTTPS se leen igual en la red.";
      exp.innerHTML += " Los espacios viajan como <code>+</code> y la é como <code>%C3%A9</code> (codificación de URL); PHP los decodifica solo.";
      res.hidden = false;
    }
    botones.forEach(function (b) {
      b.addEventListener("click", function () {
        metodo = b.getAttribute("data-form-metodo");
        botones.forEach(function (o) { o.setAttribute("aria-pressed", o === b ? "true" : "false"); });
        if (!res.hidden) { enviar(); }
      });
    });
    form.addEventListener("submit", function (ev) { ev.preventDefault(); enviar(); });
  });

  /* ========================================================
     7. Con y sin htmlspecialchars
     Sin escapar se muestra cómo lo interpretaría el navegador,
     pero armado a mano: nunca se ejecuta lo que se escribe.
     ======================================================== */
  $$("[data-escape]").forEach(function (raiz) {
    var entrada = $("[data-escape-entrada]", raiz);
    var crudo = $("[data-escape-crudo]", raiz), limpio = $("[data-escape-limpio]", raiz);
    var vistaMal = $("[data-escape-vista-mal]", raiz), vistaOk = $("[data-escape-vista-ok]", raiz);
    var FORMATO = ["B", "STRONG", "I", "EM", "U", "MARK", "S", "SMALL", "H1", "H2", "H3", "P", "BR", "SPAN"];
    var PELIGRO = ["SCRIPT", "IMG", "IFRAME", "SVG", "OBJECT", "EMBED", "STYLE", "LINK", "FORM", "INPUT", "A", "VIDEO", "AUDIO"];

    function alerta(texto) {
      var s = document.createElement("span");
      s.className = "escape__alerta"; s.textContent = "⚠ " + texto;
      return s;
    }
    function tieneEventos(el) {
      return Array.prototype.some.call(el.attributes, function (a) { return /^on/i.test(a.name) || /javascript:/i.test(a.value); });
    }
    function copiar(origen, destino) {
      Array.prototype.forEach.call(origen.childNodes, function (n) {
        if (n.nodeType === 3) { destino.appendChild(document.createTextNode(n.nodeValue)); return; }
        if (n.nodeType !== 1) { return; }
        var tag = n.tagName;
        if (tag === "SCRIPT") { destino.appendChild(alerta("el navegador ejecutaría este script: " + n.textContent.trim().slice(0, 60))); return; }
        if (PELIGRO.indexOf(tag) !== -1 || tieneEventos(n)) {
          destino.appendChild(alerta("<" + tag.toLowerCase() + "> " + (tieneEventos(n) ? "con código: se ejecutaría al cargarse" : "se cargaría en la página")));
          return;
        }
        var el = document.createElement(FORMATO.indexOf(tag) !== -1 ? tag : "span");
        copiar(n, el);
        destino.appendChild(el);
      });
    }
    function pintar() {
      var t = entrada.value;
      crudo.textContent = "<p>Gracias, " + t + "</p>";
      limpio.textContent = "<p>Gracias, " + hsc(t) + "</p>";
      vistaMal.innerHTML = "";
      var doc = new DOMParser().parseFromString("<p>Gracias, " + t + "</p>", "text/html");
      copiar(doc.body, vistaMal);
      vistaOk.textContent = "Gracias, " + t;
    }
    entrada.addEventListener("input", pintar);
    $$("[data-escape-ej]", raiz).forEach(function (b) {
      b.addEventListener("click", function () { entrada.value = b.getAttribute("data-escape-ej"); pintar(); });
    });
    pintar();
  });
})();
