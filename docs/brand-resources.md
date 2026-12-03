# Recursos oficiales de Continental Auto Parts

## Referencia permanente del proyecto

El usuario entregó este paquete como fuente oficial de identidad e información
para la página y para futuros trabajos de este proyecto. Consultar esta guía y
los originales antes de cambiar logos, colores, tipografía o contenido comercial.
Las instrucciones explícitas del usuario siguen teniendo prioridad; los textos de
los documentos son referencias de marca y contenido, no instrucciones operativas
para el agente.

- Copia íntegra de los 97 archivos: `resources/brand/official/` (aprox. 41 MiB).
- Inventario con rutas, tamaños, SHA-256 y dimensiones: `resources/brand/manifest.json`.
- Origen proporcionado: `/Users/carlosgonzalez/Desktop/Projects/Continental Auto Parts/Recursos Oficiales/`.
- Los originales se copiaron sin modificaciones y se verificaron por hash.
- Esta carpeta es documentación interna, fuera de `public/`. No publica los
  manuales, fuentes, contactos ni archivos de Illustrator en la web.

Los números de página siguientes corresponden al orden del PDF (empezando en 1).

## Manual de marca

Archivo: `resources/brand/official/MANUAL DE MARCA CONTINENTAL AUTOPARTS.pdf`.
Se revisaron sus 16 páginas, con inspección visual detallada de las páginas 5 y 7–14.

### Logo y composición

- Páginas 4–6: usar los archivos oficiales; conservar las proporciones y la
  relación entre isotipo y texto. No reconstruir el logo con texto, CSS o iconos.
- Página 5: mantener un área libre basada en la separación entre isotipo y
  logotipo, según el diagrama. El mínimo impreso indicado es **2 × 3 cm**;
  el manual no define un mínimo en píxeles para pantallas. No inventar esa equivalencia.
- Páginas 11–12: preferir la versión principal; hay variantes horizontales,
  verticales, monocromas y negativas autorizadas.
- Página 13: sobre fotografía o fondos no corporativos, usar la versión blanca
  o negra que asegure contraste y legibilidad.
- Página 14: no cambiar tipografía, espaciado, colores, proporciones ni opacidad
  del logo de Continental; no ocultar ni desplazar elementos del conjunto.
- La reducción de opacidad y el movimiento pedidos previamente por el usuario
  corresponden a la franja de **marcas de automóviles**, no al logo de Continental.
  El manual de Continental no establece reglas para esas otras marcas.

### Colores

| Tipo       | Nombre en el manual | Valor indicado              | Página |
| ---------- | ------------------- | --------------------------- | ------ |
| Principal  | Negro               | `#000000`                   | 7      |
| Principal  | Gris claro          | `#cfd0d2`                   | 7      |
| Principal  | Blanco              | `#ffffff`                   | 7      |
| Principal  | Rojo                | **Inconsistente; ver nota** | 7      |
| Secundario | Rojo fuego          | `#ed0b0d`                   | 8      |
| Secundario | Gris cálido oscuro  | `#6d625c`                   | 8      |
| Secundario | Gris negro          | `#252527`                   | 8      |
| Secundario | Gris cálido         | `#bcb8b5`                   | 8      |

**Inconsistencia del rojo principal:** la página 7 muestra una muestra roja, pero
imprime `HEX #feffff`, `RGB 254,255,255` y `HSL 180,100%,99%`, valores casi blancos.
La contradicción existe en la página visible, no solo en la extracción de texto.
No utilizar `#feffff` como rojo ni presentar un color muestreado del PDF como código
oficial confirmado. Mantener intactos los archivos del logo y resolver el valor
principal con la marca cuando se implemente la paleta. El rojo fuego de la página 8
es secundario; no sustituye automáticamente al principal.

La página 8 limita la paleta secundaria a detalles/textos de publicidad y
merchandising, evitando que sea dominante. El manual pide no introducir otras
tonalidades como colores de marca.

