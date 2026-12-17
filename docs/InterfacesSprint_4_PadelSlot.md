**Coevaluación**

Javier Oliveros Lepe: XX%

Alberto Rueda Romero: XX%

Pablo Márquez López: XX%

Ismael Frías Fernández: XX%

# Memoria Técnica - Sprint 4: Accesibilidad, SEO y Rendimiento (`PadelSlot`)

El objetivo de este sprint ha sido que **PadelSlot** pueda usarla cualquier persona, también quien navega solo con teclado, con lector de pantalla o con baja visión, y que los buscadores entiendan qué páginas deben mostrar. Para ello se ha medido primero el estado de partida con herramientas automáticas, se ha completado con una revisión manual del código y se han corregido los fallos encontrados siguiendo las pautas **WCAG 2.2 de nivel AA**. Al final se han repetido las mismas pruebas para comparar los resultados.

---

## 1. Auditoría Inicial de Accesibilidad

### Objetivo
Antes de corregir nada, se ha medido el estado de partida de la web para poder comparar después los resultados. Se analizaron las 5 vistas principales sobre la versión anterior a las correcciones, abiertas con Live Server en Chrome, con tres herramientas automáticas.

### Herramientas utilizadas
| Herramienta | Qué mide | Configuración |
| :--- | :--- | :--- |
| **WAVE** (WebAIM) | Errores, errores de contraste y alertas sobre la propia página | Por defecto |
| **axe DevTools** (Deque) | Incidencias clasificadas por gravedad: crítica, grave, moderada y leve | axe-core 4.141.0 |
| **Lighthouse** (Chrome) | Puntuación de 0 a 100 en Accesibilidad, SEO y Rendimiento | Modo Navigation |

### Resultados
| Página | WAVE errores | WAVE contraste | WAVE alertas | axe críticos | axe graves | Accesibilidad | SEO | Rendimiento |
| :--- | :---: | :---: | :---: | :---: | :---: | :---: | :---: | :---: |
| `index.html` | 0 | **2** | 17 | 0 | **2** | **96** | 91 | **78** |
| `inicioSesionSocio.html` | 0 | 0 | 1 | 0 | 0 | 100 | 91 | 92 |
| `inicioSocio.html` | 0 | 0 | 3 | 0 | 0 | 100 | 91 | 90 |
| `reservaNoSocio.html` | 0 | 0 | 1 | 0 | 0 | 100 | 91 | 90 |
| `inicioAdmin.html` | 0 | 0 | 9 | 0 | 0 | 100 | 91 | 90 |

* **Contraste en `index.html`:** Es el único fallo real que encuentran las tres herramientas, y coincide en todas. Son los dos textos del pie («Servicio disponible actualmente en el Aljarafe» y «© 2026 PadelSlot…»), en blanco al 60 % de opacidad sobre el verde corporativo, con un contraste de 4,08:1, por debajo del mínimo de 4,5:1 del criterio WCAG 1.4.3. Por eso Lighthouse baja a 96 en esta página.
* **Alertas de WAVE:** No son errores, sino avisos para revisar a mano. La mayoría son *Redundant link* (enlaces seguidos que llevan al mismo sitio), porque muchos enlaces todavía usan `href="#"`. También aparecen *Possible heading* (1 en `index.html` y 4 en `inicioAdmin.html`) y *HTML5 video or audio*, que solo recuerda que el vídeo y el audio necesitan subtítulos o transcripción, algo que ya se resolvió en el Sprint 3.
* **SEO 91 en todas las páginas:** Ninguna página tiene `<meta name="description">`.
* **Rendimiento 78 en `index.html`:** Penaliza sobre todo la carga de Google Fonts, que bloquea el renderizado.

### Fallos que las herramientas no detectan
Que WAVE dé 0 errores y Lighthouse 100 no significa que la web cumpla el nivel AA. En la revisión manual del código aparecieron fallos que estas herramientas no comprueban:

| Fallo | Criterio WCAG | Motivo por el que no se detecta |
| :--- | :---: | :--- |
| No hay enlace «Saltar al contenido» | 2.4.1 | axe lo da por bueno porque existe `<main>` |
| Bordes de los campos de formulario con contraste 1,41:1 | 1.4.11 | No miden el contraste de los componentes |
| Placeholder del buscador de administración (4,32:1) | 1.4.3 | No analizan el texto del placeholder |
| Scroll horizontal en móvil a 320 px | 1.4.10 | Analizan la página al ancho de la ventana |

> *Conclusión:* El punto de partida es bueno (0 errores en WAVE, 0 incidencias críticas en axe y 100 en Accesibilidad en 4 de las 5 vistas), pero la revisión manual demuestra que hacían falta correcciones que ninguna herramienta automática señalaba.

---

## 2. Semántica y Estructura (US-4.1)

### Objetivo
> *Como usuario de lector de pantalla, quiero que todas las vistas utilicen HTML5 semántico válido y roles ARIA adecuados para comprender la jerarquía de la página sin ambigüedades.*

