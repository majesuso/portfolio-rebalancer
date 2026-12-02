# Portfolio Rebalancer

Desafío técnico — Software Engineer, Fintual.

Módulo de gestión de carteras de inversión que calcula las operaciones de compra y venta necesarias para alcanzar una distribución objetivo. Incluye una interfaz interactiva para explorar distintos escenarios con precios y cantidades ingresados manualmente.

La aplicación simula el rebalanceo: no consulta precios de mercado ni ejecuta operaciones reales.

## 1. Instalación y ejecución

**Requisitos:** Node.js 24 (recomendado) y npm.

Desde la raíz del repositorio:

```bash
npm run dev
```

Abrir la URL local que indica Vite en la terminal.

### Comandos disponibles

| Comando | Descripción |
| --- | --- |
| `npm run dev` | Inicia el servidor de desarrollo. |
| `npm run build` | Comprueba TypeScript y genera la versión de producción. |
| `npm run preview` | Sirve localmente la versión generada por el build. |
| `npm run lint` | Analiza el código con ESLint. |
| `npm run test` | Ejecuta las pruebas unitarias una vez. |
| `npm run test:watch` | Ejecuta Vitest en modo observación. |
| `npm run test:coverage` | Genera el informe de cobertura con V8. |

**Stack:** TypeScript, React, Vite, Tailwind CSS, React Hook Form y Vitest.

## 2. Cómo usar la aplicación

1. Revisar las posiciones de ejemplo (META y AAPL), su valor individual y el valor total de la cartera.
2. Editar la cantidad de acciones, el precio actual y el porcentaje objetivo de cada activo.
3. Asegurarse de que la asignación objetivo sume 100%.
4. Presionar **Calcular rebalanceo** para obtener las operaciones recomendadas y los montos totales de compra y venta.
5. Modificar los datos y volver a calcular para comparar escenarios.

El valor de las posiciones y el resumen se actualizan durante la edición. Las recomendaciones, en cambio, se calculan al enviar el formulario. Si los datos difieren de los utilizados en el último cálculo, la interfaz oculta ese resultado y solicita un nuevo rebalanceo.

## 3. Arquitectura y modelo de dominio

El núcleo de la solución está implementado en TypeScript y es independiente de React. La interfaz es una capa adicional que permite visualizar y probar el comportamiento del módulo.

```text
src/
├── domain/
│   ├── Stock.ts
│   ├── PortfolioPosition.ts
│   └── Portfolio.ts
├── hooks/
│   └── usePortfolio.ts
├── components/
│   ├── Header.tsx
│   ├── PortfolioForm.tsx
│   ├── PortfolioSummary.tsx
│   └── RebalanceResult.tsx
├── types/
│   └── index.ts
├── utils/
│   ├── formatCurrency.ts
│   └── getPortfolioErrorMessage.ts
├── constants.ts
└── App.tsx
tests/
├── Stock.test.ts
├── PortfolioPosition.test.ts
└── Portfolio.test.ts
```

| Elemento | Responsabilidad |
| --- | --- |
| `Stock` | Representa una acción mediante su símbolo y último precio disponible. `getCurrentPrice()` expone ese precio. |
| `PortfolioPosition` | Relaciona una acción con la cantidad que se posee. `getValue()` calcula el valor de la posición. |
| `TargetAllocation` | Relaciona una acción con la proporción de capital que se desea asignarle. |
| `Portfolio` | Contiene las posiciones y las asignaciones objetivo. Calcula el valor total, valida las distribuciones y genera el plan de rebalanceo. |
| `RebalanceAction` | Define el contrato de salida: símbolo, tipo de operación y monto monetario. |
| `usePortfolio` | Gestiona el formulario, transforma sus datos al modelo de dominio y coordina los resultados y errores. |
| Componentes React | Presentan los datos, permiten editar posiciones y comunican el estado de la simulación. |

### Decisiones de modelado

- **Composición:** una posición contiene una instancia de `Stock`, en lugar de duplicar su precio o incorporar la cantidad al concepto de acción.
- **Posiciones y objetivos separados:** una cartera puede contener acciones que ya no se desean mantener y objetivos para acciones que todavía no se poseen. La separación permite representar ambos casos sin condiciones especiales para cada activo.
- **Precio recibido desde el exterior:** el constructor de `Stock` recibe el último precio disponible y `getCurrentPrice()` lo retorna. El precio se trata como una instantánea; una actualización requiere construir una nueva instancia. Así, el dominio no depende de una API externa y las pruebas son deterministas.
- **Encapsulamiento:** el precio y la cantidad son privados y de solo lectura en TypeScript. El constructor de `Portfolio` copia los arrays recibidos para evitar que modificaciones estructurales externas afecten sus colecciones. Estas copias son superficiales, no garantizan inmutabilidad profunda.
- **Separación entre entrada y dominio:** el formulario utiliza porcentajes de 0 a 100; el dominio opera con proporciones de 0 a 1. `createPortfolio()` convierte los porcentajes y reutiliza cada instancia de `Stock` para crear su posición y su objetivo.