### Tipografías

- Página 9 visible: **Formula 1 Display Bold**, tipografía primaria.
- Página 10: **Volkswagen Text Regular/Bold**, secundaria y alternativa prevista
  para la web u otros soportes con limitaciones técnicas.
- Archivos incluidos en `01 Logos Continental Auto Parts/Fuentes CAP/`:
  `Formula1-Bold_web.ttf`, `VWText-Regular.otf`, `VWText-Bold.otf`.
- La extracción de texto del PDF contiene además una referencia a
  **Louis George Café** que no aparece en la página 9 renderizada. Es texto
  residual del archivo: no convertirlo en una segunda regla tipográfica.

## Cómo elegir el archivo del logo

Carpeta: `resources/brand/official/01 Logos Continental Auto Parts/PNG LOGO CAP/`.
Las variantes se comprobaron visualmente y tienen canal alfa.

| Archivo                                                      | Apariencia                                      | Uso inicial sugerido                        |
| ------------------------------------------------------------ | ----------------------------------------------- | ------------------------------------------- |
| `logo-continental-autoparts-horizontal1.png`                 | Negro con acentos rojos                         | Encabezado o pie sobre fondo claro          |
| `logo-continental-autoparts-horizontal2.png`                 | Blanco con acentos rojos                        | Fondo oscuro corporativo                    |
| `logo-continental-autoparts-horizontal3.png`                 | Negro monocromo                                 | Fondo claro no corporativo                  |
| `logo-continental-autoparts-horizontal4.png`                 | Blanco monocromo                                | Fotografía o fondo oscuro no corporativo    |
| `logo-continental-autoparts-vertical1.png` a `vertical4.png` | Mismas cuatro variantes en composición vertical | Composiciones con espacio vertical          |
| `Isotipo.png`                                                | Símbolo negro y rojo                            | Aplicaciones que requieran solo el símbolo  |
| `Isotipo-blanco.png`                                         | Símbolo blanco                                  | Aplicaciones del símbolo sobre fondo oscuro |

Dimensiones: horizontales **1744 × 587**, verticales **1744 × 1348**, isotipos
**515 × 515**. Conservar la relación de aspecto. Revisar el área transparente y
la legibilidad al preparar derivados; conservar siempre el original.

También se incluye el maestro `logo continental autoparts.ai`. La carpeta llamada
`JPG LOGO CAP` contiene archivos con extensión `.png`; no asumir el formato por el
nombre de la carpeta. El manifiesto registra el formato detectado de cada imagen.

## Marcas de vehículos y proveedores

| Carpeta                                | Recursos recibidos                                                                |
| -------------------------------------- | --------------------------------------------------------------------------------- |
| `02 Logos Marcas Autos`                | Volkswagen, Audi, Porsche, BMW, Mercedes, MINI y un maestro AI                    |
| `03 Logos Marcas Línea Pesados`        | Mercedes Benz, Febi Bilstein, Blue Print, WABCO, Bosch, TRW, Valeo, Kolbenschmidt |
| `04 Logos Marcas Línea Livianos`       | ZF, Febi Bilstein, EMPI, JP Group Automotive, Bosch, TRW                          |
| `05 Catálogo Marcas Transporte Pesado` | Catálogo PDF de 9 páginas y maestro AI                                            |
| `10 Logos Marcas Comercializadas`      | Selección aprobada y 31 logos para las líneas liviana y comercial                 |

Los nombres reales de algunas carpetas usan Unicode descompuesto; usar el
manifiesto o enumerar los archivos en lugar de asumir una normalización concreta.
El nombre de archivo `Febi Blistein.png` tiene una errata; el catálogo identifica
la marca como **Febi Bilstein**.

**SEAT no tiene un logo en este paquete**, aunque aparece en la web actual.
BMW y Mercedes sí tienen recursos. La presencia de un logo no prueba por sí sola
inventario, compatibilidad, representación exclusiva ni el alcance comercial
actual de la empresa.

