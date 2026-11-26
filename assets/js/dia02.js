/* ==========================================================
   Sistema de Legajos — dia02.js
   Simuladores del Día 2 (SQL desde cero):
   1. Diagrama de la base gestion                 [data-er]
   2. ¿Dónde se escribe? bash, MySQL, etc.      [data-donde]
   3. Armá tu SELECT                            [data-armar-sim]
   4. JOIN visual: INNER y LEFT                 [data-join]
   5. Listado de orden de mérito                [data-merito]
   6. Transacción: con red y sin red            [data-tx-sim]
   7. Consola de repaso (bash + MySQL)          [data-consola]
   Todo es una simulación: nada sale del navegador.
   ========================================================== */
(function () {
  "use strict";

  function $(sel, raiz) { return (raiz || document).querySelector(sel); }
  function $$(sel, raiz) { return Array.prototype.slice.call((raiz || document).querySelectorAll(sel)); }
  function esc(t) { return String(t).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;"); }
  function copiar(o) { return JSON.parse(JSON.stringify(o)); }
  /* Comparación como la collation utf8mb4_0900_ai_ci: sin tildes ni mayúsculas */
  function norm(t) { return String(t).normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase(); }
  function porApellido(a, b) { return a.localeCompare(b, "es", { sensitivity: "base" }); }

  /* ========================================================
     Datos de la base gestion, como quedaron al final del día
     ======================================================== */
  var BASE = {
    docentes: [
      { id: 1, dni: "28456123", apellido: "Gómez", nombre: "Laura", email: "lgomez@mail.com", telefono: "2901 451234" },
      { id: 2, dni: "31987654", apellido: "Fernández", nombre: "Martín", email: "mfernandez@mail.com", telefono: "2901 462345" },
      { id: 3, dni: "35123789", apellido: "Ríos", nombre: "Carolina", email: "crios@mail.com", telefono: "2901 473456" },
      { id: 4, dni: "27654321", apellido: "Paz", nombre: "Diego", email: null, telefono: "2901 484567" },
      { id: 5, dni: "38765432", apellido: "Medina", nombre: "Sofía", email: "smedina@mail.com", telefono: null },
      { id: 6, dni: "33221100", apellido: "Benítez", nombre: "Damián", email: "dbenitez@mail.com", telefono: "2901 495678" },
      { id: 7, dni: "40112233", apellido: "Sosa", nombre: "Valentina", email: "vsosa@mail.com", telefono: "2901 406789" },
      { id: 8, dni: "29887766", apellido: "Luna", nombre: "Ricardo", email: "rluna@mail.com", telefono: "2901 417890" }
    ],
    titulos: [
      { id: 1, nombre: "Profesor/a de Educación Secundaria en Informática", tipo: "docente" },
      { id: 2, nombre: "Profesor/a de Matemática", tipo: "docente" },
      { id: 3, nombre: "Ingeniero/a en Sistemas de Información", tipo: "habilitante" },
      { id: 4, nombre: "Analista de Sistemas", tipo: "habilitante" },
      { id: 5, nombre: "Técnico/a Superior en Desarrollo de Software", tipo: "habilitante" },
      { id: 6, nombre: "Técnico/a en Computación (nivel secundario)", tipo: "supletorio" }
    ],
    docente_titulo: [
      { docente_id: 1, titulo_id: 1, fecha_egreso: "2008-12-15" }, { docente_id: 1, titulo_id: 4, fecha_egreso: "2005-07-20" },
      { docente_id: 2, titulo_id: 3, fecha_egreso: "2012-03-10" }, { docente_id: 3, titulo_id: 5, fecha_egreso: "2016-12-01" },
      { docente_id: 4, titulo_id: 2, fecha_egreso: "2003-11-28" }, { docente_id: 4, titulo_id: 6, fecha_egreso: "1997-12-10" },
      { docente_id: 5, titulo_id: 6, fecha_egreso: "2014-12-12" }, { docente_id: 6, titulo_id: 1, fecha_egreso: "2011-12-09" },
      { docente_id: 7, titulo_id: 5, fecha_egreso: "2021-07-15" }, { docente_id: 8, titulo_id: 4, fecha_egreso: "2000-06-30" }
    ],
    inscripciones: [
      { id: 1, docente_id: 1, cargo_materia: "Redes I", anio: 2027, puntaje: 48.5 },
      { id: 2, docente_id: 1, cargo_materia: "Base de Datos", anio: 2027, puntaje: 48.5 },
      { id: 3, docente_id: 2, cargo_materia: "Redes I", anio: 2027, puntaje: 31.75 },
      { id: 4, docente_id: 2, cargo_materia: "Software II", anio: 2027, puntaje: 31.75 },
      { id: 5, docente_id: 3, cargo_materia: "Software II", anio: 2027, puntaje: 24.4 },
      { id: 6, docente_id: 3, cargo_materia: "Redes I", anio: 2027, puntaje: 22.4 },
      { id: 7, docente_id: 4, cargo_materia: "Base de Datos", anio: 2027, puntaje: 12 },
      { id: 8, docente_id: 5, cargo_materia: "Redes I", anio: 2027, puntaje: 9.25 },
      { id: 9, docente_id: 6, cargo_materia: "Software II", anio: 2027, puntaje: 41.1 },
      { id: 10, docente_id: 6, cargo_materia: "Base de Datos", anio: 2027, puntaje: 41.1 },
      { id: 11, docente_id: 6, cargo_materia: "Programación I", anio: 2027, puntaje: 41.1 },
      { id: 12, docente_id: 8, cargo_materia: "Programación I", anio: 2027, puntaje: 35.6 },
      { id: 13, docente_id: 8, cargo_materia: "Redes I", anio: 2027, puntaje: 31.75 }
    ],
    usuarios: [
      { id: 1, usuario: "admin", password_hash: "$2y$12$Qm4vX0eJx8Rk1uYH0Zt9uO3c7hN5bW2sDfLpTqA6yGiEoVnKrMjS", rol: "admin", creado_en: "2026-11-22 02:20:10" }
    ],
    sig: { docentes: 11, inscripciones: 15, titulos: 7, usuarios: 2 }
  };

  var COLUMNAS = {
    docentes: ["id", "dni", "apellido", "nombre", "email", "telefono"],
    titulos: ["id", "nombre", "tipo"],
    docente_titulo: ["docente_id", "titulo_id", "fecha_egreso"],
    inscripciones: ["id", "docente_id", "cargo_materia", "anio", "puntaje"],
    usuarios: ["id", "usuario", "password_hash", "rol", "creado_en"]
  };
  var NUMERICAS = { id: 1, docente_id: 1, titulo_id: 1, anio: 1, puntaje: 1, cant: 1, inscriptos: 1, maximo: 1, minimo: 1, promedio: 1, total: 1, orden: 1, puesto: 1 };
  var CON_DECIMALES = { puntaje: 1, maximo: 1, minimo: 1, promedio: 1, total: 1 };

  function nombreDocente(datos, id) {
    var d = datos.docentes.filter(function (x) { return x.id === id; })[0];
    return d || { apellido: "?", nombre: "?", dni: "?" };
  }
  function valorTexto(col, v) {
    if (v === null || v === undefined) { return "NULL"; }
    if (CON_DECIMALES[col] && typeof v === "number") { return v.toFixed(2); }
    return String(v);
  }

  /* Tabla al estilo del cliente mysql: +----+ | x | */
  function tablaAscii(cols, filas, nums) {
    if (!filas.length) { return "Empty set (0,00 sec)"; }
    nums = nums || {};
    var txt = filas.map(function (f) { return f.map(function (v, i) { return valorTexto(cols[i], v); }); });
    var anchos = cols.map(function (c, i) {
      return Math.max.apply(null, [c.length].concat(txt.map(function (f) { return f[i].length; })));
    });
    function linea(f, cab) {
      return "| " + f.map(function (v, i) {
        var der = !cab && (nums[cols[i]] || NUMERICAS[cols[i]]) && v !== "NULL";
        var relleno = new Array(anchos[i] - v.length + 1).join(" ");
        return der ? relleno + v : v + relleno;
      }).join(" | ") + " |";
    }
    var sep = "+" + anchos.map(function (a) { return new Array(a + 3).join("-"); }).join("+") + "+";
    var n = filas.length;
    return [sep, linea(cols, true), sep].concat(txt.map(function (f) { return linea(f); })).concat([sep, n + (n === 1 ? " row" : " rows") + " in set (0,00 sec)"]).join("\n");
  }

  /* Orden de mérito de una materia: con ROW_NUMBER o con RANK */
  function merito(datos, materia, fn, anio) {
    var filas = datos.inscripciones.filter(function (i) {
      return norm(i.cargo_materia) === norm(materia) && (!anio || i.anio === anio);
    }).map(function (i) {
      var d = nombreDocente(datos, i.docente_id);
      return { i: i, d: d };
    });
    filas.sort(function (a, b) {
      return (b.i.puntaje - a.i.puntaje) || porApellido(a.d.apellido, b.d.apellido) || porApellido(a.d.nombre, b.d.nombre);
    });
    var puesto = 0;
    filas.forEach(function (f, k) {
      if (fn === "rank") { if (k === 0 || f.i.puntaje !== filas[k - 1].i.puntaje) { puesto = k + 1; } f.n = puesto; }
      else { f.n = k + 1; }
    });
    return filas;
  }

  /* ========================================================
     1. Diagrama de la base gestion
     ======================================================== */
  var ER = {
    docentes: { rel: ["inscripciones", "docente_titulo"], t: "Es la tabla <b>padre</b>: cada docente está una sola vez, con su DNI único. De ella cuelgan <code>inscripciones</code> y <code>docente_titulo</code> (uno a muchos)." },
    inscripciones: { rel: ["docentes"], t: "Cada fila es un docente anotado en un cargo o materia, en un año, con su puntaje. <code>docente_id</code> es FK a <code>docentes</code>: no se puede inscribir a alguien que no existe. Es la tabla del <b>orden de mérito</b>." },
    docente_titulo: { rel: ["docentes", "titulos"], t: "Tabla <b>intermedia</b>: resuelve el muchos a muchos entre docentes y títulos. Su PK es <b>compuesta</b> (<code>docente_id</code> + <code>titulo_id</code>) y las dos columnas son FK." },
    titulos: { rel: ["docente_titulo"], t: "El catálogo de títulos, cada uno con su tipo: docente, habilitante o supletorio. Llega a los docentes a través de <code>docente_titulo</code>." },
    usuarios: { rel: [], t: "Los usuarios del sistema (admin u operador), para el login del Día 5. <b>No se relaciona</b> con las demás. Guarda el hash, nunca la contraseña." }
  };

  $$("[data-er]").forEach(function (raiz) {
    var info = $(".er__info", raiz);
    var botones = $$("[data-er-tabla]", raiz);
    var cajas = $$("[data-er-caja]", raiz);
    function elegir(nombre) {
      var datos = ER[nombre];
      botones.forEach(function (b) { b.setAttribute("aria-pressed", b.getAttribute("data-er-tabla") === nombre ? "true" : "false"); });
      cajas.forEach(function (c) {
        var n = c.getAttribute("data-er-caja");
        c.classList.toggle("er--activo", n === nombre);
        c.classList.toggle("er--rel", datos.rel.indexOf(n) > -1);
        c.classList.toggle("er--apagado", n !== nombre && datos.rel.indexOf(n) === -1);
      });
      $$("[data-er-fk]", raiz).forEach(function (li) {
        var caja = li.closest("[data-er-caja]").getAttribute("data-er-caja");
        var destino = li.getAttribute("data-er-fk");
        li.classList.toggle("er--fk-on", (caja === nombre && datos.rel.indexOf(destino) > -1) || destino === nombre);
      });
      info.innerHTML = "<b>" + nombre + "</b> " + datos.t;
    }
    botones.forEach(function (b) { b.addEventListener("click", function () { elegir(b.getAttribute("data-er-tabla")); }); });
    cajas.forEach(function (c) {
      c.addEventListener("click", function () { elegir(c.getAttribute("data-er-caja")); });
    });
  });

  /* ========================================================
     2. ¿Dónde se escribe?
     ======================================================== */
  var LUGARES = { ps: "PowerShell (Windows)", bash: "bash, en el servidor", mysql: "adentro de MySQL", vbox: "la ventana de VirtualBox" };
  var CARTAS = [
    { c: "ssh nkocussi@192.168.1.29", r: "ps", e: "Es el <b>cliente SSH de Windows</b>: con esto entrás al servidor. Una vez adentro, el prompt cambia a <code>nkocussi@gestion-srv:~$</code>." },
    { c: "ipconfig", r: "ps", e: "Es de <b>Windows</b>: muestra la IP de tu PC. En el servidor Linux el equivalente es <code>ip a</code>." },
    { c: "sudo mysql gestion", r: "bash", e: "Es un comando de <b>Linux</b>: <code>sudo</code> (como administrador) abre el cliente <code>mysql</code> parado en la base <code>gestion</code>." },
    { c: "sudo mysqldump gestion > ~/gestion_dia2.sql", r: "bash", e: "<code>mysqldump</code> es un <b>programa de Linux</b> que vuelca la base a un archivo. Adentro de MySQL no existe." },
    { c: "chmod 600 ~/gestion_dia2.sql", r: "bash", e: "Cambia los <b>permisos de un archivo</b> de Linux: solo el dueño lo lee y lo escribe." },
    { c: "grep -o \"48.50\" ~/gestion_dia2.sql | wc -l", r: "bash", e: "Busca texto <b>dentro de un archivo</b> y cuenta las apariciones: así verificaste el backup." },
    { c: "sudo timedatectl set-timezone America/Argentina/Ushuaia", r: "bash", e: "Configura <b>el sistema operativo</b>: la zona horaria del servidor." },
    { c: "SELECT * FROM docentes;", r: "mysql", e: "Es <b>SQL</b>: va en <code>mysql&gt;</code> y termina en <code>;</code>. En bash daría <code>SELECT: command not found</code>." },
    { c: "START TRANSACTION;", r: "mysql", e: "Es <b>SQL</b>: abre la red de seguridad. Fijate que responda <code>Query OK</code> antes de seguir." },
    { c: "GRANT SELECT, INSERT, UPDATE, DELETE ON gestion.* TO 'app_gestion'@'localhost';", r: "mysql", e: "Es <b>SQL</b>: los permisos de MySQL se dan adentro de MySQL, como root." },
    { c: "ROW_NUMBER() OVER (ORDER BY puntaje DESC)", r: "mysql", e: "Es <b>una parte de un SELECT</b>, no un comando suelto. En bash da <code>command not found</code>; sola en MySQL deja el <code>-&gt;</code> esperando." },
    { c: "\\c", r: "mysql", e: "Es del <b>cliente mysql</b>: cancela la sentencia a medias cuando ves <code>-&gt;</code>." },
    { c: "EXIT;", r: "mysql", e: "Se escribe <b>en MySQL</b> para salir y volver a bash. MySQL responde <code>Bye</code>." },
    { c: "Tomar instantánea “BD-gestion-dia2”", r: "vbox", e: "Es un <b>menú de VirtualBox</b> (Máquina → Tomar instantánea). En bash daría <code>BD-gestion-dia2: command not found</code>." }
  ];

  $$("[data-donde]").forEach(function (raiz) {
    var cuenta = $(".donde__cuenta", raiz), cmd = $(".donde__cmd", raiz), res = $(".donde__res", raiz);
    var sig = $("[data-donde-sig]", raiz), ops = $$("[data-donde-op]", raiz);
    var mazo = [], pos = 0, aciertos = 0;
    function mezclar() {
      mazo = CARTAS.slice();
      for (var i = mazo.length - 1; i > 0; i -= 1) { var j = Math.floor(Math.random() * (i + 1)); var t = mazo[i]; mazo[i] = mazo[j]; mazo[j] = t; }
      pos = 0; aciertos = 0;
    }
    function mostrar() {
      var c = mazo[pos];
      cuenta.textContent = "Comando " + (pos + 1) + " de " + mazo.length + " · aciertos: " + aciertos;
      cmd.textContent = c.c;
      res.hidden = true; sig.hidden = true;
      ops.forEach(function (b) { b.disabled = false; b.classList.remove("donde--ok", "donde--mal"); });
    }
    ops.forEach(function (b) {
      b.addEventListener("click", function () {
        var c = mazo[pos], elegido = b.getAttribute("data-donde-op"), bien = elegido === c.r;
        if (bien) { aciertos += 1; }
        ops.forEach(function (o) {
          o.disabled = true;
          if (o.getAttribute("data-donde-op") === c.r) { o.classList.add("donde--ok"); }
          else if (o === b) { o.classList.add("donde--mal"); }
        });
        res.hidden = false;
        res.className = "donde__res " + (bien ? "red-res red-res--ok" : "red-res red-res--mal");
        res.innerHTML = (bien ? "<strong>✅ ¡Sí!</strong> " : "<strong>❌ No:</strong> va en " + LUGARES[c.r] + ". ") + c.e;
        cuenta.textContent = "Comando " + (pos + 1) + " de " + mazo.length + " · aciertos: " + aciertos;
        sig.hidden = false;
        sig.textContent = pos === mazo.length - 1 ? "Ver resultado" : "Siguiente ▶";
        sig.focus();
      });
    });
    sig.addEventListener("click", function () {
      if (sig.textContent === "↺ Otra vez") { mezclar(); mostrar(); return; }
      if (pos === mazo.length - 1) {
        cmd.textContent = aciertos + " de " + mazo.length;
        cuenta.textContent = "Resultado final";
        res.className = "donde__res red-res " + (aciertos >= 12 ? "red-res--ok" : "red-res--mal");
        res.innerHTML = aciertos >= 12 ? "<strong>¡Muy bien!</strong> Ya sabés dónde va cada cosa." : "<strong>Repasá la tabla de arriba</strong> y probá otra vez: lo importante es mirar el prompt.";
        ops.forEach(function (o) { o.disabled = true; o.classList.remove("donde--ok", "donde--mal"); });
        sig.textContent = "↺ Otra vez";
        return;
      }
      pos += 1; mostrar();
    });
    mezclar(); mostrar();
  });

  /* ========================================================
     3. Armá tu SELECT
     ======================================================== */
  $$("[data-armar-sim]").forEach(function (raiz) {
    var sel = {};
    $$("select[data-armar]", raiz).forEach(function (s) { sel[s.getAttribute("data-armar")] = s; });
    var sqlBox = $(".armar__sql", raiz), resBox = $(".armar__res", raiz);
    function dibujar() {
      var materia = sel.materia.value, min = sel.min.value, orden = sel.orden.value, limite = sel.limite.value;
      var donde = [];
      if (materia) { donde.push("cargo_materia = '" + materia + "'"); }
      if (min) { donde.push("puntaje >= " + min); }
      var ord = { pd: "puntaje DESC", pa: "puntaje ASC", id: "id" }[orden];
      var sql = "SELECT id, docente_id, cargo_materia, puntaje\nFROM inscripciones" +
        (donde.length ? "\nWHERE " + donde.join("\n  AND ") : "") +
        "\nORDER BY " + ord + (limite ? "\nLIMIT " + limite : "") + ";";
      var filas = BASE.inscripciones.filter(function (i) {
        return (!materia || i.cargo_materia === materia) && (!min || i.puntaje >= Number(min));
      });
      filas.sort(function (a, b) {
        if (orden === "pd") { return (b.puntaje - a.puntaje) || (a.id - b.id); }
        if (orden === "pa") { return (a.puntaje - b.puntaje) || (a.id - b.id); }
        return a.id - b.id;
      });
      if (limite) { filas = filas.slice(0, Number(limite)); }
      sqlBox.textContent = sql;
      resBox.textContent = tablaAscii(["id", "docente_id", "cargo_materia", "puntaje"], filas.map(function (i) { return [i.id, i.docente_id, i.cargo_materia, i.puntaje]; }));
    }
    Object.keys(sel).forEach(function (k) { sel[k].addEventListener("change", dibujar); });
    dibujar();
  });

  /* ========================================================
     4. JOIN visual
     ======================================================== */
  var JOIN_EXP = {
    inner: "<b>INNER JOIN</b> une cada inscripción con su docente. Sosa no tiene ninguna inscripción, así que <b>no aparece</b>: 13 filas.",
    left: "<b>LEFT JOIN</b> parte de <b>todos los docentes</b> (la izquierda). Sosa aparece igual, con <code>NULL</code> en las columnas de inscripciones: 14 filas.",
    nulos: "<b>LEFT JOIN + WHERE i.id IS NULL</b> se queda solo con los docentes que no tienen pareja: <b>Sosa</b>. Así se buscan los que no se inscribieron."
  };

  $$("[data-join]").forEach(function (raiz) {
    var izq = $("[data-join-izq]", raiz), der = $("[data-join-der]", raiz);
    var exp = $(".join__exp", raiz), tabla = $(".join__res", raiz);
    var botones = $$("[data-join-modo]", raiz);
    var modo = "inner", marcado = null;
    var conInsc = {};
    BASE.inscripciones.forEach(function (i) { conInsc[i.docente_id] = true; });

    izq.innerHTML = BASE.docentes.map(function (d) {
      return '<li data-d="' + d.id + '"' + (conInsc[d.id] ? "" : ' class="join--sola"') + '><button type="button" aria-pressed="false"><span class="join__k">id ' + d.id + "</span> " + esc(d.apellido) + "</button></li>";
    }).join("");
    der.innerHTML = BASE.inscripciones.map(function (i) {
      return '<li data-d="' + i.docente_id + '"><span class="join__k">docente_id ' + i.docente_id + "</span> " + esc(i.cargo_materia) + "</li>";
    }).join("");

    function dibujar() {
      botones.forEach(function (b) { b.setAttribute("aria-pressed", b.getAttribute("data-join-modo") === modo ? "true" : "false"); });
      raiz.setAttribute("data-modo", modo);
      var filas = [];
      BASE.docentes.slice().sort(function (a, b) { return porApellido(a.apellido, b.apellido); }).forEach(function (d) {
        var suyas = BASE.inscripciones.filter(function (i) { return i.docente_id === d.id; })
          .sort(function (a, b) { return porApellido(a.cargo_materia, b.cargo_materia); });
        if (suyas.length && modo !== "nulos") { suyas.forEach(function (i) { filas.push({ d: d, i: i }); }); }
        if (!suyas.length && modo !== "inner") { filas.push({ d: d, i: null }); }
      });
      tabla.querySelector("caption").textContent = { inner: "Resultado del INNER JOIN", left: "Resultado del LEFT JOIN", nulos: "Resultado: docentes sin inscripción" }[modo] + " · " + filas.length + (filas.length === 1 ? " fila" : " filas");
      tabla.querySelector("tbody").innerHTML = filas.map(function (f) {
        var clases = [];
        if (!f.i) { clases.push("join--nula"); }
        if (marcado && f.d.id === marcado) { clases.push("join--marcada"); }
        return "<tr" + (clases.length ? ' class="' + clases.join(" ") + '"' : "") + "><td>" + esc(f.d.apellido) + "</td><td>" + (f.i ? esc(f.i.cargo_materia) : "<em>NULL</em>") + "</td><td>" + (f.i ? f.i.puntaje.toFixed(2) : "<em>NULL</em>") + "</td></tr>";
      }).join("");
      $$("li", izq).forEach(function (li) {
        var on = marcado === Number(li.getAttribute("data-d"));
        li.classList.toggle("join--marcada", on);
        li.querySelector("button").setAttribute("aria-pressed", on ? "true" : "false");
      });
      $$("li", der).forEach(function (li) { li.classList.toggle("join--marcada", marcado === Number(li.getAttribute("data-d"))); });
      var extra = "";
      if (marcado) {
        var d = nombreDocente(BASE, marcado), n = BASE.inscripciones.filter(function (i) { return i.docente_id === marcado; }).length;
        extra = " · <b>" + esc(d.apellido) + "</b>: " + (n ? n + (n === 1 ? " inscripción, " : " inscripciones, ") + "las marcadas a la derecha." : "ninguna inscripción con <code>docente_id = 7</code>.");
      }
      exp.innerHTML = JOIN_EXP[modo] + extra + (marcado ? "" : " <span class=\"join__tip\">Tocá un docente para ver sus parejas.</span>");
    }
    botones.forEach(function (b) { b.addEventListener("click", function () { modo = b.getAttribute("data-join-modo"); dibujar(); }); });
    $$("button", izq).forEach(function (b) {
      b.addEventListener("click", function () {
        var id = Number(b.parentNode.getAttribute("data-d"));
        marcado = marcado === id ? null : id; dibujar();
      });
    });
    dibujar();
  });

  /* ========================================================
     5. Listado de orden de mérito
     ======================================================== */
  $$("[data-merito]").forEach(function (raiz) {
    var materia = $("[data-merito-materia]", raiz), botones = $$("[data-merito-fn]", raiz);
    var tabla = $(".merito__tabla", raiz), exp = $(".merito__exp", raiz);
    var fn = "row";
    function dibujar() {
      botones.forEach(function (b) { b.setAttribute("aria-pressed", b.getAttribute("data-merito-fn") === fn ? "true" : "false"); });
      var filas = merito(BASE, materia.value, fn === "rank" ? "rank" : "row", 2027);
      var empate = filas.some(function (f, k) { return k > 0 && f.i.puntaje === filas[k - 1].i.puntaje; });
      tabla.querySelector("caption").textContent = materia.value + " · 2027 · " + (fn === "rank" ? "RANK()" : "ROW_NUMBER()");
      tabla.querySelector("tbody").innerHTML = filas.map(function (f, k) {
        var emp = (k > 0 && f.i.puntaje === filas[k - 1].i.puntaje) || (k < filas.length - 1 && f.i.puntaje === filas[k + 1].i.puntaje);
        return "<tr" + (emp ? ' class="clave"' : "") + "><td><strong>" + f.n + "</strong></td><td>" + esc(f.d.apellido + ", " + f.d.nombre) + "</td><td>" + f.d.dni + "</td><td>" + f.i.puntaje.toFixed(2) + "</td></tr>";
      }).join("");
      if (!empate) { exp.innerHTML = "En " + esc(materia.value) + " <b>no hay empates</b>: ROW_NUMBER y RANK dan lo mismo."; }
      else if (fn === "rank") { exp.innerHTML = "<b>RANK</b>: los empatados comparten el puesto (2 y 2) y el siguiente salta al 4."; }
      else { exp.innerHTML = "<b>ROW_NUMBER</b>: nunca repite. Fernández y Luna empatan en 31,75; queda primero Fernández por el desempate del <code>ORDER BY</code> (apellido)."; }
    }
    materia.addEventListener("change", dibujar);
    botones.forEach(function (b) { b.addEventListener("click", function () { fn = b.getAttribute("data-merito-fn"); dibujar(); }); });
    dibujar();
  });

  /* ========================================================
     6. Transacción: con red y sin red
     ======================================================== */
  $$("[data-tx-sim]").forEach(function (raiz) {
    var ORIGINAL = [["Gómez", 48.5], ["Fernández", 31.75], ["Luna", 31.75], ["Ríos", 22.4]];
    var estado = $(".tx__estado", raiz), cuerpo = $(".tx__tabla tbody", raiz), log = $(".tx__log", raiz);
    var botonesModo = $$("[data-tx-modo]", raiz);
    var st;
    function reiniciar() {
      st = { modo: st ? st.modo : "bien", tx: false, vista: ORIGINAL.map(function (f) { return f[1]; }), disco: ORIGINAL.map(function (f) { return f[1]; }) };
      log.textContent = "";
    }
    function escribir(cmd, resp) { log.innerHTML += '<span class="t-u">mysql&gt;</span> <span class="t-cmd">' + esc(cmd) + "</span>\n" + resp + "\n"; log.scrollTop = log.scrollHeight; }
    function dibujar() {
      botonesModo.forEach(function (b) { b.setAttribute("aria-pressed", b.getAttribute("data-tx-modo") === st.modo ? "true" : "false"); });
      estado.className = "tx__estado " + (st.tx ? "tx__estado--abierta" : "");
      estado.innerHTML = st.tx ? "<b>Transacción abierta</b> Los cambios quedan en borrador hasta <code>COMMIT</code> o <code>ROLLBACK</code>." : "<b>Autocommit</b> Cada sentencia se guarda en disco apenas termina.";
      cuerpo.innerHTML = ORIGINAL.map(function (f, k) {
        var pendiente = st.vista[k] !== st.disco[k];
        return "<tr" + (pendiente ? ' class="tx--pendiente"' : (st.disco[k] === 0 ? ' class="tx--roto"' : "")) + "><th scope=\"row\">" + f[0] + "</th><td>" + st.vista[k].toFixed(2) + "</td><td>" + st.disco[k].toFixed(2) + (pendiente ? " <small>(pendiente)</small>" : "") + "</td></tr>";
      }).join("");
    }
    $$("[data-tx]", raiz).forEach(function (b) {
      b.addEventListener("click", function () {
        var a = b.getAttribute("data-tx");
        if (a === "reset") { reiniciar(); }
        if (a === "start") {
          if (st.modo === "mal") {
            log.innerHTML += '<span class="t-u">mysql&gt;</span> <span class="t-cmd">UPDATE</span>\n    -&gt; <span class="t-cmd">START TRANSACTION;</span>\n<span class="t-mal">ERROR 1064 (42000): You have an error in your SQL syntax; … near \'\' at line 2</span>\n<span class="t-com">  ← quedaba un UPDATE en el prompt: la transacción NO se abrió</span>\n';
          } else { st.tx = true; escribir("START TRANSACTION;", "Query OK, 0 rows affected (0,00 sec)"); }
        }
        if (a === "update") {
          st.vista = st.vista.map(function () { return 0; });
          if (!st.tx) { st.disco = st.vista.slice(); }
          escribir("UPDATE inscripciones SET puntaje = 0;", "Query OK, 4 rows affected (0,01 sec)\nRows matched: 4  Changed: 4  Warnings: 0" + (st.tx ? '\n<span class="t-com">  ← en borrador: todavía no está en disco</span>' : '\n<span class="t-mal">  ← sin transacción: ya quedó guardado</span>'));
        }
        if (a === "rollback") {
          if (st.tx) { st.vista = st.disco.slice(); st.tx = false; escribir("ROLLBACK;", 'Query OK, 0 rows affected (0,00 sec)\n<span class="t-ok">  ← se deshizo: volvieron los puntajes</span>'); }
          else { escribir("ROLLBACK;", 'Query OK, 0 rows affected (0,00 sec)\n<span class="t-com">  ← no había transacción abierta: no deshizo nada, y no avisa</span>'); }
        }
        if (a === "commit") {
          if (st.tx) { st.disco = st.vista.slice(); st.tx = false; escribir("COMMIT;", 'Query OK, 0 rows affected (0,01 sec)\n<span class="t-com">  ← ahora sí, guardado en disco</span>'); }
          else { escribir("COMMIT;", 'Query OK, 0 rows affected (0,00 sec)\n<span class="t-com">  ← sin transacción, no hay nada pendiente</span>'); }
        }
        dibujar();
      });
    });
    botonesModo.forEach(function (b) {
      b.addEventListener("click", function () { st.modo = b.getAttribute("data-tx-modo"); reiniciar(); dibujar(); });
    });
    reiniciar(); dibujar();
  });

  /* ========================================================
     7. Consola de repaso: bash + MySQL con la base gestion
     ======================================================== */
  var PROMPT = '<span class="t-u">nkocussi@gestion-srv</span>:<span class="t-r">~</span>$ ';
  var BANNER = "Welcome to the MySQL monitor.  Commands end with ; or \\g.\nYour MySQL connection id is 21\nServer version: 8.4.13-0ubuntu0.26.04.2 (Ubuntu)\n\nType 'help;' or '\\h' for help. Type '\\c' to clear the current input statement.";
  var PALABRAS_SQL = /^(select|insert|update|delete|create|show|use|grant|start|rollback|commit|row_number|rank|describe|desc|drop|set|from|where|join|begin)\b/i;
  var COMANDOS_BASH = /^(sudo|ls|cd|chmod|chown|mysqldump|grep|nano|cat|clear|timedatectl|date|whoami|hostname|php|systemctl|apt|ping|ssh)\b/i;
  var CLAVES_SQL = ["select", "insert", "update", "delete", "create", "show", "use", "grant", "start", "rollback", "commit", "describe", "desc", "drop", "set", "begin", "exit", "quit", "help"];

  var AYUDA_BASH = [
    "<b>En bash</b> (prompt <span class=\"t-u\">nkocussi@gestion-srv:~$</span>) esta consola entiende:",
    "  sudo mysql · sudo mysql gestion · sudo mysql --safe-updates gestion · mysql -u app_gestion -p gestion",
    "  sudo mysqldump gestion > ~/gestion_dia2.sql · ls -lh ~/gestion_dia2.sql · chmod 600 ~/gestion_dia2.sql",
    "  grep -o \"48.50\" ~/gestion_dia2.sql | wc -l · grep -c \"INSERT INTO\" ~/gestion_dia2.sql",
    "  timedatectl · sudo timedatectl set-timezone America/Argentina/Ushuaia · date · whoami · clear",
    "<b>En MySQL</b> (prompt <span class=\"t-u\">mysql&gt;</span>), las consultas del cuadernillo:",
    "  USE gestion; · SHOW TABLES; · DESCRIBE t; · SELECT … FROM t WHERE … ORDER BY … LIMIT …;",
    "  INSERT · UPDATE (también con CASE) · DELETE · JOIN · GROUP BY · ROW_NUMBER() / RANK() OVER",
    "  START TRANSACTION; · COMMIT; · ROLLBACK; · SET SQL_SAFE_UPDATES = 1; · SHOW GRANTS; · \\c · EXIT;",
    "↑ ↓ repiten comandos. Las salidas son las del laboratorio; lo que no se vio ahí es simulación."
  ].join("\n");

  $$("[data-consola]").forEach(function (raiz) {
    var salida = $(".repaso__salida", raiz), entrada = $("input", raiz), promptVis = $(".repaso__prompt", raiz);
    var misiones = {};
    $$("[data-mision]", raiz).forEach(function (li) { misiones[li.getAttribute("data-mision")] = li; });
    var historial = [], posHist = 0;
    var st;

    function nuevoEstado() {
      return { modo: "bash", usuario: "root", db: null, buffer: "", datos: copiar(BASE), tx: null, txUpdTodo: false, seguro: false, vars: {}, ultimoId: 0, dump: null, permisos: "-rw-rw-r--", zona: "Etc/UTC" };
    }
    function escribir(html) { salida.innerHTML += html + "\n"; salida.scrollTop = salida.scrollHeight; }
    function cumplir(id) { if (misiones[id]) { misiones[id].classList.add("hecha"); } }
    function com(t) { return '<span class="t-com">  ← ' + t + "</span>"; }
    function mal(t) { return '<span class="t-mal">' + esc(t) + "</span>"; }
    function promptActual() { return st.modo === "mysql" ? (st.buffer ? "    -&gt; " : "mysql&gt; ") : PROMPT; }
    function actualizarPrompt() {
      promptVis.innerHTML = st.modo === "mysql" ? '<span class="t-u">' + promptActual() + "</span>" : promptActual();
      entrada.setAttribute("aria-label", st.modo === "mysql" ? "Sentencia de MySQL" : "Comando de bash");
    }
    function ok(n) { return "Query OK, " + n + (n === 1 ? " row" : " rows") + " affected (0,00 sec)"; }

    /* ---------- bash ---------- */
    function entrarMysql(usuario, db, seguro) {
      st.modo = "mysql"; st.usuario = usuario; st.db = db || null; st.seguro = !!seguro; st.buffer = "";
      if (usuario === "root" && db === "gestion") { cumplir("entrar"); }
      return (usuario === "app_gestion" ? "Enter password: ********\n" : "") + BANNER;
    }
    function bash(cmd) {
      var c = cmd.replace(/\s+/g, " ").trim();
      var sudo = /^sudo /.test(c), s = c.replace(/^sudo /, "");
      var m;
      if (s === "help" || s === "ayuda") { return AYUDA_BASH; }
      if (s === "clear") { salida.innerHTML = ""; return null; }
      if (s === "whoami") { return sudo ? "root" : "nkocussi"; }
      if (s === "hostname") { return "gestion-srv"; }
      if (s === "pwd") { return "/home/nkocussi"; }
      if (s === "-v") { return "[sudo: authenticate] Password: ********\n" + com("la contraseña de tu usuario de Linux (nkocussi), no la de MySQL"); }
      m = s.match(/^mysql(?: (--safe-updates))?(?: (\w+))?$/);
      if (m) {
        if (!sudo) { return mal("ERROR 1698 (28000): Access denied for user 'nkocussi'@'localhost'") + "\n" + com("root de MySQL usa auth_socket: entrá con sudo mysql"); }
        if (m[2] && m[2] !== "gestion") { return mal("ERROR 1049 (42000): Unknown database '" + m[2] + "'"); }
        return entrarMysql("root", m[2], m[1]);
      }
      m = s.match(/^mysql -u ?app_gestion -p(?: (\w+))?$/);
      if (m) { return entrarMysql("app_gestion", m[1] === "gestion" ? "gestion" : null); }
      m = s.match(/^mysqldump (.*?)\s?gestion ?> ?(\S+)$/);
      if (m) {
        var esApp = /-u ?app_gestion/.test(m[1]);
        if (!sudo && !esApp) { return mal("mysqldump: Got error: 1698: Access denied for user 'nkocussi'@'localhost' when trying to connect"); }
        if (esApp && !(/--single-transaction/.test(m[1]) && /--no-tablespaces/.test(m[1]))) {
          return "Enter password: ********\n" + mal("mysqldump: Error: 'Access denied; you need (at least one of) the PROCESS privilege(s) for this operation' when trying to dump tablespaces") + "\n" + com("app_gestion no tiene PROCESS ni LOCK TABLES: agregá --single-transaction --no-tablespaces");
        }
        st.dump = { n4850: st.datos.inscripciones.filter(function (i) { return i.puntaje === 48.5; }).length };
        return esApp ? "Enter password: ********" : "";
      }
      if (/^ls -l(h)? ~\/gestion_dia2\.sql$/.test(s) || /^ls -l(h)? \/home\/nkocussi\/gestion_dia2\.sql$/.test(s)) {
        if (!st.dump) { return mal("ls: cannot access '/home/nkocussi/gestion_dia2.sql': No such file or directory"); }
        return st.permisos + " 1 nkocussi nkocussi 7,2K Nov 22 " + (st.zona === "Etc/UTC" ? "02:57" : "23:57") + " /home/nkocussi/gestion_dia2.sql" + (st.permisos === "-rw-rw-r--" ? "\n" + com("rw-r--: cualquiera lo lee. Probá chmod 600") : "");
      }
      if (/^chmod 600 ~\/gestion_dia2\.sql$/.test(s)) {
        if (!st.dump) { return mal("chmod: cannot access '/home/nkocussi/gestion_dia2.sql': No such file or directory"); }
        st.permisos = "-rw-------"; return "";
      }
      if (/^grep -o ["']?48\.50["']? ~\/gestion_dia2\.sql \| wc -l$/.test(s)) {
        if (!st.dump) { return mal("grep: /home/nkocussi/gestion_dia2.sql: No such file or directory") + "\n0"; }
        if (st.dump.n4850 === 2) { cumplir("backup"); return "2\n" + com("✅ backup verificado: Gómez en Redes I y en Base de Datos"); }
        return st.dump.n4850 + "\n" + com("el backup no tiene los puntajes correctos: ¿quedó algo sin COMMIT o un UPDATE sin WHERE?");
      }
      if (/^grep -c ["']?INSERT INTO["']? ~\/gestion_dia2\.sql$/.test(s)) { return st.dump ? "5" : mal("grep: /home/nkocussi/gestion_dia2.sql: No such file or directory"); }
      if (s === "timedatectl") {
        return "               Local time: " + (st.zona === "Etc/UTC" ? "Sun 2026-11-22 02:57:31 UTC" : "Sat 2026-11-21 23:57:31 -03") + "\n                Time zone: " + st.zona + (st.zona === "Etc/UTC" ? " (UTC, +0000)" : " (-03, -0300)") + "\nSystem clock synchronized: yes";
      }
      m = s.match(/^timedatectl set-timezone (\S+)$/);
      if (m) {
        if (!sudo) { return mal("Failed to set time zone: Access denied") + "\n" + com("cambiar la configuración del sistema necesita sudo"); }
        if (m[1] !== "America/Argentina/Ushuaia") { return mal("Failed to set time zone: Invalid or not installed time zone '" + m[1] + "'"); }
        st.zona = m[1]; return "";
      }
      if (s === "date") { return st.zona === "Etc/UTC" ? "Sun Nov 22 02:57:40 UTC 2026" : "Sat Nov 21 23:57:40 -03 2026"; }
      if (/^php -r /.test(s) && /password_hash/.test(s)) { return "$2y$12$Qm4vX0eJx8Rk1uYH0Zt9uO3c7hN5bW2sDfLpTqA6yGiEoVnKrMjS"; }
      if (s === "exit" || s === "logout") { return "logout\nConnection to 192.168.1.29 closed.\n" + com("(simulación: seguís en el servidor)"); }
      var prog = s.split(" ")[0];
      if (/^bd-gestion/i.test(prog) || /snapshot|instant/i.test(s)) { return mal(prog + ": command not found") + "\n" + com("el snapshot se saca desde el menú de VirtualBox: Máquina → Tomar instantánea"); }
      if (s === "\\c" || s === "c") { return mal("c: command not found") + "\n" + com("\\c es del cliente mysql: cancela una sentencia a medias en mysql>"); }
      if (PALABRAS_SQL.test(s)) { return mal(prog + ": command not found") + "\n" + com("eso es SQL: va adentro de MySQL. Entrá con sudo mysql gestion"); }
      return mal(prog + ": command not found") + "\n" + com("escribí help para ver lo que entiende esta consola");
    }

    /* ---------- MySQL: utilidades ---------- */
    function separar(texto, sep) {   /* separa por sep fuera de comillas y paréntesis */
      var partes = [], prof = 0, comilla = false, act = "";
      for (var k = 0; k < texto.length; k += 1) {
        var ch = texto[k];
        if (ch === "'") { comilla = !comilla; }
        if (!comilla) { if (ch === "(") { prof += 1; } if (ch === ")") { prof -= 1; } }
        if (!comilla && prof === 0 && texto.substr(k, sep.length).toLowerCase() === sep) { partes.push(act); act = ""; k += sep.length - 1; continue; }
        act += ch;
      }
      partes.push(act);
      return partes.map(function (p) { return p.trim(); }).filter(function (p) { return p !== ""; });
    }
    function literal(v) {
      v = v.trim();
      if (/^'.*'$/.test(v)) { return v.slice(1, -1); }
      if (/^null$/i.test(v)) { return null; }
      if (/^@\w+$/.test(v)) { return st.vars[v.toLowerCase()] !== undefined ? st.vars[v.toLowerCase()] : null; }
      if (/^-?\d+(\.\d+)?$/.test(v)) { return Number(v); }
      throw { sql: true, msg: "ERROR 1054 (42S22): Unknown column '" + v.replace(/^\w+\./, "") + "' in 'where clause'" };
    }
    function comparar(a, op, b) {
      if (a === null || b === null) { return false; }
      if (typeof a === "number" || typeof b === "number") { a = Number(a); b = Number(b); }
      else { a = norm(a); b = norm(b); }
      switch (op) {
        case "=": return a === b;
        case "<>": case "!=": return a !== b;
        case ">": return a > b;
        case "<": return a < b;
        case ">=": return a >= b;
        case "<=": return a <= b;
      }
      return false;
    }
    function condicion(texto, cols) {
      var conds = separar(texto, " and ").map(function (c) {
        var m, col;
        function chequear(n) { n = n.replace(/^\w+\./, "").toLowerCase(); if (cols.indexOf(n) === -1) { throw { sql: true, msg: "ERROR 1054 (42S22): Unknown column '" + n + "' in 'where clause'" }; } return n; }
        if ((m = c.match(/^([\w.]+)\s+is\s+(not\s+)?null$/i))) { col = chequear(m[1]); var neg = !!m[2]; return function (f) { return neg ? f[col] !== null : f[col] === null; }; }
        if ((m = c.match(/^([\w.]+)\s+(not\s+)?like\s+'(.*)'$/i))) {
          col = chequear(m[1]);
          var re = new RegExp("^" + norm(m[3]).replace(/[.*+?^${}()|[\]\\]/g, "\\$&").replace(/%/g, ".*").replace(/_/g, ".") + "$"), no = !!m[2];
          return function (f) { var r = f[col] !== null && re.test(norm(f[col])); return no ? !r : r; };
        }
        if ((m = c.match(/^([\w.]+)\s+in\s*\((.+)\)$/i))) { col = chequear(m[1]); var lista = separar(m[2], ",").map(literal); return function (f) { return lista.some(function (v) { return comparar(f[col], "=", v); }); }; }
        if ((m = c.match(/^([\w.]+)\s*(<>|!=|>=|<=|=|>|<)\s*(.+)$/))) { col = chequear(m[1]); var op = m[2], val = literal(m[3]); return function (f) { return comparar(f[col], op, val); }; }
        throw { sql: true, msg: "ERROR 1064 (42000): You have an error in your SQL syntax; check the manual that corresponds to your MySQL server version for the right syntax to use near '" + c.slice(0, 30) + "' at line 1" };
      });
      return function (f) { return conds.every(function (fn) { return fn(f); }); };
    }
    function tablaValida(t) {
      if (!st.db) { throw { sql: true, msg: "ERROR 1046 (3D000): No database selected", nota: "primero USE gestion;" }; }
      if (!COLUMNAS[t]) { throw { sql: true, msg: "ERROR 1146 (42S02): Table 'gestion." + t + "' doesn't exist" }; }
    }
    function errorSintaxis(s) {
      var resto = s.replace(/^\s*\S+\s*/, "");
      return { sql: true, msg: "ERROR 1064 (42000): You have an error in your SQL syntax; check the manual that corresponds to your MySQL server version for the right syntax to use near '" + resto.slice(0, 40) + "' at line 1" };
    }

    /* ---------- MySQL: SELECT ---------- */
    function selectJoin(s, low) {
      var d = st.datos;
      if (/(row_number|rank)\s*\(\s*\)\s*over/.test(low)) {
        var fn = /rank\s*\(/.test(low) ? "rank" : "row";
        var mm = s.match(/cargo_materia\s*=\s*'([^']+)'/i), ma = low.match(/anio\s*=\s*(\d{4})/);
        var anio = ma ? Number(ma[1]) : null;
        if (/partition by/.test(low) || !mm) {
          var materias = [];
          d.inscripciones.forEach(function (i) { if (materias.indexOf(i.cargo_materia) === -1) { materias.push(i.cargo_materia); } });
          materias.sort(porApellido);
          var todas = [];
          materias.forEach(function (mat) { merito(d, mat, fn, anio).forEach(function (f) { todas.push([f.n, f.i.cargo_materia, f.d.apellido + ", " + f.d.nombre, f.i.puntaje]); }); });
          return tablaAscii([fn === "rank" ? "puesto" : "orden", "cargo_materia", "docente", "puntaje"], todas);
        }
        var filas = merito(d, mm[1], fn, anio);
        if (norm(mm[1]) === "redes i" && filas.length) { cumplir("merito"); }
        return tablaAscii([fn === "rank" ? "puesto" : "orden", "apellido", "nombre", "dni", "puntaje"], filas.map(function (f) { return [f.n, f.d.apellido, f.d.nombre, f.d.dni, f.i.puntaje]; }));
      }
      if (/docente_titulo/.test(low) && /titulos/.test(low)) {
        var ft = [];
        d.docente_titulo.forEach(function (x) {
          var doc = nombreDocente(d, x.docente_id), t = d.titulos.filter(function (y) { return y.id === x.titulo_id; })[0];
          ft.push([doc.apellido, t.nombre, t.tipo, x.fecha_egreso]);
        });
        ft.sort(function (a, b) { return porApellido(a[0], b[0]) || porApellido(a[1], b[1]); });
        var conFecha = /fecha_egreso/.test(low);
        return tablaAscii(conFecha ? ["apellido", "titulo", "tipo", "fecha_egreso"] : ["apellido", "titulo", "tipo"], ft.map(function (f) { return conFecha ? f : f.slice(0, 3); }));
      }
      if (/left join/.test(low) && /from docentes/.test(low)) {
        var docs = d.docentes.slice().sort(function (a, b) { return porApellido(a.apellido, b.apellido); });
        if (/group by/.test(low)) {
          var mh = low.match(/having\s+count\([\w.]+\)\s*>=\s*(\d+)/), minimo = mh ? Number(mh[1]) : 0;
          var g = docs.map(function (x) { return [x.apellido, d.inscripciones.filter(function (i) { return i.docente_id === x.id; }).length]; })
            .filter(function (f) { return f[1] >= minimo; }).sort(function (a, b) { return (b[1] - a[1]) || porApellido(a[0], b[0]); });
          return tablaAscii(["apellido", "cant"], g);
        }
        var solas = /is null/.test(low);
        var conMat = /cargo_materia/.test(low);
        var fl = [];
        docs.forEach(function (x) {
          var suyas = d.inscripciones.filter(function (i) { return i.docente_id === x.id; });
          if (!suyas.length) { fl.push([x.apellido, x.nombre, null]); }
          else if (!solas) { suyas.sort(function (a, b) { return porApellido(a.cargo_materia, b.cargo_materia); }).forEach(function (i) { fl.push([x.apellido, x.nombre, i.cargo_materia]); }); }
        });
        if (solas && fl.length) { cumplir("sosa"); }
        return tablaAscii(conMat ? ["apellido", "nombre", "cargo_materia"] : ["apellido", "nombre"], fl.map(function (f) { return conMat ? f : f.slice(0, 2); }));
      }
      if (/inscripciones/.test(low) && /docentes/.test(low)) {
        var fi = d.inscripciones.map(function (i) { var x = nombreDocente(d, i.docente_id); return [x.apellido, x.nombre, i.cargo_materia, i.puntaje]; });
        fi.sort(function (a, b) { return porApellido(a[0], b[0]) || porApellido(a[2], b[2]); });
        return tablaAscii(["apellido", "nombre", "cargo_materia", "puntaje"], fi);
      }
      return '<span class="t-com">(simulación: esta consola entiende los JOIN del cuadernillo, láminas 19 a 21)</span>';
    }

    function selectGroup(s, low) {
      var m = low.match(/^select\s+(.+?)\s+from\s+inscripciones(?:\s+where\s+(.+?))?\s+group by\s+cargo_materia(?:\s+order by\s+(.+?))?$/);
      if (!m) { return '<span class="t-com">(simulación: esta consola entiende el GROUP BY por cargo_materia de la lámina 20)</span>'; }
      var filtro = m[2] ? condicion(m[2], COLUMNAS.inscripciones) : function () { return true; };
      var items = separar(m[1], ",");
      var grupos = {};
      st.datos.inscripciones.filter(filtro).forEach(function (i) { (grupos[i.cargo_materia] = grupos[i.cargo_materia] || []).push(i); });
      var cols = [], calc = [];
      items.forEach(function (it) {
        var a = it.match(/\s+as\s+(\w+)$/), nombre = a ? a[1] : it.replace(/\s+/g, "");
        var expr = it.replace(/\s+as\s+\w+$/, "").replace(/\s+/g, "");
        cols.push(nombre);
        if (expr === "cargo_materia") { calc.push(function (k) { return k; }); return; }
        if (/^count\((\*|[\w.]+)\)$/.test(expr)) { calc.push(function (k, g) { return g.length; }); NUMERICAS[nombre] = 1; return; }
        var f = expr.match(/^(round\()?(max|min|avg|sum)\(puntaje\)(?:,(\d)\))?$/);
        if (f) {
          calc.push(function (k, g) {
            var v = g.map(function (i) { return i.puntaje; }), r;
            if (f[2] === "max") { r = Math.max.apply(null, v); }
            if (f[2] === "min") { r = Math.min.apply(null, v); }
            if (f[2] === "sum") { r = v.reduce(function (x, y) { return x + y; }, 0); }
            if (f[2] === "avg") { r = v.reduce(function (x, y) { return x + y; }, 0) / v.length; if (!f[1]) { return r.toFixed(6); } }
            return Math.round(r * 100) / 100;
          });
          NUMERICAS[nombre] = 1; CON_DECIMALES[nombre] = 1;
          return;
        }
        throw { sql: true, msg: "ERROR 1055 (42000): Expression #" + cols.length + " of SELECT list is not in GROUP BY clause and contains nonaggregated column", nota: "toda columna que no esté en una función tiene que estar en el GROUP BY" };
      });
      var filas = Object.keys(grupos).map(function (k) { return calc.map(function (fn) { return fn(k, grupos[k]); }); });
      if (m[3]) {
        var o = m[3].split(/\s+/), idx = cols.indexOf(o[0]), desc = o[1] === "desc";
        if (idx > -1) { filas.sort(function (a, b) { var r = (typeof a[idx] === "number" ? a[idx] - b[idx] : porApellido(String(a[idx]), String(b[idx]))); return desc ? -r : r; }); }
      }
      return tablaAscii(cols, filas);
    }

    function selectSimple(s, low) {
      var m = s.match(/^select\s+(.+?)\s+from\s+(\w+)(?:\s+(?!where\b|order\b|limit\b)(\w+))?(?:\s+where\s+(.+?))?(?:\s+order\s+by\s+(.+?))?(?:\s+limit\s+(\d+))?$/i);
      if (!m) { throw errorSintaxis(s); }
      var t = m[2].toLowerCase(); tablaValida(t);
      var cols = COLUMNAS[t];
      var filas = st.datos[t].filter(m[4] ? condicion(m[4], cols) : function () { return true; });
      if (m[5]) {
        var orden = separar(m[5], ",").map(function (o) { var p = o.split(/\s+/); var c = p[0].replace(/^\w+\./, "").toLowerCase(); if (cols.indexOf(c) === -1) { throw { sql: true, msg: "ERROR 1054 (42S22): Unknown column '" + c + "' in 'order clause'" }; } return { c: c, d: /desc/i.test(p[1] || "") }; });
        filas = filas.slice().sort(function (a, b) {
          for (var k = 0; k < orden.length; k += 1) {
            var x = a[orden[k].c], y = b[orden[k].c], r = typeof x === "number" ? x - y : porApellido(String(x), String(y));
            if (r) { return orden[k].d ? -r : r; }
          }
          return 0;
        });
      }
      if (m[6]) { filas = filas.slice(0, Number(m[6])); }
      var lista = m[1].trim();
      if (/^count\(\*\)(\s+as\s+\w+)?$/i.test(lista)) { var a = lista.match(/as\s+(\w+)$/i); var n = a ? a[1] : "COUNT(*)"; NUMERICAS[n] = 1; return tablaAscii([n], [[filas.length]]); }
      var elegidas = lista === "*" ? cols : separar(lista, ",").map(function (c) {
        c = c.replace(/^\w+\./, "").toLowerCase();
        if (cols.indexOf(c) === -1) { throw { sql: true, msg: "ERROR 1054 (42S22): Unknown column '" + c + "' in 'field list'" }; }
        return c;
      });
      if (t === "inscripciones" && /redes i/i.test(s) && /order by\s+puntaje\s+desc/i.test(s)) { cumplir("merito"); }
      return tablaAscii(elegidas, filas.map(function (f) { return elegidas.map(function (c) { return f[c]; }); }));
    }

    /* ---------- MySQL: INSERT, UPDATE, DELETE ---------- */
    function tuplas(texto) {
      var res = [], prof = 0, comilla = false, act = "";
      for (var k = 0; k < texto.length; k += 1) {
        var ch = texto[k];
        if (ch === "'") { comilla = !comilla; }
        if (!comilla && ch === "(") { prof += 1; if (prof === 1) { act = ""; continue; } }
        if (!comilla && ch === ")") { prof -= 1; if (prof === 0) { res.push(separar(act, ",").map(literal)); continue; } }
        if (prof > 0) { act += ch; }
      }
      return res;
    }
    function insertar(s) {
      var m = s.match(/^insert\s+into\s+(\w+)\s*\(([^)]*)\)\s*values\s*([\s\S]+)$/i);
      if (!m) { throw errorSintaxis(s); }
      var t = m[1].toLowerCase(); tablaValida(t);
      var cols = separar(m[2], ",").map(function (c) { return c.toLowerCase(); });
      cols.forEach(function (c) { if (COLUMNAS[t].indexOf(c) === -1) { throw { sql: true, msg: "ERROR 1054 (42S22): Unknown column '" + c + "' in 'field list'" }; } });
      var filas = tuplas(m[3]).map(function (v) {
        if (v.length !== cols.length) { throw { sql: true, msg: "ERROR 1136 (21S01): Column count doesn't match value count at row 1" }; }
        var f = {}; COLUMNAS[t].forEach(function (c) { f[c] = null; });
        cols.forEach(function (c, k) { f[c] = v[k]; });
        return f;
      });
      var d = st.datos;
      filas.forEach(function (f) {
        if (t === "docentes") {
          if (!f.dni || !f.apellido || !f.nombre) { throw { sql: true, msg: "ERROR 1364 (HY000): Field '" + (!f.dni ? "dni" : !f.apellido ? "apellido" : "nombre") + "' doesn't have a default value" }; }
          if (d.docentes.some(function (x) { return x.dni === String(f.dni); })) { d.sig.docentes += 1; throw { sql: true, msg: "ERROR 1062 (23000): Duplicate entry '" + f.dni + "' for key 'docentes.uq_docentes_dni'", nota: "el INSERT falló, pero igual consumió un número de AUTO_INCREMENT" }; }
        }
        if (t === "inscripciones") {
          if (!d.docentes.some(function (x) { return x.id === f.docente_id; })) { cumplir("fk"); throw { sql: true, msg: "ERROR 1452 (23000): Cannot add or update a child row: a foreign key constraint fails (`gestion`.`inscripciones`, CONSTRAINT `fk_insc_docente` FOREIGN KEY (`docente_id`) REFERENCES `docentes` (`id`) ON DELETE RESTRICT)", nota: "no existe un docente con ese id: hijo sin padre" }; }
          if (f.puntaje !== null && f.puntaje < 0) { throw { sql: true, msg: "ERROR 3819 (HY000): Check constraint 'chk_puntaje' is violated." }; }
          if (d.inscripciones.some(function (x) { return x.docente_id === f.docente_id && norm(x.cargo_materia) === norm(f.cargo_materia) && x.anio === f.anio; })) { throw { sql: true, msg: "ERROR 1062 (23000): Duplicate entry '" + f.docente_id + "-" + f.cargo_materia + "-" + f.anio + "' for key 'inscripciones.uq_insc'" }; }
        }
        if (t === "docente_titulo") {
          if (!d.docentes.some(function (x) { return x.id === f.docente_id; })) { throw { sql: true, msg: "ERROR 1452 (23000): Cannot add or update a child row: a foreign key constraint fails (`gestion`.`docente_titulo`, CONSTRAINT `fk_dt_docente` …)" }; }
          if (!d.titulos.some(function (x) { return x.id === f.titulo_id; })) { throw { sql: true, msg: "ERROR 1452 (23000): Cannot add or update a child row: a foreign key constraint fails (`gestion`.`docente_titulo`, CONSTRAINT `fk_dt_titulo` …)" }; }
          if (d.docente_titulo.some(function (x) { return x.docente_id === f.docente_id && x.titulo_id === f.titulo_id; })) { throw { sql: true, msg: "ERROR 1062 (23000): Duplicate entry '" + f.docente_id + "-" + f.titulo_id + "' for key 'docente_titulo.PRIMARY'" }; }
        }
      });
      filas.forEach(function (f) {
        if (COLUMNAS[t][0] === "id" && f.id === null) { f.id = d.sig[t]; d.sig[t] += 1; st.ultimoId = f.id; }
        if (t === "docentes") { f.dni = String(f.dni); }
        d[t].push(f);
      });
      return ok(filas.length).replace("(0,00", "(0,01") + (filas.length > 1 ? "\nRecords: " + filas.length + "  Duplicates: 0  Warnings: 0" : "");
    }

    function exigirClaveSegura(where) {
      if (st.seguro && (!where || !/\b(id|docente_id|titulo_id)\b/i.test(where))) {
        throw { sql: true, msg: "ERROR 1175 (HY000): You are using safe update mode and you tried to update a table without a WHERE that uses a KEY column.", nota: "el modo seguro te frenó" };
      }
    }

    function actualizar(s) {
      var m = s.match(/^update\s+(\w+)\s+set\s+([\s\S]+?)(?:\s+where\s+([\s\S]+))?$/i);
      if (!m) { throw errorSintaxis(s); }
      var t = m[1].toLowerCase(); tablaValida(t);
      var set = m[2], where = m[3];
      var mc = set.match(/^(\w+)\s*=\s*case\s+([\s\S]+?)\s+end$/i);
      if (mc && !where) {   /* el WHERE puede haber quedado pegado después del END */
        var mw = s.match(/^update\s+\w+\s+set\s+([\s\S]+?\bend)\s+where\s+([\s\S]+)$/i);
        if (mw) { set = mw[1]; where = mw[2]; mc = set.match(/^(\w+)\s*=\s*case\s+([\s\S]+?)\s+end$/i); }
      }
      exigirClaveSegura(where);
      var filtro = where ? condicion(where, COLUMNAS[t]) : function () { return true; };
      var cambios;
      if (mc) {
        var col = mc[1].toLowerCase(), casos = [], re = /when\s+([\s\S]+?)\s+then\s+(\S+)/gi, x;
        while ((x = re.exec(mc[2]))) { casos.push({ c: condicion(x[1], COLUMNAS[t]), v: literal(x[2]) }); }
        cambios = function (f) { for (var k = 0; k < casos.length; k += 1) { if (casos[k].c(f)) { var n = {}; n[col] = casos[k].v; return n; } } var z = {}; z[col] = null; return z; };
      } else {
        var asign = separar(set, ",").map(function (a) {
          var p = a.match(/^(\w+)\s*=\s*(.+)$/); if (!p) { throw errorSintaxis(s); }
          var c = p[1].toLowerCase(); if (COLUMNAS[t].indexOf(c) === -1) { throw { sql: true, msg: "ERROR 1054 (42S22): Unknown column '" + c + "' in 'field list'" }; }
          return { c: c, v: literal(p[2]) };
        });
        cambios = function () { var n = {}; asign.forEach(function (a) { n[a.c] = a.v; }); return n; };
      }
      var afectadas = st.datos[t].filter(filtro), cambiadas = 0;
      afectadas.forEach(function (f) {
        var n = cambios(f);
        if (t === "inscripciones" && "puntaje" in n) {
          if (n.puntaje === null) { throw { sql: true, msg: "ERROR 1048 (23000): Column 'puntaje' cannot be null" }; }
          if (n.puntaje < 0) { throw { sql: true, msg: "ERROR 3819 (HY000): Check constraint 'chk_puntaje' is violated." }; }
        }
      });
      afectadas.forEach(function (f) {
        var n = cambios(f), cambio = false;
        Object.keys(n).forEach(function (c) { if (f[c] !== n[c]) { f[c] = n[c]; cambio = true; } });
        if (cambio) { cambiadas += 1; }
      });
      var nota = "";
      if (!where && t === "inscripciones") {
        if (st.tx) { st.txUpdTodo = true; nota = "\n" + com("UPDATE sin WHERE: cambiaron TODAS. Por suerte estás en una transacción: ROLLBACK;"); }
        else { nota = "\n" + '<span class="t-mal">  ← UPDATE sin WHERE y sin transacción: ya quedó guardado (autocommit). Botón Reiniciar para volver a empezar.</span>'; }
      }
      return ok(cambiadas).replace(" row affected", " row affected").replace("(0,00", "(0,01") + "\nRows matched: " + afectadas.length + "  Changed: " + cambiadas + "  Warnings: 0" + nota;
    }

    function borrar(s) {
      var m = s.match(/^delete\s+from\s+(\w+)(?:\s+where\s+([\s\S]+))?$/i);
      if (!m) { throw errorSintaxis(s); }
      var t = m[1].toLowerCase(); tablaValida(t);
      exigirClaveSegura(m[2]);
      var d = st.datos, filtro = m[2] ? condicion(m[2], COLUMNAS[t]) : function () { return true; };
      var van = d[t].filter(filtro);
      if (t === "docentes") {
        var conInsc = van.filter(function (x) { return d.inscripciones.some(function (i) { return i.docente_id === x.id; }); });
        if (conInsc.length) { throw { sql: true, msg: "ERROR 1451 (23000): Cannot delete or update a parent row: a foreign key constraint fails (`gestion`.`inscripciones`, CONSTRAINT `fk_insc_docente` FOREIGN KEY (`docente_id`) REFERENCES `docentes` (`id`) ON DELETE RESTRICT)", nota: "padre con hijos: primero borrá sus inscripciones" }; }
        var ids = van.map(function (x) { return x.id; });
        d.docente_titulo = d.docente_titulo.filter(function (x) { return ids.indexOf(x.docente_id) === -1; });   /* ON DELETE CASCADE */
      }
      if (t === "titulos" && van.some(function (x) { return d.docente_titulo.some(function (y) { return y.titulo_id === x.id; }); })) {
        throw { sql: true, msg: "ERROR 1451 (23000): Cannot delete or update a parent row: a foreign key constraint fails (`gestion`.`docente_titulo`, CONSTRAINT `fk_dt_titulo` FOREIGN KEY (`titulo_id`) REFERENCES `titulos` (`id`) ON DELETE RESTRICT)" };
      }
      d[t] = d[t].filter(function (f) { return van.indexOf(f) === -1; });
      return ok(van.length).replace("(0,00", "(0,01") + (!m[2] ? '\n<span class="t-mal">  ← DELETE sin WHERE: se borró toda la tabla</span>' : "");
    }

    /* ---------- MySQL: una sentencia ---------- */
    var ESQUEMA = {
      docentes: [["id", "int unsigned", "NO", "PRI", "NULL", "auto_increment"], ["dni", "varchar(10)", "NO", "UNI", "NULL", ""], ["apellido", "varchar(60)", "NO", "", "NULL", ""], ["nombre", "varchar(60)", "NO", "", "NULL", ""], ["email", "varchar(120)", "YES", "", "NULL", ""], ["telefono", "varchar(20)", "YES", "", "NULL", ""]],
      titulos: [["id", "int unsigned", "NO", "PRI", "NULL", "auto_increment"], ["nombre", "varchar(150)", "NO", "", "NULL", ""], ["tipo", "enum('docente','habilitante','supletorio')", "NO", "", "NULL", ""]],
      docente_titulo: [["docente_id", "int unsigned", "NO", "PRI", "NULL", ""], ["titulo_id", "int unsigned", "NO", "PRI", "NULL", ""], ["fecha_egreso", "date", "NO", "", "NULL", ""]],
      inscripciones: [["id", "int unsigned", "NO", "PRI", "NULL", "auto_increment"], ["docente_id", "int unsigned", "NO", "MUL", "NULL", ""], ["cargo_materia", "varchar(100)", "NO", "", "NULL", ""], ["anio", "year", "NO", "", "NULL", ""], ["puntaje", "decimal(6,2)", "NO", "", "NULL", ""]],
      usuarios: [["id", "int unsigned", "NO", "PRI", "NULL", "auto_increment"], ["usuario", "varchar(50)", "NO", "UNI", "NULL", ""], ["password_hash", "varchar(255)", "NO", "", "NULL", ""], ["rol", "enum('admin','operador')", "NO", "", "operador", ""], ["creado_en", "datetime", "NO", "", "CURRENT_TIMESTAMP", "DEFAULT_GENERATED"]]
    };

    function sentencia(s) {
      var low = s.toLowerCase().replace(/\s+/g, " ").trim(), m;
      if (/^(help|\\h|\?)$/.test(low)) { return AYUDA_BASH; }
      if (/^update (update|start|select|insert)\b/.test(low) || /^(select|insert|delete|update) (start|rollback|commit)\b/.test(low)) {
        /* como en el laboratorio: lo pegado se sumó a un UPDATE que había quedado en el prompt */
        var cerca = /^\w+ (start transaction|rollback|commit)$/.test(low) ? "" : s.replace(/^\s*\S+\s+/, "").slice(0, 32);
        throw { sql: true, msg: "ERROR 1064 (42000): You have an error in your SQL syntax; check the manual that corresponds to your MySQL server version for the right syntax to use near '" + cerca + "' at line 2", nota: "dos sentencias pegadas: quedaba texto en el prompt. La segunda NO se ejecutó" };
      }
      if (COMANDOS_BASH.test(low)) { throw { sql: true, msg: "ERROR 1064 (42000): You have an error in your SQL syntax; check the manual that corresponds to your MySQL server version for the right syntax to use near '" + s.slice(0, 40) + "' at line 1", nota: "eso es un comando de Linux: salí de MySQL con EXIT; y escribilo en bash" }; }
      if ((m = low.match(/^use (\w+)$/))) {
        if (m[1] === "gestion") { st.db = "gestion"; if (st.usuario === "root") { cumplir("entrar"); } return "Database changed"; }
        if (m[1] === "mysql" && st.usuario === "app_gestion") { throw { sql: true, msg: "ERROR 1044 (42000): Access denied for user 'app_gestion'@'localhost' to database 'mysql'", nota: "mínimo privilegio: app_gestion solo ve gestion" }; }
        if (["mysql", "sys", "information_schema", "performance_schema"].indexOf(m[1]) > -1) { st.db = m[1]; return "Database changed\n" + com("ojo: acá no están las tablas del sistema. Volvé con USE gestion;"); }
        throw { sql: true, msg: "ERROR 1049 (42000): Unknown database '" + m[1] + "'" };
      }
      if (low === "show databases") {
        var bases = st.usuario === "root" ? ["information_schema", "gestion", "mysql", "performance_schema", "sys"] : ["information_schema", "gestion", "performance_schema"];
        return tablaAscii(["Database"], bases.map(function (b) { return [b]; }));
      }
      if (low === "show tables") {
        if (st.db !== "gestion") { throw { sql: true, msg: st.db ? "(simulación: en esa base no están las tablas del sistema)" : "ERROR 1046 (3D000): No database selected", nota: "primero USE gestion;" }; }
        cumplir("tablas");
        return tablaAscii(["Tables_in_gestion"], ["docente_titulo", "docentes", "inscripciones", "titulos", "usuarios"].map(function (x) { return [x]; }));
      }
      if ((m = low.match(/^(?:describe|desc|show columns from) (\w+)$/))) { tablaValida(m[1]); return tablaAscii(["Field", "Type", "Null", "Key", "Default", "Extra"], ESQUEMA[m[1]]); }
      if (low === "select version()") { return tablaAscii(["VERSION()"], [["8.4.13-0ubuntu0.26.04.2"]]); }
      if (low === "select database()") { return tablaAscii(["DATABASE()"], [[st.db]]); }
      if (low === "select user()" || low === "select current_user()") { return tablaAscii([low === "select user()" ? "USER()" : "CURRENT_USER()"], [[st.usuario + "@localhost"]]); }
      if (/^show grants( for 'app_gestion'@'localhost')?$/.test(low)) {
        if (st.usuario === "root" && !/app_gestion/.test(low)) { return tablaAscii(["Grants for root@localhost"], [["GRANT ALL PRIVILEGES ON *.* TO `root`@`localhost` WITH GRANT OPTION"]]); }
        return tablaAscii(["Grants for app_gestion@localhost"], [["GRANT USAGE ON *.* TO `app_gestion`@`localhost`"], ["GRANT SELECT, INSERT, UPDATE, DELETE ON `gestion`.* TO `app_gestion`@`localhost`"]]);
      }
      if (low === "start transaction" || low === "begin") {
        var aviso = st.tx ? "\n" + com("ya había una transacción abierta: MySQL la confirmó (COMMIT implícito) y abrió otra") : "";
        st.tx = copiar(st.datos); st.txUpdTodo = false;
        return ok(0) + aviso;
      }
      if (low === "commit") { st.tx = null; st.txUpdTodo = false; return ok(0); }
      if (low === "rollback") {
        if (!st.tx) { return ok(0) + "\n" + com("no había transacción abierta: no se deshizo nada (y MySQL no avisa)"); }
        st.datos = st.tx; st.tx = null;
        if (st.txUpdTodo) { cumplir("rollback"); st.txUpdTodo = false; return ok(0) + "\n" + '<span class="t-ok">  ← ✅ se deshizo: volvieron los puntajes</span>'; }
        return ok(0) + "\n" + com("se deshicieron los cambios desde START TRANSACTION");
      }
      if ((m = low.match(/^set sql_safe_updates ?= ?(0|1|on|off)$/))) { st.seguro = m[1] === "1" || m[1] === "on"; return ok(0); }
      if ((m = low.match(/^set (@\w+) ?= ?last_insert_id\(\)$/))) { st.vars[m[1]] = st.ultimoId; return ok(0); }
      if ((m = low.match(/^select (@\w+)$/))) { return tablaAscii([m[1]], [[st.vars[m[1]] !== undefined ? st.vars[m[1]] : null]]); }
      if (low === "select last_insert_id()") { return tablaAscii(["LAST_INSERT_ID()"], [[st.ultimoId]]); }
      if (/^(drop|alter|truncate) /.test(low)) {
        if (st.usuario === "app_gestion") { var t = (low.match(/^\w+ table (\w+)/) || [])[1] || "?"; throw { sql: true, msg: "ERROR 1142 (42000): " + low.split(" ")[0].toUpperCase() + " command denied to user 'app_gestion'@'localhost' for table '" + t + "'", nota: "✅ mínimo privilegio: app_gestion no puede tocar la estructura" }; }
        return com("(simulación: acá no dejamos borrar ni cambiar tablas. En el servidor real, root lo haría sin preguntar)");
      }
      if (/^create database gestion/.test(low)) { throw { sql: true, msg: "ERROR 1007 (HY000): Can't create database 'gestion'; database exists" }; }
      if ((m = low.match(/^create table (\w+)/))) { if (COLUMNAS[m[1]]) { throw { sql: true, msg: "ERROR 1050 (42S01): Table '" + m[1] + "' already exists" }; } return com("(simulación: esta consola no crea tablas nuevas)"); }
      if (/^create user 'app_gestion'/.test(low)) { throw { sql: true, msg: "ERROR 1396 (HY000): Operation CREATE USER failed for 'app_gestion'@'localhost'", nota: "ya existe: lo creaste en la lámina 15" }; }
      if (/^grant /.test(low)) { if (st.usuario !== "root") { throw { sql: true, msg: "ERROR 1044 (42000): Access denied for user 'app_gestion'@'localhost' to database 'gestion'" }; } return ok(0); }
      if (/^insert /.test(low)) { return insertar(s); }
      if (/^update /.test(low)) { return actualizar(s); }
      if (/^delete /.test(low)) { return borrar(s); }
      if (/^select /.test(low)) {
        if (!st.db && / from /.test(low)) { tablaValida("x"); }
        if (/ join /.test(low)) { return selectJoin(s, low); }
        if (/ group by /.test(low)) { return selectGroup(s, low); }
        return selectSimple(s, low);
      }
      throw errorSintaxis(s);
    }

    /* ---------- MySQL: una línea (con buffer para el "->") ---------- */
    function mysql(linea) {
      var l = linea.trim();
      if (!st.buffer && /^(exit|quit|\\q)\s*;?$/i.test(l)) {
        var extra = "";
        if (st.tx) { st.datos = st.tx; st.tx = null; extra = "\n" + com("saliste con una transacción abierta: se deshizo sola"); }
        st.modo = "bash"; st.buffer = ""; st.db = null;
        return "Bye" + extra;
      }
      if (!st.buffer && /^help\s*;?$/i.test(l)) { return AYUDA_BASH; }
      if (/\\c$/.test(l)) { st.buffer = ""; return null; }
      st.buffer += (st.buffer ? "\n" : "") + linea;
      var sinCom = st.buffer.split("\n").map(function (x) { return x.replace(/--\s.*$/, "").replace(/#.*$/, ""); }).join(" ").trim();
      if (!/;$/.test(sinCom) && !/\\g$/i.test(sinCom)) {
        if (!sinCom) { st.buffer = ""; return null; }
        var primera = sinCom.split(/\s+/)[0].toLowerCase();
        if (st.buffer.indexOf("\n") === -1) {
          if (COMANDOS_BASH.test(primera)) { return com("MySQL espera un ; (por eso el ->). Eso es de Linux: \\c para cancelar y EXIT; para volver a bash"); }
          if (CLAVES_SQL.indexOf(primera) === -1) { return com("MySQL espera el resto de la sentencia. Si era una parte suelta, \\c para cancelar"); }
        }
        return null;
      }
      st.buffer = "";
      var partes = separar(sinCom.replace(/\\g$/i, ";"), ";");
      var salidaTxt = [];
      partes.forEach(function (p) {
        try { var r = sentencia(p); if (r !== null && r !== undefined) { salidaTxt.push(r.indexOf("<span") > -1 || r.indexOf("<b>") > -1 ? r : esc(r)); } }
        catch (e) {
          if (e && e.sql) { salidaTxt.push(mal(e.msg) + (e.nota ? "\n" + com(e.nota) : "")); }
          else { salidaTxt.push(mal("ERROR 1064 (42000): You have an error in your SQL syntax") + "\n" + com("(simulación: no entendí esa sentencia. Escribí help;)")); }
        }
      });
      return salidaTxt.join("\n");
    }

    function ejecutar(cmd) {
      escribir((st.modo === "mysql" ? '<span class="t-u">' + promptActual() + "</span>" : promptActual()) + '<span class="t-cmd">' + esc(cmd) + "</span>");
      if (!cmd.trim() && st.modo === "bash") { return; }
      if (cmd.trim()) { historial.push(cmd); posHist = historial.length; }
      var r = st.modo === "mysql" ? mysql(cmd) : bash(cmd);
      if (r) { escribir(r); }
      actualizarPrompt();
    }

    raiz.querySelector("form").addEventListener("submit", function (e) {
      e.preventDefault();
      var cmd = entrada.value; entrada.value = "";
      ejecutar(cmd);
    });
    entrada.addEventListener("keydown", function (e) {
      if (e.key === "ArrowUp" && posHist > 0) { posHist -= 1; entrada.value = historial[posHist]; e.preventDefault(); }
      if (e.key === "ArrowDown") { posHist = Math.min(historial.length, posHist + 1); entrada.value = historial[posHist] || ""; e.preventDefault(); }
    });
    $$("[data-atajo]", raiz).forEach(function (b) {
      b.addEventListener("click", function () { entrada.value = b.getAttribute("data-atajo"); entrada.focus(); });
    });
    function bienvenida() {
      escribir("Welcome to Ubuntu 26.04.1 LTS (GNU/Linux 7.0.0-44-generic x86_64)\n\n  IPv4 address for enp0s3: 192.168.1.29\n\n" + com("Simulación de gestion-srv con la base gestion del Día 2. Escribí help."));
    }
    $("[data-repaso-reset]", raiz).addEventListener("click", function () {
      salida.innerHTML = ""; st = nuevoEstado();
      Object.keys(misiones).forEach(function (k) { misiones[k].classList.remove("hecha"); });
      bienvenida(); actualizarPrompt(); entrada.focus();
    });

    st = nuevoEstado();
    bienvenida();
    actualizarPrompt();
    raiz._probar = function (lista) { lista.forEach(ejecutar); return salida.textContent; };   /* para pruebas automáticas */
  });
})();
