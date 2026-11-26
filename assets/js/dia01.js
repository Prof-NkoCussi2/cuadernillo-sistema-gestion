/* ==========================================================
   Sistema de Legajos — dia01.js
   Simuladores del Día 1 (Laboratorio + LAMP):
   1. Recorrido de un pedido por LAMP          [data-flujo]
   2. Red de la VM: modo puente vs NAT          [data-red]
   3. Instalador de Ubuntu Server               [data-ub]
   4. Terminal de repaso del servidor           [data-repaso]
   5. Qué ve un espía: Telnet vs SSH            [data-espia]
   Todo es una simulación: nada sale del navegador.
   ========================================================== */
(function () {
  "use strict";

  function $(sel, raiz) { return (raiz || document).querySelector(sel); }
  function $$(sel, raiz) { return Array.prototype.slice.call((raiz || document).querySelectorAll(sel)); }

  /* ========================================================
     1. Recorrido de un pedido
     ======================================================== */
  var RECORRIDOS = {
    php: [
      { n: ["nav"], v: [], t: "1 · El navegador pide",
        p: "Escribís <code>http://192.168.1.29/prueba.php</code>. El navegador arma un pedido HTTP y lo manda a la IP del servidor, al puerto 80." },
      { n: ["apache"], v: ["v1"], t: "2 · Apache recibe",
        p: "Apache escucha en el puerto 80. Ve que el archivo termina en <code>.php</code>: no lo manda tal cual, se lo pasa a PHP." },
      { n: ["php"], v: ["v2"], t: "3 · PHP ejecuta el código",
        p: "PHP lee <code>prueba.php</code> y ejecuta sus instrucciones. Cuando llega a la consulta, necesita datos de la base." },
      { n: ["mysql"], v: ["v3"], t: "4 · MySQL responde",
        p: "PHP se conecta a MySQL en <code>127.0.0.1:3306</code> con el usuario <code>lab</code> y pide <code>SELECT VERSION()</code>. MySQL le devuelve el dato." },
      { n: ["php"], v: ["v3"], t: "5 · PHP arma el HTML",
        p: "Con el dato de MySQL, PHP genera el texto final: <code>✅ LAMP OK — PHP 8.5.4…</code>. Ya es HTML común." },
      { n: ["nav"], v: ["v1", "v2"], t: "6 · El navegador muestra",
        p: "Apache le devuelve ese HTML al navegador. <strong>El navegador nunca ve el código PHP</strong> ni la contraseña de MySQL: solo el resultado." }
    ],
    html: [
      { n: ["nav"], v: [], t: "1 · El navegador pide",
        p: "Escribís <code>http://192.168.1.29/</code>. El navegador pide la página principal al puerto 80." },
      { n: ["apache"], v: ["v1"], t: "2 · Apache busca el archivo",
        p: "Apache busca <code>index.html</code> en <code>/var/www/html/</code>. Es un archivo <strong>estático</strong>: no tiene código para ejecutar." },
      { n: ["nav"], v: ["v1"], s: ["php", "mysql"], t: "3 · Lo devuelve tal cual",
        p: "Apache lo manda tal como está en el disco. <strong>PHP y MySQL no participan.</strong> Por eso la página “It works!” anduvo antes de instalar PHP." }
    ]
  };

  $$("[data-flujo]").forEach(function (raiz) {
    var modo = "php", paso = 0;
    var texto = $(".flujo__paso", raiz);
    var ant = $("[data-flujo-ant]", raiz), sig = $("[data-flujo-sig]", raiz);
    var botonesModo = $$("[data-flujo-modo]", raiz);

    function dibujar() {
      var lista = RECORRIDOS[modo], p = lista[paso];
      $$(".nodo", raiz).forEach(function (g) {
        var id = g.getAttribute("data-nodo");
        g.classList.toggle("activo", p.n.indexOf(id) > -1);
        g.classList.toggle("salta", !!(p.s && p.s.indexOf(id) > -1));
      });
      $$(".via", raiz).forEach(function (v) { v.classList.toggle("activa", p.v.indexOf(v.getAttribute("data-via")) > -1); });
      texto.innerHTML = "<b>Paso " + (paso + 1) + " de " + lista.length + "</b><p><strong>" + p.t.replace(/^\d · /, "") + ".</strong> " + p.p + "</p>";
      ant.disabled = paso === 0;
      sig.textContent = paso === lista.length - 1 ? "↺ Empezar de nuevo" : "Siguiente ▶";
    }
    sig.addEventListener("click", function () { paso = paso === RECORRIDOS[modo].length - 1 ? 0 : paso + 1; dibujar(); });
    ant.addEventListener("click", function () { if (paso > 0) { paso -= 1; dibujar(); } });
    botonesModo.forEach(function (b) {
      b.addEventListener("click", function () {
        modo = b.getAttribute("data-flujo-modo"); paso = 0;
        botonesModo.forEach(function (o) { o.setAttribute("aria-pressed", o === b ? "true" : "false"); });
        dibujar();
      });
    });
    dibujar();
  });

  /* ========================================================
     2. Modo puente vs NAT
     ======================================================== */
  var PRUEBAS = {
    puente: {
      ping: { ok: true, t: "<strong>✅ Responde.</strong> <code>ping 192.168.1.29</code> → <code>Respuesta desde 192.168.1.29: bytes=32 tiempo&lt;1m TTL=64</code>. Windows y la VM están en la misma red (<code>192.168.1.0/24</code>): se ven directo." },
      ssh:  { ok: true, t: "<strong>✅ Entra.</strong> <code>ssh nkocussi@192.168.1.29</code> pide la contraseña y abre la sesión. Desde cualquier PC de la red se llegaría igual." },
      web:  { ok: true, t: "<strong>✅ Carga.</strong> <code>http://192.168.1.29</code> muestra la página de Apache. Un compañero en la misma red también la vería." },
      inet: { ok: true, t: "<strong>✅ Sale a internet.</strong> La VM usa como puerta de enlace al router (<code>192.168.1.1</code>), igual que tu PC." }
    },
    nat: {
      ping: { ok: false, t: "<strong>❌ No llega.</strong> La VM está en la red interna de VirtualBox (<code>10.0.2.15</code>), escondida detrás de tu PC. Desde Windows no hay camino directo a esa IP." },
      ssh:  { ok: false, t: "<strong>❌ No entra</strong>, salvo que configures <strong>reenvío de puertos</strong> en VirtualBox (por ejemplo, 2222 → 22) y te conectes con <code>ssh -p 2222 nkocussi@127.0.0.1</code>." },
      web:  { ok: false, t: "<strong>❌ No carga</strong>, salvo con reenvío de puertos (8080 → 80) y entrando a <code>http://localhost:8080</code>. Otras PC de la red no la verían." },
      inet: { ok: true, t: "<strong>✅ Sale a internet.</strong> Por eso <code>apt update</code> funciona en NAT. Lo que no se puede es <em>entrar</em> desde afuera." }
    }
  };

  $$("[data-red]").forEach(function (raiz) {
    raiz.classList.add("js-listo");
    var modo = "puente", ultima = null;
    var res = $(".red-res", raiz);
    var figuras = $$("[data-red-fig]", raiz);
    var botonesModo = $$("[data-red-modo]", raiz);
    function mostrar() {
      figuras.forEach(function (f) { f.hidden = f.getAttribute("data-red-fig") !== modo; });
      if (ultima) {
        var r = PRUEBAS[modo][ultima];
        res.hidden = false;
        res.className = "red-res " + (r.ok ? "red-res--ok" : "red-res--mal");
        res.innerHTML = r.t;
      } else { res.hidden = true; }
    }
    botonesModo.forEach(function (b) {
      b.addEventListener("click", function () {
        modo = b.getAttribute("data-red-modo");
        botonesModo.forEach(function (o) { o.setAttribute("aria-pressed", o === b ? "true" : "false"); });
        mostrar();
      });
    });
    $$("[data-red-prueba]", raiz).forEach(function (b) {
      b.addEventListener("click", function () { ultima = b.getAttribute("data-red-prueba"); mostrar(); });
    });
    mostrar();
  });

  /* ========================================================
     3. Instalador de Ubuntu Server
     ======================================================== */
  $$("[data-ub]").forEach(function (raiz) {
    var pantallas = $$(".ub__pantalla", raiz);
    var barra = $(".ub__barra", raiz);
    var guia = $(".ub-guia", raiz);
    var atras = $("[data-ub-atras]", raiz), sig = $("[data-ub-sig]", raiz);
    var actual = 0, reloj = null;

    /* Reglas de cada pantalla: devuelven "" si se puede seguir, o el aviso */
    var REGLAS = {
      tipo: function (p) { return $("input[value='server']", p).checked ? "" : "Elegí <b>Ubuntu Server</b>: la versión <em>minimized</em> viene sin herramientas que vas a usar."; },
      lv: function (p) { return p.getAttribute("data-lv-ok") === "1" ? "" : "Todavía queda <b>11.500G libres</b>. Entrá a <b>ubuntu-lv</b> (botón de la tabla) y poné el tamaño máximo."; },
      perfil: function (p) {
        var c = $$("input", p), vacio = c.some(function (i) { return !i.value.trim(); });
        if (vacio) { return "Completá todos los campos."; }
        if (c[3].value !== c[4].value) { return "Las dos contraseñas no coinciden."; }
        return "";
      },
      ssh: function (p) { return $("input[type='checkbox']", p).checked ? "" : "Sin <b>OpenSSH server</b> no vas a poder entrar desde Windows. Marcalo con la barra espaciadora."; },
      snaps: function (p) { return $$("input:checked", p).length ? "No marques ningún snap: MySQL y el resto los instalamos con <code>apt</code>." : ""; }
    };

    function regla(p) { var r = REGLAS[p.getAttribute("data-regla")]; return r ? r(p) : ""; }

    function mostrar() {
      var p = pantallas[actual];
      pantallas.forEach(function (o, i) { o.hidden = i !== actual; });
      barra.textContent = p.getAttribute("data-titulo");
      var clave = p.hasAttribute("data-clave");
      guia.className = "ub-guia" + (clave ? " ub-guia--clave" : "") + (p.hasAttribute("data-fin") ? " ub-guia--ok" : "");
      guia.innerHTML = "<b>Pantalla " + (actual + 1) + " de " + pantallas.length + (clave ? " · ¡esta cambia!" : "") + "</b><span>" + p.getAttribute("data-guia") + "</span>";
      atras.disabled = actual === 0 || p.hasAttribute("data-instalando") || p.hasAttribute("data-fin");
      sig.hidden = p.hasAttribute("data-sin-sig");
      sig.textContent = p.getAttribute("data-boton") || "Hecho";
      sig.className = "ub__boton ub__boton--sig";
      if (p.hasAttribute("data-instalando")) { instalar(p); }
    }

    function avisar(texto) {
      guia.className = "ub-guia ub-guia--clave";
      guia.innerHTML = "<b>Antes de seguir</b><span>" + texto + "</span>";
    }

    function instalar(p) {
      var barraProg = $(".ub__progreso span", p), log = $(".ub__log", p), pasos = log.getAttribute("data-pasos").split("|");
      var i = 0;
      sig.disabled = true; sig.textContent = "Reboot Now";
      barraProg.style.width = "0";
      log.textContent = "";
      window.clearInterval(reloj);
      reloj = window.setInterval(function () {
        log.textContent += (i ? "\n" : "") + pasos[i];
        i += 1;
        barraProg.style.width = Math.round(i / pasos.length * 100) + "%";
        if (i >= pasos.length) { window.clearInterval(reloj); sig.disabled = false; }
      }, 650);
    }

    sig.addEventListener("click", function () {
      var p = pantallas[actual];
      var aviso = regla(p);
      if (aviso) { avisar(aviso); return; }
      if (p.hasAttribute("data-fin")) { actual = 0; reiniciar(); mostrar(); return; }
      if (actual < pantallas.length - 1) { actual += 1; mostrar(); }
    });
    atras.addEventListener("click", function () { if (actual > 0) { window.clearInterval(reloj); sig.disabled = false; actual -= 1; mostrar(); } });

    /* Diálogo de acción destructiva */
    $$("[data-ub-no]", raiz).forEach(function (b) { b.addEventListener("click", function () { actual -= 1; mostrar(); }); });
    $$("[data-ub-continuar]", raiz).forEach(function (b) { b.addEventListener("click", function () { actual += 1; mostrar(); }); });

    /* Editar ubuntu-lv */
    $$("[data-ub-lv]", raiz).forEach(function (p) {
      var abrir = $("[data-lv-abrir]", p), form = $(".ub__dialogo", p), campo = $("input", form), guardarLv = $("[data-lv-guardar]", p);
      abrir.addEventListener("click", function () { form.hidden = false; campo.focus(); });
      $("[data-lv-max]", p).addEventListener("click", function () { campo.value = "22.996G"; });
      guardarLv.addEventListener("click", function () {
        var v = parseFloat(campo.value.replace(",", "."));
        if (!(v > 0) || v > 22.996) { avisar("El tamaño tiene que estar entre 0 y <b>22.996G</b> (el máximo que entra en el grupo)."); return; }
        var libre = Math.max(0, 22.996 - v);
        $$("[data-lv-tam]", p).forEach(function (n) { n.textContent = v.toFixed(3) + "G"; });
        $("[data-lv-libre]", p).textContent = libre.toFixed(3) + "G";
        form.hidden = true;
        if (libre < 0.01) { p.setAttribute("data-lv-ok", "1"); guia.className = "ub-guia ub-guia--ok"; guia.innerHTML = "<b>¡Bien!</b><span>Ahora <code>/</code> usa todo el grupo LVM. Ya podés apretar <b>Hecho</b>.</span>"; }
        else { p.setAttribute("data-lv-ok", "0"); avisar("Todavía quedan <b>" + libre.toFixed(3) + "G</b> sin usar. Poné el máximo: <b>22.996G</b>."); }
      });
    });

    /* Resaltar la opción elegida en las listas */
    $$(".ub__op input", raiz).forEach(function (inp) {
      inp.addEventListener("change", function () {
        $$("input[name='" + inp.name + "']", raiz).forEach(function (o) { o.parentNode.classList.toggle("ub__op--on", o.checked); });
        if (inp.type === "checkbox") { inp.parentNode.classList.toggle("ub__op--on", inp.checked); }
      });
    });

    function reiniciar() {
      $$("[data-ub-lv]", raiz).forEach(function (p) {
        p.setAttribute("data-lv-ok", "0");
        $$("[data-lv-tam]", p).forEach(function (n) { n.textContent = "11.496G"; });
        $("[data-lv-libre]", p).textContent = "11.500G";
        $("input", p).value = "11.496G";
      });
      $$("[data-ub-reset]", raiz).forEach(function (i) {
        if (i.type === "checkbox" || i.type === "radio") { i.checked = i.hasAttribute("data-def"); i.parentNode.classList.toggle("ub__op--on", i.checked); }
        else { i.value = i.getAttribute("data-def") || ""; }
      });
    }
    reiniciar();
    mostrar();
  });

  /* ========================================================
     4. Terminal de repaso
     ======================================================== */
  var PROMPT = '<span class="t-u">nkocussi@gestion-srv</span>:<span class="t-r">~</span>$ ';

  var SALIDAS = {
    hostnameI: "192.168.1.29 ",
    ipa: [
      "1: lo: <LOOPBACK,UP,LOWER_UP> mtu 65536 qdisc noqueue state UNKNOWN group default qlen 1000",
      "    link/loopback 00:00:00:00:00:00 brd 00:00:00:00:00:00",
      "    inet <span class=\"t-cian\">127.0.0.1</span>/8 scope host lo",
      "2: <span class=\"t-ok\">enp0s3</span>: <BROADCAST,MULTICAST,UP,LOWER_UP> mtu 1500 qdisc fq_codel state <span class=\"t-ok\">UP</span> group default qlen 1000",
      "    link/ether 08:00:27:3c:7a:0b brd ff:ff:ff:ff:ff:ff",
      "    inet <span class=\"t-cian\">192.168.1.29</span>/24 metric 100 brd 192.168.1.255 scope global dynamic enp0s3",
      "       valid_lft 85912sec preferred_lft 85912sec"
    ].join("\n"),
    phpv: [
      "PHP 8.5.4 (cli) (built: Nov 19 2026 00:22:49) (NTS)",
      "Copyright (c) The PHP Group",
      "Built by Ubuntu",
      "Zend Engine v4.5.4, Copyright (c) Zend Technologies",
      "    with Zend OPcache v8.5.4, Copyright (c), by Zend Technologies"
    ].join("\n"),
    phpm: '<span class="t-mal">mysql</span>i\n<span class="t-mal">mysql</span>nd\npdo_<span class="t-mal">mysql</span>',
    ss: [
      "State   Recv-Q  Send-Q   Local Address:Port   Peer Address:Port  Process",
      "LISTEN  0       4096    127.0.0.53%lo:53           0.0.0.0:*      users:((\"systemd-resolve\",pid=593,fd=17))",
      "LISTEN  0       4096       127.0.0.54:53           0.0.0.0:*      users:((\"systemd-resolve\",pid=593,fd=19))",
      "LISTEN  0       151         <span class=\"t-cian\">127.0.0.1:3306</span>         0.0.0.0:*      users:((\"<span class=\"t-ok\">mysqld</span>\",pid=3029,fd=24))",
      "LISTEN  0       4096           <span class=\"t-cian\">0.0.0.0:22</span>           0.0.0.0:*      users:((\"<span class=\"t-ok\">sshd</span>\",pid=1411,fd=3),(\"systemd\",pid=1,fd=208))",
      "LISTEN  0       70         127.0.0.1:33060         0.0.0.0:*      users:((\"mysqld\",pid=3029,fd=21))",
      "LISTEN  0       4096              [::]:22              [::]:*      users:((\"sshd\",pid=1411,fd=4),(\"systemd\",pid=1,fd=210))",
      "LISTEN  0       511                 <span class=\"t-cian\">*:80</span>                 *:*      users:((\"<span class=\"t-ok\">apache2</span>\",pid=10200,fd=4),(\"apache2\",pid=10174,fd=4),…)"
    ].join("\n"),
    df: "Filesystem                         Size  Used Avail Use% Mounted on\n/dev/mapper/ubuntu--vg-ubuntu--lv   23G  5,9G   16G  28% /",
    vgs: "  VG        #PV #LV #SN Attr   VSize   VFree\n  ubuntu-vg   1   1   0 wz--n- <23,00g    0 ",
    lvextend: "  New size (5887 extents) matches existing size (5887 extents).",
    aptUpdate: "Hit:1 http://archive.ubuntu.com/ubuntu resolute InRelease\nHit:2 http://archive.ubuntu.com/ubuntu resolute-updates InRelease\nHit:3 http://security.ubuntu.com/ubuntu resolute-security InRelease\nReading package lists... Done\nBuilding dependency tree... Done\nReading state information... Done\nAll packages are up to date.",
    aptSinRoot: "<span class=\"t-mal\">E: Could not open lock file /var/lib/apt/lists/lock - open (13: Permission denied)\nE: Unable to lock directory /var/lib/apt/lists/</span>\n<span class=\"t-com\">  ← sin sudo no podés instalar ni actualizar: hace falta ser administrador.</span>",
    configtest: "Syntax OK",
    accessLog: "192.168.1.10 - - [21/Nov/2026:05:28:31 +0000] \"GET / HTTP/1.1\" 200 3138 \"-\" \"Mozilla/5.0 (Windows NT 10.0; Win64; x64)…\"\n192.168.1.10 - - [21/Nov/2026:05:43:02 +0000] \"GET /info.php HTTP/1.1\" 200 21877 \"-\" \"Mozilla/5.0 (Windows NT 10.0; Win64; x64)…\"\n192.168.1.10 - - [21/Nov/2026:05:46:15 +0000] \"GET /prueba.php HTTP/1.1\" 200 254 \"-\" \"Mozilla/5.0 (Windows NT 10.0; Win64; x64)…\"",
    mysqlBanner: "Welcome to the MySQL monitor.  Commands end with ; or \\g.\nYour MySQL connection id is 12\nServer version: 8.4.11-0ubuntu0.26.04.1 (Ubuntu)\n\nType 'help;' or '\\h' for help. Type '\\c' to clear the current input statement.",
    mysqlSinSudo: "<span class=\"t-mal\">ERROR 1698 (28000): Access denied for user 'nkocussi'@'localhost'</span>\n<span class=\"t-com\">  ← root de MySQL usa auth_socket: solo entra quien usa sudo (sudo mysql).</span>",
    version: "+-------------------------+\n| VERSION()               |\n+-------------------------+\n| 8.4.11-0ubuntu0.26.04.1 |\n+-------------------------+\n1 row in set (0,00 sec)",
    databases: "+--------------------+\n| Database           |\n+--------------------+\n| information_schema |\n| mysql              |\n| performance_schema |\n| sys                |\n+--------------------+\n4 rows in set (0,00 sec)",
    databasesLab: "+--------------------+\n| Database           |\n+--------------------+\n| information_schema |\n| performance_schema |\n+--------------------+\n2 rows in set (0,00 sec)\n<span class=\"t-com\">  ← lab no ve la base mysql: todavía no le dimos permisos sobre nada.</span>",
    usuarios: [
      "+------------------+-----------+-----------------------+",
      "| user             | host      | plugin                |",
      "+------------------+-----------+-----------------------+",
      "| debian-sys-maint | localhost | auth_socket           |",
      "| lab              | localhost | caching_sha2_password |",
      "| mysql.infoschema | localhost | caching_sha2_password |",
      "| mysql.session    | localhost | caching_sha2_password |",
      "| mysql.sys        | localhost | caching_sha2_password |",
      "| root             | localhost | auth_socket           |",
      "+------------------+-----------+-----------------------+",
      "6 rows in set (0,00 sec)"
    ].join("\n"),
    usuariosLab: "<span class=\"t-mal\">ERROR 1142 (42000): SELECT command denied to user 'lab'@'localhost' for table 'user'</span>\n<span class=\"t-com\">  ← mínimo privilegio: lab no puede leer la tabla de usuarios. Eso es lo correcto.</span>",
    curlOk: "<!DOCTYPE html PUBLIC \"-//W3C//DTD XHTML 1.0 Transitional//EN\" …>\n<html xmlns=\"http://www.w3.org/1999/xhtml\">\n  <head>\n    <title>Apache2 Ubuntu Default Page: It works</title>\n<span class=\"t-com\">  … (sigue el HTML de la página) …</span>",
    curlMal: "<span class=\"t-mal\">curl: (7) Failed to connect to localhost port 80 after 0 ms: Couldn't connect to server</span>\n<span class=\"t-com\">  ← Apache está detenido: nadie atiende el puerto 80.</span>",
    ayuda: [
      "<b>Comandos que entiende esta terminal</b> (los mismos que usaste hoy):",
      "  hostname -I · ip a · whoami · ls /var/www/html",
      "  systemctl status apache2|mysql|ssh · systemctl is-active apache2 mysql",
      "  sudo systemctl stop|start|restart|reload apache2 · curl http://localhost",
      "  sudo apache2ctl configtest · sudo tail /var/log/apache2/access.log",
      "  php -v · php -m | grep -i mysql · sudo ss -tlnp",
      "  df -h / · sudo vgs · sudo lvextend -r -l +100%FREE /dev/ubuntu-vg/ubuntu-lv",
      "  sudo apt update · sudo mysql · mysql -u lab -p",
      "  Dentro de MySQL: SELECT VERSION(); · SHOW DATABASES; · SELECT user, host, plugin FROM mysql.user; · EXIT;",
      "  clear · ↑ ↓ para repetir comandos"
    ].join("\n")
  };

  function estado(servicio, activo) {
    var datos = {
      apache2: { d: "The Apache HTTP Server", u: "/usr/lib/systemd/system/apache2.service", pid: "2143 (apache2)", mem: "5.6M", extra: "   Status: \"Total requests: 3; Idle/Busy workers 100/0;Requests/sec: 0.01\"" },
      mysql: { d: "MySQL Community Server", u: "/usr/lib/systemd/system/mysql.service", pid: "3029 (mysqld)", mem: "362.4M", extra: "   Status: \"Server is operational\"" },
      ssh: { d: "OpenBSD Secure Shell server", u: "/usr/lib/systemd/system/ssh.service", pid: "1411 (sshd)", mem: "3.2M", extra: "" }
    }[servicio];
    var cab = '<span class="' + (activo ? "t-ok" : "t-mal") + '">●</span> ' + servicio + ".service - " + datos.d + "\n" +
      "     Loaded: loaded (" + datos.u + "; <span class=\"t-ok\">enabled</span>; preset: <span class=\"t-ok\">enabled</span>)\n";
    if (!activo) {
      return cab + "     Active: inactive (dead) since Sat 2026-11-21 05:51:10 UTC; 4s ago\n" +
        "<span class=\"t-com\">  ← detenido: hay que arrancarlo con sudo systemctl start " + servicio + "</span>";
    }
    return cab + "     Active: <span class=\"t-ok\">active (running)</span> since Sat 2026-11-21 05:27:45 UTC; 23min ago\n" +
      "   Main PID: " + datos.pid + "\n" + (datos.extra ? datos.extra + "\n" : "") + "     Memory: " + datos.mem;
  }

  $$("[data-repaso]").forEach(function (raiz) {
    var salida = $(".repaso__salida", raiz);
    var entrada = $("input", raiz);
    var promptVis = $(".repaso__prompt", raiz);
    var misiones = {};
    $$("[data-mision]", raiz).forEach(function (li) { misiones[li.getAttribute("data-mision")] = li; });
    var historial = [], posHist = 0;
    var st = { apache: true, mysql: null, apacheParado: false, curlFallo: false };

    function escribir(html) { salida.innerHTML += html + "\n"; salida.scrollTop = salida.scrollHeight; }
    function esc(t) { return t.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;"); }
    function cumplir(id) { if (misiones[id]) { misiones[id].classList.add("hecha"); } }
    function promptActual() { return st.mysql ? "mysql&gt; " : PROMPT; }
    function actualizarPrompt() { promptVis.innerHTML = promptActual(); entrada.setAttribute("aria-label", st.mysql ? "Comando de MySQL" : "Comando de la terminal"); }

    function sql(cmd) {
      var c = cmd.toLowerCase().replace(/\s+/g, " ").replace(/\s*;\s*$/, ";").trim();
      if (/^(exit|quit|\\q);?$/.test(c)) { st.mysql = null; return "Bye"; }
      if (!/;$/.test(c)) { return "<span class=\"t-com\">    -> (en MySQL cada comando termina con punto y coma: probá agregar ;)</span>"; }
      if (c === "select version();") { return SALIDAS.version; }
      if (c === "show databases;") { return st.mysql === "lab" ? SALIDAS.databasesLab : SALIDAS.databases; }
      if (/^select user, ?host, ?plugin from mysql\.user;$/.test(c)) {
        if (st.mysql === "lab") { return SALIDAS.usuariosLab; }
        cumplir("usuarios"); return SALIDAS.usuarios;
      }
      if (c === "select user();" || c === "select current_user();") { return "+----------------+\n| " + (st.mysql === "lab" ? "lab@localhost " : "root@localhost") + " |\n+----------------+"; }
      return "<span class=\"t-mal\">ERROR 1064 (42000): You have an error in your SQL syntax; check the manual that corresponds to your MySQL server version</span>\n<span class=\"t-com\">  ← esta terminal entiende: SELECT VERSION(); · SHOW DATABASES; · SELECT user, host, plugin FROM mysql.user; · EXIT;</span>";
    }

    function bash(cmd) {
      var c = cmd.replace(/\s+/g, " ").trim();
      var sudo = /^sudo /.test(c);
      var s = c.replace(/^sudo /, "");
      if (s === "help" || s === "ayuda") { return SALIDAS.ayuda; }
      if (s === "clear") { salida.innerHTML = ""; return null; }
      if (s === "hostname -I") { cumplir("ip"); return SALIDAS.hostnameI; }
      if (s === "ip a" || s === "ip addr" || s === "ip address") { cumplir("ip"); return SALIDAS.ipa; }
      if (s === "hostname") { return "gestion-srv"; }
      if (s === "whoami") { return sudo ? "root" : "nkocussi"; }
      if (s === "pwd") { return "/home/nkocussi"; }
      if (s === "ls /var/www/html" || s === "ls /var/www/html/") { return "index.html"; }
      if (s === "cat /etc/hostname") { return "gestion-srv"; }
      var m = s.match(/^systemctl status (apache2|mysql|ssh)(\.service)?( --no-pager)?$/);
      if (m) { if (m[1] === "apache2" && st.apache) { cumplir("apache"); } return estado(m[1], m[1] !== "apache2" || st.apache); }
      m = s.match(/^systemctl is-active ((?:(?:apache2|mysql|ssh) ?)+)$/);
      if (m) {
        return m[1].trim().split(" ").map(function (x) {
          if (x === "apache2" && st.apache) { cumplir("apache"); }
          return x === "apache2" && !st.apache ? "<span class=\"t-mal\">inactive</span>" : "<span class=\"t-ok\">active</span>";
        }).join("\n");
      }
      m = s.match(/^systemctl (stop|start|restart|reload|enable) (apache2|mysql|ssh)$/);
      if (m) {
        if (!sudo) { return "<span class=\"t-mal\">Failed to " + m[1] + " " + m[2] + ".service: Access denied</span>\n<span class=\"t-com\">  ← para manejar servicios hace falta sudo.</span>"; }
        if (m[2] === "apache2") {
          if (m[1] === "stop") { st.apache = false; st.apacheParado = true; }
          if (m[1] === "start" || m[1] === "restart") {
            st.apache = true;
            if (st.apacheParado && st.curlFallo) { cumplir("parar"); }
          }
          if (m[1] === "reload" && !st.apache) { return "<span class=\"t-mal\">apache2.service is not active, cannot reload.</span>"; }
        }
        return "";
      }
      if (/^curl (-s )?(http:\/\/)?(localhost|127\.0\.0\.1|192\.168\.1\.29)\/?$/.test(s)) {
        if (st.apache) { return SALIDAS.curlOk; }
        st.curlFallo = true; return SALIDAS.curlMal;
      }
      if (s === "apache2ctl configtest" || s === "apachectl configtest") { return SALIDAS.configtest; }
      if (/^tail( -n ?\d+)? \/var\/log\/apache2\/access\.log$/.test(s)) { return sudo ? SALIDAS.accessLog : "<span class=\"t-mal\">tail: cannot open '/var/log/apache2/access.log' for reading: Permission denied</span>"; }
      if (s === "php -v" || s === "php --version") { return SALIDAS.phpv; }
      if (/^php -m \| grep -i mysql$/.test(s)) { cumplir("php"); return SALIDAS.phpm; }
      if (s === "ss -tlnp") {
        if (!sudo) { return SALIDAS.ss.replace(/users:\(\(.*$/gm, "").replace(/ +$/gm, "") + "\n<span class=\"t-com\">  ← sin sudo no ves qué proceso usa cada puerto. Probá: sudo ss -tlnp</span>"; }
        cumplir("puertos"); return SALIDAS.ss;
      }
      if (s === "df -h /" || s === "df -h") { return SALIDAS.df; }
      if (s === "vgs") { return sudo ? SALIDAS.vgs : "<span class=\"t-mal\">  WARNING: Running as a non-root user. Functionality may be unavailable.</span>"; }
      if (/^lvextend -r -l \+100%FREE \/dev\/ubuntu-vg\/ubuntu-lv$/.test(s)) { return sudo ? SALIDAS.lvextend : "<span class=\"t-mal\">  User does not have permission.</span>"; }
      if (s === "apt update" || s === "apt-get update") { return sudo ? SALIDAS.aptUpdate : SALIDAS.aptSinRoot; }
      if (/^apt (install|upgrade)/.test(s)) { return sudo ? "Reading package lists... Done\n<span class=\"t-com\">  (simulación: en el servidor ya está todo instalado y actualizado)</span>" : SALIDAS.aptSinRoot; }
      if (s === "mysql") {
        if (!sudo) { return SALIDAS.mysqlSinSudo; }
        st.mysql = "root"; return SALIDAS.mysqlBanner;
      }
      if (s === "mysql -u lab -p" || s === "mysql -ulab -p") { st.mysql = "lab"; return "Enter password: ********\n" + SALIDAS.mysqlBanner; }
      if (s === "exit" || s === "logout") { return "logout\nConnection to 192.168.1.29 closed.\n\n<span class=\"t-com\">PS C:\\Users\\Nico&gt; ssh nkocussi@192.168.1.29   ← (simulación: volvés a entrar)</span>\nWelcome to Ubuntu 26.04.1 LTS (GNU/Linux 7.0.0-44-generic x86_64)"; }
      if (s === "reboot" || s === "poweroff") { return sudo ? "<span class=\"t-com\">(simulación: acá no reiniciamos. En la VM se cortaría el SSH; esperás ~30 s y volvés a conectarte.)</span>" : "<span class=\"t-mal\">Call to Reboot failed: Access denied</span>"; }
      if (/^nano /.test(s)) { return "<span class=\"t-com\">(simulación: nano no se abre acá. Guardar: Ctrl+O → Enter · Salir: Ctrl+X)</span>"; }
      var prog = s.split(" ")[0];
      return "<span class=\"t-mal\">" + esc(prog) + ": command not found</span>\n<span class=\"t-com\">  ← escribí help para ver los comandos que entiende esta terminal.</span>";
    }

    function ejecutar(cmd) {
      escribir(promptActual() + '<span class="t-cmd">' + esc(cmd) + "</span>");
      if (!cmd.trim()) { return; }
      historial.push(cmd); posHist = historial.length;
      var r = st.mysql ? sql(cmd) : bash(cmd);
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
    $("[data-repaso-reset]", raiz).addEventListener("click", function () {
      salida.innerHTML = ""; st = { apache: true, mysql: null, apacheParado: false, curlFallo: false };
      Object.keys(misiones).forEach(function (k) { misiones[k].classList.remove("hecha"); });
      bienvenida(); actualizarPrompt(); entrada.focus();
    });

    function bienvenida() {
      escribir("Welcome to Ubuntu 26.04.1 LTS (GNU/Linux 7.0.0-44-generic x86_64)\n\n  IPv4 address for enp0s3: 192.168.1.29\n\n<span class=\"t-com\">Simulación del servidor gestion-srv. Escribí help para ver los comandos.</span>");
    }
    bienvenida();
    actualizarPrompt();
  });
  /* ========================================================
     5. ¿Qué ve un espía en la red? Telnet vs SSH
     ======================================================== */
  $$("[data-espia]").forEach(function (raiz) {
    raiz.classList.add("js-listo");
    var cajas = $$("[data-espia-caja]", raiz);
    var botones = $$("[data-espia-modo]", raiz);
    function mostrar(modo) {
      cajas.forEach(function (c) { c.hidden = c.getAttribute("data-espia-caja") !== modo; });
      botones.forEach(function (b) { b.setAttribute("aria-pressed", b.getAttribute("data-espia-modo") === modo ? "true" : "false"); });
    }
    botones.forEach(function (b) { b.addEventListener("click", function () { mostrar(b.getAttribute("data-espia-modo")); }); });
    mostrar("telnet");
  });
})();
