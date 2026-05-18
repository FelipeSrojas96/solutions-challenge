# Solution Notes — Challenge Insight

## Metodología

En primer lugar, se creó el archivo `.env` necesario para correr la aplicación. Con la aplicación funcionando, se navegó superficialmente a través del landing encontrando diversos problemas estéticos, como lo sobrecargado visualmente que se ve el `Hero.tsx`, distribución irregular de columnas, objetos apilados y en general una interfaz bastante "amateur" para un producto profesional. También se revisó la consistencia en el mensaje general de la aplicación, encontrando inconsistencias en "Foco en clientes jóvenes" y una edad promedio de 73 años de estos mismos.

Antes de comenzar a resolver los problemas estéticos, se hizo un diagnóstico sobre el repositorio para hallar bugs que afecten al funcionamiento de la página. Además, se revisó `excelReader.ts` y el excel para determinar la calidad de los datos y su estructura. Se descubrieron bugs relacionados a elementos `css` que no cumplian su proposito principalmente, ademas de falta de modularizacion (todo estaba en el `index.css`). Entonces, los pasos a seguir fueron los siguientes:

1. Diagnostico de repositorio y archivos, junto a resolucion de bugs principales.
2. Refactorizacion de componentes altamente acoplados (principalmente de `.css`).
3. Creacion de una linea grafica global a seguir en la landing page
4. Modificacion componente a componente de acuerdo a esta linea grafica.

## Herramientas Utilizadas

Principalmente se utilizó Claude Code para codear. Para el diseño de la aplicación, se tomaron como fuente las landing page de fintech chilenas como neatpagos o fintual.

---

## Bugs encontrados y soluciones


### 1. Verificación de datos — Excel, columnas y procesamiento

**Problema 1a — División por cero:** Faltan guards contra division por cero. Si el Excel estuviera vacío, `totalAge / totalClients` y `totalSalary / totalClients` devolverían `NaN`. Se agregó un early return:

```ts
if (totalClients === 0) {
  return { totalClients: 0, avgAge: 0, avgSalary: 0, totalSalary: 0, annualGrowth: 0 }
}
```

**Problema 1b — Tipo incorrecto en `XLSX.read`:** `response.arrayBuffer()` retorna un `ArrayBuffer`, pero `{ type: 'array' }` espera un `Uint8Array`. XLSX 0.18.5 lo tolera internamente, pero la forma correcta es convertir explícitamente:

```ts
const wb = XLSX.read(new Uint8Array(buffer), { type: 'array' })
```

**Problema 1c — Sin verificación de `response.ok`:** Si el fetch falla (404, archivo no encontrado), el código igualmente llamaba `arrayBuffer()` e intentaba parsear la respuesta de error como Excel, produciendo un error críptico. Se agregó un check explícito:

```ts
if (!response.ok) throw new Error(`No se pudo cargar el archivo de datos: ${response.status}`)
```

**Supuesto:** `annualGrowth: 32` se dejará como variable hardcodeada debido a la falta de datos temporales necesarios para calcularlo.

**Supuesto:** El hecho de tener 14 usuarios de edad 99 es contradictorio con una de las propuestas de valor de la aplicación (Foco en público joven) ya que el promedio de edad son 73 años. Para esto podemos tomar dos decisiones. 1: Dejar los datos tal cual como están y no mencionar el hecho de que la edad promedio es 73, porque resultaría contradictorio. 2: Calcular los promedios descartando las edades de 99 años, mostrando un número considerablemente menor de clientes. 

---

### 2. Layout roto — Navbar en columna

**Problema:** `.navbar` tenía `display: block`, lo que apilaba el logo y los links de navegación verticalmente en lugar de mostrarlos en la misma fila.

**Solución:**
```css
.navbar {
  display: flex;
  align-items: center;
  justify-content: space-between;
}
```

También se reemplazó el `margin-top: 8px` de `.navbar-links` (que era un parche para compensar el apilado) por `display: flex; gap: 4px`.

---

### 3. Clase CSS engañosa — `.section-header.centered`

**Problema:** La clase llamada `centered` tenía `text-align: left`. La sección de Métricas usa esta clase, por lo que su encabezado aparecía alineado a la izquierda en lugar de centrado.

**Solución:**
```css
.section-header.centered {
  text-align: center;
}
```

---

### 4. Grilla de servicios en columna

**Problema:** `.services-grid` usaba `display: flex; flex-direction: column`, lo que mostraba las 4 tarjetas de servicios apiladas verticalmente como una lista en lugar de una grilla.

**Solución:** Se reemplazó por CSS Grid con `auto-fit` para que las columnas se adapten al ancho disponible:

