/* ==========================================================
   Sistema de Legajos — dia06.js
   Simuladores del Día 6 (JavaScript + Git):
   1. ¿Dónde corre?                                     [data-donde]
   2. Eventos en vivo                                   [data-eventos]
   3. El mismo dato por cuatro caminos                  [data-capas]
   4. El buscador, fila por fila                        [data-buscador]
   5. fetch a un PHP que devuelve JSON, paso a paso     [data-fetch]
   6. ¿Qué archivo sirve cada URL?                      [data-urls]
   7. Git: commit, rama, merge y push                   [data-git-sim]
   8. Desafío: ¿qué pasa?                               [data-quiz]
   Los datos están en <script id="datos-dia6">.
   Todo es una simulación: nada sale del navegador.
   ========================================================== */
(function () {
  "use strict";

  function $(sel, raiz) { return (raiz || document).querySelector(sel); }
  function $$(sel, raiz) { return Array.prototype.slice.call((raiz || document).querySelectorAll(sel)); }
  function esc(t) { return String(t).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;"); }
  function grupo(botones, alElegir) {
    botones.forEach(function (b) {
      b.addEventListener("click", function () {
        botones.forEach(function (o) { o.setAttribute("aria-pressed", o === b ? "true" : "false"); });
        alElegir(b);
      });
    });
  }
  function apretar(botones, b) { botones.forEach(function (o) { o.setAttribute("aria-pressed", o === b ? "true" : "false"); }); }

  var nodoDatos = document.getElementById("datos-dia6");
  if (!nodoDatos) { return; }
  var DATOS = JSON.parse(nodoDatos.textContent);

  /* ========================================================
     1. ¿Dónde corre?
     ======================================================== */
  $$("[data-donde]").forEach(function (raiz) {
    var items = DATOS.donde;
    var cuenta = $("[data-donde-cuenta]", raiz), cod = $("[data-donde-cod]", raiz), res = $("[data-donde-res]", raiz), sig = $("[data-donde-sig]", raiz);
    var ops = $$("[data-donde-op]", raiz);
    var i = 0, bien = 0;
    function mostrar() {
      ops.forEach(function (b) { b.disabled = false; b.classList.remove("d6--ok", "d6--mal"); b.hidden = false; });
      res.hidden = true; sig.hidden = true;
      if (i >= items.length) {
        cuenta.textContent = "Terminado";
        cod.textContent = bien + " de " + items.length + " bien." + (bien === items.length ? " ¡Perfecto!" : " Repasá las que fallaste.");
        ops.forEach(function (b) { b.hidden = true; });
        sig.hidden = false; sig.textContent = "↺ Empezar de nuevo";
        return;
      }
      cuenta.textContent = "Fragmento " + (i + 1) + " de " + items.length + " · " + bien + " bien";
      cod.textContent = items[i].c;
    }
    ops.forEach(function (b) {
      b.addEventListener("click", function () {
        var it = items[i], elegido = +b.getAttribute("data-donde-op"), ok = elegido === it.n;
        ops.forEach(function (o) {
          o.disabled = true;
          if (+o.getAttribute("data-donde-op") === it.n) { o.classList.add("d6--ok"); } else if (o === b) { o.classList.add("d6--mal"); }
        });
        if (ok) { bien += 1; }
        res.className = "quiz__res " + (ok ? "quiz__res--ok" : "quiz__res--mal");
        res.innerHTML = "<strong>" + (ok ? "¡Bien! " : "No: en el " + (it.n ? "navegador" : "servidor") + ". ") + "</strong>" + esc(it.x);
        res.hidden = false;
        sig.hidden = false;
        sig.textContent = i === items.length - 1 ? "Ver resultado ▶" : "Siguiente ▶";
        sig.focus();
      });
    });
    sig.addEventListener("click", function () {
      if (i >= items.length) { i = 0; bien = 0; } else { i += 1; }
      mostrar();
    });
    mostrar();
  });

  /* ========================================================
     2. Eventos en vivo
     ======================================================== */
  $$("[data-eventos]").forEach(function (raiz) {
    var form = $("[data-ev-form]", raiz), log = $("[data-ev-log]", raiz), cod = $("[data-ev-cod]", raiz), exp = $("[data-ev-exp]", raiz);
    var prevent = $("[data-ev-prevent]", raiz), limpiar = $("[data-ev-limpiar]", raiz);
    var COD = {
      focus: "campo.addEventListener('focus', () => {\n  // entraste al campo\n});",
      blur: "campo.addEventListener('blur', () => revisar(campo));\n// validar.js: al salir, revisa ese campo",
      input: "buscador.addEventListener('input', () => {\n  // con cada letra: buscador.value ya tiene lo nuevo\n});",
      change: "select.addEventListener('change', () => {\n  // el valor quedó cambiado: select.value\n});",
      click: "boton.addEventListener('click', () => {\n  // apretaron el botón (antes del submit)\n});",
      submit: "formulario.addEventListener('submit', (evento) => {\n  if (hayErrores) {\n    evento.preventDefault();   // no se envía\n  }\n});"
    };
    var EXP = {
      focus: "focus: el cursor entró al campo. No cambió nada todavía.",
      blur: "blur: saliste del campo (con Tab o con un clic afuera). Es el momento en que validar.js revisa ese campo solo.",
      input: "input: salta con cada cambio, letra por letra, borrados y pegados. Es el que usa el buscador en vivo.",
      change: "change: en un <select>, apenas elegís; en un campo de texto, recién al salir, si quedó distinto.",
      click: "click: apretaste el botón. Como es type=\"submit\", enseguida viene el submit del formulario.",
      submitSi: "submit con preventDefault(): el formulario NO se envió. Es lo que hace validar.js cuando hay errores.",
      submitNo: "submit sin preventDefault(): el navegador enviaría el formulario y cargaría la respuesta del servidor. (Acá se frena igual, para no salir de la página.)"
    };
    function anotar(tipo, el, extra) {
      var li = document.createElement("li");
      if (tipo === "submit") { li.className = "ev__submit"; }
      var nombre = el.name ? el.tagName.toLowerCase() + "[name=" + el.name + "]" : el.tagName.toLowerCase();
      li.innerHTML = "<b>" + esc(tipo) + "</b> en " + esc(nombre) + (extra ? " · " + esc(extra) : "");
      log.insertBefore(li, log.firstChild);
      while (log.children.length > 14) { log.removeChild(log.lastChild); }
      cod.textContent = COD[tipo];
      exp.textContent = tipo === "submit" ? (prevent.checked ? EXP.submitSi : EXP.submitNo) : EXP[tipo];
    }
    $$("[data-ev-campo]", raiz).forEach(function (c) {
      ["focus", "blur", "input", "change"].forEach(function (t) {
        c.addEventListener(t, function () { anotar(t, c, t === "focus" || t === "blur" ? "" : "value = " + JSON.stringify(c.value)); });
      });
    });
    $("button[type=submit]", form).addEventListener("click", function (e) { anotar("click", e.currentTarget, ""); });
    form.addEventListener("submit", function (e) {
      e.preventDefault();   // en el simulador, siempre: el formulario no tiene adónde ir
      anotar("submit", form, prevent.checked ? "preventDefault() → no se envía" : "se enviaría al servidor");
    });
    limpiar.addEventListener("click", function () {
      log.innerHTML = ""; form.reset();
      cod.textContent = "";
      exp.textContent = "Escribí en Apellido, cambiá el curso, salí con Tab y apretá Guardar.";
    });
    exp.textContent = "Escribí en Apellido, cambiá el curso, salí con Tab y apretá Guardar.";
  });

  /* ========================================================
     3. El mismo dato por cuatro caminos
     ======================================================== */
  $$("[data-capas]").forEach(function (raiz) {
    var VAL = {
      dni: [["5012", "corto"], ["50.987.654", "nuevo, con puntos"], ["50123456", "ya está: Acosta"], ["abc", "letras"], ["", "vacío"]],
      nota: [["8", "bien"], ["11", "fuera de rango"], ["7.5", "con decimales"], ["0", "cero"], ["", "vacía"]]
    };
    var lista = $("[data-cap-lista]", raiz), exp = $("[data-cap-exp]", raiz), pedido = $("[data-cap-pedido]", raiz);
    var valores = $("[data-cap-valores]", raiz), olvido = $("[data-cap-olvido]", raiz);
    var bCampo = $$("[data-cap-campo]", raiz), bCamino = $$("[data-cap-camino]", raiz);
    var st = { campo: "dni", valor: "5012", camino: "js" };

    function dniLimpio(v) { return v.replace(/[.\s]/g, ""); }
    function dniOk(v) { return /^\d{7,8}$/.test(dniLimpio(v)); }
    function notaOk(v) { return /^\s*\+?\d+\s*$/.test(v) && +v >= 1 && +v <= 10 && !/^\s*\+?0\d/.test(v); }

    /* Cada capa devuelve [estado, texto]; estado: frena | pasa | no | guarda */
    function capaHtml() {
      var v = st.valor, c = st.camino;
      if (c === "f12") { return ["no", st.campo === "dni" ? "Borraron required y pattern con F12." : "Borraron min, max y step con F12."]; }
      if (c === "curl") { return ["no", "No hay navegador: nadie mira los atributos."]; }
      if (st.campo === "dni") {
        if (c === "js") { return ["no", "Apagado: validar.js puso noValidate (los mensajes los da JavaScript)."]; }
        if (v === "") { return ["frena", "Globo del navegador: completá este campo (required)."]; }
        if (!/^[0-9. ]{7,10}$/.test(v)) { return ["frena", "Globo del navegador: el formato no coincide (pattern)."]; }
        return ["pasa", "required y pattern se cumplen."];
      }
      if (v === "") { return ["pasa", "No es obligatoria: queda sin nota."]; }
      if (!/^-?\d+(\.\d+)?$/.test(v)) { return ["frena", "type=\"number\": no es un número."]; }
      if (+v > 10) { return ["frena", "Globo: el valor tiene que ser menor o igual que 10 (max)."]; }
      if (+v < 1) { return ["frena", "Globo: el valor tiene que ser mayor o igual que 1 (min)."]; }
      if (Math.floor(+v) !== +v) { return ["frena", "Globo: valores válidos, 7 y 8 (step=\"1\")."]; }
      return ["pasa", "min, max y step se cumplen."];
    }
    function capaJs() {
      var c = st.camino;
      if (st.campo === "nota") { return ["no", "notas.php no tiene JavaScript propio: alcanzan los atributos."]; }
      if (c === "sinjs") { return ["no", "JavaScript desactivado: validar.js no corre."]; }
      if (c === "f12") { return ["no", "Sacaron el script (o le borraron el listener)."]; }
      if (c === "curl") { return ["no", "No hay página: no hay JavaScript."]; }
      return dniOk(st.valor) ? ["pasa", "mensaje(campo) da '': 7 u 8 números."] : ["frena", "«El DNI tiene que tener 7 u 8 números.» y preventDefault()."];
    }
    function capaPhp() {
      if (olvido.checked) { return ["pasa", "No llama a " + (st.campo === "dni" ? "validar_alumno()" : "leer_nota()") + ": manda el dato tal cual a la base."]; }
      if (st.campo === "dni") {
        return dniOk(st.valor) ? ["pasa", "validar_alumno(): sin errores. Queda «" + dniLimpio(st.valor) + "»."] : ["frena", "validar_alumno(): «El DNI tiene que tener 7 u 8 números.» Vuelve al formulario."];
      }
      if (st.valor === "") { return ["pasa", "Campo vacío: sin nota, no se guarda nada."]; }
      return notaOk(st.valor) ? ["pasa", "leer_nota() da " + (+st.valor) + "."] : ["frena", "leer_nota() da null: «La nota tiene que ser un número entero del 1 al 10.»"];
    }
    function capaDb() {
      var v = st.valor;
      if (st.campo === "dni") {
        var d = olvido.checked ? v : dniLimpio(v);
        if (dniLimpio(v) === "50123456") { return ["frena", "ERROR 1062: Duplicate entry '50123456'. El catch lo cambia por «Ya hay un alumno cargado con ese DNI.»"]; }
        if (!dniOk(v)) { return ["guarda", "Se guarda «" + d + "»: la base no tiene un CHECK para el formato del DNI. Basura en la tabla."]; }
        return ["pasa", "INSERT hecho: «" + dniLimpio(v) + "» es nuevo (UNIQUE lo permite)."];
      }
      if (v === "") { return olvido.checked ? ["frena", "ERROR 1366: Incorrect integer value: '' for column 'nota'."] : ["no", "No llega: no hay nada que guardar."]; }
      if (+v > 10 || +v < 1) { return ["frena", "ERROR 3819: Check constraint 'chk_notas_nota' is violated."]; }
      if (Math.floor(+v) !== +v) { return ["guarda", "Se guarda 8: MySQL redondea 7.5 sin avisar. El CHECK controla el rango, no los decimales."]; }
      return ["pasa", "INSERT hecho: el CHECK (1 a 10) se cumple."];
    }
    var NOMBRES = [["Navegador", "HTML"], ["Navegador", "JavaScript"], ["Servidor", "PHP"], ["Base", "MySQL"]];
    var ETQ = { frena: "Frena", pasa: "Pasa", no: "No está", guarda: "Lo guarda mal" };
    function pintarValores() {
      valores.innerHTML = '<span class="atajos__etq">Valor:</span>' + VAL[st.campo].map(function (p) {
        return '<button type="button" data-cap-v="' + esc(p[0]) + '" aria-pressed="' + (p[0] === st.valor ? "true" : "false") + '">' + esc(p[0] === "" ? "(vacío)" : p[0]) + "</button>";
      }).join("");
      $$("[data-cap-v]", valores).forEach(function (b) {
        b.addEventListener("click", function () { st.valor = b.getAttribute("data-cap-v"); pintarValores(); pintar(); });
      });
    }
    function pintar() {
      var capas = [capaHtml(), capaJs(), capaPhp(), capaDb()];
      var frenoEn = -1;
      var cuerpo = st.campo === "dni" ? "csrf=b56abcb7…&dni=" + encodeURIComponent(st.valor) + "&apellido=Prueba&nombre=Ana&curso_id=1"
                                      : "csrf=b56abcb7…&nota%5B1%5D=" + encodeURIComponent(st.valor);
      var url = st.campo === "dni" ? "POST /escuela/alumno_alta.php" : "POST /escuela/notas.php?curso_id=1&materia_id=1&cuatrimestre=2";
      pedido.textContent = (st.camino === "curl" ? "curl -b $J -d \"" + cuerpo + "\" \"http://192.168.1.29" + url.slice(5) + "\"\n\n" : "") + url + "\n\n" + cuerpo;
      lista.innerHTML = capas.map(function (cp, k) {
        var estado = cp[0], extra = "";
        if (frenoEn !== -1) { estado = "sinllegar"; extra = " capa--sinllegar"; }
        else if (cp[0] === "frena") { frenoEn = k; }
        var clase = estado === "sinllegar" ? "capa capa--no" + extra : "capa capa--" + cp[0];
        var etq = estado === "sinllegar" ? "No llega" : ETQ[cp[0]];
        return '<li class="' + clase + '"><b>' + NOMBRES[k][0] + " · " + NOMBRES[k][1] + '</b><span class="capa__estado">' + etq + "</span><span>" + esc(estado === "sinllegar" ? "Ya lo frenó una capa anterior." : cp[1]) + "</span></li>";
      }).join("");
      var x;
      var guardaMal = capas[3][0] === "guarda" && frenoEn === -1;
      if (frenoEn === -1 && !guardaMal) { x = "Pasa todas las capas y se guarda: es un dato válido."; }
      else if (guardaMal) { x = "Nadie lo frenó y quedó mal guardado: por eso PHP no puede olvidarse de validar."; }
      else if (frenoEn <= 1) { x = "Lo frena el navegador: el usuario se entera enseguida, sin viajar al servidor. Pero probá el mismo valor por curl."; }
      else if (frenoEn === 2) { x = st.camino === "js" || st.camino === "sinjs" ? "Lo frena PHP." : "El navegador no estaba: lo frena PHP, que es la capa que no se puede saltear."; }
      else { x = st.campo === "dni" && dniLimpio(st.valor) === "50123456" ? "Solo la base sabe qué DNI ya están cargados: ni el navegador ni validar_alumno() lo pueden saber." : "Lo frena la base: la última barrera, si a PHP se le escapó."; }
      exp.textContent = x;
    }
    grupo(bCampo, function (b) { st.campo = b.getAttribute("data-cap-campo"); st.valor = VAL[st.campo][st.campo === "dni" ? 0 : 1][0]; pintarValores(); pintar(); });
    grupo(bCamino, function (b) { st.camino = b.getAttribute("data-cap-camino"); pintar(); });
    olvido.addEventListener("change", pintar);
    pintarValores();
    pintar();
  });

  /* ========================================================
     4. El buscador, fila por fila
     ======================================================== */
  $$("[data-buscador]").forEach(function (raiz) {
    var ALUMNOS = DATOS.bus;
    var entrada = $("[data-bus-in]", raiz), tabla = $("[data-bus-tabla]", raiz), exp = $("[data-bus-exp]", raiz);
    var bNorm = $$("[data-bus-norm]", raiz);
    var normal = true;
    /* La misma función que buscador.js */
    function normalizar(t) { return t.toLowerCase().normalize("NFD").replace(/[̀-ͯ]/g, ""); }
    function pintar() {
      var buscado = entrada.value.trim();
      var b = normal ? normalizar(buscado) : buscado;
      var vis = 0;
      var filas = ALUMNOS.map(function (a) {
        var datos = a[0].toLocaleUpperCase("es-AR") + ", " + a[1] + " " + a[2] + " " + a[3];
        var comp = normal ? normalizar(datos) : datos;
        var si = comp.indexOf(b) !== -1;
        if (si) { vis += 1; }
        var marcado = esc(comp);
        if (b !== "" && si) {
          var k = comp.indexOf(b);
          marcado = esc(comp.slice(0, k)) + "<mark>" + esc(comp.slice(k, k + b.length)) + "</mark>" + esc(comp.slice(k + b.length));
        }
        return '<tr class="' + (b === "" ? "" : (si ? "bus__si" : "bus__fuera")) + '"><td><strong>' + esc(a[0].toLocaleUpperCase("es-AR")) + "</strong>, " + esc(a[1]) + "</td><td>" + esc(a[2]) + "</td><td>" + esc(a[3]) + '</td><td class="bus__norm">' + marcado + "</td></tr>";
      });
      tabla.innerHTML = '<caption class="sr-only">Los 12 alumnos de prueba y si coinciden con la búsqueda</caption><thead><tr><th scope="col">Apellido y nombre</th><th scope="col">DNI</th><th scope="col">Curso</th><th scope="col">Con qué se compara</th></tr></thead><tbody>' + filas.join("") + "</tbody>";
      if (buscado === "") { exp.innerHTML = "<b>12 de 12 alumnos.</b> Escribí algo o tocá un ejemplo: cada letra dispara el evento <code>input</code> y se vuelve a revisar fila por fila."; return; }
      exp.innerHTML = "<b>" + vis + " de 12 alumnos.</b> Se busca «" + esc(b) + "» " + (normal ? "en el texto normalizado de cada fila (minúsculas y sin tildes)." : "tal cual, distinguiendo mayúsculas y tildes.") + (vis === 0 && normal === false && normalizar(buscado) !== buscado ? " Probá con normalizar()." : "");
    }
    entrada.addEventListener("input", pintar);
    $$("[data-bus-ej]", raiz).forEach(function (b) { b.addEventListener("click", function () { entrada.value = b.getAttribute("data-bus-ej"); pintar(); }); });
    grupo(bNorm, function (b) { normal = b.getAttribute("data-bus-norm") === "1"; pintar(); });
    pintar();
  });

  /* ========================================================
     5. fetch a un PHP que devuelve JSON, paso a paso
     ======================================================== */
  $$("[data-fetch]").forEach(function (raiz) {
    var F = DATOS.fetch;
    var dir = $("[data-fx-dir]", raiz), msg = $("[data-fx-msg]", raiz), prom = $("[data-fx-prom]", raiz), pant = $("[data-fx-pant]", raiz), exp = $("[data-fx-exp]", raiz);
    var nodos = $$("[data-fx-nodo]", raiz);
    var ant = $("[data-paso-ant]", raiz), sig = $("[data-paso-sig]", raiz), reset = $("[data-paso-reset]", raiz);
    var caso = "ok", i = -1;
    var FLECHA = { nav: "En el navegador", ida: "▶ Ida", vuelta: "◀ Vuelta", srv: "En el servidor" };
    function pintar() {
      var pasos = F[caso];
      if (i < 0) {
        nodos.forEach(function (n) { n.classList.remove("on"); });
        dir.textContent = ""; msg.textContent = "";
        prom.textContent = "todavía no hay"; pant.textContent = "12 de 12 alumnos (la tabla de siempre)";
        exp.innerHTML = "Tocá <b>Siguiente</b> para seguir la búsqueda de «gut» desde que se escribe hasta que se redibuja la tabla.";
      } else {
        var p = pasos[i];
        nodos.forEach(function (n) { n.classList.toggle("on", p.n.indexOf(n.getAttribute("data-fx-nodo")) !== -1); });
        dir.textContent = (i + 1) + "/" + pasos.length + " · " + p.t;
        msg.textContent = p.m;
        prom.textContent = p.p;
        pant.textContent = p.s;
        exp.innerHTML = "<b>Paso " + (i + 1) + "/" + pasos.length + ".</b> " + esc(p.x);
      }
      ant.disabled = i < 0;
      sig.disabled = i >= pasos.length - 1;
    }
    grupo($$("[data-fx-caso]", raiz), function (b) { caso = b.getAttribute("data-fx-caso"); i = -1; pintar(); });
    sig.addEventListener("click", function () { if (i < F[caso].length - 1) { i += 1; pintar(); } });
    ant.addEventListener("click", function () { if (i >= 0) { i -= 1; pintar(); } });
    reset.addEventListener("click", function () { i = -1; pintar(); });
    pintar();
  });

  /* ========================================================
     6. ¿Qué archivo sirve cada URL?
     ======================================================== */
  $$("[data-urls]").forEach(function (raiz) {
    var U = DATOS.urls;
    var alias = $("[data-url-alias]", raiz), lista = $("[data-url-lista]", raiz), ruta = $("[data-url-ruta]", raiz), res = $("[data-url-res]", raiz);
    var modo = "b", elegida = 5;
    var BASE = "/var/www/sistema-gestion-full";
    lista.innerHTML = U.map(function (u, k) { return '<button type="button" data-url-k="' + k + '">' + esc(u.u) + "</button>"; }).join("");
    var botones = $$("[data-url-k]", lista);
    function pintar() {
      alias.textContent = modo === "b" ? "Alias /escuela " + BASE + "/public" : "Alias /escuela " + BASE + "        # sin /public: todo el repositorio queda en la web";
      apretar(botones, botones[elegida]);
      var u = U[elegida], r = u[modo];
      var archivo = r[0];
      ruta.textContent = archivo.charAt(0) === "/" ? archivo : (archivo.charAt(0) === "(" ? BASE + "/" : (modo === "b" ? BASE + "/" : BASE + "/") + archivo);
      var peligro = r[2] === true;
      res.className = "url__res " + (peligro ? "url__res--mal" : (/^(200|302)/.test(r[1]) ? "url__res--ok" : ""));
      res.innerHTML = esc(r[1]).replace(/^(\d{3}( Forbidden)?)/, "<b>$1</b>") + (peligro ? " <strong>Esto no tendría que poder pedirse por la web.</strong>" : "");
    }
    botones.forEach(function (b) { b.addEventListener("click", function () { elegida = +b.getAttribute("data-url-k"); pintar(); }); });
    grupo($$("[data-url-modo]", raiz), function (b) { modo = b.getAttribute("data-url-modo"); pintar(); });
    pintar();
  });

  /* ========================================================
     7. Git: commit, rama, merge y push
     ======================================================== */
  $$("[data-git-sim]").forEach(function (raiz) {
    var G = DATOS.git;
    var RAMA = "feature/buscador";
    var term = $("[data-git-term]", raiz), grafo = $("[data-git-grafo]", raiz), estado = $("[data-git-estado]", raiz), exp = $("[data-git-exp]", raiz);
    var bRama = $('[data-git="rama"]', raiz);
    var HASHES = ["93599e3", "4c1d8a7", "e27b9f0", "99427de", "5ad3c61", "b08e4f2", "7f6a213", "c4e9d58", "9b4183d", "a88ade7", "3107ce3", "2c7fd2c", "d932655", "6e15b0a", "f3a2c94", "18d7e6b"];
    var st;
    function nuevo() {
      st = { commits: [], ramas: { main: null }, head: "main", origen: {}, trabajo: "limpio", pendiente: null, sig: { main: -1, rama: 0 }, conocidos: { main: [] }, h: 0 };
      term.innerHTML = "";
      escribir("git clone git@" + G.url + " /var/www/sistema-gestion-full", "Cloning into '/var/www/sistema-gestion-full'...\nwarning: You appear to have cloned an empty repository.");
      exp.textContent = "Recién clonado: el repositorio está vacío. Tocá «Editar archivos» para crear la estructura y seguí con git status, git add . y git commit.";
      pintar();
    }
    function escribir(cmd, salida, clase) {
      var t = '<span class="t-cmd"><span class="t-u" aria-hidden="true">nkocussi@gestion-srv:/var/www/sistema-gestion-full$ </span>' + esc(cmd) + "</span>";
      if (salida) { t += "\n" + (clase ? '<span class="t-' + clase + '">' + esc(salida) + "</span>" : salida.split("\n").map(colorear).join("\n")); }
      term.innerHTML += (term.innerHTML ? "\n" : "") + t;
      term.scrollTop = term.scrollHeight;
    }
    function colorear(l) {
      /* en git status: verde lo preparado, rojo lo que no */
      if (/^\t/.test(l)) { return '<span class="t-' + (st._verde ? "ok" : "mal") + '">' + esc(l) + "</span>"; }
      if (/^(Fast-forward|Switched|Deleted)/.test(l)) { return '<span class="t-ok">' + esc(l) + "</span>"; }
      if (/^(fatal|error|hint)/.test(l)) { return '<span class="t-mal">' + esc(l) + "</span>"; }
      return esc(l);
    }
    function porId(id) { for (var k = 0; k < st.commits.length; k++) { if (st.commits[k].id === id) { return st.commits[k]; } } return null; }
    function ancestros(id) {
      var vistos = {}, pila = id ? [id] : [];
      while (pila.length) { var c = porId(pila.pop()); if (c && !vistos[c.id]) { vistos[c.id] = true; pila = pila.concat(c.padres); } }
      return vistos;
    }
    function adelante(rama) {
      var o = st.origen[rama]; if (!st.ramas[rama]) { return 0; }
      var a = ancestros(st.ramas[rama]), b = ancestros(o || null), n = 0;
      Object.keys(a).forEach(function (k) { if (!b[k]) { n += 1; } });
      return n;
    }
    function infoOrigen(rama) {
      if (!st.origen[rama]) { return ""; }
      var n = adelante(rama);
      return n === 0 ? "Your branch is up to date with 'origin/" + rama + "'.\n" : "Your branch is ahead of 'origin/" + rama + "' by " + n + " commit" + (n > 1 ? "s" : "") + ".\n  (use \"git push\" to publish your local commits)\n";
    }
    function cola() { return st.head === "main" ? (st.sig.main < 0 ? G.primero : G.main[st.sig.main]) : G.rama[st.sig.rama]; }
    function hash() {
      var h = st.h < HASHES.length ? HASHES[st.h] : ((st.h * 2654435761) >>> 0).toString(16).slice(-7);
      st.h += 1;
      return h;
    }

    var CMD = {
      editar: function () {
        if (st.trabajo !== "limpio") { exp.textContent = "Ya hay cambios sin commit: primero git add . y git commit (así cada commit es una sola función)."; return; }
        var item = cola();
        if (!item) { exp.textContent = "En el simulador no quedan más cambios para esta rama." + (st.head === RAMA ? " Volvé a main y hacé el merge." : ""); return; }
        st.trabajo = "cambios"; st.pendiente = item;
        term.innerHTML += (term.innerHTML ? "\n" : "") + '<span class="t-com"># en VS Code: ' + esc(item[1].join(", ")) + "</span>";
        term.scrollTop = term.scrollHeight;
        exp.textContent = "Editaste en VS Code los archivos de «" + item[0] + "». Todavía son solo cambios en la carpeta de trabajo: mirá git status.";
        pintar();
      },
      status: function () {
        var s = "On branch " + st.head + "\n";
        var hay = !!st.ramas[st.head];
        if (!hay) { s += "\nNo commits yet\n\n"; } else { s += infoOrigen(st.head) + (st.origen[st.head] ? "\n" : ""); }
        var con = st.conocidos[st.head] || [];
        if (st.trabajo === "cambios") {
          var nuevos = st.pendiente[1].filter(function (f) { return con.indexOf(f) === -1; });
          var mods = st.pendiente[1].filter(function (f) { return con.indexOf(f) !== -1; });
          if (mods.length) { s += "Changes not staged for commit:\n  (use \"git add <file>...\" to update what will be committed)\n  (use \"git restore <file>...\" to discard changes in working directory)\n" + mods.map(function (f) { return "\tmodified:   " + f; }).join("\n") + "\n\n"; }
          if (nuevos.length) { s += "Untracked files:\n  (use \"git add <file>...\" to include in what will be committed)\n" + carpetas(nuevos, con).map(function (f) { return "\t" + f; }).join("\n") + "\n\n"; }
          s += mods.length ? "no changes added to commit (use \"git add\" and/or \"git commit -a\")" : "nothing added to commit but untracked files present (use \"git add\" to track)";
        } else if (st.trabajo === "preparados") {
          s += "Changes to be committed:\n  (use \"git " + (hay ? "restore --staged" : "rm --cached") + " <file>...\" to unstage)\n" + st.pendiente[1].map(function (f) { return '\t' + (con.indexOf(f) === -1 ? "new file:   " : "modified:   ") + f; }).join("\n") + "\n";
        } else {
          s += hay ? "nothing to commit, working tree clean" : "nothing to commit (create/copy files and use \"git add\" to track)";
        }
        st._verde = st.trabajo === "preparados";
        escribir("git status", s.replace(/\n+$/, ""));
        st._verde = false;
        exp.textContent = st.trabajo === "cambios" ? "En rojo: cambios que todavía no van a entrar en el commit. git add . los prepara." :
          st.trabajo === "preparados" ? "En verde: lo que va a entrar en el próximo commit. config/config.php no aparece: lo ignora el .gitignore." :
          "La carpeta de trabajo es igual al último commit: no hay nada para guardar.";
      },
      add: function () {
        escribir("git add .", "");
        if (st.trabajo === "cambios") { st.trabajo = "preparados"; exp.textContent = "git add no muestra nada. Los cambios pasaron a la preparación: mirá git status otra vez."; }
        else { exp.textContent = "No había cambios para preparar" + (st.trabajo === "preparados" ? ": ya estaban preparados." : "."); }
        pintar();
      },
      commit: function () {
        var msg = st.pendiente ? st.pendiente[0] : "…";
        if (st.trabajo !== "preparados") {
          escribir('git commit -m "' + msg + '"', "On branch " + st.head + "\n" + (st.trabajo === "cambios" ? "Changes not staged for commit:\n\t…\nno changes added to commit (use \"git add\" and/or \"git commit -a\")" : "nothing to commit, working tree clean"));
          exp.textContent = st.trabajo === "cambios" ? "Sin git add, el commit no tiene nada preparado: Git no guarda nada." : "No hay nada para guardar: primero editá algo.";
          return;
        }
        var padre = st.ramas[st.head], raiz0 = !padre;
        var c = { id: hash(), msg: msg, padres: padre ? [padre] : [], linea: st.head === "main" ? 0 : 1, n: st.commits.length };
        st.commits.push(c);
        st.ramas[st.head] = c.id;
        var con = st.conocidos[st.head] || [];
        var nuevos = st.pendiente[1].filter(function (f) { return con.indexOf(f) === -1; });
        st.conocidos[st.head] = con.concat(nuevos);
        var lineas = 12 + st.pendiente[1].length * 23;
        escribir('git commit -m "' + msg + '"', "[" + st.head + (raiz0 ? " (root-commit)" : "") + " " + c.id + "] " + msg + "\n " + st.pendiente[1].length + " file" + (st.pendiente[1].length > 1 ? "s" : "") + " changed, " + lineas + " insertions(+)" + nuevos.map(function (f) { return "\n create mode 100644 " + f; }).join(""));
        if (st.head === "main") { st.sig.main += 1; } else { st.sig.rama += 1; }
        st.trabajo = "limpio"; st.pendiente = null;
        exp.textContent = "Commit " + c.id + " en " + st.head + ". Todavía está solo en la VM: " + (st.origen[st.head] ? "git push lo sube." : "git push -u origin " + st.head + " lo sube por primera vez.");
        pintar();
      },
      rama: function () {
        if (st.trabajo !== "limpio") { exp.textContent = "Antes de cambiar de rama, commit. (Git te dejaría, y los cambios sin guardar viajarían con vos a la otra rama: una fuente clásica de confusión.)"; return; }
        if (!st.ramas.main) { exp.textContent = "Primero el commit inicial en main: una rama nace de un commit."; return; }
        if (st.head === "main" && !st.ramas[RAMA]) {
          st.ramas[RAMA] = st.ramas.main; st.conocidos[RAMA] = st.conocidos.main.slice(); st.head = RAMA; st.sig.rama = 0;
          escribir("git switch -c " + RAMA, "Switched to a new branch '" + RAMA + "'");
          exp.textContent = "La rama nace en el mismo commit que main. Lo que hagas ahora va a la rama; main no se entera.";
        } else if (st.head === "main") {
          st.head = RAMA;
          escribir("git switch " + RAMA, "Switched to branch '" + RAMA + "'" + (st.origen[RAMA] ? "\n" + infoOrigen(RAMA).trim() : ""));
          exp.textContent = "De vuelta en la rama: los archivos de la carpeta cambian a como están en " + RAMA + ".";
        } else {
          st.head = "main";
          escribir("git switch main", "Switched to branch 'main'" + (st.origen.main ? "\n" + infoOrigen("main").trim() : ""));
          exp.textContent = "En main, el buscador no está: sus commits siguen en la rama. Para traerlos, git merge " + RAMA + ".";
        }
        pintar();
      },
      merge: function () {
        if (!st.ramas[RAMA]) { escribir("git merge " + RAMA, "merge: " + RAMA + " - not something we can merge", "mal"); exp.textContent = "Todavía no hay rama para unir."; return; }
        if (st.head !== "main") { exp.textContent = "El merge trae la otra rama a la actual: primero git switch main."; return; }
        if (st.trabajo !== "limpio") { exp.textContent = "Primero commit de lo que estás editando: el merge necesita la carpeta limpia."; return; }
        var aMain = ancestros(st.ramas.main), aRama = ancestros(st.ramas[RAMA]);
        if (aMain[st.ramas[RAMA]]) { escribir("git merge " + RAMA, "Already up to date."); exp.textContent = "main ya tiene todo lo de la rama."; return; }
        var archivos = [];
        st.commits.forEach(function (c) { if (aRama[c.id] && !aMain[c.id]) { var item = G.rama.filter(function (r) { return r[0] === c.msg; })[0]; if (item) { item[1].forEach(function (f) { if (archivos.indexOf(f) === -1) { archivos.push(f); } }); } } });
        var largo = archivos.reduce(function (m, f) { return Math.max(m, f.length); }, 0), total = 0;
        var lista = archivos.map(function (f) {
          var n = 6 + (f.length * 7) % 41; total += n;
          return " " + f + new Array(largo - f.length + 2).join(" ") + "| " + (n < 10 ? " " : "") + n + " " + new Array(Math.min(n, 30) + 1).join("+");
        }).join("\n") + "\n " + archivos.length + " file" + (archivos.length > 1 ? "s" : "") + " changed, " + total + " insertions(+)";
        if (aRama[st.ramas.main]) {
          var antes = st.ramas.main;
          st.ramas.main = st.ramas[RAMA];
          escribir("git merge " + RAMA, "Updating " + antes + ".." + st.ramas.main + "\nFast-forward\n" + lista);
          exp.textContent = "Fast-forward: main no se había movido, así que alcanzó con adelantarla hasta el último commit de la rama. No se creó ningún commit nuevo.";
        } else {
          var m = { id: hash(), msg: "Merge branch '" + RAMA + "'", padres: [st.ramas.main, st.ramas[RAMA]], linea: 0, n: st.commits.length, merge: true };
          st.commits.push(m); st.ramas.main = m.id;
          escribir("git merge " + RAMA, "Merge made by the 'ort' strategy.\n" + lista);
          exp.textContent = "Las dos ramas habían avanzado: Git creó un commit de merge con dos padres. (Si hubieran tocado las mismas líneas, habría un conflicto para resolver a mano.)";
        }
        archivos.forEach(function (f) { if (st.conocidos.main.indexOf(f) === -1) { st.conocidos.main.push(f); } });
        pintar();
      },
      push: function () {
        var r = st.head;
        if (!st.ramas[r]) { escribir("git push -u origin " + r, "error: src refspec " + r + " does not match any\nerror: failed to push some refs to '" + G.url + "'"); exp.textContent = "No hay commits para subir: primero un commit."; return; }
        if (st.origen[r] === st.ramas[r]) { escribir("git push", "Everything up-to-date"); exp.textContent = "GitHub ya tiene todo lo de esta rama."; return; }
        if (!st.origen[r]) {
          var extra = r === RAMA ? "remote: \nremote: Create a pull request for '" + RAMA + "' on GitHub by visiting:\nremote:      https://github.com/Prof-NkoCussi/sistema-gestion-full/pull/new/" + RAMA + "\nremote: \n" : "";
          st.origen[r] = st.ramas[r];
          escribir("git push -u origin " + r, extra + "To " + G.url + "\n * [new branch]      " + r + " -> " + r + "\nbranch '" + r + "' set up to track 'origin/" + r + "'.");
          exp.textContent = "Primera vez: -u deja la rama local unida a origin/" + r + ". Desde ahora alcanza con git push.";
        } else {
          var antes = st.origen[r];
          st.origen[r] = st.ramas[r];
          escribir("git push", "To " + G.url + "\n   " + antes + ".." + st.ramas[r] + "  " + r + " -> " + r);
          exp.textContent = "Los commits nuevos llegaron a GitHub. origin/" + r + " quedó igual que " + r + ".";
        }
        pintar();
      },
      log: function () {
        if (!st.commits.length) { escribir("git log --oneline --graph --all", "fatal: your current branch 'main' does not have any commits yet", "mal"); return; }
        escribir("git log --oneline --graph --all", textoLog());
        exp.textContent = "La historia, del más nuevo al más viejo. Entre paréntesis, dónde están las ramas y lo último que se sabe de GitHub (origin/…). El dibujo de arriba es el mismo, de izquierda a derecha.";
      },
      reset: function () { nuevo(); }
    };
    function carpetas(nuevos, con) {
      /* git status muestra una carpeta nueva entera como «config/» */
      var out = [];
      nuevos.forEach(function (f) {
        var partes = f.split("/"), carpeta = partes.length > 1 ? partes[0] + "/" : null;
        var yaHay = carpeta && con.some(function (k) { return k.indexOf(carpeta) === 0; });
        var e = carpeta && !yaHay ? carpeta : f;
        if (out.indexOf(e) === -1) { out.push(e); }
      });
      return out;
    }
    function etiquetas(id) {
      var e = [];
      if (st.ramas.main === id) { e.push((st.head === "main" ? "HEAD -> " : "") + "main"); }
      if (st.ramas[RAMA] === id) { e.push((st.head === RAMA ? "HEAD -> " : "") + RAMA); }
      if (st.origen.main === id) { e.push("origin/main"); }
      if (st.origen[RAMA] === id) { e.push("origin/" + RAMA); }
      return e;
    }
    function lineas() {
      /* línea 0: los commits de la cadena de primeros padres de main; línea 1: el resto (la rama) */
      var cad = {}, id = st.ramas.main;
      while (id) { cad[id] = true; var c = porId(id); id = c && c.padres.length ? c.padres[0] : null; }
      st.commits.forEach(function (c) { c.l = cad[c.id] ? 0 : 1; });
    }
    function textoLog() {
      lineas();
      var linea = function (c, pre) { var e = etiquetas(c.id); return pre + c.id + (e.length ? " (" + e.join(", ") + ")" : "") + " " + c.msg; };
      var desc = function (a, b) { return b.n - a.n; };
      var rama = st.commits.filter(function (c) { return c.l === 1; }).sort(desc);
      var merges = st.commits.filter(function (c) { return c.merge; });
      if (!rama.length) { return st.commits.slice().sort(desc).map(function (c) { return linea(c, "* "); }).join("\n"); }
      var base = porId(rama[rama.length - 1].padres[0]);
      var main0 = st.commits.filter(function (c) { return c.l === 0; }).sort(desc);
      var nuevos = main0.filter(function (c) { return c.n > base.n; }), viejos = main0.filter(function (c) { return c.n <= base.n; });
      var out = [];
      if (merges.length === 1) {
        var m = merges[0];
        nuevos.filter(function (c) { return c.n > m.n; }).forEach(function (c) { out.push(linea(c, "* ")); });
        out.push(linea(m, "*   ")); out.push("|\\");
        rama.forEach(function (c) { out.push(linea(c, "| * ")); });
        nuevos.filter(function (c) { return c.n < m.n; }).forEach(function (c) { out.push(linea(c, "* | ")); });
        out.push("|/");
      } else if (!nuevos.length) {
        rama.forEach(function (c) { out.push(linea(c, "* ")); });
      } else {
        nuevos.filter(function (c) { return !c.merge; }).forEach(function (c) { out.push(linea(c, "* ")); });
        rama.forEach(function (c) { out.push(linea(c, "| * ")); });
        out.push("|/");
      }
      viejos.forEach(function (c) { out.push(linea(c, "* ")); });
      return out.join("\n");
    }
    function dibujar() {
      lineas();
      if (!st.commits.length) {
        grafo.innerHTML = '<svg viewBox="0 0 320 96" width="320" role="img" aria-label="Todavía no hay commits"><text class="g-vacio" x="12" y="52">Todavía no hay commits.</text></svg>';
        return;
      }
      /* Etiquetas: cada una en el primer nivel libre (sin pisar a otra); las de main arriba, las de la rama abajo */
      var X = 74, MARGEN = 96, ALTO = 15;
      var cajas = [], niveles = [[], []], maxNivel = [0, 0];
      function cx(c) { return MARGEN + c.n * X; }
      st.commits.forEach(function (c) {
        etiquetas(c.id).forEach(function (t) {
          var w = t.length * 6.7 + 10, x = cx(c) - w / 2, lv = 0;
          while ((niveles[c.l][lv] || []).some(function (o) { return x < o[1] + 4 && x + w > o[0] - 4; })) { lv += 1; }
          (niveles[c.l][lv] = niveles[c.l][lv] || []).push([x, x + w]);
          maxNivel[c.l] = Math.max(maxNivel[c.l], lv + 1);
          cajas.push({ t: t, x: x, w: w, l: c.l, lv: lv });
        });
      });
      var arriba = 8 + maxNivel[0] * ALTO, Y0 = arriba + 14, Y1 = Y0 + 54, alto = Y1 + 16 + maxNivel[1] * ALTO + 6;
      var hayRama = st.commits.some(function (c) { return c.l === 1; });
      if (!hayRama) { alto = Y0 + 32; }
      var ancho = MARGEN * 2 + (st.commits.length - 1) * X;
      var p = [];
      function pos(c) { return [cx(c), c.l === 0 ? Y0 : Y1]; }
      st.commits.forEach(function (c) {
        c.padres.forEach(function (pid) {
          var a = pos(porId(pid)), b = pos(c);
          var cls = c.l === 1 || porId(pid).l === 1 ? "g-linea g-linea--rama" : "g-linea";
          p.push(a[1] === b[1] ? '<path class="' + cls + '" d="M' + a[0] + " " + a[1] + "H" + b[0] + '"/>' :
            '<path class="' + cls + '" d="M' + a[0] + " " + a[1] + "C" + (a[0] + X / 2) + " " + a[1] + " " + (b[0] - X / 2) + " " + b[1] + " " + b[0] + " " + b[1] + '"/>');
        });
      });
      st.commits.forEach(function (c) {
        var q = pos(c);
        p.push('<circle class="g-nodo' + (c.l === 1 ? " g-nodo--rama" : "") + (c.merge ? " g-nodo--merge" : "") + '" cx="' + q[0] + '" cy="' + q[1] + '" r="9"><title>' + esc(c.id + " " + c.msg) + "</title></circle>");
        /* el número del commit, entre las dos líneas */
        p.push('<text x="' + q[0] + '" y="' + (c.l === 0 ? q[1] + 23 : q[1] - 15) + '" text-anchor="middle">' + c.id + "</text>");
      });
      cajas.forEach(function (k) {
        var y = k.l === 0 ? arriba - (k.lv + 1) * ALTO + 2 : Y1 + 14 + k.lv * ALTO;
        var cls = /^origin/.test(k.t) ? "g-etq g-etq--origen" : (k.t.indexOf(RAMA) !== -1 ? "g-etq g-etq--rama" : "g-etq");
        p.push('<g class="' + cls + '"><rect x="' + k.x.toFixed(1) + '" y="' + y + '" width="' + k.w.toFixed(1) + '" height="13" rx="3"/><text x="' + (k.x + k.w / 2).toFixed(1) + '" y="' + (y + 10) + '" text-anchor="middle">' + esc(k.t) + "</text></g>");
      });
      grafo.innerHTML = '<svg viewBox="0 0 ' + ancho + " " + alto + '" width="' + ancho + '" height="' + alto + '" role="img" aria-label="Gráfico de commits: ' + st.commits.length + ' commits">' + p.join("") + "</svg>";
      grafo.scrollLeft = grafo.scrollWidth;
    }
    function pintar() {
      var t = st.trabajo === "limpio" ? "limpia" : (st.trabajo === "cambios" ? "con cambios sin preparar" : "con cambios preparados");
      estado.innerHTML = "<span>Rama: <b>" + esc(st.head) + "</b></span><span>Carpeta: <b>" + t + "</b></span><span>Sin subir: <b>" + adelante(st.head) + "</b> commit(s)</span>";
      bRama.textContent = st.head === "main" ? (st.ramas[RAMA] ? "git switch " + RAMA : "git switch -c " + RAMA) : "git switch main";
      dibujar();
    }
    $$("[data-git]", raiz).forEach(function (b) { b.addEventListener("click", function () { CMD[b.getAttribute("data-git")](); }); });
    nuevo();
  });

  /* ========================================================
     8. Desafío: ¿qué pasa?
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
        ops.innerHTML = ""; res.hidden = true; sig.hidden = false; sig.textContent = "↺ Empezar de nuevo";
        return;
      }
      var q = preguntas[i];
      cuenta.textContent = "Fragmento " + (i + 1) + " de " + preguntas.length + " · " + bien + " bien";
      codigo.innerHTML = q.h;
      preg.textContent = q.q;
      ops.innerHTML = "";
      q.op.forEach(function (texto, n) {
        var b = document.createElement("button");
        b.type = "button"; b.className = "boton boton--claro"; b.textContent = texto;
        b.addEventListener("click", function () { responder(n); });
        ops.appendChild(b);
      });
      res.hidden = true; sig.hidden = true;
    }
    function responder(n) {
      var q = preguntas[i];
      $$("button", ops).forEach(function (b, k) {
        b.disabled = true;
        if (k === q.ok) { b.classList.add("d6--ok"); } else if (k === n) { b.classList.add("d6--mal"); }
      });
      if (n === q.ok) { bien += 1; }
      res.className = "quiz__res " + (n === q.ok ? "quiz__res--ok" : "quiz__res--mal");
      res.innerHTML = "<strong>" + (n === q.ok ? "¡Bien! " : "No: " + esc(q.op[q.ok]) + ". ") + "</strong>" + esc(q.x);
      res.hidden = false; sig.hidden = false;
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
