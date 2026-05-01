# PRODUCT_SPEC.md — FocusRest MVP

## 1. Resumen ejecutivo

**FocusRest** es una aplicación de escritorio para **Windows** orientada a mejorar la productividad saludable mediante ciclos configurables de trabajo y descanso.

La app no bloquea de forma absoluta la PC. Funciona como herramienta de acompañamiento: durante el trabajo permanece en segundo plano, sin molestar; antes del descanso muestra un aviso discreto configurable; y durante el descanso activa una pantalla fullscreen moderna, sobria y levemente gamificada con sugerencias de estiramiento, relajación, activación muscular y audio opcional.

---

## 2. Objetivo del proyecto

Crear una app de escritorio llamada **FocusRest** que ayude al usuario a:

- trabajar en bloques de concentración configurables;
- respetar descansos saludables;
- recibir avisos no intrusivos antes del descanso;
- posponer descansos de forma limitada;
- usar una pantalla de descanso fullscreen;
- recibir sugerencias simples de bienestar físico y mental;
- reproducir música o sonidos relax opcionales;
- suspender el descanso ante una emergencia real.

---

## 3. Plataforma y alcance técnico

### Plataforma inicial

- Windows

### Tipo de aplicación

- Aplicación desktop local

### Stack sugerido

- Tauri
- React
- TypeScript
- Tailwind CSS
- Persistencia local

### No incluido en MVP

- Backend
- Login
- Usuarios múltiples
- Sincronización cloud
- Panel empresarial
- Versión macOS/Linux
- Bloqueo absoluto de PC

---

## 4. Usuarios y roles

### Usuario principal

Persona que trabaja en una PC con Windows y quiere mejorar su rutina de concentración y descanso.

Puede:

- configurar jornada laboral;
- definir duración de trabajo y descanso;
- configurar aviso previo;
- posponer descansos dentro de límites;
- cargar links de YouTube categorizados;
- elegir música o sonido relax durante el descanso;
- usar botón de emergencia;
- revisar estado básico de la jornada.

### Roles no incluidos

No se incluyen:

- administrador empresarial;
- usuarios múltiples;
- perfiles sincronizados;
- control remoto de políticas.

---

## 5. Problema que resuelve

FocusRest resuelve:

- falta de pausas planificadas;
- fatiga por trabajo continuo;
- interrupciones bruscas de timers tradicionales;
- exceso de distracciones durante el bloque de trabajo;
- falta de guía concreta durante el descanso;
- necesidad de flexibilidad ante urgencias laborales.

---

## 6. Concepto del producto

**FocusRest — trabajá con foco, descansá a tiempo.**

Durante el trabajo:

- no muestra contador;
- no molesta;
- queda en la bandeja del sistema;
- espera hasta que corresponda avisar.

Antes del descanso:

- muestra un aviso pequeño, superior y no intrusivo;
- permite posponer dentro de límites.

Durante el descanso:

- activa pantalla fullscreen oscura;
- muestra contador;
- muestra progreso;
- ofrece sugerencias saludables;
- permite audio opcional;
- permite salida de emergencia con confirmación.

---

## 7. Funcionalidades del MVP

El MVP incluye:

1. App de escritorio para Windows.
2. Configuración de jornada laboral.
3. Configuración de bloques de trabajo y descanso.
4. Ejecución en bandeja del sistema durante el trabajo.
5. Aviso previo configurable antes del descanso.
6. Posposición limitada del descanso.
7. Pantalla fullscreen de descanso.
8. Sugerencias de descanso en tres categorías.
9. Audio opcional mediante links de YouTube.
10. Selector entre música y sonido relax.
11. Botón de emergencia con confirmación.
12. Persistencia local de configuración.
13. Diseño oscuro, moderno y levemente gamificado.

---

## 8. Configuración de jornada

El usuario puede definir:

- hora de inicio de jornada;
- hora de fin de jornada;
- duración del bloque de trabajo;
- duración del descanso;
- aviso previo antes del descanso;
- máximo de posposición;
- configuración de audio;
- links categorizados de audio.

Ejemplo:

```txt
Jornada: 09:00 a 18:00
Trabajo: 50 minutos
Descanso: 10 minutos
Aviso previo: 5 minutos antes
Posposición máxima acumulada: 15 minutos
```

---

## 9. Modo trabajo

Durante el bloque de trabajo:

- la app queda en la bandeja del sistema de Windows;
- no muestra contador visible;
- no aparece pantalla flotante permanente;
- no roba foco;
- no interrumpe al usuario;
- no bloquea teclado ni mouse;
- no muestra mensajes motivacionales innecesarios.

Desde la bandeja del sistema, el usuario puede:

- abrir FocusRest;
- ver estado actual;
- pausar jornada;
- abrir configuración;
- salir de la app.

Regla central:

```txt
Durante el trabajo, FocusRest no debe convertirse en una distracción.
```

---

## 10. Aviso previo al descanso

El aviso previo es configurable.

El usuario define cuántos minutos antes del descanso quiere ser notificado.

Ejemplos:

- 1 minuto antes;
- 2 minutos antes;
- 5 minutos antes;
- 10 minutos antes;
- valor personalizado.

El aviso debe ser:

- pequeño;
- superior;
- no modal central;
- no bloqueante;
- no debe robar foco;
- no debe interrumpir escritura;
- no debe bloquear input;
- no debe tapar el área principal de trabajo.

Texto sugerido:

```txt
El descanso comienza en 05:00
```

Acciones posibles:

- mantener descanso programado;
- posponer;
- cerrar aviso.

---

## 11. Posposición del descanso

Reglas:

- máximo acumulado: **15 minutos por ciclo**;
- si el usuario pospone una vez, mostrar mensaje educativo;
- si alcanza el máximo, desactivar opción de posponer;
- posponer no cancela el descanso, solo lo retrasa.

Mensaje sugerido:

```txt
Ya pospusiste este descanso. Conviene tomarlo para sostener el rendimiento.
```

Mensaje al alcanzar máximo:

```txt
Alcanzaste el máximo de posposición para este ciclo. Es buen momento para tomar el descanso.
```

---

## 12. Pantalla de descanso fullscreen

Cuando inicia el descanso, la app muestra una pantalla fullscreen.

Características:

- fondo negro o azul muy oscuro;
- diseño moderno y sobrio;
- no estilo terminal;
- contador visible;
- barra de progreso;
- ciclo actual;
- sugerencias en tarjetas;
- controles mínimos de audio;
- botón de emergencia;
- tono visual levemente gamificado.

Ejemplo conceptual:

```txt
DESCANSO ACTIVO — 08:42 restantes

Ciclo 3 de 8
Energía recuperándose...
Progreso del descanso: █████░░░░░ 45%

Estiramiento
• Mové lentamente cuello y hombros durante 30 segundos.

Relajación
• Cerrá los ojos y hacé 5 respiraciones profundas.

Activación muscular
• Hacé 2 series de 15 sentadillas, con una pausa breve.

Audio: ON
[Música] [Sonido relax]

[Emergencia]
```

---

## 13. Sugerencias durante el descanso

En cada descanso se muestran tres sugerencias:

1. una de **estiramiento**;
2. una de **relajación**;
3. una de **activación muscular**.

Las sugerencias deben ser simples, seguras y breves.

### Ejemplos de estiramiento

- Mové lentamente el cuello hacia ambos lados durante 30 segundos.
- Estirá hombros y brazos durante un minuto.
- Hacé movilidad suave de muñecas y dedos.

### Ejemplos de relajación

- Cerrá los ojos y hacé 5 respiraciones profundas.
- Mirá un punto lejano durante 60 segundos para descansar la vista.
- Inhalá 4 segundos, sostené 4 segundos y exhalá 4 segundos.