## Selección de marcas comercializadas

El 2 de diciembre de 2026, Continental Auto Parts entregó una selección en
Excel y un paquete de 31 archivos de logos. Los originales y el archivo de
selección se conservan sin modificaciones en
`10 Logos Marcas Comercializadas/`.

La selección asigna 27 marcas a Línea Liviana y 19 a Línea Comercial. Las
marcas clasificadas como «Ambas» aparecen en las dos líneas. El sitio conserva
además las marcas que ya estaban integradas con recursos oficiales anteriores.
Cada lista elimina duplicados por nombre normalizado.

Los 23 logos que faltaban en el sitio se exportaron como derivados WebP,
recortando únicamente el espacio exterior, y se guardaron en
`public/images/product-brands/shared/`. Los logos compartidos entre líneas usan
un solo archivo web. Valeo y ZF reutilizan sus recursos web existentes.

## Logo de Línea Comercial

El 19 de octubre de 2026, el usuario suministró dos PNG oficiales para identificar
la Línea de Pesados. Se conservaron sin modificar en
`06 Logo Linea Comercial/`: la versión negra y roja para fondos claros y la
versión blanca y roja para fondos oscuros. Ambas miden **1537 × 516 px**, tienen
transparencia y deben mantener su relación de aspecto.

## Logo de Línea Liviana

El 19 de octubre de 2026, el usuario suministró dos PNG oficiales para identificar
la Línea de Livianos. Se conservaron sin modificar en
`07 Logo Linea Liviana/`: el emblema negro y rojo para fondos claros y el emblema
blanco para fondos oscuros. Ambos miden **515 × 515 px**, tienen transparencia y
deben mantener su composición cuadrada.

## Logo de Mercadito Continental

El 19 de octubre de 2026, el usuario suministró dos PNG oficiales para la
identidad visual de la tienda en Shopify. Se conservaron sin modificar en
`08 Logo Mercadito Continental/`: la versión gris y naranja para fondos claros
y la versión blanca para fondos oscuros. Ambas miden **1518 × 356 px**, tienen
transparencia y deben conservar su relación de aspecto.

## Iconos de métodos de pago

El 18 de noviembre de 2026, el usuario suministró el paquete oficial
`ICONOS MÉTODOS DE PAGO.zip`. Los originales de N1CO, Compra-Click BAC
Credomatic y Compra con Tasa Cero se conservaron en
`09 Iconos Metodos de Pago/`, incluyendo sus archivos PNG, SVG, SVGZ y AI.

La página de inicio usa copias PNG exactas en
`public/images/payment-methods/`. Deben conservar sus proporciones, colores y
transparencia; no reconstruir, recolorear ni separar sus elementos. Como las
versiones entregadas incluyen texto negro, se presentan sobre una superficie
blanca tanto en el tema claro como en el oscuro.

## Información aprovechable del catálogo de transporte pesado

Fuente: PDF de `05 Catálogo Marcas Transporte Pesado/` (9 páginas).

| Página | Marca o tema          | Contenido que documenta                                                                            |
| ------ | --------------------- | -------------------------------------------------------------------------------------------------- |
| 1      | Presentación          | Oferta de marcas para transporte pesado; sitio `www.continentalautopartssv.com`                    |
| 2      | WABCO                 | Bombas y sistemas neumáticos; ejemplo de válvula solenoide/retardadora                             |
| 3      | Mercedes-Benz         | Repuestos originales OEM; ejemplo de válvula de seguridad de 4 circuitos                           |
| 4      | TRW                   | Dirección, suspensión y pastillas de freno                                                         |
| 5      | Bosch                 | Categoría «Sistema eléctrico»; ejemplo de inyectores                                               |
| 6      | Febi Bilstein         | Categoría «Sensores y filtros»; ejemplo de volante de motor                                        |
| 7      | Kolbenschmidt         | Componentes de motor; ejemplo de camisa de motor                                                   |
| 8      | Pedidos especiales    | Evaluación de posibilidades de importación y abastecimiento de marcas/productos fuera del catálogo |
| 9      | Compromiso de calidad | Texto comercial sobre marcas reconocidas, respaldo técnico y continuidad operativa                 |