## 4. Algoritmo de rebalanceo

El objetivo es redistribuir el capital ya invertido, no introducir dinero nuevo ni modificar las posiciones existentes.

Para cada acción `i`:

```text
valorActual[i]   = precio[i] × cantidad[i]
valorTotal       = suma de los valores actuales
valorObjetivo[i] = valorTotal × porcentajeObjetivo[i]
diferencia[i]    = valorObjetivo[i] - valorActual[i]
```

`Portfolio.rebalance()` sigue estos pasos:

1. Valida que no haya símbolos duplicados dentro de cada colección y que las asignaciones objetivo sean válidas.
2. Calcula el valor total de la cartera con `getTotalValue()`.
3. Construye dos `Map`, uno con el valor actual por símbolo y otro con la proporción objetivo por símbolo.
4. Obtiene la unión de los símbolos mediante un `Set`. Una acción sin posición actual tiene valor actual cero; una acción sin asignación objetivo tiene porcentaje objetivo cero.
5. Calcula la diferencia por símbolo y retorna un `RebalanceAction`:

| Condición | Acción | Monto |
| --- | --- | --- |
| `abs(diferencia) < 0.01` | `HOLD` | 0 |
| Diferencia positiva y no descartada por la tolerancia | `BUY` | Valor absoluto de la diferencia |
| Diferencia negativa y no descartada por la tolerancia | `SELL` | Valor absoluto de la diferencia |

El monto representa dinero (USD en la interfaz), no número de acciones. El método no ejecuta transacciones ni altera la cartera: devuelve un plan de operaciones.

### Complejidad

Si `n` es la cantidad de posiciones actuales y `m` la cantidad de asignaciones objetivo, el algoritmo realiza recorridos lineales y consultas por símbolo mediante `Map` y `Set`.

- Tiempo esperado: **O(n + m)**, asumiendo acceso promedio constante a estas estructuras.
- Espacio auxiliar: **O(n + m)** para los mapas, el conjunto de símbolos y las colecciones intermedias y de salida.

Esta estrategia evita buscar repetidamente una acción dentro de un array por cada símbolo.

## 5. Ejemplo de uso del dominio

El siguiente ejemplo muestra cómo consumir el módulo sin depender de React. Las rutas corresponden a un archivo TypeScript ubicado dentro de `src/`.

```typescript
import { Stock } from './domain/Stock';
import { PortfolioPosition } from './domain/PortfolioPosition';
import { Portfolio } from './domain/Portfolio';

const meta = new Stock('META', 200);
const apple = new Stock('AAPL', 150);

const portfolio = new Portfolio(
  [
    new PortfolioPosition(meta, 3),
    new PortfolioPosition(apple, 4),
  ],
  [
    { stock: meta, percentage: 0.4 },
    { stock: apple, percentage: 0.6 },
  ],
);

portfolio.getTotalValue(); // 1200
portfolio.rebalance();
// [
//   { symbol: 'META', action: 'SELL', amount: 120 },
//   { symbol: 'AAPL', action: 'BUY', amount: 120 },
// ]
```

| Acción | Valor actual (USD) | Objetivo | Valor objetivo (USD) | Operación |
| --- | ---: | ---: | ---: | --- |
| META | 600 | 40% | 480 | Vender 120 USD |
| AAPL | 600 | 60% | 720 | Comprar 120 USD |
| **Total** | **1.200** | **100%** | **1.200** | |

En este ejemplo, los ingresos de las ventas financian las compras y el capital total se conserva.

## 6. Validaciones y precisión numérica

Las reglas del dominio no dependen de la interfaz:

| Regla | Comportamiento |
| --- | --- |
| Símbolo de la acción | Se eliminan espacios en los extremos y se convierte a mayúsculas; no puede quedar vacío. |
| Precio | Debe ser finito y estrictamente positivo. |
| Cantidad | Debe ser finita y mayor o igual a cero; se permiten fracciones. |
| Asignaciones objetivo | Cada proporción debe estar entre 0 y 1, inclusive, y ser finita. |
| Suma de asignaciones | Se acepta si `abs(suma - 1) < 1e-9`. |
| Símbolos duplicados | Se rechazan dentro de las posiciones o dentro de los objetivos. Un símbolo sí puede aparecer en ambas colecciones. |
| Cartera sin capital | Con objetivos válidos, se generan acciones `HOLD` de monto cero. |

`Stock` y `PortfolioPosition` validan al construirse. Las asignaciones y duplicados se validan al ejecutar `rebalance()`, de modo que `getTotalValue()` puede utilizarse independientemente de la distribución objetivo.

Se utiliza el tipo `number` de JavaScript. Para evitar tratar residuos de punto flotante como operaciones relevantes, las constantes `ALLOCATION_TOLERANCE` (`1e-9`) y `MONETARY_TOLERANCE` (`0.01`) definen los umbrales del algoritmo.