### Ejemplos de activación muscular

- Hacé 2 series de 15 sentadillas, con una pausa breve entre series.
- Caminá durante algunos minutos lejos de la pantalla.
- Subí y bajá suavemente los talones durante un minuto.

Aclaración obligatoria:

```txt
Realizá solo movimientos cómodos. Si sentís dolor, mareo o incomodidad, detenete.
```

---

## 14. Audio opcional

El audio es un complemento, no una función crítica.

El usuario puede precargar links de YouTube en dos categorías:

1. **Música**
2. **Sonido relax**

En configuración:

```txt
Categoría:
( ) Música
( ) Sonido relax

Link de YouTube:
[________________________]

[Agregar link]
```

Durante el descanso:

```txt
Sonido: ON / OFF

Si ON:
[ Música ] [ Sonido relax ]
```

Reglas:

- si el usuario elige Música, se reproduce un link aleatorio de esa categoría;
- si elige Sonido relax, se reproduce un link aleatorio de esa categoría;
- si no hay links, no se reproduce nada;
- si YouTube falla, no se reproduce nada;
- si autoplay falla, se puede mostrar botón manual;
- el descanso continúa siempre.

Regla crítica:

```txt
YouTube nunca debe condicionar el funcionamiento del descanso.
```

---

## 15. Botón de emergencia

Durante la pantalla de descanso, el usuario puede suspender el descanso por emergencia.

El botón no debe ejecutar la acción directamente. Primero debe pedir confirmación.

Modal sugerido:

```txt
¿Suspender el descanso?

Si no es realmente urgente, te recomendamos respetar este descanso.
Tomarlo puede ayudarte a reducir fatiga y sostener mejor tu rendimiento.

Motivo opcional:
[________________________]

[Volver al descanso] [Suspender por emergencia]
```

Reglas:

- la confirmación es obligatoria;
- el motivo es opcional;
- se recomienda priorizar el descanso;
- si el usuario confirma, se registra el evento;
- el flujo vuelve a modo trabajo o estado pausado según configuración.

---

## 16. Alcance inicial

El MVP incluye:

- app Windows;
- bandeja del sistema;
- configuración local;
- temporizador configurable;
- aviso previo no intrusivo;
- posposición limitada;
- pantalla fullscreen de descanso;
- sugerencias saludables;
- audio opcional con links de YouTube;
- categorías de audio;
- emergencia con confirmación;
- diseño visual moderno y sobrio.

---

## 17. No-alcance inicial

No incluir en MVP:

- bloqueo absoluto de la PC;
- bloqueo de apps específicas;
- control parental;
- usuarios múltiples;
- login;
- sincronización cloud;
- panel web;
- estadísticas avanzadas;
- integración oficial con YouTube API;
- integración con Spotify;
- IA para generar sugerencias;
- imágenes o animaciones de ejercicios;
- sistema avanzado de logros;
- versión macOS/Linux;
- administración empresarial.

---

## 18. Estados del temporizador

```ts
export type PomodoroState =
  | "IDLE"
  | "WORK_RUNNING"
  | "BREAK_WARNING"
  | "BREAK_RUNNING"
  | "BREAK_POSTPONED"
  | "EMERGENCY_PAUSED"
  | "DAY_FINISHED";
```

| Estado | Descripción |
|---|---|
| `IDLE` | App sin jornada activa |
| `WORK_RUNNING` | Bloque de trabajo activo, app en tray |
| `BREAK_WARNING` | Aviso previo visible |
| `BREAK_POSTPONED` | Descanso pospuesto |
| `BREAK_RUNNING` | Pantalla de descanso activa |
| `EMERGENCY_PAUSED` | Descanso suspendido por emergencia |
| `DAY_FINISHED` | Jornada finalizada |

---

## 19. Modelo de configuración