### Criterios de aceptación
| Criterio | Estado |
| :--- | :---: |
| Las 19 vistas declaran el idioma (`<html lang="es">`) | ✅ |
| Cada vista tiene un único `<main>` y regiones semánticas (`header`, `nav`, `aside`, `footer`) | ✅ |
| Un único `<h1>` por vista y sin saltos de nivel en los encabezados | ✅ (19/19) |
| Todas las `<img>` tienen atributo `alt` | ✅ (37 imágenes) |
| No hay `id` duplicados | ✅ (19/19) |
| No hay elementos clicables hechos con `div`/`span` (`onclick`) | ✅ (0 casos) |
| HTML validado con el validador del W3C | ✅ (commit `d4d3896`) |
| Todas las regiones y navegaciones tienen un nombre accesible | ✅ (ver [apartado 5](#5-navegación-y-enlaces-wcag-241-y-244)) |

### Estructura de las plantillas
El proyecto tiene cuatro plantillas de página, montadas con etiquetas semánticas HTML5 en lugar de contenedores genéricos:

| Plantilla | Páginas | Estructura de regiones |
| :--- | :--- | :--- |
| **Portal público** | `index.html` | `header.cabecera > nav` · `main > section · article · aside · figure` · `footer.pie > nav` |
| **Acceso** | `landingPage.html`, `inicioSesionSocio.html` | `header > nav` · `main > section > fieldset + form` · `footer > nav` |
| **Portal del socio** | `inicioSocio.html`, `reservaNoSocio.html`, `clases.html`, `cuotas.html`, `servicios.html` | `header.cabecera > nav` · `main > nav (migas) · section · article` · `footer.pie > nav` · `nav.navegacion-movil` |
| **Panel del administrador** | Las 11 páginas `*Admin.html` | `aside.barra-lateral > nav` · `header` (con `form role="search"`) · `main > header.cabecera-pagina > nav (migas) · section · article` · `nav.navegacion-movil` |

Ejemplo de la plantilla del administrador (`inicioAdmin.html`, resumido):

```html
<body class="panel-admin fondo-suave">
  <aside class="barra-lateral panel-admin__lateral" aria-label="Menú del administrador">
    <a href="inicioAdmin.html" class="panel-admin__marca">…PadelSlot</a>
    <nav class="barra-lateral__menu" aria-label="Menú principal del administrador">
      <a href="inicioAdmin.html" class="barra-lateral__item barra-lateral__item--activo" aria-current="page">Inicio</a>
      <a href="cuadranteAdmin.html" class="barra-lateral__item">Reservas y pistas</a>
      …
    </nav>
  </aside>

  <div class="panel-admin__contenido">
    <header class="panel-admin__barra-superior">
      <form class="panel-admin__buscador" role="search">
        <input type="search" … aria-label="Buscar reserva, socio o pago">
      </form>
      <button type="button" class="boton-icono" aria-label="Notificaciones">…</button>
    </header>

    <main class="panel-admin__principal">
      <section class="panel-admin__saludo">
        <h1 class="panel-admin__titulo">Buenas tardes, Marta</h1>
      </section>
      <section class="panel-admin__kpis" aria-label="Indicadores de hoy">
        <article class="tarjeta panel-admin__kpi">
          <h2 class="panel-admin__kpi-titulo">Reservas de hoy</h2>
          <p class="panel-admin__kpi-valor">42</p>
        </article>
        …
      </section>
    </main>
  </div>

  <nav class="navegacion-movil" aria-label="Navegación del administrador en móvil">…</nav>
</body>
```

Los `<div>` que quedan (`panel-admin__contenido`, rejillas, envoltorios de Flexbox o Grid) solo sirven para maquetar, por lo que su uso es correcto.

### Navegaciones con nombre propio
Casi todas las páginas tienen más de un `<nav>`. Para que el lector de pantalla las distinga en la lista de regiones (NVDA + D), cada una lleva un `aria-label` diferente:

| `aria-label` | Ubicación |
| :--- | :--- |
| Navegación principal | Cabecera de `index.html` |
| Navegación del socio | Cabecera del portal del socio |
| Enlaces de ayuda | Cabecera de las páginas de acceso |
| Estás aquí | Migas de pan |
| Secciones de cobros, Filtrar incidencias, Apartados de configuración… | Pestañas internas del panel |
| Paginación, Accesos directos | `cobroAdmin.html`, `inicioAdmin.html` |
| Menú principal del administrador | Menú lateral del panel |
| Enlaces legales, Enlaces del pie | Pie de página |
| Navegación del socio / del administrador en móvil | Barra inferior en móvil |

En las migas de pan el elemento actual se marca con `aria-current="page"`, y en el asistente de `reservaNoSocio.html` el paso actual con `aria-current="step"`:

```html
<nav class="cabecera-pagina__migas" aria-label="Estás aquí">
  <a href="progSemanalAdmin.html" class="cabecera-pagina__miga">Escuela deportiva</a>
  <i class="icono" aria-hidden="true"><svg focusable="false"><use href="#caret-right"></use></svg></i>
  <span class="cabecera-pagina__miga cabecera-pagina__miga--actual" aria-current="page">Añadir clase o grupo</span>
</nav>
```

### Jerarquía de encabezados
Las 19 páginas tienen un único `<h1>` que describe el propósito de la vista (por ejemplo, *«Encuentra pista de pádel para hoy, sin ser socio»*) y no presentan saltos de nivel. El tamaño visual se controla con clases BEM (`.tarjeta__titulo`, `.encabezado-seccion__titulo`…), nunca eligiendo el nivel del encabezado por cómo se ve.

En el commit de validación W3C (`d4d3896`) se convirtieron en encabezados los bloques que parecían títulos pero eran `<span>`, y se añadieron encabezados ocultos (`.solo-lector`) a las secciones sin título visible:

```diff
- <section class="clases__resumen" aria-label="Tu resumen en la escuela">
+ <section class="clases__resumen" aria-labelledby="titulo-resumen">
+     <h2 class="solo-lector" id="titulo-resumen">Tu resumen en la escuela</h2>
+     <h3 class="solo-lector">Tu perfil</h3>
- <span class="clases__antetitulo">Monitor preferente</span>
+ <h3 class="clases__antetitulo">Monitor preferente</h3>
```

La clase `.solo-lector` (`scss/paginas/_comun.scss`) oculta el texto en pantalla pero lo mantiene disponible para el lector:

```scss
.solo-lector {
    position: absolute;
    width: 1px;
    height: 1px;
    overflow: hidden;
    clip-path: inset(50%);
    white-space: nowrap;
}
```

### Etiqueta adecuada para cada contenido
| Contenido | Etiqueta | Ejemplo |
| :--- | :--- | :--- |
| Tarjetas independientes (clubes, KPIs, clases, planes) | `<article>` | Clubes destacados en `index.html` |
| Bloques temáticos con título | `<section aria-labelledby="…">` | «Así se juega en el Aljarafe» |
| Contenido complementario | `<aside aria-labelledby="…">` | «Pistas cerca de ti», «Resumen de reserva» |
| Opiniones de usuarios | `<figure>` + `<blockquote>` + `<figcaption>` | Opiniones en `index.html` |
| Pasos ordenados | `<ol>` | «Reserva sin ser socio en tres pasos» |
| Pares dato/valor | `<dl>` / `<dt>` / `<dd>` | `.lista-datos` en `clases.html` |
| Preguntas frecuentes y transcripción | `<details>` / `<summary>` | FAQ de `index.html` y `cuotas.html` |
| Atajo de teclado | `<kbd>` | ⌘ K en el buscador del panel |
| Vídeo y audio | `<figure>` + `<video>` / `<audio>` + `<figcaption>` | Vídeo del club en `index.html` |

Un ejemplo de corrección son las opiniones: antes eran un `<article>` con un `<footer>` dentro y se cambiaron por la estructura que el estándar propone para una cita con su autor:

```diff
- <article class="tarjeta inicio-publico__opinion">
-     <span class="inicio-publico__estrellas" aria-label="5 estrellas">★★★★★</span>
-     …
-     <footer class="inicio-publico__autor">…</footer>
- </article>
+ <figure class="tarjeta inicio-publico__opinion">
+     <span class="inicio-publico__estrellas" role="img" aria-label="5 de 5 estrellas">★★★★★</span>
+     <blockquote class="tarjeta__cuerpo inicio-publico__cita">“Quería jugar una tarde y encontré pista…”</blockquote>
+     <figcaption class="inicio-publico__autor">…</figcaption>
+ </figure>
```

> *Nota: Un `aria-label` en un `<span>` sin rol no se anuncia, por eso se añadió `role="img"`. Las estrellas de la nota media, que ya se explican con el texto «4,7», llevan `aria-hidden="true"`.*

### Tablas, formularios e imágenes
* **Tablas de datos:** Las 9 tablas del proyecto tienen un `<caption class="solo-lector">` que describe su contenido y encabezados `<th scope="col">` / `<th scope="row">`. En `sociosAdmin.html` se corrigió además un `<p>` dentro de un `<span>`, cambiando el contenedor a `<div>`.
* **Formularios:** Cada campo tiene su `<label for="…">`; los `radio` y `checkbox` van dentro de su `<label>`. Los grupos de opciones usan `<fieldset>` con `<legend>` (21 en total), oculta con `.solo-lector` cuando no debe verse. Los campos de acceso llevan `autocomplete="username"` y `autocomplete="current-password"`.
* **Imágenes e iconos:**

| Caso | Tratamiento |
| :--- | :--- |
| Fotos informativas (pistas, convenios) | `alt` descriptivo: «Pistas de pádel exteriores con cerramiento de malla»… |
| Logotipo junto al texto «PadelSlot» | `alt=""`, porque el enlace ya contiene el texto |
| Iconos del sprite SVG (Phosphor) | `<i class="icono" aria-hidden="true"><svg focusable="false">…` |
| Botones que solo tienen icono | `aria-label` en el `<button>` («Notificaciones») |
| Código QR del carnet (`cuotas.html`) | `role="img" aria-label="Código QR de acceso de la socia número 1042"` |
| Vídeo | Subtítulos WebVTT con `<track kind="captions" srclang="es" default>` (commit `9049156`) |
| Vídeo y música | Descripción textual en `<details class="transcripcion">` |

### Uso de WAI-ARIA
Se ha seguido la primera regla de ARIA: si existe un elemento nativo, se usa ese elemento. Por eso hay 0 `role="button"` y 0 `role="navigation"`. ARIA solo aparece donde HTML no basta:

| Atributo / rol | Uso en PadelSlot |
| :--- | :--- |
| `aria-label` / `aria-labelledby` | Nombrar `nav`, `section`, `aside` y botones de icono |
| `aria-current="page"` / `"step"` | Página activa y paso actual del asistente |
| `aria-hidden="true"` | Iconos decorativos (más de 500) |
| `aria-pressed` | Botones de día y hora en `reservaNoSocio.html` e `inicioSocio.html` |
| `aria-describedby` | Selector de sede asociado a su nota |
| `aria-live="polite"` + `role="status"` | Aviso «Buscando pistas disponibles» (`cargador.js`) |
| `role="search"`, `"group"`, `"radiogroup"`, `"region"` | Buscador, filtros, selección de día o franja, tablas con scroll |

### Validación W3C
En el commit `d4d3896` se corrigieron los errores y avisos del [validador del W3C](https://validator.w3.org/) en las 19 páginas: elementos de bloque dentro de elementos en línea, `aria-label` en elementos sin rol, `<footer>` dentro de las opiniones y títulos hechos con `<span>`.

### Verificación
| Comprobación (script sobre las 19 páginas) | Resultado |
| :--- | :---: |
| `lang="es"` en `<html>` | 19/19 |
| Un único `<h1>` | 19/19 |
| Saltos en la jerarquía de encabezados | 0 |
| `<img>` sin `alt` | 0 de 37 |
| `id` duplicados | 0 |
| `onclick` en `div` / `span` | 0 |
| Tablas con `<caption>` y `scope` | 9/9 |

---

## 3. Operabilidad por Teclado (US-4.3)

### Objetivo
> *Como usuario que no utiliza ratón, quiero navegar por todos los menús, modales y formularios exclusivamente con el teclado y con un indicador de foco visible.*

| Criterio WCAG 2.2 | Nivel | Estado |
| :--- | :---: | :---: |
| 2.1.1 Teclado | A | ✅ |
| 2.1.2 Sin trampas para el foco | A | ✅ |
| 2.4.3 Orden del foco | A | ✅ |
| 2.4.7 Foco visible | AA | ✅ |
| 2.3.3 Animación por interacciones (extra) | AAA | ✅ |

### Punto de partida
El archivo de reseteo (`scss/_reseteo.scss`) eliminaba el contorno de foco de botones y campos, así que al navegar con Tab no se veía dónde estaba el foco:

```scss
button, input, select, textarea {
    font: inherit;
    border: none;
    outline: none;   // ← el foco desaparecía
}
```

Además, las tablas anchas del panel tenían scroll horizontal, pero su contenedor no podía recibir el foco, así que sus columnas ocultas no se podían ver sin ratón.

### Elementos nativos para todo lo interactivo
Todo lo que se pulsa es un elemento nativo, que ya trae el soporte de teclado sin JavaScript:

| Necesidad | Elemento | Teclas |
| :--- | :--- | :--- |
| Ir a otra página o sección | `<a href>` | Tab, Enter |
| Acción (notificaciones, días, horas, filtros) | `<button type="button">` | Tab, Enter, Espacio |
| Enviar formulario | `<button type="submit">` | Enter |
| Elegir una opción | `<select>`, `<input type="radio">` | Flechas |
| Activar o desactivar | `<input type="checkbox">` (también el `.interruptor`) | Espacio |
| Mostrar u ocultar FAQ y transcripción | `<details>` / `<summary>` | Enter, Espacio |
| Vídeo y audio | `<video controls>` / `<audio controls>` | Controles nativos |

Las «píldoras» de selección (tipo de acceso, días, franjas horarias, chips de filtro) son `radio` reales ocultos con `opacity: 0`, no con `display: none`, así que siguen recibiendo el foco y respondiendo a las flechas. El foco se dibuja en la etiqueta que los envuelve gracias a `:has(:focus-visible)` (`scss/paginas/_acceso.scss`):

```scss
&__perfil {
    cursor: pointer;

    &:has(:checked) {
        background-color: colores.$color-secundario;
        color: colores.$color-primario;
    }

    &:has(:focus-visible) {
        outline: 2px solid colores.$color-primario;   // el foco se ve en la píldora
    }
}

&__perfil-control {
    position: absolute;
    opacity: 0;          // oculto a la vista, pero se puede enfocar con Tab
}
```

El mismo patrón se usa en `.chips__opcion`, `.clases__hueco` y en el interruptor de `configAdmin.html`.

### Indicador de foco visible
Se ha creado el parcial `scss/componentes/_accesibilidad.scss` (commit `dd03b9c`), importado al final de `main.scss`. Devuelve el contorno de foco solo al navegar con teclado, no al hacer clic con el ratón:

```scss
// Foco visible al navegar con teclado (WCAG 2.4.7)
:focus-visible {
    outline: 3px solid colores.$color-primario;
    outline-offset: 2px;
}

// Sobre fondos verde oscuro el contorno verde no se vería: usamos el lima.
.pie,
.banda--verde,
.boton--primario,
.inicio-publico__llamada--verde,
.inicio-publico__video-audio {
    :focus-visible,
    &:focus-visible {
        outline-color: colores.$color-terciario;
    }
}
```

* **Por qué funciona pese al `outline: none` del reseteo:** El selector `:focus-visible` (especificidad 0‑1‑0) pesa más que `button`, `input`… (0‑0‑1).
* **Contraste del indicador** (WCAG 1.4.11, mínimo 3:1):

| Contorno | Fondo | Contraste |
| :--- | :--- | :---: |
| Verde `#255945` | Blanco `#ffffff` | **8,10:1** |
| Verde `#255945` | Fondo suave (verde al 4 % sobre blanco) | **≈ 7,5:1** |
| Lima `#DEF127` | Verde `#255945` (pie, botón primario) | **6,45:1** |

### Tablas con scroll, orden y trampas de foco
* **Tablas con scroll (commit `ea5d59c`):** Los 8 contenedores `.panel-admin__tabla-scroll` llevan `tabindex="0"`, `role="region"` y un nombre accesible. Una vez enfocados, la tabla se desplaza con ← →. Afecta a `inicioAdmin.html` (2 tablas), `cuadranteAdmin.html`, `bloquearPistaAdmin.html`, `cobroAdmin.html`, `incidenciasAdmin.html`, `serviciosAdmin.html` y `sociosAdmin.html`.

```html
<div class="panel-admin__tabla-scroll" tabindex="0" role="region" aria-label="…">
  <table class="panel-admin__tabla panel-admin__tabla-cabecera">
    <caption class="solo-lector">Transacciones de este mes</caption>
    …
```

* **Orden de tabulación:** No hay ningún `tabindex` positivo y el orden del HTML coincide con el visual. En el portal: logo → navegación → acciones de la cabecera → contenido → pie. En el panel: barra lateral (12 enlaces) → buscador → «Crear reserva» → notificaciones → contenido. La navegación móvil está al final del HTML y en escritorio tiene `display: none`, así que no añade paradas.
* **Sin trampas de foco:** El proyecto no tiene modales ni menús desplegables con JavaScript, y en móvil la navegación es una barra inferior siempre visible. Los controles nativos de `<video>` y `<audio>` dejan salir con Tab. En las 19 páginas se puede recorrer todo con Tab y volver con Shift + Tab.

### Formularios y anuncios al lector
Todos los formularios se envían con Enter gracias a su `<button type="submit">`, y los campos obligatorios usan `required` y `autocomplete`. El buscador de `index.html` muestra una animación de 1,5 s antes de enviar; para que el lector de pantalla anuncie lo que ocurre, `assets/js/cargador.js` escribe un mensaje en una región viva:

```html
<button type="submit" class="boton boton--primario" data-cargador>…Buscar pistas…</button>
<p class="solo-lector" role="status" aria-live="polite" data-cargador-estado></p>
```

```js
estado.textContent = 'Buscando pistas disponibles';   // Lo anuncia el lector de pantalla
```

### Movimiento reducido
Se respeta la preferencia `prefers-reduced-motion` del sistema (commit `0b018c8`): en `_reseteo.scss` las animaciones y transiciones se reducen a 0,01 ms y se desactiva `scroll-behavior: smooth`, y `assets/js/movimiento-reducido.js` quita el `autoplay` del vídeo de portada:

```js
const prefiereMenosMovimiento = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
if (video && prefiereMenosMovimiento) {
    video.removeAttribute('autoplay');
    video.pause();
}
```

### Verificación
| Comprobación (19 páginas) | Resultado |
| :--- | :---: |
| Elementos interactivos no nativos (`onclick`, `div`/`span` clicables) | 0 |
| `tabindex` positivos | 0 |
| `tabindex="0"` | 8 (solo en tablas con scroll) |
| Controles enfocables ocultos con `display: none` | 0 (se usa `opacity: 0`) |
| Estilo `:focus-visible` global y por componente | ✅ |
| Componentes con trampa de foco | 0 |

---

## 4. Contraste de Color (WCAG 1.4.3 y 1.4.11)

### Objetivo
Garantizar que todos los textos alcanzan el contraste mínimo de **4,5:1** (WCAG 1.4.3) y que los bordes de los controles alcanzan **3:1** con su fondo (WCAG 1.4.11), para que una persona con baja visión pueda leer el contenido y ver dónde están los campos y botones.

### Correcciones aplicadas
| Elemento | Página | Criterio | Antes | Ahora |
| :--- | :--- | :---: | :---: | :---: |
| Textos del pie (blanco 60 % → 80 %) | `index.html` | 1.4.3 | 4,08:1 | **5,87:1** |
| Bordes de los campos de formulario | `inicioSesionSocio.html` y resto | 1.4.11 | 1,41:1 | **3,95:1** |
| Bordes de los filtros (chips) | `sociosAdmin.html` | 1.4.11 | 1,41:1 | **3,95:1** |
| Borde del buscador de la tabla | `sociosAdmin.html` | 1.4.11 | 1,41:1 | **3,95:1** |
| Placeholder del buscador del panel | 11 páginas `*Admin.html` | 1.4.3 | 4,32:1 | **5,36:1** |
| Texto de la columna verde (blanco 70 % → 85 %) | `landingPage.html` | 1.4.3 | 4,17:1 | **5,3:1** |
| Texto «BLOQUEADA» del cuadrante (gris → negro) | `cuadranteAdmin.html` | 1.4.3 | 4,45:1 | **> 15:1** |
| Buscador de clases | `clases.html` | 1.4.11 | 1,41:1 | **3,95:1** |
| Selector de club de la cabecera | `inicioSocio`, `clases`, `cuotas`, `servicios` | 1.4.11 | Invisible | **3,95:1** |

* **Pie de `index.html`:** Los textos `.inicio-publico__pie-nota` y `.inicio-publico__pie-legal` miden 12 px, así que necesitan 4,5:1. Subir la opacidad al 80 % basta para cumplir sin cambiar el estilo del pie.
* **Bordes de campos, filtros y buscadores:** El borde era negro al 15 % sobre blanco, de modo que los campos casi no se distinguían del fondo y en los filtros solo se veía el texto. Se ha subido a negro al 50 %.
* **Placeholder del panel:** Usaba el gris por defecto del navegador. Ahora usa el gris de texto de la web (`$color-texto`) y, de paso, su borde pasa de 1,4:1 a 3,71:1. Ninguna herramienta automática lo detectaba, porque no analizan el placeholder; con una sola regla de CSS se ha corregido en las 11 páginas.
* **Turnos bloqueados:** Sobre el fondo rayado, el gris no llegaba al mínimo en las rayas más oscuras. Con el texto en negro el contraste ya no depende de sobre qué raya caiga.
* **Selector de club:** No bastaba con subir la opacidad: el borde era blanco sobre una cabecera blanca, posiblemente pensado para un fondo oscuro. Se ha igualado al resto de controles.

> *Nota: El buscador de clases y el selector de club se detectaron al repasar el código antes de la auditoría final. Con ellos, todos los campos, buscadores y selectores de las 19 páginas cumplen el criterio WCAG 1.4.11.*

#### Capturas de verificación
**Pie de `index.html`**

![Contraste del pie en index.html](https://github.com/user-attachments/assets/ded4f371-9fee-4260-a24e-7c369bc0b4f0)

**Bordes de los campos de formulario** (`inicioSesionSocio.html`)

![1_Bordes_campos_formulario_inicioSesionSocio](https://github.com/user-attachments/assets/8a7e3550-89f0-4e28-8b71-f504b800bc32)

**Bordes de los filtros** (`sociosAdmin.html`)

![2_Bordes_filtros_chips_sociosAdmin](https://github.com/user-attachments/assets/0b2cccb1-026a-4f01-9350-f5679339e80c)

**Borde del buscador de la tabla** (`sociosAdmin.html`)

![3_Borde_buscador_tabla_sociosAdmin](https://github.com/user-attachments/assets/41eb0d4a-cc03-462c-9b2d-53ae6da1e830)

**Placeholder del buscador del panel** (`inicioAdmin.html`)

![4_Contraste_placeholder_buscador_inicioAdmin](https://github.com/user-attachments/assets/bcfa857c-6c52-4c5c-b19b-a759c8efdd81)

**Texto de la columna verde** (`landingPage.html`)

![5_Contraste_pie_columna_verde_landingPage](https://github.com/user-attachments/assets/3b42c651-57fb-4e72-8121-23a23e3e80a3)

**Turnos bloqueados** (`cuadranteAdmin.html`)

![6_Contraste_turnos_bloqueados_cuadranteAdmin](https://github.com/user-attachments/assets/29dbf131-bd7b-4697-9849-5cf5ae0e0305)

---

## 5. Navegación y Enlaces (WCAG 2.4.1 y 2.4.4)

### Enlace «Saltar al contenido»
Todas las páginas empiezan con la cabecera y el menú, y en el panel también con la barra lateral. Quien navega con teclado o lector de pantalla tenía que recorrer todos esos enlaces en cada página antes de llegar al contenido: en el panel, más de 15 pulsaciones de Tab. El criterio WCAG 2.4.1 «Evitar bloques» (nivel A) exige un mecanismo para saltarlos, y el alcance del Sprint 4 pide expresamente *skip links*. Ninguna herramienta lo marcaba, porque axe lo da por bueno al existir `<main>`; se detectó al recorrer las páginas con Tab.

Se ha añadido un enlace como primer elemento de las 19 páginas:

```html
<body>
  <a class="saltar-enlace" href="#contenido">Saltar al contenido principal</a>
  …
  <main id="contenido" tabindex="-1">
```

* **`id="contenido"` en el `<main>`:** Es el destino del enlace.
* **`tabindex="-1"` en el `<main>`:** Hace que el foco se mueva de verdad al contenido. Sin él, algunos navegadores solo desplazan la página y el siguiente Tab vuelve al menú.
* **Oculto hasta que se usa:** Está fuera de la pantalla (`top: -100%`) y aparece arriba a la izquierda al recibir el foco. No se usa `display: none` porque así ni el teclado ni el lector podrían encontrarlo.
* **Visible y legible:** Texto blanco sobre el verde corporativo (8,1:1), por encima de la cabecera fija (`z-index: 1000`). Cuando el foco llega al `<main>` no se dibuja contorno, porque no es un control.
* **Aplicación:** Buscar y reemplazar de VS Code en las 19 páginas (19 cambios en `<body>` y 19 en `<main>`) y una sola regla nueva en `_accesibilidad.scss`.

### Propósito de los enlaces
El criterio WCAG 2.4.4 (nivel A) exige que se entienda adónde lleva un enlace por su texto o por el de su frase, párrafo, elemento de lista o celda; un título cercano no cuenta. Es importante porque los lectores de pantalla permiten listar todos los enlaces fuera de su sitio, y ahí un «Ver todas» no dice nada. Se revisaron los enlaces de las 19 páginas:

| Página | Enlace | Problema | Solución |
| :--- | :--- | :--- | :--- |
| `index.html` | «Solicitar demo» (×2) | Mismo texto, destinos distintos (`#` y `#para-clubes`) | El del pie también lleva a `#para-clubes` |
| `inicioAdmin.html` | «Ver todas» | Texto genérico | `aria-label="Ver todas las reservas"` |
| `progSemanalAdmin.html` | «Ver todos» | Texto genérico | `aria-label="Ver todos los grupos"` |
| `inicioSocio.html` | «Ver disponibilidad» (×2) | Mismo texto, destinos distintos | `aria-label="Ver disponibilidad de pistas y clases"` / `"…del parking"` |

* **El `aria-label` empieza por el texto visible:** Así se cumple también WCAG 2.5.3 «Etiqueta en el nombre». Quien maneja la web con la voz dice lo que ve («pulsar Ver todas») y el programa solo encuentra el enlace si el nombre accesible contiene ese texto.
* **Sin cambios en el texto visible:** «Ver todas» es una convención conocida y encaja en el diseño de la tarjeta.

### Nombre accesible del menú lateral
Las 11 páginas del panel tienen tres `<nav>`: el menú lateral, los accesos directos y la navegación móvil. Los dos últimos ya tenían nombre, pero el menú lateral no, así que el lector lo anunciaba solo como «navegación». axe lo detecta con la regla `landmark-unique`; más que un fallo de un criterio concreto es una buena práctica de WAI-ARIA, relacionada con WCAG 2.4.1.

```html
<nav class="barra-lateral__menu" aria-label="Menú principal del administrador">
```

Se usa `aria-label` porque el menú no tiene un título visible. Si lo tuviera, se usaría `aria-labelledby` apuntando a él, para que el nombre visible y el que oye el usuario coincidan. En Chrome (*DevTools → Elements → Accessibility*) el menú aparece ahora como `navigation "Menú principal del administrador"`.

---

## 6. Metadatos SEO: Meta Description

### Objetivo
La etiqueta `<meta name="description">` va en el `<head>`, justo debajo del `<title>`, y es el texto que los buscadores muestran bajo el título en los resultados. No mejora la posición por sí sola, pero decide si el usuario hace clic en nuestro resultado. Si falta, Google genera el fragmento con cualquier texto de la página, como el menú o el pie. En la auditoría inicial ninguna de las 19 páginas la tenía, y por eso Lighthouse daba 91 en SEO.

### Criterios de redacción
| Criterio | Motivo |
| :--- | :--- |
| Una descripción distinta en cada página | Si dos páginas tienen la misma, el buscador no sabe cuál mostrar y suele ignorar ambas |
| Entre 125 y 147 caracteres | Google corta a partir de unos 155, así que todas se ven enteras |
| Basada en el `<h1>` y la introducción | Tiene que prometer lo que la página ofrece de verdad |
| Lo importante al principio | Palabras que buscaría el usuario: «reserva pista de pádel», «Aljarafe», «sin ser socio» |
| Sin repetir el `<title>` | En los resultados el título ya aparece encima |

### Descripciones por página
| Página | Grupo | Caract. | Descripción |
| :--- | :--- | :---: | :--- |
| `index.html` | Pública | 140 | Reserva pista de pádel en el Aljarafe sin ser socio. Compara clubes y horarios libres, reserva como invitado y paga online en pocos minutos. |
| `reservaNoSocio.html` | Pública | 146 | Reserva tu pista de pádel como invitado en Racket Club Sevilla: elige fecha, hora y pista, añade a tus compañeros y paga online sin hacerte socio. |
| `landingPage.html` | Acceso | 144 | Acceso para socios de clubes de pádel con PadelSlot: entra con tu usuario o tu carnet QR y gestiona reservas, clases y cuota desde una sola app. |
| `inicioSesionSocio.html` | Acceso | 137 | Inicia sesión como socio o federado con tu correo, tu número de socio o tu carnet QR para reservar pistas y gestionar tu cuenta del club. |
| `inicioSocio.html` | Socio | 141 | Área del socio de Racket Club Sevilla: reserva pistas, apúntate a clases, consulta tu membresía y usa los servicios del club desde PadelSlot. |
| `clases.html` | Socio | 147 | Escuela de pádel de Racket Club Sevilla: grupos por nivel, entrenamientos técnicos y clases particulares con monitores titulados, solo para socios. |
| `cuotas.html` | Socio | 137 | Tu cuota de socio en Racket Club Sevilla: ventajas incluidas, carnet digital con QR, convenios del club y formas de pago de tu membresía. |
| `servicios.html` | Socio | 138 | Servicios de Racket Club Sevilla para socios: parking, cafetería, tienda y prueba de palas, taquillas, torneos, ligas y ofertas de empleo. |
| `inicioAdmin.html` | Admin | 133 | Panel de PadelSlot Manager con las reservas, la ocupación, los ingresos y la agenda del día de tu club de pádel en una sola pantalla. |
| `cuadranteAdmin.html` | Admin | 132 | Cuadrante de pistas en tiempo real: ocupación por franja, reservas confirmadas, encendido automático de focos y cobros de pista. |
| `crearReservaAdmin.html` | Admin | 133 | Crea una reserva desde el mostrador del club: elige titular, pista y franja, añade participantes y suplementos y cobra en el momento. |
| `bloquearPistaAdmin.html` | Admin | 141 | Bloquea pistas o franjas horarias por mantenimiento o eventos, avisa a los socios afectados y revisa el cuadrante antes de aplicar el cambio. |
| `progSemanalAdmin.html` | Admin | 125 | Programación semanal de clases del club: grupos, horarios, monitores y plazas libres, con filtros por nivel, monitor y pista. |
| `anadirClaseAdmin.html` | Admin | 132 | Programa una nueva clase de pádel: nivel, monitor, pista, horario, aforo y tarifas, y abre las inscripciones en el portal de socios. |
| `sociosAdmin.html` | Admin | 132 | Gestión de socios y abonados del club: fichas, cuotas, monedero, nivel de juego y estado de pago de cada socio en PadelSlot Manager. |
| `cobroAdmin.html` | Admin | 128 | Control financiero del club de pádel: cuotas y remesas SEPA, cobros online y en TPV, recibos devueltos y saldo de los monederos. |
| `serviciosAdmin.html` | Admin | 133 | Gestión diaria de los servicios del club: accesos al parking por matrícula, cafetería, stock de la tienda y taquillas en tiempo real. |
| `incidenciasAdmin.html` | Admin | 131 | Gestiona las incidencias técnicas del club: averías en pistas, focos, domótica y tornos, mantenimiento preventivo y siniestros. |
| `configAdmin.html` | Admin | 137 | Configura tu club en PadelSlot Manager: datos y marca blanca, reglas de reserva, domótica de focos y tornos, pasarelas de pago y módulos. |

* **Páginas públicas:** Son las que aparecerán en Google, así que se han cuidado más las palabras clave: el servicio («reserva pista de pádel»), la zona («Aljarafe») y lo que diferencia a PadelSlot («sin ser socio», «como invitado»).
* **Páginas de acceso, socio y administración:** No se indexarán (ver apartado 7), pero llevan descripción porque la Definición de Hecho la pide en todas las vistas y Lighthouse la comprueba en cada página auditada.

Con la etiqueta añadida, el aviso *«Document does not have a meta description»* desaparece y la puntuación de SEO pasa de 91 a **100**:

![Lighthouse SEO tras añadir la meta description](https://github.com/user-attachments/assets/cc0c3e7a-021f-444f-8235-5ead9c69f068)

---

## 7. SEO Técnico: `sitemap.xml` y `robots.txt`

### Clasificación de las páginas
Antes de escribir los archivos se clasificaron las 19 páginas según quién puede verlas. El `sitemap.xml` debe contener solo las URLs públicas que se quieren indexar, y el `robots.txt` indica qué rutas no deben rastrearse:

| Grupo | Páginas | ¿En `sitemap.xml`? | ¿Bloqueada en `robots.txt`? |
| :--- | :--- | :---: | :---: |
| Públicas | `index.html`, `reservaNoSocio.html` | Sí | No |
| Acceso de socios | `landingPage.html`, `inicioSesionSocio.html` | No | Sí |
| Área del socio | `inicioSocio.html`, `clases.html`, `cuotas.html`, `servicios.html` | No | Sí |
| Panel de administración | Las 11 páginas `…Admin.html` | No | Sí |

Las páginas de acceso quedan fuera por el mismo motivo por el que la plantilla de la guía bloquea `/login/`: un formulario de inicio de sesión no aporta nada en los resultados. Las del socio y el administrador solo tienen sentido tras iniciar sesión.

### `sitemap.xml`
```xml
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
  <url>
    <loc>http://localhost:5500/</loc>
    <lastmod>2026-12-15</lastmod>
  </url>
  <url>
    <loc>http://localhost:5500/reservaNoSocio.html</loc>
    <lastmod>2026-12-15</lastmod>
  </url>
</urlset>
```

* **Portada como `/` y no como `/index.html`:** Las dos direcciones muestran lo mismo; si se indican ambas, el buscador las trata como contenido duplicado.
* **`<lastmod>`:** Ayuda al buscador a saber cuándo volver a leer la página. No se usan `<priority>` ni `<changefreq>` porque Google los ignora.
* **URL provisional:** Por indicación del profesor se usa `http://localhost:5500` hasta tener el dominio definitivo.

### `robots.txt`
```text
User-agent: *

# Acceso de socios
Disallow: /landingPage.html
Disallow: /inicioSesionSocio.html

# Área privada del socio
Disallow: /inicioSocio.html
Disallow: /clases.html
Disallow: /cuotas.html
Disallow: /servicios.html

# Panel de administración
Disallow: /*Admin.html$

Sitemap: http://localhost:5500/sitemap.xml
```

* **Páginas de acceso y del socio:** Se bloquean una a una porque sus nombres no comparten ningún patrón.
* **`Disallow: /*Admin.html$`:** `*` vale por cualquier texto y `$` marca el final de la URL, así que una sola línea bloquea las 11 páginas del panel, y también cualquier página de administración que se añada en el futuro.
* **CSS, iconos e imágenes no se bloquean:** El buscador los necesita para ver la página como un usuario; sin ellos fallaría la comprobación de adaptación a móvil.

### Ubicación de los archivos
El `robots.txt` solo funciona en la raíz del sitio. Live Server tomaba como raíz el repositorio, así que el archivo quedaba en `/PadelSlot/robots.txt`. Para solucionarlo se ha añadido en la raíz del proyecto `.vscode/settings.json`:

```json
{ "liveServer.settings.root": "/PadelSlot" }
```

Así la carpeta de la web pasa a ser la raíz del servidor local, igual que en producción. `robots.txt` y `sitemap.xml` van dentro de `PadelSlot/`, junto a `index.html`, y al desplegar solo habrá que cambiar `http://localhost:5500` por el dominio real. El ajuste está en el repositorio para que todo el equipo tenga la misma configuración.

### Verificación
Se comprobaron las 19 páginas contra las reglas del `robots.txt`: las 17 privadas quedan bloqueadas y las 2 públicas, la hoja de estilos y los iconos permitidos. El `sitemap.xml` es XML válido y el navegador lo muestra como un árbol sin errores.

![Comprobación de robots.txt y sitemap.xml](https://github.com/user-attachments/assets/63290086-562c-4a80-876b-62e24fff19a5)
![Comprobación de robots.txt y sitemap.xml](https://github.com/user-attachments/assets/97e7d893-6eb1-4f18-9503-18b74f596c30)

---

## 8. Optimización de Rendimiento

> *Nota: Estas mejoras corresponden a la usabilidad del Sprint 5, pero se han adelantado al detectarlas en la auditoría de Lighthouse.*

### Póster del vídeo
Lighthouse detectó que `video-partido-poster.webp` medía 1280 × 720 px aunque se muestra a unos 380 × 214 px, lo que suponía 191 KiB de descarga innecesaria. Se ha redimensionado a 768 × 432 px, suficiente para pantallas de alta densidad, sin pérdida de calidad visible. Se ha mantenido el nombre del archivo, así que no ha hecho falta tocar el HTML.

| Archivo | Resolución | Peso | Reducción |
| :--- | :---: | :---: | :---: |
| *Original* | 1280 × 720 | 204 KiB | — |
| `video-partido-poster.webp` | 768 × 432 | 58 KiB | **−72 %** |

![Optimización del póster del vídeo](https://github.com/user-attachments/assets/a76f9c70-8426-4440-a39d-498ed58df041)

### Carga de Google Fonts
El CSS de Google Fonts bloqueaba el primer pintado durante unos **870 ms**, y al llegar la fuente se sustituía la del sistema, desplazando el contenido (CLS). Se ha cambiado el enlace en las 19 páginas:

* **`rel="preload"` con `onload`:** La fuente se carga sin bloquear el renderizado.
* **`display=optional`:** Si la fuente llega a tiempo se usa; si no, esa visita mantiene la del sistema y la siguiente la toma de la caché. Así no hay saltos de contenido.
* **`<noscript>`:** Mantiene la carga normal para quien tenga JavaScript desactivado.

![Carga de Google Fonts sin bloqueo](https://github.com/user-attachments/assets/0015be29-aadb-40eb-b0a6-34a1332a54c8)

---

## 9. Auditoría Final de Accesibilidad

### Objetivo
Repetir las pruebas de la auditoría inicial sobre las mismas 5 vistas, con las mismas herramientas y configuración (axe DevTools 4.13 con WCAG 2.1 AA y mejores prácticas desactivadas; Lighthouse en modo Navigation), una vez aplicadas todas las correcciones del sprint.

### Resultados: antes → después
| Página | WAVE contraste | WAVE alertas | axe incidencias | Accesibilidad | SEO | Rendimiento |
| :--- | :---: | :---: | :---: | :---: | :---: | :---: |
| `index.html` | 2 → **0** | 17 → 18 | 2 → **0** | 96 → **100** | 91 → **100** | 78 → **91** |
| `inicioSesionSocio.html` | 0 → 0 | 1 → 2 | 0 → 0 | 100 → 100 | 91 → 66\* | 92 → 91 |
| `inicioSocio.html` | 0 → 0 | 3 → 4 | 0 → 0 | 100 → 100 | 91 → 66\* | 90 → **95** |
| `reservaNoSocio.html` | 0 → 0 | 1 → 2 | 0 → 0 | 100 → 100 | 91 → **100** | 90 → **97** |
| `inicioAdmin.html` | 0 → 0 | 9 → 10 | 0 → 0 | 100 → 100 | 91 → 66\* | 90 → **96** |

\* *Bajada intencionada, explicada a continuación.*

* **Accesibilidad:** Las 5 vistas tienen 100 en Lighthouse, 0 errores y 0 errores de contraste en WAVE y 0 incidencias en axe.
* **SEO en las páginas públicas:** `index.html` y `reservaNoSocio.html` pasan de 91 a 100 gracias a la meta description.
* **SEO en las páginas privadas (66):** Lighthouse avisa de que la página está «bloqueada para indexar» porque así lo indica el `robots.txt`. Es intencionado: el inicio de sesión, el área del socio y el panel no deben aparecer en los buscadores.
* **Alertas de WAVE:** Hay una más por página, pero son avisos para revisar a mano; WAVE sigue indicando *«No errors were detected»* en las 5 vistas.

### Resumen de correcciones del sprint
| Criterio WCAG | Nivel | Corrección |
| :--- | :---: | :--- |
| 1.4.3 Contraste del texto | AA | Pie de `index` y `landingPage`, placeholder del buscador del panel, turnos bloqueados |
| 1.4.11 Contraste no textual | AA | Bordes de campos, filtros, buscadores y selector de club (de 1,41:1 a 3,95:1) |
| 1.4.10 Reflow | AA | Sin scroll horizontal a 320 px en las 6 páginas que lo tenían |
| 2.4.1 Evitar bloques | A | Enlace «Saltar al contenido» en las 19 páginas |
| 2.1.1 Teclado | A | Las 9 tablas con scroll se pueden recorrer con el teclado |
| 2.4.4 Propósito de los enlaces | A | `aria-label` en los enlaces genéricos o repetidos |
| Buena práctica WAI-ARIA | — | Nombre accesible en el menú lateral del panel |

---

## 10. Registro de Bloqueos e Impedimentos del Sprint

| Fecha | Bloqueo o Impedimento Detectado | Impacto en el Sprint | Solución Técnica Acordada | Estado |
| :--- | :--- | :--- | :--- | :---: |
| **XX/12** | *Pendiente de completar* | — | — | — |