Las diferencias monetarias estrictamente inferiores a un centavo se consideran `HOLD`; una diferencia exactamente igual al umbral, según el valor numérico calculado, genera una operación. No se redondean los cálculos intermedios; el formato a dos decimales se aplica en la interfaz.

## 7. Integración con React y experiencia de usuario

`usePortfolio` actúa como adaptador entre React Hook Form y el dominio. Utiliza `useWatch()` para observar las posiciones y calcular sus valores mediante `PortfolioPosition.getValue()`. Si una posición es inválida, su valor se representa con `null`; el valor total queda sin calcular hasta que todas sean válidas. Las posiciones válidas pueden seguir mostrando sus valores individuales.

La asignación actual se calcula para cada fila cuando existe un total positivo. Si no puede determinarse, se muestra un guion en lugar de confundir un dato no disponible con cero.

Se utiliza `handleSubmit()` para iniciar el rebalanceo después de las validaciones del formulario. El estado del último cálculo incluye los resultados, el error y una representación serializada de las entradas (`inputSnapshot`). Compararla con los valores actuales permite detectar resultados que ya no corresponden a la cartera editada sin volver a ejecutar el algoritmo en cada cambio.

La interfaz distingue entre el estado inicial, los resultados desactualizados, los errores de cálculo, una cartera sin capital, una cartera equilibrada y las operaciones de compra o venta. Los mensajes del dominio se traducen al español en la capa de presentación. Se emplean etiquetas de formulario, agrupación de campos y una región `aria-live` para comunicar actualizaciones de resultados; el layout se adapta a pantallas de distinto tamaño.

## 8. Pruebas unitarias

La suite contiene **36 casos de prueba** con Vitest, incluidos los casos parametrizados. Las pruebas se concentran en el dominio, sin depender del navegador ni de React.

| Archivo | Casos | Comportamientos verificados |
| --- | ---: | --- |
| `Stock.test.ts` | 8 | Consulta de precio, normalización de símbolos y entradas inválidas. |
| `PortfolioPosition.test.ts` | 6 | Valor de posiciones con cantidades enteras, fraccionarias y cero; rechazo de cantidades inválidas. |
| `Portfolio.test.ts` | 22 | Valor total, BUY/SELL/HOLD, activos nuevos o ausentes del objetivo, validación de asignaciones y duplicados, límites monetarios, cartera sin capital, independencia de arrays y conservación del capital en un escenario sin residuos descartados. |
| **Total** | **36** | |

```bash
npm run test
npm run test:coverage
```

El reporte obtenido durante el desarrollo del dominio registró 36 pruebas exitosas y 100% en statements, branches, functions y lines para las tres clases del dominio. La cobertura de la versión que se entregue se puede verificar nuevamente con el comando anterior; este resultado histórico no implica cobertura de los componentes o del hook.

Las pruebas se organizan por comportamiento y utilizan `toBeCloseTo()` cuando es necesario comparar montos decimales. Se prioriza que cada escenario sea comprensible de manera independiente sobre reducir toda repetición en la preparación de datos.

## 9. Alcance, limitaciones y siguientes pasos

- El rebalanceo redistribuye únicamente el valor de las posiciones existentes. No incorpora efectivo externo, comisiones, impuestos, restricciones de lotes ni ventas en corto.
- Los precios son manuales y no se actualizan desde una fuente de mercado. La interfaz opera en USD y presenta dos símbolos predefinidos de solo lectura; el dominio admite colecciones arbitrarias y acciones ausentes de una de las colecciones.
- `number` no ofrece precisión decimal exacta. Las tolerancias pueden generar pequeñas diferencias entre las sumas de compras y ventas, y los valores extremos podrían desbordar el rango numérico. Para un sistema financiero de producción consideraría aritmética decimal, límites explícitos y reglas de conciliación.
- No se persisten los datos ni se ejecutan órdenes. Los resultados se almacenan localmente durante la sesión de la aplicación.
- Como mejoras posteriores, consideraría agregar y eliminar activos desde el formulario, incorporar una fuente de precios y añadir pruebas de integración del hook y los componentes, además de pruebas de extremo a extremo del flujo de rebalanceo.

## 10. Uso de LLM durante el desarrollo

Utilicé ChatGPT como herramienta de mentoría técnica para revisar decisiones de modelado, analizar el algoritmo, diseñar casos de prueba, comprender errores de TypeScript, integrar el dominio con React y evaluar mejoras de experiencia de usuario. También lo utilicé como apoyo para redactar esta documentación a partir del código final.

De acuerdo con las instrucciones del desafío, se deben compartir las conversaciones utilizadas durante el desarrollo.

<!-- Antes de entregar: agregar aquí los enlaces reales a todas las conversaciones pertinentes (o indicar los archivos de conversación adjuntos a la entrega). Eliminar este comentario una vez incorporadas las referencias. -->
