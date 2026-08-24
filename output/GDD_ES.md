# GDD: Economía de Despliegue — Hollow Crown

**Sistema:** Economía de Despliegue y Formato de Torneo
**Versión del documento:** 0.4.0
**Fecha:** 2026-08-24
**Autor:** Santiago Lara

---

## Historial de versiones

| Versión | Fecha | Descripción | Autor |
|---|---|---|---|
| 0.1.0 | 2026-08-23 | Diseño inicial del sistema | Santiago Lara |
| 0.2.0 | 2026-08-23 | Expansión al formato de simulador de torneo | Santiago Lara |
| 0.3.0 | 2026-08-23 | Adición de Vesper y Aldric, rango de costos ampliado a 4-10 DP | Santiago Lara |
| 0.4.0 | 2026-08-24 | Revisión de costos a rango 7-9 DP; Vesper redefinida como duelista de velocidad | Santiago Lara |

---

## Tabla de contenidos

1. [Visión general del sistema](#visión-general-del-sistema)
2. [Intención de diseño](#intención-de-diseño)
3. [Referencias](#referencias)
4. [Reglas del juego](#reglas-del-juego)
5. [Flujo de partida](#flujo-de-partida)
6. [Números clave](#números-clave)
7. [Diseño de contrapesos](#diseño-de-contrapesos)
8. [Objetivo de experiencia del jugador](#objetivo-de-experiencia-del-jugador)
9. [Limitaciones y trabajo futuro](#limitaciones-y-trabajo-futuro)

---

## Visión general del sistema

Hollow Crown es un **simulador de torneo** con un sistema de combate basado en estadísticas de unidades, similar en estructura a los juegos de cartas tradicionales. Cada unidad posee estadísticas que interactúan directamente con sus oponentes (ATK vs DEF, MAG vs RES, SPD para ataques de seguimiento, SKL para tasa de acierto y crítico). El combate se resuelve mediante duelos 1v1 secuenciales usando estas estadísticas, sin terreno, posicionamiento ni movimiento.

El jugador enfrenta a un oponente generado por IA en cada partida. Ambos lados operan bajo el mismo presupuesto de **Puntos de Despliegue (DP)**, garantizando que la contienda sea simétrica en papel. La profundidad estratégica proviene de dos fuentes: cómo el jugador construye su escuadrón dentro del presupuesto, y cómo responde a la información que recibe sobre el equipo enemigo antes de confirmar su selección.

La última unidad en pie al final de la partida gana.

---

## Intención de diseño

La economía de despliegue existe para convertir Hollow Crown en un juego de estrategia en lugar de un simulador de despliegue de tropas. Sin una restricción de presupuesto, los jugadores seleccionan por defecto las unidades más fuertes disponibles y observan el resultado. No hay razón para pensar, para adaptarse, ni para volver a considerar una unidad que no ocupe el primer puesto en la tabla de win rate.

El sistema obliga a los jugadores a reflexionar sobre qué unidades enviar al combate y qué equipo construir en función del oponente que enfrentan, sin poder simplemente apilar las unidades más fuertes. Esa restricción es lo que mantiene el juego justo y lo que hace que cada partida se sienta como una decisión y no como una formalidad. Un jugador que gana con un escuadrón construido a partir de leer al enemigo se merece esa victoria. Un jugador que pierde por ignorar una brecha de cobertura aprende algo que aplicará la próxima vez.

La combinación de un presupuesto fijo y reconocimiento previo al combate (el jugador ve el equipo enemigo antes de seleccionar el propio) es lo que crea profundidad estratégica genuina. El presupuesto limita las opciones. La información crea un rompecabezas. El trabajo del jugador es resolver ese rompecabezas dentro de la restricción.

**Dos restricciones deben mantenerse para que el sistema funcione:**

1. **Ninguna unidad debe ser una inclusión automática.** Si una unidad es tan dominante que todo jugador racional la toma independientemente del enfrentamiento, la decisión de selección colapsa en "siempre elige X, llena el resto."

2. **Ninguna unidad debe ser una trampa.** Si el costo de una unidad supera su contribución en combate en cualquier enfrentamiento realista, ningún jugador racional la selecciona jamás, y deja de existir como opción significativa.

Ambas restricciones se validan con el simulador de combate. Una unidad tiene un precio justo cuando su WIN%/COST se alinea con el promedio del roster en todos los enfrentamientos.

---

## Referencias

### Referencia de juego: Dragon Ball Z Sparking Zero (2024)

Dragon Ball Z Sparking Zero utiliza un sistema de **DP (Dragon Points)** donde cada personaje cuesta entre 1 y 5 DP, y el jugador construye un equipo con un presupuesto fijo (típicamente 15 DP en modo estándar).

Esto crea una tensión fundamental: el jugador puede llevar tres personajes de 5 DP en su forma máxima, u ocho personajes de 1 DP en su forma base. Ningún enfoque es estrictamente dominante. El escuadrón de 5 DP es más poderoso unidad por unidad pero más pequeño. El escuadrón de bajo presupuesto es más resiliente por cantidad pero individualmente más débil.

Hollow Crown adapta esta tensión a un contexto de torneo basado en estadísticas. En lugar de ejecución de juego de pelea, la profundidad proviene de la composición del escuadrón y la construcción de contras: ver el equipo enemigo primero y elegir cuáles de tus unidades disponibles dan la mejor cobertura contra lo que estás a punto de enfrentar.

### Referencia del sistema de combate

Las reglas de resolución de combate en Hollow Crown siguen las mismas fórmulas usadas durante el proceso de balance:

- `acierto% = clamp(75 + SKL*2 - (SPD*2 + LCK_enemigo), 30, 100)`
- `daño = max(1, poder - defensa)`
- `crítico% = clamp(SKL/2 + LCK - LCK_enemigo/2, 0, 50)`
- **Doble ataque:** el atacante golpea dos veces si tiene ventaja de SPD de 5 o más

Las unidades físicas usan ATK vs DEF. Las unidades mágicas usan MAG vs RES. Este es el mismo sistema validado por `sim/simulate.py`.

---

## Reglas del juego

### Regla 1 - Ambos equipos operan bajo el mismo presupuesto de DP

El jugador y el oponente IA construyen sus escuadrones bajo un **presupuesto de 30 DP**. Ningún lado puede superar este límite. Esto garantiza que la partida sea simétrica en papel: ningún lado tiene ventaja de recursos antes de que comience la selección de unidades.

### Regla 2 - El jugador ve el equipo enemigo antes de seleccionar su escuadrón

Antes de confirmar su escuadrón, el jugador ve la composición completa del equipo enemigo generado por IA: qué unidades, sus clases y sus estadísticas. El jugador entonces selecciona su propio escuadrón con esa información disponible.

Este es el momento principal de toma de decisiones estratégicas del juego. El jugador está resolviendo un rompecabezas: dado este roster enemigo específico, ¿qué combinación de mis unidades disponibles me da la mejor oportunidad dentro de 30 DP?

### Regla 3 - El equipo IA se genera aleatoriamente

El escuadrón enemigo se ensambla aleatoriamente desde el mismo conjunto de unidades. El jugador enfrenta una composición de equipo diferente en cada partida, lo que impulsa la rejugabilidad e impide memorizar un único escuadrón contra óptimo.

### Regla 4 - El orden de los duelos dentro de una partida es aleatorio

Una vez que ambos escuadrones están confirmados, el juego determina aleatoriamente qué unidad de cada lado participa en el primer duelo, luego en el segundo, y así sucesivamente. Los jugadores no pueden controlar el orden en que combaten sus unidades. Esto introduce varianza que el jugador no puede eliminar completamente mediante la selección del escuadrón, manteniendo las partidas individuales impredecibles incluso cuando el escuadrón está bien construido.

### Regla 5 - Las unidades derrotadas son eliminadas

Una unidad que pierde un duelo es retirada de la partida. No participa en duelos posteriores. La partida continúa con las unidades restantes de ambos lados hasta que un equipo no tenga unidades restantes.

### Regla 6 - La última unidad en pie gana la partida

La partida termina cuando todas las unidades de un lado han sido derrotadas. El lado con al menos una unidad restante gana. Si ambos lados son eliminados en el mismo duelo (lo cual puede ocurrir mediante golpes críticos), la partida se declara empate.

---

## Estructura del torneo

El torneo consta de **3 rondas**. El jugador debe ganar las 3 rondas para convertirse en campeón. Cada ronda es completamente independiente: el escuadrón del jugador se reinicia entre rondas y la IA genera un nuevo equipo para cada una. Ninguna unidad lleva heridas, eliminaciones ni ningún estado de una ronda anterior.

```
RONDA 1  (Clasificatoria)  -> ganar para avanzar
RONDA 2  (Semifinal)       -> ganar para avanzar
RONDA 3  (Final)           -> ganar para ser campeón
```

Esta estructura mantiene cada partida estadísticamente independiente. El balance establecido mediante el simulador permanece válido porque la resolución de combate es idéntica en cada ronda. El torneo es un contenedor de partidas independientes, no un sistema de supervivencia persistente.

La presión sobre el jugador aumenta naturalmente a través de las rondas sin ningún cambio mecánico: una mala elección de escuadrón en la ronda 1 cuesta una partida. El mismo error en la final cuesta el campeonato.

---

## Flujo de partida

La siguiente secuencia se repite una vez por ronda.

```
1. REVELACIÓN ENEMIGA
   El juego genera un escuadrón enemigo aleatorio (presupuesto de 30 DP).
   El jugador ve el equipo enemigo completo: unidades, clases y estadísticas.

2. SELECCIÓN DE ESCUADRÓN
   El jugador selecciona su escuadrón del roster disponible.
   El costo total de DP no debe superar 30.
   El jugador confirma su selección.
   Ambos escuadrones recuperan HP completo. Ningún estado se transfiere de rondas anteriores.

3. SECUENCIA DE DUELOS
   El juego empareja aleatoriamente una unidad de cada lado.
   El duelo se resuelve usando las fórmulas de combate.
   La unidad perdedora es eliminada.
   Se repite hasta que un lado no tenga unidades restantes.

4. RESULTADO
   El lado con al menos una unidad restante gana la ronda.
   El ganador avanza a la siguiente ronda (o es declarado campeón si es la ronda 3).
   Se muestran las estadísticas de la partida: rondas jugadas, unidades sobrevivientes, orden de eliminación.
```

---

## Números clave

### Roster de referencia — Costos DP

| Unidad | Clase | Tipo de ataque | Costo DP | Fortaleza definitoria |
|---|---|---|---|---|
| Ser Halden | Caballero | Físico | 9 | DEF alta, aguanta golpes físicos, inmune a atacantes de ATK baja |
| Aldric | Paladín | Físico | 9 | DEF y RES altas, resistente a ambos tipos de daño; tanque premium |
| Wisp | Clérigo | Mágico | 8 | Rango 2, ataque mágico, explota tanques físicos de DEF alta |
| Rookwood | Myrmidon | Físico | 7 | Mayor SPD, dobla a la mayoría de oponentes; cañón de cristal |
| Brennan | Soldado | Físico | 7 | Todoterreno resistente, consistente en todos los enfrentamientos |
| Pyraxis | Battlemage | Mágico | 7 | Mayor MAG, atacante mágico principal |
| Sable | Arquero | Físico | 7 | Rango 2, atacante físico móvil |
| Vesper | Asesina | Físico | 7 | Unidad más rápida; dobla a todo oponente; gana rápido o muere rápido |

### Parámetros de presupuesto

| Parámetro | Valor |
|---|---|
| Presupuesto DP (ambos lados) | 30 |
| Rango de costos (roster actual) | 7-9 DP |
| Tamaño máximo de escuadrón a 30 DP | 4 unidades |
| Tamaño mínimo con uso del 85%+ del presupuesto | 3 unidades (24-27 DP) |

### Matemática de tamaño de escuadrón

El sistema de DP funciona igual que el sistema de puntos de batalla de Dragon Ball Z Sparking Zero: cada unidad tiene un costo y el jugador construye un equipo dentro de un presupuesto fijo. Gastar más DP en una sola unidad significa menos unidades en total — pero cada una es más fuerte. Distribuir el presupuesto entre más unidades da mayor resiliencia frente al orden aleatorio de duelos, pero menor calidad individual.

Con el rango de costos actual de 7-9 DP y un presupuesto de 30 DP, el tamaño práctico del escuadrón es de 3 a 4 unidades. Ninguno de los extremos es dominante: un escuadrón de 3 unidades premium tiene mayor poder individual pero menos margen ante la mala suerte; un escuadrón de 4 unidades absorbe más varianza pero debe aceptar unidades de menor costo. El jugador elige en función del equipo enemigo que está enfrentando.

---

## Diseño de contrapesos

Dado que el jugador ve el equipo enemigo antes de seleccionar su escuadrón, el contrapeso principal ya no es solo "¿qué 4 unidades llevo?" Se convierte en "¿qué 4 unidades me dan la mejor cobertura contra este enemigo específico?"

### Los cuatro ejes de construcción de contras

**1. Cobertura por tipo de ataque**

El roster se divide entre atacantes físicos (Halden, Rookwood, Brennan, Sable, Vesper, Aldric) y atacantes mágicos (Wisp, Pyraxis). Un escuadrón enemigo de peso físico se responde más eficientemente con Pyraxis o Wisp, cuyo MAG esquiva completamente la DEF — incluso la DEF 12 de Halden no ofrece protección contra el daño mágico. Un enemigo con peso mágico se responde con unidades de RES alta. Ver al equipo enemigo permite al jugador identificar el tipo de ataque dominante y traer la cobertura contra adecuada.

**2. Ventaja de velocidad y doble ataque**

Rookwood (SPD 13) y Vesper (SPD 16) son las unidades más rápidas del roster y doblan a la mayoría de oponentes. Si el equipo enemigo contiene alguna de las dos, un jugador que no iguale o supere su velocidad recibirá golpes extra en cada duelo en que participen. El jugador puede ver esta amenaza venir y responder: llevar una unidad con SPD 8 o superior para negar parte del doble ataque, o aceptar el riesgo y compensar con unidades de HP alta. Vesper en particular dobla a todas las unidades del roster — su HP baja (17) significa que gana rápido o muere rápido, recompensando a los jugadores que pueden anticipar un orden de enfrentamiento favorable.

**3. Magia como contrarrestador de tanques**

Halden y Aldric (DEF 12 y DEF 8 respectivamente) absorben daño físico eficazmente. Cualquier unidad física con ATK ≤ 12 inflige daño mínimo contra Halden. Un enemigo que apila tanques físicos se responde más eficientemente con Wisp o Pyraxis — el daño mágico esquiva la DEF completamente y se resuelve contra la RES, donde los tanques son comparativamente más débiles.

**4. Asignación de presupuesto y tamaño del escuadrón**

Ambos escuadrones operan a 30 DP. Un jugador que lleva 4 unidades (28-30 DP) tiene más HP total y más unidades para absorber la varianza del orden aleatorio de duelos. Un jugador que lleva 3 unidades (24-27 DP) tiene mayor calidad por unidad pero se expone a la mala suerte: si el primer duelo aleatorio elimina su mejor unidad, el escuadrón de 3 queda a 2 contra un enemigo de 4 unidades completo.

### Decisiones de construcción de contras — ejemplos

| El enemigo tiene | Respuesta del jugador | Razonamiento |
|---|---|---|
| Pyraxis + Wisp | Halden + Brennan + Sable + Rookwood | Ofensiva física; la DEF 12 de Halden absorbe cualquier represalia mágica |
| Pyraxis + Wisp | Aldric + Vesper + Pyraxis | La RES 7 de Aldric absorbe magia; la velocidad de Vesper castiga a los lanzadores lentos |
| Rookwood (SPD 13) | Pyraxis + Wisp + Halden + Brennan | Aceptar los dobles de Rookwood; ganar mediante daño mágico y HP |
| Halden (DEF 12) | Pyraxis + Wisp | La magia ignora la DEF; lo físico apenas rasguña un tanque de DEF 12 |
| Escuadrón todo físico | Wisp + Pyraxis | El daño mágico esquiva la DEF completamente; ni siquiera la DEF 12 ayuda contra MAG |
| Escuadrón todo físico | Aldric + Wisp + Pyraxis | La RES 7 de Aldric absorbe golpes físicos; las unidades mágicas limpian |
| El enemigo tiene Vesper | Halden o Aldric | Ambos tanques absorben el ATK bajo de Vesper y ganan antes de que acumule suficiente daño |
| Escuadrón enemigo lento (SPD ≤ 8) | Vesper + Rookwood | Ambas doblan a todas las unidades; el enemigo recibe el doble de golpes cada ronda |

---

## Objetivo de experiencia del jugador

Un jugador seleccionando su escuadrón antes de una partida debería experimentar dos cosas:

**1. La sensación del rompecabezas.** Mirar al equipo enemigo y armar un escuadrón contra debería sentirse como resolver un rompecabezas con una restricción. El jugador identifica la amenaza, considera sus opciones dentro de 30 DP, y se compromete con un plan. Si puede llevar cada contra efectivo simultáneamente, el rompecabezas no tiene dificultad. Si no puede, debe priorizar.

**2. Resultados merecidos.** Después de la partida, el jugador debería poder rastrear el resultado de vuelta a su decisión de escuadrón. Una derrota porque Rookwood dobló a través de todo su equipo antes de que sus unidades mágicas pudieran responder, una victoria porque identificaron correctamente al enemigo como de peso físico y apilaron RES: estos resultados deben sentirse merecidos, no arbitrarios.

El orden aleatorio de duelos introduce varianza que impide que el resultado sea completamente predecible incluso con un escuadrón bien construido. Esto es intencional. Un buen escuadrón no garantiza una victoria; aumenta la probabilidad de una. El trabajo del jugador es inclinar las probabilidades a su favor, no eliminar toda incertidumbre.

---

## Propuestas de diseño

La economía de despliegue y el sistema de combate documentados aquí funcionan como una base validada. El trabajo de balance confirma que el modelo de interacción de estadísticas es robusto: las unidades tienen roles distintos, los costos reflejan el valor en combate y ninguna opción domina individualmente. Las siguientes propuestas describen cómo esa base podría extenderse hacia un diseño de juego más completo.

### Propuesta — RPG táctico por turnos con habilidades activas

La evolución más natural de este sistema es un RPG táctico por turnos donde cada unidad conserva sus estadísticas base pero gana un conjunto de habilidades activas que el jugador controla durante el combate.

En el sistema actual, un duelo se resuelve automáticamente una vez que dos unidades se enfrentan. La única decisión del jugador es la selección del escuadrón antes de la partida. Añadir habilidades activas le da al jugador decisiones significativas dentro de cada ronda de combate:

- **Ataque básico:** la misma resolución basada en estadísticas ya validada por el simulador.
- **Habilidades especiales:** únicas para cada unidad, con tiempos de reutilización o costos de recurso. Ejemplos:
  - Ser Halden — *Muro de escudo:* omite el ataque este turno, reduce a la mitad el daño del próximo golpe recibido
  - Rookwood — *Ráfaga:* ataca tres veces en lugar de dos, con precisión reducida
  - Wisp — *Curación:* restaura HP a una unidad aliada en lugar de atacar este turno
  - Pyraxis — *Sobrecarga:* el próximo ataque inflige 1.5× de daño pero consume recurso adicional
  - Vesper — *Paso en sombra:* garantiza el doble ataque este turno independientemente de la diferencia de SPD

Este cambio transforma la naturaleza del juego: los resultados ya no están determinados enteramente por estadísticas y aleatoriedad. Un jugador que usa las habilidades en el momento correcto puede superar una desventaja estadística. Un jugador que las desperdicia pierde incluso con un escuadrón más fuerte. Esto da más personalidad a cada unidad y otorga al jugador control directo sobre los resultados del combate — transformando la experiencia de una de gestión de probabilidades pura a toma de decisiones tácticas genuinas.

La economía de despliegue se transfiere directamente a este formato: la selección del escuadrón antes de la partida sigue siendo la capa estratégica, y las decisiones de habilidad por turno se convierten en la capa táctica.

#### Balanceo de habilidades: Ability Balance Verifier

Al existir habilidades especiales con efectos diferentes, la métrica de WIN%/COST usada para balancear estadísticas no es suficiente por sí sola. Cada habilidad debe validarse de forma individual — cómo afecta cada enfrentamiento y cómo modifica el costo de la unidad — antes de considerarse balanceada.

La misma metodología que validó el roster actual se extiende a las habilidades mediante tres pruebas secuenciales:

**Prueba 1 — Delta de WIN% por enfrentamiento**

Simula la unidad contra cada oponente del roster, con y sin la habilidad activa. Calcula el delta de WIN% por enfrentamiento. El rango objetivo es **+10% a +20% de delta promedio**:

- Delta menor al 10% → la habilidad no tiene impacto significativo; no justifica un espacio de diseño
- Delta mayor al 20% → la habilidad es dominante; reducir su magnitud o aumentar su tiempo de reutilización

**Prueba 2 — Costo ajustado**

Si la habilidad sube el WIN% promedio de la unidad en X puntos, justifica DP adicionales. Usando la calibración actual del sistema (cada DP representa aproximadamente 6-7 puntos de WIN%/COST), un delta de +17% justifica aproximadamente +2 DP. Se verifica que con el costo ajustado, el WIN%/COST de la unidad siga dentro del spread aceptable del roster (< 2.0 pt de rango).

**Prueba 3 — Spread completo del roster**

Ejecuta el simulador completo con todos los costos ajustados. Una habilidad puede pasar las Pruebas 1 y 2 individualmente y aún así romper el roster al desplazar el valor relativo de otras unidades. El objetivo de spread del roster sigue siendo el mismo: < 2.0 pt de spread de WIN%/COST en todas las unidades.

Una habilidad balanceada pasa las tres pruebas simultáneamente. Si alguna falla, ajusta la magnitud o el tiempo de reutilización y repite desde la Prueba 1. Esto hace que el diseño de habilidades sea iterativo de la misma manera que el balance de estadísticas ya lo es — medir, diagnosticar, ajustar, verificar.

