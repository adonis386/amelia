<p align="center">
  <a href="README.md">English</a> | <a href="README.zh-CN.md">简体中文</a> | <a href="README.ja.md">日本語</a> | <a href="README.ko.md">한국어</a> | Español
</p>

<h1 align="center">Mobile Design OS</h1>

<p align="center">
  <strong>Convierte una idea de producto en una UI móvil que puedas elegir, perfeccionar y entregar.</strong>
</p>

<p align="center">
  Un conjunto componible de Skills de diseño de producto móvil para Codex.
</p>

<p align="center">
  <img alt="Licencia: MIT" src="https://img.shields.io/badge/license-MIT-111111.svg">
  <img alt="Pruebas: 57 correctas" src="https://img.shields.io/badge/tests-57%20passing-1f7a4d.svg">
  <img alt="Estado: vista previa pública" src="https://img.shields.io/badge/status-public%20preview-c56a32.svg">
</p>

Mobile Design OS no es un prompt que genera una sola pantalla bonita. Es un conjunto de Agent Skills componibles que ayuda a Codex a comprender el producto, explorar direcciones visuales, completar las pantallas clave y llevar el diseño hasta el prototipo y la entrega a desarrollo.

## Por qué existe

Cuando una IA de propósito general genera UI directamente, el problema no suele ser si puede crear una pantalla. El problema es la rapidez con la que cae en plantillas conocidas: jerarquías parecidas, lenguajes visuales convergentes e interfaces utilizables que carecen del carácter y el criterio estético del producto.

> Mobile Design OS intenta mejorar la calidad de las decisiones de diseño, no solo la cantidad de resultados. Conecta investigación de referencias, estructura de producto, dirección visual, sistema de diseño, prototipo y revisión en un flujo repetible.

Puedes empezar en Codex con una sola frase:

```text
$mobile-design-os Crea una app de espacio de trabajo personal para gestionar las
tres tareas más importantes de hoy, la siguiente acción de cada proyecto y
una revisión al final del día. Que sea sencilla, enfocada y cómoda para uso diario.
```

## Lo que puede crear

| Diario · Shiguang | Comercio · MORI |
| --- | --- |
| ![Aplicación de diario Shiguang](website/public/cases/diary-shiguang.webp) | ![Aplicación de comercio MORI](website/public/cases/commerce-mori.webp) |
| Contenido en chino, emociones y recuerdos cotidianos. | Descubrimiento de productos, decisión de compra y pago. |

| Registro de entrenamiento · FORM | Espacio de trabajo personal · ATLAS |
| --- | --- |
| ![Aplicación de entrenamiento FORM](website/public/cases/fitness-form.webp) | ![Aplicación de espacio de trabajo ATLAS](website/public/cases/workspace-atlas.webp) |
| Planes de entrenamiento, registro de series y progreso. | Prioridades de hoy, siguientes acciones y revisión diaria. |

## Instalación

Instala el conjunto completo de Skills en Codex:

```bash
npx skills add Xinvtech/mobile-design-os --skill '*'
```

Si prefieres elegir los Skills manualmente, usa el modo interactivo:

```bash
npx skills add Xinvtech/mobile-design-os
```

Después de instalarlo, puedes pedir algo como esto en Codex:

```text
$mobile-design-os Crea una app de diario de viaje para guardar lugares,
fotos y notas breves. Usa una dirección editorial serena y una paleta cálida.
```

## Lo que obtienes

- Un brief conciso con el objetivo, los usuarios y los flujos principales
- Referencias relevantes y varias direcciones visuales para elegir
- Una arquitectura UX con pantallas, estados y transiciones clave
- UI de alta calidad con tokens y componentes coherentes
- Un prototipo interactivo que se puede revisar
- Una revisión de diseño y materiales para la entrega a desarrollo

## Cómo funciona

1. **Describe el producto en una frase.** Añade para quién es, la tarea principal y el tono deseado si ya lo sabes.
2. **Codex ejecuta el flujo de diseño.** Combina los Skills necesarios desde la investigación y el brief hasta la estructura, la UI, el prototipo y la revisión.
3. **Elige una dirección e itera.** Ajusta la densidad, el color, la plataforma, el alcance de las pantallas y el carácter de marca según los resultados.

## Skills incluidos

<details>
<summary>Ver la lista completa de Skills</summary>

| Skill | Función |
| --- | --- |
| [`mobile-design-os`](skills/mobile-design-os/) | Orquesta el flujo completo de diseño de producto móvil. |
| [`mobile-reference-research`](skills/mobile-reference-research/) | Investiga referencias de producto y visuales. |
| [`analyze-mobile-ui`](skills/analyze-mobile-ui/) | Analiza la estructura y el lenguaje visual de una UI móvil existente. |
| [`mobile-product-brief`](skills/mobile-product-brief/) | Convierte una idea ambigua en un brief de producto claro. |
| [`mobile-ux-architect`](skills/mobile-ux-architect/) | Diseña la arquitectura de información, los flujos y los estados. |
| [`mobile-wireframe`](skills/mobile-wireframe/) | Valida la jerarquía y el layout mediante wireframes. |
| [`mobile-ui-design`](skills/mobile-ui-design/) | Diseña las pantallas móviles clave con alta fidelidad. |
| [`mobile-design-system`](skills/mobile-design-system/) | Define tokens, componentes y reglas de estado. |
| [`mobile-prototype`](skills/mobile-prototype/) | Conecta los flujos clave en un prototipo interactivo. |
| [`mobile-platform-guidelines`](skills/mobile-platform-guidelines/) | Aplica las convenciones de plataforma de iOS y Android. |
| [`mobile-design-review`](skills/mobile-design-review/) | Revisa usabilidad, accesibilidad y calidad visual. |
| [`mobile-design-to-code`](skills/mobile-design-to-code/) | Traduce el diseño en especificaciones y estructuras listas para desarrollo. |

</details>

## Proyectos de ejemplo

- [`Shiguang Diary`](concepts/diary-app-v2/) — del concepto de diario a la dirección visual
- [`FORM Fitness Check-in`](benchmark-results/fitness-checkin-skill-test-run-1/) — flujo de registro deportivo y pantallas finales
- [`Extended Margin`](benchmark-results/extended-margin-run-1/) — validación de casos límite y extensibilidad
- [`HomeSignal`](benchmark-results/homesignal-design-package/) — paquete de diseño para múltiples pantallas

## Ejecutar el sitio de presentación

```bash
cd website
npm install
npm run dev
```

Para comprobar la compilación de producción:

```bash
cd website
npm run build
```

## Validar el repositorio

```bash
python3 -m unittest discover -s tests -q
```

La validación actual comprueba la estructura de los Skills, los enlaces, las rutas de instalación y la coherencia de los resultados de benchmark. Consulta [`DISTRIBUTION.md`](DISTRIBUTION.md) y [`RELEASE_READINESS.md`](RELEASE_READINESS.md) para ver el alcance de distribución y la lista de preparación para el lanzamiento.

## Estado del proyecto

Mobile Design OS se encuentra en **vista previa pública**. Las comprobaciones automatizadas del repositorio están aprobadas, mientras seguimos ampliando las ejecuciones a ciegas, la validación en dispositivos reales y la cobertura de accesibilidad.

Este proyecto es de código abierto bajo la [Licencia MIT](LICENSE).

<p align="center">
  <img src="logo.png" alt="Xinvtech" width="160">
</p>

<p align="center">
  Creado y mantenido por Xinvtech.
</p>
