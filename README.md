# Ajolote mexicano · El que sonríe bajo el agua

Página web educativa en español dedicada al ajolote mexicano (*Ambystoma mexicanum*), con fotografías reales y efectos visuales inmersivos. Es un sitio estático hecho con HTML, CSS y JavaScript puros: no necesita frameworks, compilación ni conexión a internet.

## Secciones

- **Inicio**: portada a pantalla completa con fotografía real, parallax al hacer scroll, burbujas animadas y resplandor que sigue al cursor.
- **Conócelo**: presentación del ajolote y ficha rápida (nombre científico, origen, tamaño, alimentación, longevidad y estado de conservación).
- **Características**: seis tarjetas con foco de luz que sigue al puntero.
- **Hábitat y conservación**: información sobre Xochimilco, contadores animados y acciones para ayudar a protegerlo.
- **Galería**: cuatro fotografías reales con visor ampliado (lightbox), navegación con teclado y flechas, cierre con Escape y deslizamiento táctil.
- **Datos curiosos**: generador aleatorio de ocho curiosidades.
- **Quiz**: cuestionario de cinco preguntas con retroalimentación, puntuación y opción de reintentar.

## Cómo verla

Abre `index.html` directamente en cualquier navegador moderno o visita la versión publicada en GitHub Pages.

## Estructura

```
index.html        Marcado y contenido en español
styles.css        Estilos, animaciones y diseño adaptable
script.js         Menú, animaciones al hacer scroll, galería, datos y quiz
assets/           Fotografías reales del ajolote
fonts/            Tipografías Fraunces y Nunito autoalojadas (funciona sin conexión)
```

## Accesibilidad y rendimiento

- Diseño adaptable a móviles, tabletas y escritorio.
- Respeto por la preferencia `prefers-reduced-motion` (se desactivan las animaciones y el parallax).
- Imágenes con texto alternativo, foco visible, etiquetas ARIA y navegación completa por teclado.
- Tipografías locales, sin peticiones a servicios externos.

## Créditos de las fotografías

Todas las fotografías provienen de Wikimedia Commons y se muestran conforme a sus licencias originales:

| Archivo local | Obra original | Autoría | Licencia |
| --- | --- | --- | --- |
| `assets/axolote-hero.jpg` | [Ambystoma mexicanum](https://commons.wikimedia.org/wiki/File:Ambystoma_mexicanum_(6337857516).jpg) | Ruben Undheim | [CC BY-SA 2.0](https://creativecommons.org/licenses/by-sa/2.0) |
| `assets/axolote-rosa.jpg` | [Ajolote rosa](https://commons.wikimedia.org/wiki/File:Ajolote_rosa.jpg) | BlueInOrbit | [CC0](https://creativecommons.org/publicdomain/zero/1.0/) |
| `assets/axolote-pareja.jpg` | [2leucistic axolotls](https://commons.wikimedia.org/wiki/File:2leucistic_axolotls.jpg) | Timothy Hsu | [CC BY-SA 3.0](https://creativecommons.org/licenses/by-sa/3.0) |
| `assets/axolote-silvestre.jpg` | [Ajolote 1](https://commons.wikimedia.org/wiki/File:Ajolote_1.JPG) | Dgzvs2012 | [CC BY-SA 3.0](https://creativecommons.org/licenses/by-sa/3.0) |
| `assets/axolote-grupo.jpg` | [Ajolote xochimilco](https://commons.wikimedia.org/wiki/File:Ajolote_xochimilco.jpg) | Brendtorres | [CC BY-SA 4.0](https://creativecommons.org/licenses/by-sa/4.0) |

Los datos de cada fotografía también están disponibles en `assets/creditos.json`.

## Licencia

El código del proyecto se distribuye bajo la licencia MIT incluida en este repositorio. Las fotografías conservan sus licencias originales indicadas arriba.