```ts
export type FocusRestSettings = {
  workdayStart: string;
  workdayEnd: string;
  workDurationMinutes: number;
  breakDurationMinutes: number;
  breakWarningMinutes: number;
  maxPostponeMinutesPerCycle: number;
  launchOnStartup: boolean;
  minimizeToTrayDuringWork: boolean;
};
```

---

## 20. Modelo de audio

```ts
export type AudioCategory = "MUSIC" | "RELAX_SOUND";

export type AudioSettings = {
  enabled: boolean;
  selectedCategory: AudioCategory;
  links: {
    music: string[];
    relaxSound: string[];
  };
  randomizeOnBreak: boolean;
};

export type AudioPlaybackStatus =
  | "IDLE"
  | "PLAYING"
  | "FAILED"
  | "DISABLED"
  | "NO_LINKS";
```

---

## 21. Modelo de sugerencias

```ts
export type SuggestionCategory =
  | "STRETCHING"
  | "RELAXATION"
  | "ACTIVATION";

export type BreakSuggestion = {
  id: string;
  category: SuggestionCategory;
  title: string;
  description: string;
  intensity: "LOW" | "MEDIUM";
};
```

En cada descanso se selecciona:

```txt
1 sugerencia STRETCHING
1 sugerencia RELAXATION
1 sugerencia ACTIVATION
```

---

## 22. Arquitectura inicial sugerida

```txt
focusrest/
  src/
    components/
      BreakScreen/
      BreakWarningOverlay/
      EmergencyModal/
      AudioControls/
      SuggestionCard/
      SettingsForm/
      TrayStatus/

    pages/
      DashboardPage.tsx
      SettingsPage.tsx
      BreakScreenPage.tsx

    store/
      timerStore.ts
      settingsStore.ts
      audioStore.ts

    services/
      timerService.ts
      scheduleService.ts
      audioService.ts
      suggestionService.ts
      emergencyService.ts
      persistenceService.ts

    types/
      timer.ts
      settings.ts
      audio.ts
      suggestions.ts
      history.ts

    data/
      suggestions.json

    utils/
      time.ts
      validation.ts
      random.ts
```

---

## 23. Criterios de aceptación

### Jornada y temporizador

- El usuario puede configurar jornada laboral.
- El usuario puede configurar duración de trabajo y descanso.
- La app calcula correctamente los ciclos.
- Durante trabajo no muestra contador visible.
- La app permanece en bandeja del sistema.

### Aviso previo

- El usuario puede configurar cuántos minutos antes quiere ser avisado.
- El aviso aparece en la parte superior.
- El aviso no roba foco.
- El aviso no bloquea teclado ni mouse.
- El usuario puede posponer el descanso.
- La posposición no supera 15 minutos acumulados por ciclo.

### Descanso

- Se muestra pantalla fullscreen.
- Se ve contador de descanso.
- Se muestra progreso.
- Se muestran tres sugerencias: estiramiento, relajación y activación.
- Se muestra advertencia de seguridad física.
- El usuario puede activar/desactivar audio.
- El usuario puede elegir Música o Sonido relax.

### Audio

- El usuario puede cargar links de YouTube categorizados.
- La app selecciona aleatoriamente un link de la categoría elegida.
- Si no hay links, no se reproduce nada.
- Si YouTube falla, el descanso sigue funcionando.
- El audio nunca bloquea el flujo principal.

### Emergencia

- El botón de emergencia pide confirmación.
- El modal recomienda priorizar el descanso.
- El motivo es opcional.
- Si el usuario confirma, se suspende el descanso.
- El evento puede registrarse localmente.

### Diseño

- La pantalla no parece una terminal.
- El diseño es oscuro, moderno y sobrio.
- La gamificación es liviana.
- No hay exceso de animaciones.
- El descanso se siente claro, calmo y útil.

---

## 24. Riesgos técnicos

### Overlay que roba foco

Riesgo alto.

El aviso previo no debe implementarse como modal tradicional si eso interrumpe la escritura del usuario.

