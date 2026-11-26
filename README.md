# Cuadernillo digital  · Proyecto Integrador

Cuadernillo digital del **Proyecto Integrador de Software II** (Técnico en Programación, C.T.P. “Olga B. de Arko”, Ushuaia). Paso a paso, construimos un Sistema Web de Gestión de Legajos: títulos, inscripciones y orden de mérito, sobre un servidor Linux con Apache, MySQL y PHP.

👉 **Link:** https://prof-nkocussi2.github.io/cuadernillo-sistema-gestion/

**Prof. Nicolás A. Cussi**

## Qué tiene

Cada día del proyecto tiene su página, con:

- **Láminas** con lo que se hizo en el laboratorio: comandos y salidas reales del servidor `gestion-srv`.
- **Simuladores** para repasar: el recorrido de un pedido por LAMP, la red en modo puente y en NAT, el instalador de Ubuntu Server, el diagrama de la base, un JOIN visual, el orden de mérito, transacciones con y sin red, y terminales de repaso con misiones (la del Día 2 tiene bash y MySQL con la base `gestion` cargada), PHP paso a paso, un explorador de arrays, `switch` con y sin `break`, `date()` con zona horaria, GET y POST por dentro, `htmlspecialchars` contra XSS, el viaje de un pedido de PHP a MySQL, qué ve el usuario y qué queda en el log cuando algo falla, una consulta armada a mano contra una preparada (inyección SQL), `fetchAll` como array de arrays, la ida y vuelta de un alta con y sin redirigir, la cookie de sesión de ida y vuelta, texto plano contra md5 y `password_hash`, qué ve cada rol, un POST a la baja con y sin token CSRF, el listado de docentes por materia con lista blanca, un CSV abierto en Excel con y sin BOM, qué corre en el navegador y qué en el servidor, los eventos del DOM en vivo, el mismo dato validado por cuatro caminos, un buscador en vivo fila por fila, `fetch` a un PHP que devuelve JSON paso a paso, qué archivo sirve cada URL con un Alias de Apache, Git con commits, ramas, merge y push, una calculadora de permisos con setgid, las dos capas de una carpeta compartida con Samba, y permisos de compartido contra NTFS.
- **Para profundizar:** lo que te pueden preguntar en la defensa y los problemas que aparecieron.
- **Preguntas de repaso:** cinco por día, con un reloj de 60 segundos para responder en voz alta y una **respuesta modelo** para comparar.
- **Resumen** con lo que quedó hecho y los comandos del día.

Se lee en el celular y en la computadora. El botón **PDF** arma las hojas A4.

## Días

| Día | Tema | Estado |
|---|---|---|
| 1 | Laboratorio + LAMP | ✅ Listo |
| 2 | SQL desde cero | ✅ Listo |
| 3 | PHP básico | ✅ Listo |
| 4 | PHP + MySQL | ✅ Listo |
| 5 | Login, seguridad y listados | ✅ Listo |
| 6 | JavaScript + Git | ✅ Listo |
| 7 | Linux admin + archivos | ✅ Listo |
| 8 | Redes, impresoras y hardware | Próximamente |
| 9 | Defensa del proyecto | Próximamente |

## Estructura

```
index.html              portada e índice de días
dias/diaNN.html         una página por día
assets/css/estilos.css  paleta, componentes, simuladores y hoja A4
assets/js/comun.js      PDF, barra de partes, "✓ Visto" y botón Copiar
assets/js/preguntas.js  reloj de la autoevaluación
assets/js/diaNN.js      simuladores de cada día
assets/fonts/           Barlow (SIL Open Font License)
```

HTML, CSS y JavaScript, sin dependencias ni servidor. Los simuladores son una simulación: nada sale del navegador.