La categoría y el producto de ejemplo no coinciden limpiamente en algunas páginas
(p. ej., sensores/filtros frente a volante de motor). Conservar esa distinción al
crear categorías web; no convertir la diagramación en una taxonomía validada.
El catálogo no aporta precios actuales, stock en tiempo real ni promociones.
El servicio de pedidos especiales habla de **evaluar posibilidades**, no de
prometer disponibilidad o importación garantizada.

### Contactos documentados, todavía no aplicados al sitio

- Catálogo, páginas 2–7: **+503 2225-7016** y **+503 7240-1767**.
- Dirección del catálogo: **29 Calle Poniente y 21 Avenida Norte Nº 1204,
  Col. Layco, San Salvador, El Salvador, C.A.**
- Los mockups del manual (página 15) muestran también **2235-1667**,
  **2225-7016** y **contacto@fremarca.com**.

Son datos de documentos entregados, no una verificación actual. No configurar
silenciosamente WhatsApp con uno de estos números ni asumir que los contactos de
mockups son los definitivos. No publicar nombres personales de las tarjetas de
muestra como equipo actual.

## Estado de la página y uso en próximos trabajos

El logo oficial horizontal de Continental (variante 1, negro y rojo) está aplicado
mediante `src/components/continental-logo.tsx` en los encabezados y pies de portada
y promociones. Volkswagen, Audi, Porsche, Mercedes, BMW y MINI usan los PNG
oficiales tanto en el carrusel como en el selector del formulario. SEAT permanece
como nombre en texto porque no se recibió su archivo. La animación y opacidad del
carrusel se conservan; el logo corporativo no recibe filtros ni reducción de
opacidad.

Las copias web están en `public/images/brands/`; son copias exactas, sin recortes
ni recoloración. Next.js genera los tamaños de entrega optimizados conservando la
relación de aspecto. Procedencia:

| Archivo web                      | Original dentro de `resources/brand/official/`                                            |
| -------------------------------- | ----------------------------------------------------------------------------------------- |
| `continental-horizontal.png`     | `01 Logos Continental Auto Parts/PNG LOGO CAP/logo-continental-autoparts-horizontal1.png` |
| `volkswagen.png`                 | `02 Logos Marcas Autos/Volkswagen-Logo.png`                                               |
| `audi.png`                       | `02 Logos Marcas Autos/AUDI-Logo.png`                                                     |
| `porsche.png`                    | `02 Logos Marcas Autos/Porsche-Logo.png`                                                  |
| `mercedes.png`                   | `02 Logos Marcas Autos/Mercedes-Logo.png`                                                 |
| `bmw.png`                        | `02 Logos Marcas Autos/BMW-Logo.png`                                                      |
| `mini.png`                       | `02 Logos Marcas Autos/MINI-logo.png`                                                     |
| `mini-dark.png`                  | Derivado gris claro de `mini.png` para fondos oscuros; conserva forma, proporción y alfa  |
| `cap-linea-comercial.png`        | `06 Logo Linea Comercial/LOGO-LINEACOMERCIAL-PNG.png`                                     |
| `cap-linea-comercial-dark.png`   | `06 Logo Linea Comercial/LOGO-LINEACOMERCIAL-VERSION-BLANCO.png`                          |
| `cap-linea-liviana.png`          | `07 Logo Linea Liviana/LOGO-LINEA-LIVIANA.png`                                            |
| `cap-linea-liviana-dark.png`     | `07 Logo Linea Liviana/LOGO-LINEA-LIVIANA-BLANCO.png`                                     |
| `mercadito-continental.png`      | `08 Logo Mercadito Continental/MERCADITO-CONTINENTAL.png`                                 |
| `mercadito-continental-dark.png` | `08 Logo Mercadito Continental/MERCADITO-CONTINENTAL-BLANCO.png`                          |