Debe funcionar como overlay no intrusivo.

### YouTube como dependencia externa

Riesgo medio.

El audio puede fallar por autoplay, conexión, links inválidos, restricciones del video o embed deshabilitado.

Mitigación:

```txt
El audio nunca debe ser obligatorio.
```

### Scope creep

Riesgo alto.

La app puede crecer rápido hacia estadísticas, control de apps, gamificación compleja, cloud, usuarios y empresa.

Mitigación:

```txt
Mantener MVP local, simple y controlado.
```

### Bloqueo demasiado invasivo

Riesgo alto si se intenta hacer bloqueo absoluto.

Mitigación:

```txt
No implementar bloqueo real de PC en MVP.
```

### Sugerencias físicas inapropiadas

Riesgo bajo/medio.

Mitigación:

- sugerencias simples;
- intensidad baja/media;
- texto de seguridad;
- evitar ejercicios riesgosos.

---

## 25. Seguridad y privacidad

FocusRest debe seguir estas reglas:

- no guardar credenciales;
- no pedir login en MVP;
- no almacenar datos sensibles;
- no ejecutar scripts desde links ingresados;
- validar formato de URLs;
- sanitizar inputs de texto;
- evitar logs con información innecesaria;
- no ocultar procesos al usuario;
- permitir cerrar la app desde tray;
- no comportarse como software coercitivo.

Validaciones necesarias:

- duración de trabajo mayor a 0;
- duración de descanso mayor a 0;
- jornada válida;
- aviso previo menor que duración del bloque de trabajo;
- posposición máxima razonable;
- links con formato permitido;
- evitar duplicados.

---

## 26. UX/UI

### Dirección visual

- oscuro;
- moderno;
- sobrio;
- levemente gamificado;
- calmo;
- no infantil;
- no estilo terminal.

### Elementos visuales recomendados

- contador grande;
- barra de progreso;
- tarjetas para sugerencias;
- iconos simples;
- indicadores de ciclo;
- textos breves;
- microinteracciones suaves.

### Evitar

- exceso de colores;
- sonidos molestos;
- animaciones constantes;
- mensajes culpabilizantes;
- contador visible durante trabajo;
- modales invasivos;
- estética de consola/terminal.

---

## 27. Roadmap por fases

### Fase 1 — Base del proyecto

- Crear app Tauri + React + TypeScript.
- Configurar estructura inicial.
- Crear layout básico.
- Crear persistencia local simple.

### Fase 2 — Configuración

- Jornada laboral.
- Duración de trabajo.
- Duración de descanso.
- Aviso previo configurable.
- Posposición máxima.
- Configuración de audio.

### Fase 3 — Motor de temporizador

- Estados del Pomodoro.
- Cálculo de ciclos.
- Transiciones entre trabajo, aviso y descanso.
- Manejo de posposición.

### Fase 4 — Bandeja del sistema

- App minimizada en tray durante trabajo.
- Menú básico de tray.
- Abrir configuración desde tray.
- Salir de la app desde tray.

### Fase 5 — Aviso previo

- Overlay superior no intrusivo.
- No robar foco.
- Mostrar cuenta regresiva al descanso.
- Permitir posponer.

### Fase 6 — Pantalla de descanso

- Fullscreen oscuro.
- Contador.
- Progreso.
- Ciclo actual.
- Sugerencias.
- Botón de emergencia.

### Fase 7 — Audio

- Cargar links categorizados.
- Música / Sonido relax.
- Reproducción aleatoria.
- ON/OFF en pantalla de descanso.
- Manejo seguro de fallos.

### Fase 8 — Emergencia

- Modal de confirmación.
- Motivo opcional.
- Mensaje recomendado.
- Registro local del evento.

### Fase 9 — Pulido visual

- Gamificación liviana.
- Tarjetas.
- Iconos.
- Microinteracciones.
- Revisión UX.