```css
.services-grid {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(240px, 1fr));
  gap: 16px;
}
```

**Razonamiento:** `auto-fit` con `minmax` es preferible a un número fijo de columnas porque se adapta a pantallas de distinto ancho sin necesitar media queries adicionales.

---

### 5. Sección Pitch sin layout de dos columnas

**Problema:** `.pitch-inner` tenía `display: block`, por lo que el texto (izquierda) y el panel de estadísticas (derecha) se apilaban verticalmente. El `margin-top: 32px` en `.pitch-visual` era un parche para ese apilado.

**Solución:**
```css
.pitch-inner {
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 48px;
  align-items: start;
}
```

Se eliminó el `margin-top: 32px` de `.pitch-visual` ya que el `gap` del grid lo reemplaza correctamente.

---

### 6. Footer sin layout horizontal

**Problema:** Dos elementos del footer usaban `display: block`:
- `.footer-top`: debería mostrar la descripción de la empresa a la izquierda y los links a la derecha.
- `.footer-links`: debería mostrar las columnas "Servicios" y "Empresa" en fila.

**Solución:**
```css
.footer-top {
  display: flex;
  justify-content: space-between;
  align-items: flex-start;
  gap: 40px;
}

.footer-links {
  display: flex;
  gap: 40px;
}
```

---

### 7. Interfaz duplicada en `Metrics.tsx`

**Problema:** `Metrics.tsx` definía localmente una interfaz `Metrics` idéntica a `ClientMetrics` exportada desde `excelReader.ts`. Esto generaba deuda de mantenimiento: si se modificaba la estructura de datos en `excelReader.ts`, había que actualizar ambas definiciones manualmente.

**Solución:** Se eliminó la interfaz local y se importa directamente desde el módulo de utilidades:

```ts
import { calculateMetrics, ClientMetrics } from '../utils/excelReader'
```


## Mejoras Generales

Lo primero es generar una línea gráfica apropiada para la aplicación. Esto es, la paleta de colores, botones, separadores, logo y cómo se distribuyen los elementos a lo largo de la landing page.

### Paleta de colores

La paleta original (amarillo `#ffd700` y naranja-rojo `#ff6b35`) no comunicaba bien el perfil de una consultora de datos e IA. Se reemplazó por una paleta blanco-celeste-azul, más alineada con el estilo visual de herramientas tecnológicas modernas. Para esto se tomó como inspiración la landing page de Fintual, neatPagos y Fintoc. Esto es una decisión personal, completamente reemplazable en caso de existir una dirección gráfica clara para la empresa, previamente trabajada y propuesta por un diseñador:

| Variable | Antes | Después |
|---|---|---|
| `--primary` | `#ffd700` amarillo | `#0ea5e9` sky-500 |
| `--secondary` | `#ff6b35` naranja | `#2563eb` blue-600 |
| `--bg` | `#fff8e1` crema | `#f0f9ff` sky-50 |
| `--bg-dark` | `#f5f0d0` | `#e0f2fe` sky-100 |


### Tipografía

- Se reemplazó `Arial` por `Poppins` (Google Fonts), cargando los pesos 400 al 900 con `preconnect` para minimizar latencia. Poppins aporta una apariencia más moderna y consistente con el perfil visual de la empresa.

- Se redujo el `font-weight` de títulos de `900` a `600` y de botones de `bold` a `500`, para darle sobriedad al conjunto.

### Cards

- Se cambió el diseño de las cards por uno que solo tiene el borde superior de color y los demás neutros, para darle una vista más moderna y única a lo largo de los componentes.

### Botones

- Se le dio una funcionalidad de hover a los botones, para así guiar al usuario. 

### Separadores

- Se reemplazaron los separadores gruesos por unos mas ligeros.

### Logo y Nombre

- Se agrandó el logo y se aplicó el cambio de grosor y fuente al nombre, estos cambios se ven reflejados en navbar y footer.

### Modularización de estilos y componentes

El proyecto original concentraba todos los estilos en un único archivo `index.css`. En un proyecto pequeño como este funciona, pero a medida que crece, dificulta la mantenibilidad del proyecto y aumenta la acoplabilidad. Además, `index.css` se vuelve cada vez más difícil de navegar.

Se aplicaron dos niveles de modularización:

- **CSS por componente:** se creó un archivo `.css` por cada componente (`Navbar.css`, `Hero.css`, etc.), importado directamente en su respectivo `.tsx`. `index.css` quedó únicamente con variables globales, reset, estilos de sección compartidos y botones.

- **Estructura de carpetas por componente:** los componentes se reorganizaron bajo `src/components/LandingPage/`, donde cada uno vive en su propia carpeta junto a su CSS:

```
src/components/LandingPage/
  Navbar/   Navbar.tsx + Navbar.css
  Hero/     Hero.tsx + Hero.css
  Services/ Services.tsx + Services.css
  Metrics/  Metrics.tsx + Metrics.css
  Pitch/    Pitch.tsx + Pitch.css
  Footer/   Footer.tsx + Footer.css
```

Esta estructura es estándar en proyectos React medianos y facilita escalar la aplicación con nuevos features sin romper la organización existente.

### `validateAccess` sincrónico fuera de `useEffect`

`validateAccess()` es una función sincrónica (no realiza I/O ni operaciones async). Originalmente, se encontraba dentro de un `useEffect`, lo que forzaba a React a hacer un ciclo de render extra, en el cual primero renderizaba `null`, luego ejecutaba el efecto, y recién entonces mostraba la app o el error 401.

Se extrajo la lógica a una función `getAuthState()` que se ejecuta una vez a nivel de módulo, antes del primer render:

```ts
function getAuthState(): { authorized: boolean; error: string | null } {
  try {
    validateAccess()
    return { authorized: true, error: null }
  } catch (e) {
    return { authorized: false, error: e instanceof Error ? e.message : 'Unauthorized' }
  }
}

const { error: authError } = getAuthState()
```

Con esto se eliminaron `useState`, `useEffect` y el `return null` intermedio de `App.tsx`.

---

## Mejoras Por Componente

### Navbar

Se agregó `position: sticky; top: 0` para que la barra de navegación se mantenga visible al hacer scroll.

### Hero

- El overlay se cambió de un bloque amarillo sólido a un gradiente celeste que permite que la imagen de fondo sea visible.

- Eliminación del "Consultora de Datos e IA". El diseño original es muy similar al de un botón clásico, por lo que el usuario pensaría que se puede clickear, y además consideré que esa información calzaría más en el subtitle.

- Cambio del subrayado a un italic. El usuario puede interpretar el subrayado como un link clicable.

### Services 

- Consideré que el Header está correcto, sin embargo se pueden hacer mejoras en la grid de servicios. Para ello, se aumentó el tamaño de los emojis, se colocaron al centro sin fondo de color y se movió el title y desc hacia abajo.

- Por otra parte, se aplicó la [Rule of Three](https://proportionlondon.com/blog/what-is-the-rule-of-three/): el humano procesa mejor conjuntos de 3 elementos. Esta regla, también aplicable a páginas web como [Neat Pagos](https://www.neatpagos.com/), usan este layout de forma constante. Por lo tanto, se consideró que el bloque de IA aplicada contiene información redundante con la de Automatización, por lo que se resumió la información a una sola columna, asumiendo que el cliente también asocia estos dos términos.

### Metrics 

- Se cambió la interfaz de manera que el número destaque, colocándolo al centro como dato principal.
- De acuerdo con el Pitch, el foco es en clientes jóvenes y el promedio de edad son 73 años, datos que se contradicen. Por lo tanto, se eliminó el dato de edad, alineándonos a la **Rule of Three** de paso. Además, se consideró que es un dato relativamente irrelevante a la hora de vender, ya que el cliente espera resultados cuantitativos más relacionados a dinero que al tipo de cliente que tiene. 

### Pitch 

- Se cambió la columna de `pitch-visual` por una similar a la de `Services`. Se aplico la rule of three en la `pitch-list`, moviendo el apartado de Sin Burocracia al elemento 2-4 semanas de pitch visual. Ademas, en Foco a Clientes jovenes ya se menciona que se trabaja "sin tiempo que perder". 

### Footer 

- Se mantuvo prácticamente igual. 

## Conclusiones y posibles mejoras o cambios

En general, la aplicación se ve bastante más sobria y profesional con los cambios realizados. Se redujo la sobrecarga visual del Hero, se ordenaron los distintos elementos de la aplicación y se tomaron medidas para captar más atención de clientes, ajustando el número de elementos de acuerdo a la Rule of Three.

En cuanto a mejoras técnicas, se refactorizó el código de forma que cada componente de la landing tenga su propio archivo `css`, con el fin de desacoplar elementos del `index.css` y mejorar la legibilidad del código. Se corrigieron diversos bugs, principalmente de elementos de CSS que no cumplían con su propósito, y otros bugs menores como el que se resolvió con `getAuthState`.

Entre las mejoras potenciales que van más allá del scope de esta tarea, se encuentran:
- Obtener annualGrowth con datos reales, posiblemente de otro excel, para no hardcodearlo.
- Proposición de una línea gráfica representativa del negocio; se optó por defecto por una simple de colores blanco-azul.
- Tomar una decisión respecto a los posibles outliers en edad de los datos. 