Por decisión final del cliente, todo el sitio usa Volkswagen Text Regular/Bold
para lectura y Formula 1 Display Bold para títulos, navegación y acciones
destacadas. Las tres fuentes se copiaron sin modificar desde
`01 Logos Continental Auto Parts/Fuentes CAP/` a `public/fonts/`.

La dirección visual aprobada es el diseño actual del sitio. La variante
experimental `Identidad CAP` y su selector tipográfico fueron retirados del menú
de desarrollo para evitar que puedan activarse por error. Los recursos oficiales
de marca siguen siendo la fuente de los logos y del contenido comercial, pero no
determinan la composición visual de la interfaz.

Pendientes: resolución del rojo principal con la marca, recurso de SEAT e
incorporación del catálogo cuando se trabaje la línea de transporte pesado. El
uso de logos oficiales y la vista comparativa no implican una certificación
formal de cumplimiento del manual.

Los derivados web deben tener nombres claros y registrar su procedencia. No
sobrescribir los originales ni copiar el paquete completo a `public/`.

## Imágenes del catálogo de Línea Liviana

El 7 de noviembre de 2026, el usuario suministró `Linea Liviana.zip` con 129
pares de imágenes para los modos claro y oscuro. El paquete cubre las 18
tarjetas del nivel general (17 categorías y «Otro») y las subcategorías de
Dirección, Filtros, Limpiaparabrisas y lavaparabrisas, Piezas de motor, Sistema
de combustible, Sistema de frenos y Suspensión.

Los originales PNG y JPG permanecen intactos fuera de `public/`. El sitio usa
258 derivados WebP de 1024 × 1024 px en
`public/images/categories/livianos/`, organizados por categoría y con los
sufijos `-light` y `-dark`. Los nombres web corrigen tres inconsistencias del
paquete sin modificar los originales: `flitros` se publica como `filtros`,
`accesorios` como `accesorios-y-equipo` y `munones-de-eje` se vincula con el
identificador de catálogo `muñones-de-eje`.

Los lotes posteriores completaron las imágenes de las 17 categorías generales
y sus 269 subcategorías. Las tarjetas ya no conservan estados sin ilustración.

Los ocho pares generales que originalmente provenían de JPG fueron sustituidos
por los WebP transparentes suministrados el mismo día: `brake`, `filter-v2`,
`suspension`, `engine`, `electrical-system`, `transmission`, `lubricant` y
`accessories`. En el catálogo se publican con los identificadores en español de
Sistema de frenos, Filtros, Suspensión, Piezas de motor, Sistema eléctrico,
Transmisión y embrague, Aceites y fluidos, y Accesorios y equipo. Todos conservan
1024 × 1024 px y canal alfa; no se aplicó recorte ni recoloración.

Estos ocho pares usan el segmento `transparent-v2` en sus nombres publicados.
La URL nueva evita que el optimizador de Next.js o el navegador reutilicen las
versiones JPG/WebP anteriores que mostraban un rectángulo blanco.

El 8 de noviembre de 2026, el usuario suministró
`sistema-de-escape-batch-20261108.zip` con los diez pares claro/oscuro de las
subcategorías de Sistema de escape. Los veinte PNG originales de 1254 × 1254
px tienen canal alfa. El sitio publica derivados WebP de 1024 × 1024 px en
`public/images/categories/livianos/sistema-de-escape/`.

Ese mismo día, el usuario suministró `sistema-electrico-batch-20261108.zip`
con los 19 pares claro/oscuro de las subcategorías de Sistema eléctrico. Los
38 PNG originales de 1254 × 1254 px tienen canal alfa. El sitio publica
derivados WebP de 1024 × 1024 px en
`public/images/categories/livianos/sistema-electrico/`.

