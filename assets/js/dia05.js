/* ==========================================================
   Sistema de Legajos — dia05.js
   Simuladores del Día 5 (login, seguridad y listados):
   1. La cookie de sesión, de ida y vuelta              [data-cookie]
   2. Tres formas de guardar una contraseña             [data-hash]
   3. Qué ve y qué puede cada rol                       [data-roles]
   4. Un POST a la baja, con y sin token                [data-csrf]
   5. El listado con JOIN y filtro                      [data-listado]
   6. El CSV abierto en Excel                           [data-csv]
   7. Desafío: ¿qué pasa?                               [data-quiz]
   Los datos están en <script id="datos-dia5">.
   Todo es una simulación: nada sale del navegador.
   ========================================================== */
(function () {
  "use strict";

  function $(sel, raiz) { return (raiz || document).querySelector(sel); }
  function $$(sel, raiz) { return Array.prototype.slice.call((raiz || document).querySelectorAll(sel)); }
  function esc(t) { return String(t).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;"); }
  /* Botones de un grupo: uno solo apretado */
  function grupo(botones, alElegir) {
    botones.forEach(function (b) {
      b.addEventListener("click", function () {
        botones.forEach(function (o) { o.setAttribute("aria-pressed", o === b ? "true" : "false"); });
        alElegir(b);
      });
    });
  }
  function apretar(botones, b) { botones.forEach(function (o) { o.setAttribute("aria-pressed", o === b ? "true" : "false"); }); }

  var nodoDatos = document.getElementById("datos-dia5");
  if (!nodoDatos) { return; }
  var DATOS = JSON.parse(nodoDatos.textContent);

  /* ========================================================
     1. La cookie de sesión, de ida y vuelta
     ======================================================== */
  $$("[data-cookie]").forEach(function (raiz) {
    var pasos = DATOS.cookie;
    var jar = $("[data-cookie-jar]", raiz), msg = $("[data-cookie-msg]", raiz), srv = $("[data-cookie-srv]", raiz);
    var dir = $("[data-cookie-dir]", raiz), exp = $("[data-cookie-exp]", raiz), medio = $(".cookie__medio", raiz);
    var ant = $("[data-paso-ant]", raiz), sig = $("[data-paso-sig]", raiz), reset = $("[data-paso-reset]", raiz);
    var i = -1, previo = null;
    var FLECHA = { ida: "Navegador → servidor", vuelta: "Servidor → navegador", srv: "En el servidor" };

    function marcar(nodo, texto, antes) {
      nodo.textContent = texto;
      nodo.classList.toggle("cambio", antes !== null && antes !== texto);
    }
    function pintar() {
      if (i < 0) {
        jar.textContent = "(ninguna)"; srv.textContent = "(nada de este navegador)";
        jar.classList.remove("cambio"); srv.classList.remove("cambio");
        msg.textContent = ""; dir.textContent = ""; medio.className = "cookie__medio";
        exp.innerHTML = "Tocá <b>Siguiente</b> para seguir la cookie desde el primer pedido hasta que salís del sistema.";
        previo = null;
      } else {
        var p = pasos[i], q = i > 0 ? pasos[i - 1] : null;
        marcar(jar, p.j, q ? q.j : "(ninguna)");
        marcar(srv, p.s, q ? q.s : "(nada de este navegador)");
        msg.textContent = p.m;
        dir.textContent = (i + 1) + "/" + pasos.length + " · " + FLECHA[p.d];
        medio.className = "cookie__medio cookie__medio--" + p.d;
        exp.innerHTML = "<b>Paso " + (i + 1) + "/" + pasos.length + ".</b> " + esc(p.x);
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
     2. Tres formas de guardar una contraseña
     ======================================================== */
  $$("[data-hash]").forEach(function (raiz) {
    var H = DATOS.hash, US = H.usuarios;
    var tabla = $("[data-hash-tabla]", raiz), ladron = $("[data-hash-ladron]", raiz), exp = $("[data-hash-exp]", raiz);
    var salida = $("[data-hash-salida]", raiz), bOtra = $("[data-hash-otra]", raiz), bVerif = $("[data-hash-verif]", raiz);
    var modo = "plano", otra = false;

    function guardado(u) {
      if (modo === "plano") { return u.c; }
      if (modo === "md5") { return u.md5; }
      return (otra && u.id === 1) ? H.otra : u.h;
    }
    function pintar() {
      var repetido = modo === "md5";
      tabla.innerHTML = '<caption class="sr-only">La tabla usuarios</caption><thead><tr><th scope="col">id</th><th scope="col">usuario</th><th scope="col">password_hash</th><th scope="col">rol</th></tr></thead><tbody>' +
        US.map(function (u) {
          var v = guardado(u);
          var igual = repetido && u.c === "Ushuaia2026";
          return "<tr" + (igual ? ' class="hash__igual"' : "") + "><td>" + u.id + "</td><td>" + esc(u.u) + '</td><td><code class="hash__h">' + esc(v) + "</code></td><td>" + esc(u.rol) + "</td></tr>";
        }).join("") + "</tbody>";
      bOtra.hidden = modo !== "hash";
      bVerif.hidden = modo !== "hash";
      if (modo !== "hash") { salida.textContent = "Elegí password_hash() para hashear otra vez la misma contraseña y probar password_verify()."; }
      else if (!/^password_/.test(salida.textContent)) { salida.textContent = ""; }
      if (modo === "plano") {
        ladron.innerHTML = "Tiene <strong>todas las contraseñas</strong>, listas para usar acá y en cualquier otro sitio donde esas personas repitan la misma.";
        exp.innerHTML = "Así nunca. Cualquiera que vea la tabla (un backup, un error, alguien con acceso a la base) lee las contraseñas.";
      } else if (modo === "md5") {
        ladron.innerHTML = "Ve que <strong>admin y operador2 tienen el mismo hash</strong>: usan la misma contraseña. Y md5 es tan rápido que probar millones de contraseñas comunes por segundo es fácil.";
        exp.innerHTML = "md5 sin sal: la misma contraseña da <strong>siempre</strong> el mismo hash. Las filas marcadas son iguales.";
      } else {
        ladron.innerHTML = "Tres hashes <strong>distintos</strong>, aunque dos contraseñas son iguales. Para probar cada contraseña tiene que repetir bcrypt con la sal de cada usuario: lento a propósito.";
        exp.innerHTML = "<code>password_hash()</code>: bcrypt, costo 12 y una sal al azar por usuario. Probá hashear otra vez la misma contraseña.";
      }
    }
    grupo($$("[data-hash-modo]", raiz), function (b) { modo = b.getAttribute("data-hash-modo"); otra = false; salida.textContent = ""; pintar(); });
    bOtra.addEventListener("click", function () {
      otra = !otra;
      pintar();
      salida.textContent = "password_hash('Ushuaia2026', PASSWORD_DEFAULT)\n→ " + (otra ? H.otra : US[0].h) +
        "\n\nOtra sal, otro hash. Los dos sirven para la misma contraseña.";
    });
    bVerif.addEventListener("click", function () {
      var h = otra ? H.otra : US[0].h;
      salida.textContent = "password_verify('Ushuaia2026', '" + h.slice(0, 16) + "…')  → true\n" +
        "password_verify('ushuaia2026', '" + h.slice(0, 16) + "…')  → false";
    });
    pintar();
  });

  /* ========================================================
     3. Qué ve y qué puede cada rol
     ======================================================== */
  $$("[data-roles]").forEach(function (raiz) {
    var R = DATOS.roles;
    var app = $("[data-roles-app]", raiz), tabla = $("[data-roles-tabla]", raiz), exp = $("[data-roles-exp]", raiz);
    var NOMBRES = ["Sin sesión", "operador", "admin"];
    var USUARIO = [null, "operador1 · operador", "admin · admin"];

    function pintar(r) {
      if (r === 0) {
        app.innerHTML = '<div class="navfalso"><span class="navfalso__puntos" aria-hidden="true"></span><span class="navfalso__url">http://192.168.1.29/gestion/login.php</span></div>' +
          '<div class="roles__cab"><b>GL · Gestión de Legajos</b><span class="roles__menu"><span class="roles__vacio">(sin menú)</span></span></div>' +
          '<div class="roles__cuerpo"><p class="prg__tit">Entrar al sistema</p><p>Usuario · Contraseña · <span class="prg__boton">Entrar</span></p></div>';
      } else {
        var baja = r === 2 ? ' · <span class="roles__baja">Baja</span>' : "";
        app.innerHTML = '<div class="navfalso"><span class="navfalso__puntos" aria-hidden="true"></span><span class="navfalso__url">http://192.168.1.29/gestion/index.php</span></div>' +
          '<div class="roles__cab"><b>GL · Gestión de Legajos</b><span class="roles__menu"><span>Docentes</span><span>Nuevo docente</span><span>Inscripciones</span><span class="roles__yo">' + esc(USUARIO[r]) + " [Salir]</span></span></div>" +
          '<div class="roles__cuerpo"><p class="prg__tit">Docentes</p><p><strong>BENÍTEZ</strong>, Damián · 33221100 · <span class="roles__acc">Editar' + baja + "</span></p></div>";
      }
      tabla.innerHTML = '<caption class="sr-only">Qué responde cada página para ' + esc(NOMBRES[r]) + '</caption><thead><tr><th scope="col">Pedido</th><th scope="col">Respuesta</th></tr></thead><tbody>' +
        R.pedidos.map(function (p) {
          var v = p[1][r], cls = /^403/.test(v) ? "roles--no" : (/login\.php/.test(v) ? "roles--login" : "roles--si");
          return '<tr><th scope="row"><code>' + esc(p[0]) + '</code></th><td class="' + cls + '">' + esc(v) + "</td></tr>";
        }).join("") + "</tbody>";
      exp.textContent = R.x[r];
    }
    grupo($$("[data-rol]", raiz), function (b) { pintar(+b.getAttribute("data-rol")); });
    pintar(1);
  });

  /* ========================================================
     4. Un POST a la baja, con y sin token
     ======================================================== */
  $$("[data-csrf]").forEach(function (raiz) {
    var C = DATOS.csrf;
    var ped = $("[data-csrf-pedido]", raiz), exp = $("[data-csrf-exp]", raiz);
    var d4 = $("[data-csrf-d4]", raiz), d4c = $("[data-csrf-d4c]", raiz), d5 = $("[data-csrf-d5]", raiz), d5c = $("[data-csrf-d5c]", raiz);
    function lado(cod, txt, r) {
      cod.textContent = r[0];
      cod.className = "csrf__cod csrf__cod--" + (r[1].indexOf("borra") === 0 || r[1].indexOf("borró") === 0 ? "borra" : "frena");
      txt.textContent = r[1];
    }
    function pintar(k) {
      var c = C[k];
      ped.textContent = c.p;
      lado(d4c, d4, c.d4);
      lado(d5c, d5, c.d5);
      exp.textContent = c.x;
    }
    grupo($$("[data-csrf-caso]", raiz), function (b) { pintar(+b.getAttribute("data-csrf-caso")); });
    pintar(1);
  });

  /* ========================================================
     5. El listado con JOIN y filtro
     ======================================================== */
  $$("[data-listado]").forEach(function (raiz) {
    var D = DATOS.lis;
    var sMat = $("[data-lis-materia]", raiz), sOrd = $("[data-lis-orden]", raiz);
    var url = $("[data-lis-url]", raiz), blanca = $("[data-lis-blanca]", raiz), sql = $("[data-lis-sql]", raiz);
    var cuenta = $("[data-lis-cuenta]", raiz), tabla = $("[data-lis-tabla]", raiz);
    var botones = $$("[data-lis-ata]", raiz);

    /* urlencode como http_build_query: espacio → +, el resto codificado */
    function cod(v) { return encodeURIComponent(v).replace(/%20/g, "+").replace(/'/g, "%27"); }
    function pintar(m, o) {
      var mOk = D.materias.indexOf(m) !== -1, oOk = D.ordenes.indexOf(o) !== -1;
      var fm = mOk ? m : "", fo = oOk ? o : "apellido";
      url.innerHTML = "http://192.168.1.29/gestion/materias.php?materia=<mark>" + esc(cod(m)) + "</mark>&amp;orden=<mark>" + esc(cod(o)) + "</mark>";
      blanca.innerHTML =
        "<li class=\"" + (m === "" || mOk ? "si" : "no") + "\"><code>materia</code> = " + esc(JSON.stringify(m)) + " → " +
          (mOk ? "está en la lista: se filtra" : (m === "" ? "vacía: todas" : "no está en la lista: queda <code>''</code> (todas)")) + "</li>" +
        "<li class=\"" + (oOk ? "si" : "no") + "\"><code>orden</code> = " + esc(JSON.stringify(o)) + " → " +
          (oOk ? "es una clave de ORDENES" : "no es una clave de ORDENES: se usa <code>'apellido'</code>") + "</li>";
      var s = "SELECT d.apellido, d.nombre, d.dni, d.email, i.cargo_materia\nFROM inscripciones AS i\nJOIN docentes AS d ON d.id = i.docente_id";
      if (fm) { s += "\nWHERE i.cargo_materia = :materia"; }
      s += "\nORDER BY " + D.sql_orden[fo];
      sql.innerHTML = esc(s) + (fm ? '\n\n<span class="iny__dato">:materia → ' + esc(JSON.stringify(fm)) + "</span>  (viaja aparte)" : "\n\n<span class=\"iny__dato\">sin datos: execute([])</span>");
      var filas = D.res[fm + "|" + fo];
      cuenta.textContent = fm ? filas.length + " docentes en " + fm + "." : filas.length + " filas: cada docente aparece una vez por materia.";
      tabla.innerHTML = '<caption class="sr-only">Docentes por materia</caption><thead><tr><th scope="col">Apellido y nombre</th><th scope="col">DNI</th><th scope="col">Email</th><th scope="col">Materia</th></tr></thead><tbody>' +
        filas.map(function (f) {
          return "<tr><td><strong>" + esc(f[0].toLocaleUpperCase("es-AR")) + "</strong>, " + esc(f[1]) + "</td><td>" + esc(f[2]) + "</td><td>" + esc(f[3] || "—") + "</td><td>" + esc(f[4]) + "</td></tr>";
        }).join("") + "</tbody>";
    }
    function desdeSelects() { apretar(botones, null); pintar(sMat.value, sOrd.value); }
    sMat.addEventListener("change", desdeSelects);
    sOrd.addEventListener("change", desdeSelects);
    botones.forEach(function (b) {
      b.addEventListener("click", function () {
        var a = D.atajos[+b.getAttribute("data-lis-ata")];
        apretar(botones, b);
        /* los selects muestran lo que quedó después de la lista blanca */
        sMat.value = D.materias.indexOf(a.m) !== -1 ? a.m : "";
        sOrd.value = D.ordenes.indexOf(a.o) !== -1 ? a.o : "apellido";
        pintar(a.m, a.o);
      });
    });
    sMat.value = "Redes I";
    pintar("Redes I", "apellido");
  });

  /* ========================================================
     6. El CSV abierto en Excel
     ======================================================== */
  $$("[data-csv]").forEach(function (raiz) {
    var FILAS = DATOS.csv;
    var archivo = $("[data-csv-archivo]", raiz), excel = $("[data-csv-excel]", raiz), exp = $("[data-csv-exp]", raiz);
    var op = { bom: "1", sep: ";" };
    var CAB = ["Apellido", "Nombre", "DNI", "Email", "Materia"];

    /* Lo que hace fputcsv: comillas si el campo tiene espacio, separador, comillas o salto */
    function campo(v, sep) {
      v = String(v);
      if (/[\s"]/.test(v) || v.indexOf(sep) !== -1) { return '"' + v.replace(/"/g, '""') + '"'; }
      return v;
    }
    function lineas() {
      return [CAB].concat(FILAS)
        .map(function (r) { return r.map(function (v) { return campo(v, op.sep); }).join(op.sep); });
    }
    /* UTF-8 leído como Windows-1252: cada byte de una letra con tilde se ve como un carácter */
    function comoAnsi(t) {
      var bytes = new TextEncoder().encode(t), s = "";
      for (var k = 0; k < bytes.length; k++) { s += bytes[k] === 0xAD ? "­" : String.fromCharCode(bytes[k]); }
      return s.replace(/­/g, "");
    }
    /* Cómo separa Excel en español: solo con ; (y respeta las comillas) */
    function partir(l) {
      if (op.sep !== ";") { return [l]; }
      var out = [], cur = "", q = false;
      for (var k = 0; k < l.length; k++) {
        var c = l[k];
        if (c === '"') { if (q && l[k + 1] === '"') { cur += '"'; k++; } else { q = !q; } }
        else if (c === ";" && !q) { out.push(cur); cur = ""; }
        else { cur += c; }
      }
      out.push(cur);
      return out;
    }
    function pintar() {
      var ls = lineas();
      archivo.innerHTML = (op.bom === "1" ? '<span class="csv__bom" title="Los 3 bytes del BOM">EF BB BF</span>' : "") + esc(ls.join("\n"));
      var max = 0, grilla = ls.map(function (l) {
        var celdas = partir(op.bom === "1" ? l : comoAnsi(l));
        max = Math.max(max, celdas.length);
        return celdas;
      });
      var letras = "ABCDEFGH";
      var h = '<caption class="sr-only">Vista de Excel</caption><thead><tr><th scope="col"></th>';
      for (var c = 0; c < Math.max(max, 3); c++) { h += '<th scope="col">' + letras[c] + "</th>"; }
      h += "</tr></thead><tbody>";
      grilla.forEach(function (fila, n) {
        h += '<tr><th scope="row">' + (n + 1) + "</th>";
        for (var c = 0; c < Math.max(max, 3); c++) {
          var v = fila[c] === undefined ? "" : fila[c];
          var cls = c === 2 && n > 0 && op.sep === ";" ? "excel__num" : "";
          if (op.sep !== ";" && c === 0) { cls = "excel__largo"; }
          h += "<td" + (cls ? ' class="' + cls + '"' : "") + ">" + esc(v) + "</td>";
        }
        h += "</tr>";
      });
      excel.innerHTML = h + "</tbody>";

      var x = [];
      if (op.bom !== "1") { x.push("Sin BOM, Excel lee el UTF-8 como Windows-1252: cada letra con tilde (2 bytes) aparece como dos caracteres, «FernÃ¡ndez», «GÃ³mez»."); }
      if (op.sep !== ";") { x.push("Con coma, Excel en español no separa: toda la línea queda en la columna A."); }
      if (!x.length) { x.push("Así lo arma exportar.php: BOM y punto y coma. Cinco columnas, las tildes bien y el DNI como número (alineado a la derecha)."); }
      exp.textContent = x.join(" ");
    }
    grupo($$("[data-csv-bom]", raiz), function (b) { op.bom = b.getAttribute("data-csv-bom"); pintar(); });
    grupo($$("[data-csv-sep]", raiz), function (b) { op.sep = b.getAttribute("data-csv-sep"); pintar(); });
    pintar();
  });

  /* ========================================================
     7. Desafío: ¿qué pasa?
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
      $$("button", ops).forEach(function (b, k) {
        b.disabled = true;
        if (k === q.ok) { b.classList.add("d5--ok"); } else if (k === n) { b.classList.add("d5--mal"); }
      });
      if (n === q.ok) { bien += 1; }
      res.className = "quiz__res " + (n === q.ok ? "quiz__res--ok" : "quiz__res--mal");
      res.innerHTML = "<strong>" + (n === q.ok ? "¡Bien! " : "No: " + esc(q.op[q.ok]) + ". ") + "</strong>" + esc(q.x);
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
})();
