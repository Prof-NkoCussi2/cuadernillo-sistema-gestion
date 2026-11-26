/* ==========================================================
   Sistema de Legajos — dia04.js
   Simuladores del Día 4 (PHP + MySQL):
   1. El viaje de un pedido PHP → MySQL → HTML        [data-viaje]
   2. ¿Qué ve quién? try/catch y el error.log          [data-fallos]
   3. Armada a mano o preparada (inyección SQL)        [data-inyeccion]
   4. De la tabla de MySQL al array de PHP             [data-fetch]
   5. La ida y vuelta del alta, con y sin redirigir    [data-prg]
   6. Desafío: ¿qué pasa?                              [data-quiz]
   Los datos están en <script id="datos-dia4">.
   Todo es una simulación: nada sale del navegador.
   ========================================================== */
(function () {
  "use strict";

  function $(sel, raiz) { return (raiz || document).querySelector(sel); }
  function $$(sel, raiz) { return Array.prototype.slice.call((raiz || document).querySelectorAll(sel)); }
  function esc(t) { return String(t).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;"); }
  /* Botones de un grupo: uno solo apretado */
  function grupo(botones, alElegir) {
    botones.forEach(function (b) {
      b.addEventListener("click", function () {
        botones.forEach(function (o) { o.setAttribute("aria-pressed", o === b ? "true" : "false"); });
        alElegir(b);
      });
    });
  }

  var nodoDatos = document.getElementById("datos-dia4");
  if (!nodoDatos) { return; }
  var DATOS = JSON.parse(nodoDatos.textContent);

  /* ========================================================
     1. El viaje de un pedido
     ======================================================== */
  $$("[data-viaje]").forEach(function (raiz) {
    var pasos = DATOS.viaje;
    var nodos = {}; $$(".viaje__nodo", raiz).forEach(function (n) { nodos[n.getAttribute("data-nodo")] = n; });
    var tramo = $(".viaje__tramo", raiz), msg = $(".viaje__msg--vivo", raiz), exp = $(".paso__exp", raiz);
    var ant = $("[data-paso-ant]", raiz), sig = $("[data-paso-sig]", raiz), reset = $("[data-paso-reset]", raiz);
    var i = -1;

    function pintar() {
      Object.keys(nodos).forEach(function (k) { nodos[k].classList.remove("de", "a", "trabaja"); });
      if (i < 0) {
        tramo.textContent = "";
        msg.textContent = "";
        msg.hidden = true;
        exp.innerHTML = "Tocá <b>Siguiente</b> para seguir el pedido del listado de docentes, tramo por tramo.";
      } else {
        var p = pasos[i];
        if (p.de === p.a) { nodos[p.de].classList.add("trabaja"); } else { nodos[p.de].classList.add("de"); nodos[p.a].classList.add("a"); }
        tramo.textContent = p.t;
        msg.hidden = false;
        msg.textContent = p.m;
        exp.innerHTML = "<b>Tramo " + (i + 1) + "/" + pasos.length + "</b>" + esc(p.x);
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
     2. ¿Qué ve quién?
     ======================================================== */
  $$("[data-fallos]").forEach(function (raiz) {
    var F = DATOS.fallos;
    var pantalla = $(".fallos__pantalla", raiz), log = $(".fallos__log", raiz), exp = $(".fallos__exp", raiz), cod = $(".fallos__cod", raiz);
    function mostrar(k) {
      var f = F[k];
      pantalla.textContent = f.p;
      pantalla.classList.toggle("fallos__pantalla--blanco", k === "sincatch");
      log.textContent = f.l;
      cod.textContent = f.cod;
      cod.className = "fallos__cod" + (f.cod.indexOf("200") === 0 ? " fallos__cod--ok" : " fallos__cod--mal");
      exp.textContent = f.x;
    }
    grupo($$("[data-fallo]", raiz), function (b) { mostrar(b.getAttribute("data-fallo")); });
    mostrar("ok");
  });

  /* ========================================================
     3. Armada a mano o preparada
     Los ejemplos traen el resultado real de MySQL; lo que se
     escribe a mano se calcula acá con las mismas reglas.
     ======================================================== */
  $$("[data-inyeccion]").forEach(function (raiz) {
    var entrada = $("[data-iny-entrada]", raiz);
    var manoSql = $("[data-iny-mano-sql]", raiz), manoRes = $("[data-iny-mano-res]", raiz);
    var prepSql = $("[data-iny-prep-sql]", raiz), prepRes = $("[data-iny-prep-res]", raiz), exp = $("[data-iny-exp]", raiz);
    var EJ = {}; DATOS.iny.forEach(function (c) { EJ[c.entrada] = c; });
    /* Los 8 docentes (los de la base), para calcular lo escrito a mano */
    var TODOS = DATOS.iny.filter(function (c) { return c.entrada === "' OR '1'='1"; })[0].mano.filas;
    var INICIO = "SELECT apellido, nombre FROM docentes WHERE apellido = '";

    /* utf8mb4_0900_ai_ci: ignora tildes (ai) y mayúsculas (ci) */
    function norm(t) { return t.normalize("NFD").replace(/[̀-ͯ]/g, "").toLowerCase(); }
    function buscar(v) { return TODOS.filter(function (f) { return norm(f.apellido) === norm(v); }); }
    function tablaFilas(filas) {
      if (!filas.length) { return '<p class="iny__vacio">0 filas: <code>Empty set</code></p>'; }
      return '<p class="iny__cuenta">' + filas.length + (filas.length === 1 ? " fila" : " filas") + "</p><ul class=\"iny__filas\">" +
        filas.map(function (f) { return "<li>" + esc(f.apellido) + ", " + esc(f.nombre) + "</li>"; }).join("") + "</ul>";
    }
    function calcularMano(v) {
      if (/'\s*or\s*'([^']*)'\s*=\s*'\1$/i.test(v) || /'\s*or\s+1\s*=\s*1\s*(--\s|#)/i.test(v)) { return { filas: TODOS }; }
      var comillas = (v.match(/'/g) || []).length;
      if (comillas % 2 === 1 || /;/.test(v)) {
        var k = v.indexOf("'");
        var resto = (k === -1 ? v.slice(v.indexOf(";")) : v.slice(k + 1)).replace(/^[\s;]+/, "");
        return { error: "SQLSTATE[42000]: Syntax error or access violation: 1064 You have an error in your SQL syntax; check the manual that corresponds to your MySQL server version for the right syntax to use near '" + resto + "'' at line 1" };
      }
      if (comillas === 0) { return { filas: buscar(v) }; }
      return { otro: true };
    }
    function pintar() {
      var v = entrada.value;
      var ej = EJ[v];
      var mano = ej ? ej.mano : calcularMano(v);
      var prep = ej ? ej.prep : { filas: buscar(v) };
      manoSql.innerHTML = esc(INICIO) + "<mark>" + esc(v) + "</mark>'";
      prepSql.innerHTML = esc("SELECT apellido, nombre FROM docentes WHERE apellido = :apellido") +
        "\n\n<span class=\"iny__dato\">:apellido → " + esc(JSON.stringify(v)) + "</span>  (viaja aparte)";
      if (mano.error) { manoRes.innerHTML = '<p class="iny__error">' + esc(mano.error) + "</p>"; }
      else if (mano.otro) { manoRes.innerHTML = '<p class="iny__vacio">La consulta quedó cambiada por las comillas: el resultado depende de lo que inyectaste. Probá con un ejemplo.</p>'; }
      else { manoRes.innerHTML = tablaFilas(mano.filas); }
      prepRes.innerHTML = tablaFilas(prep.filas);

      var x;
      if (mano.filas && mano.filas.length === TODOS.length && prep.filas.length !== TODOS.length) {
        x = "<strong>Inyección.</strong> La comilla del usuario cerró el texto y lo que sigue pasó a ser SQL: la condición quedó siempre verdadera y salen <strong>los " + TODOS.length + " docentes</strong>. La preparada busca a alguien que se apellide literalmente así: nadie.";
      } else if (mano.error && /DROP/i.test(v)) {
        x = "Quiso apilar otra sentencia: falla con 1064, porque con preparadas nativas MySQL no acepta dos sentencias juntas, y además <code>app_gestion</code> no tiene permiso de DROP. Pero el <code>' OR '1'='1</code> sí funciona: la defensa es no concatenar.";
      } else if (mano.error) {
        x = "Sin mala intención: una comilla en el dato (como en <strong>O'Connor</strong>) rompe la consulta armada a mano. La preparada la trata como una letra más.";
      } else if (v.trim() === "") {
        x = "Escribí un apellido o probá los ejemplos.";
      } else if (prep.filas.length && prep.filas[0].apellido !== v) {
        x = "Las dos encuentran lo mismo. La collation <code>utf8mb4_0900_ai_ci</code> ignora tildes y mayúsculas: por eso <em>gomez</em> encuentra a <em>Gómez</em>.";
      } else {
        x = "Con un dato normal, las dos dan lo mismo. La diferencia aparece cuando el dato trae comillas.";
      }
      exp.innerHTML = x;
    }
    entrada.addEventListener("input", pintar);
    $$("[data-iny-ej]", raiz).forEach(function (b) {
      b.addEventListener("click", function () { entrada.value = b.getAttribute("data-iny-ej"); pintar(); });
    });
    pintar();
  });

  /* ========================================================
     4. De la tabla de MySQL al array de PHP
     ======================================================== */
  $$("[data-fetch]").forEach(function (raiz) {
    var FILAS = DATOS.fetch;
    var COLS = ["id", "apellido", "nombre", "email"];
    var php = $("[data-fetch-php]", raiz), tabla = $("[data-fetch-tabla]", raiz), arr = $("[data-fetch-arr]", raiz), exp = $("[data-fetch-exp]", raiz);
    var SEL = "SELECT id, apellido, nombre, email FROM docentes";
    var MODOS = {
      all: { php: "$docentes = $pdo->query('" + SEL + " ORDER BY id LIMIT 4')->fetchAll();", filas: FILAS, uno: false, varr: "$docentes" },
      one: { php: "$stmt = $pdo->prepare('" + SEL + " WHERE id = :id');\n$stmt->execute(['id' => 1]);\n$docente = $stmt->fetch();", filas: FILAS.slice(0, 1), uno: true, varr: "$docente" },
      one0: { php: "$stmt = $pdo->prepare('" + SEL + " WHERE id = :id');\n$stmt->execute(['id' => 99]);   // no existe\n$docente = $stmt->fetch();", filas: [], uno: true, varr: "$docente" },
      all0: { php: "$stmt = $pdo->prepare('" + SEL + " WHERE id = :id');\n$stmt->execute(['id' => 99]);\n$docentes = $stmt->fetchAll();", filas: [], uno: false, varr: "$docentes" }
    };
    var modo = "all";

    function valorPhp(v) { return v === null ? "null" : (typeof v === "number" ? String(v) : "'" + v + "'"); }
    function filaPhp(f) { return "[" + COLS.map(function (c) { return "'" + c + "' => " + valorPhp(f[c]); }).join(", ") + "]"; }
    function pintar() {
      var M = MODOS[modo];
      php.textContent = M.php;
      if (!M.filas.length) {
        tabla.innerHTML = '<caption class="sr-only">Filas que devuelve MySQL</caption><tbody><tr><td class="fetch__vacio">Empty set: ninguna fila</td></tr></tbody>';
      } else {
        tabla.innerHTML = '<caption class="sr-only">Filas que devuelve MySQL; tocá una celda</caption><thead><tr>' +
          COLS.map(function (c) { return '<th scope="col">' + c + "</th>"; }).join("") + "</tr></thead><tbody>" +
          M.filas.map(function (f, i) {
            return "<tr>" + COLS.map(function (c) {
              return '<td><button type="button" data-i="' + i + '" data-c="' + c + '">' + (f[c] === null ? "<em>NULL</em>" : esc(f[c])) + "</button></td>";
            }).join("") + "</tr>";
          }).join("") + "</tbody>";
      }
      if (M.uno) {
        arr.innerHTML = esc(M.varr + " = " + (M.filas.length ? filaPhp(M.filas[0]) : "false") + ";");
      } else if (!M.filas.length) {
        arr.innerHTML = esc(M.varr + " = [];");
      } else {
        arr.innerHTML = esc(M.varr + " = [") + "\n" + M.filas.map(function (f, i) {
          return '<span class="fetch__fila" data-fila="' + i + '">    ' + esc(i + " => " + filaPhp(f) + ",") + "</span>";
        }).join("\n") + "\n" + esc("];");
      }
      if (modo === "all") { exp.innerHTML = "Un <strong>array de arrays</strong>: la posición (0, 1, 2…) es el número de fila y adentro las claves son los nombres de las columnas. Tocá una celda de la tabla."; }
      else if (modo === "one") { exp.innerHTML = "<code>fetch()</code> trae <strong>una sola fila</strong>: un array simple, sin la posición adelante. Es lo que usa <code>editar.php</code>. Tocá una celda."; }
      else if (modo === "one0") { exp.innerHTML = "Sin filas, <code>fetch()</code> devuelve <strong>false</strong>. Por eso <code>editar.php</code> pregunta <code>$docente === false</code> y responde 404."; }
      else { exp.innerHTML = "Sin filas, <code>fetchAll()</code> devuelve un <strong>array vacío</strong>: el <code>foreach</code> no da ninguna vuelta y <code>count()</code> da 0."; }
      $$("button[data-i]", tabla).forEach(function (b) {
        b.addEventListener("click", function () {
          var i = +b.getAttribute("data-i"), c = b.getAttribute("data-c"), v = M.filas[i][c];
          var expr = M.uno ? M.varr + "['" + c + "']" : M.varr + "[" + i + "]['" + c + "']";
          $$(".fetch__fila", arr).forEach(function (s) { s.classList.toggle("on", +s.getAttribute("data-fila") === i); });
          $$("button[data-i]", tabla).forEach(function (o) { o.setAttribute("aria-pressed", o === b ? "true" : "false"); });
          exp.innerHTML = v === null
            ? "<code>echo " + esc(expr) + " ?? '—';</code> → <strong>—</strong> · En la base es NULL y en PHP llega como <code>null</code>: sin el <code>??</code> no se mostraría nada."
            : "<code>echo " + esc(expr) + ";</code> → <strong>" + esc(v) + "</strong>" + (typeof v === "number" ? " · llega como <strong>int</strong>, no como texto" : "");
        });
      });
    }
    grupo($$("[data-fetch-modo]", raiz), function (b) { modo = b.getAttribute("data-fetch-modo"); pintar(); });
    pintar();
  });

  /* ========================================================
     5. La ida y vuelta del alta (PRG)
     ======================================================== */
  $$("[data-prg]").forEach(function (raiz) {
    var url = $("[data-prg-url]", raiz), pantalla = $("[data-prg-pantalla]", raiz), log = $("[data-prg-log]", raiz);
    var base = $("[data-prg-base]", raiz), exp = $("[data-prg-exp]", raiz);
    var bEnviar = $("[data-prg-enviar]", raiz), bF5 = $("[data-prg-f5]", raiz);
    var BASE = "http://192.168.1.29/gestion/";
    var conPrg = false, guardados = 0, ultimo = null, enFormulario = true;

    var FORM = '<p class="prg__tit">Nuevo docente</p><p>DNI <code>42555666</code> · Quiroga, Ana</p><p><span class="prg__boton">Guardar docente</span></p>';
    function pedido(texto, clase) { var li = document.createElement("li"); li.innerHTML = texto; if (clase) { li.className = clase; } log.appendChild(li); }
    function pintarBase() { base.innerHTML = "En la base: <strong>" + guardados + "</strong> docente" + (guardados === 1 ? "" : "s") + " con DNI 42555666"; }
    function empezar() {
      guardados = 0; ultimo = "GET alta.php"; enFormulario = true;
      log.innerHTML = "";
      pedido("GET /gestion/alta.php → <b>200</b> (formulario)");
      url.textContent = BASE + "alta.php";
      pantalla.innerHTML = FORM;
      exp.innerHTML = conPrg
        ? "Con redirigir: después de guardar, <code>alta.php</code> responde <strong>302</strong> y el navegador pide el listado con GET. Enviá el formulario."
        : "Sin redirigir: después de guardar, <code>alta.php</code> muestra «Docente cargado» en la misma respuesta del POST. Enviá el formulario.";
      bEnviar.disabled = false;
      pintarBase();
    }
    function insertar() {
      if (guardados >= 1) { return false; }   /* el UNIQUE del DNI frena el segundo */
      guardados += 1; return true;
    }
    function enviar() {
      var ok = insertar();
      enFormulario = false;
      if (!ok) {
        pedido("POST /gestion/alta.php → INSERT → <b>1062</b> → 200 (error en el formulario)", "mal");
        pantalla.innerHTML = FORM.replace("</p><p><span", '</p><p class="prg__error">Ya hay un docente cargado con ese DNI.</p><p><span');
        ultimo = "POST alta.php"; url.textContent = BASE + "alta.php";
        return;
      }
      if (conPrg) {
        pedido("POST /gestion/alta.php → INSERT → <b>302</b> Location: index.php?ok=alta");
        pedido("GET /gestion/index.php?ok=alta → <b>200</b> (listado)");
        url.textContent = BASE + "index.php?ok=alta";
        pantalla.innerHTML = '<p class="prg__ok">Docente cargado.</p><p class="prg__tit">Docentes</p><p>9 docentes, por apellido.</p>';
        ultimo = "GET index.php?ok=alta";
        exp.innerHTML = "Guardó y redirigió: la última página es un <strong>GET</strong>. Ahora apretá F5.";
      } else {
        pedido("POST /gestion/alta.php → INSERT → <b>200</b> «Docente cargado»");
        url.textContent = BASE + "alta.php";
        pantalla.innerHTML = '<p class="prg__ok">Docente cargado.</p><p><a href="#" tabindex="-1">Volver al listado</a></p>';
        ultimo = "POST alta.php";
        exp.innerHTML = "Guardó, pero la página que se ve es la respuesta de un <strong>POST</strong>. Ahora apretá F5.";
      }
      bEnviar.disabled = true;
    }
    function f5() {
      if (ultimo === "GET alta.php") {
        pedido("GET /gestion/alta.php → <b>200</b> (formulario)");
        exp.innerHTML = "Recargar un GET no cambia nada. Enviá el formulario primero.";
        return;
      }
      if (ultimo === "POST alta.php") {
        pedido("⟳ «¿Confirmar reenvío del formulario?» → Continuar", "aviso");
        var ok = insertar();
        if (ok) { pedido("POST /gestion/alta.php → INSERT → <b>200</b>"); }
        else { pedido("POST /gestion/alta.php → INSERT → <b>1062</b> (DNI repetido)", "mal"); }
        pantalla.innerHTML = '<p class="prg__dialogo">Confirmar reenvío del formulario</p>' + FORM.replace("</p><p><span", '</p><p class="prg__error">Ya hay un docente cargado con ese DNI.</p><p><span');
        exp.innerHTML = "F5 <strong>repite el último pedido</strong>, y el último fue un POST: el navegador pregunta y vuelve a mandar los datos. Se intentó un segundo INSERT; lo frenó el <code>UNIQUE</code> del DNI (1062). En una tabla sin UNIQUE, ahora habría <strong>dos docentes iguales</strong>.";
        return;
      }
      pedido("GET /gestion/index.php?ok=alta → <b>200</b> (listado)");
      exp.innerHTML = "F5 repite un <strong>GET</strong>: vuelve a mostrar el listado y no guarda nada. El cartel «Docente cargado» sigue porque el <code>?ok=alta</code> sigue en la URL: es solo un texto de la lista blanca.";
      pintarBase();
    }
    bEnviar.addEventListener("click", function () { enviar(); pintarBase(); });
    bF5.addEventListener("click", function () { f5(); pintarBase(); });
    $("[data-prg-reset]", raiz).addEventListener("click", empezar);
    grupo($$("[data-prg-modo]", raiz), function (b) { conPrg = b.getAttribute("data-prg-modo") === "con"; empezar(); });
    empezar();
  });

  /* ========================================================
     6. Desafío: ¿qué pasa?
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
        if (k === q.ok) { b.classList.add("d4--ok"); } else if (k === n) { b.classList.add("d4--mal"); }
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