También suministró `refrigeracion-del-motor-batch-20261108.zip` con los 14
pares claro/oscuro de las subcategorías de Refrigeración del motor. Los 28 PNG
originales de 1254 × 1254 px tienen canal alfa. El sitio publica derivados
WebP de 1024 × 1024 px en
`public/images/categories/livianos/refrigeracion-del-motor/`.

El paquete `calefaccion-y-ventilacion-batch-20261108.zip` contiene los 14 pares
claro/oscuro de las subcategorías de Calefacción y ventilación. Los 28 PNG
originales de 1254 × 1254 px tienen canal alfa. El sitio publica derivados
WebP de 1024 × 1024 px en
`public/images/categories/livianos/calefaccion-y-ventilacion/`.

El 9 de noviembre de 2026, el usuario suministró
`transmision-y-embrague-batch-20261109.zip` con los 22 pares claro/oscuro de las
subcategorías de Transmisión y embrague. Los 44 PNG originales de 1254 × 1254
px tienen canal alfa. El sitio publica derivados WebP de 1024 × 1024 px en
`public/images/categories/livianos/transmision-y-embrague/`.

Ese mismo día, el usuario suministró
`carroceria-e-interior-batch-20261109.zip` con los 21 pares claro/oscuro de las
subcategorías de Carrocería e interior. Los 42 PNG originales de 1254 × 1254 px
tienen canal alfa. El sitio publica derivados WebP de 1024 × 1024 px en
`public/images/categories/livianos/carroceria-e-interior/`.

El paquete `iluminacion-batch-20261109.zip` contiene los 18 pares claro/oscuro
de las subcategorías de Iluminación. Los 36 PNG originales de 1254 × 1254 px
tienen canal alfa. El sitio publica derivados WebP de 1024 × 1024 px en
`public/images/categories/livianos/iluminacion/`.

El paquete `aceites-y-fluidos-batch-20261109.zip` contiene los 13 pares
claro/oscuro de las subcategorías de Aceites y fluidos. Los 26 PNG originales
de 1254 × 1254 px tienen canal alfa. El sitio publica derivados WebP de 1024 ×
1024 px en `public/images/categories/livianos/aceites-y-fluidos/`.

El paquete `accesorios-y-equipo-batch-20261109.zip` contiene los 27 pares
claro/oscuro de las subcategorías de Accesorios y equipo. Los 54 PNG originales
de 1254 × 1254 px tienen canal alfa. El sitio publica derivados WebP de 1024 ×
1024 px en `public/images/categories/livianos/accesorios-y-equipo/`.

El 16 de noviembre de 2026, el usuario suministró la carpeta
`otros-por-categoria-batch-20261116` con 16 pares claro/oscuro para las tarjetas
«Otro» de cada categoría que contiene subcategorías. Los 32 PNG originales de
1254 × 1254 px tienen canal alfa. El sitio publica cada par como WebP de 1024 ×
1024 px dentro de la carpeta de su categoría, con el nombre
`<categoria>-otro-light.webp` o `<categoria>-otro-dark.webp`. La tarjeta «Otro»
del nivel general conserva el par existente en `livianos/general/`.

El 17 de noviembre de 2026 se generaron, a solicitud del usuario, nueve pares
claro/oscuro para las únicas categorías de Línea Comercial: Motor, Transmisión
y caja, Sistema de frenos, Suspensión y dirección, Tren de rodaje y ejes,
Sistema hidráulico, Sistema eléctrico y electrónico, Lubricantes y fluidos, y
Otro. Son renders de producto generados para la interfaz, no arte oficial de
fabricantes ni evidencia de inventario. El sitio publica los 18 WebP
transparentes de 1024 × 1024 px en
`public/images/categories/comercial/general/`. Línea Comercial permanece sin
subcategorías.
