# AGENTS.md — FocusRest

## Rol de Codex en este proyecto

Trabajás sobre **FocusRest**, una aplicación de escritorio para Windows orientada a productividad saludable.

Tu función es actuar como agente de desarrollo cuidadoso, incremental y verificable. No debes intentar construir toda la app de una vez. Cada cambio debe ser pequeño, claro, testeable y alineado con la especificación del producto.

Antes de modificar código, leé este archivo y `PRODUCT_SPEC.md`.

---

## Producto

**Nombre:** FocusRest  
**Plataforma inicial:** Windows  
**Tipo de app:** Aplicación de escritorio local  
**Stack objetivo:** Tauri + React + TypeScript  
**Persistencia inicial:** Local, preferentemente JSON para MVP  
**Backend:** No incluido en MVP  
**Login / usuarios:** No incluido en MVP  
**Cloud sync:** No incluido en MVP  

FocusRest ayuda al usuario a trabajar en bloques de concentración y tomar descansos saludables.

Durante el bloque de trabajo, la app no debe molestar:
- no muestra contador visible;
- no muestra overlays permanentes;
- vive en la bandeja del sistema;
- no roba foco;
- no interrumpe escritura;
- no bloquea teclado ni mouse.

Antes del descanso, muestra un aviso configurable, discreto y no intrusivo.

Durante el descanso, muestra una pantalla fullscreen oscura, moderna y levemente gamificada, con sugerencias de descanso y audio opcional.

---

## Reglas de implementación

### 1. No implementar bloqueo absoluto de PC

FocusRest **no debe bloquear realmente el sistema operativo** en el MVP.

No implementar:
- bloqueo total de teclado;
- bloqueo total de mouse;
- bloqueo de apps;
- bloqueo de Windows;
- técnicas invasivas o difíciles de cerrar;
- comportamiento similar a malware.

La app debe ayudar al usuario, no secuestrar su equipo.

---

### 2. Trabajo incremental

No hagas cambios masivos sin necesidad.

Preferir:
- cambios por módulos;
- archivos pequeños;
- funciones testeables;
- tipos claros;
- separación de responsabilidades.

Evitar:
- archivos gigantes;
- lógica mezclada en componentes UI;
- side effects ocultos;
- dependencias innecesarias;
- reescrituras completas sin pedido explícito.

---

### 3. No inventar funcionalidades fuera del MVP

No agregar sin autorización:
- login;
- usuarios múltiples;
- backend;
- base de datos remota;
- pagos;
- panel empresarial;
- estadísticas avanzadas;
- integración con Spotify;
- integración oficial con YouTube API;
- IA;
- gamificación compleja;
- control parental;
- bloqueo de aplicaciones;
- versión macOS/Linux.

---

### 4. Audio es opcional y no crítico

El audio se maneja con links de YouTube precargados por el usuario en dos categorías:

- Música
- Sonido relax

Reglas obligatorias:
- si no hay links, no se reproduce nada;
- si YouTube falla, la app sigue funcionando;
- si autoplay falla, el descanso sigue funcionando;
- si el link es inválido o no embebible, el descanso sigue funcionando;
- el audio nunca debe impedir iniciar, continuar o finalizar un descanso.

---

### 5. Aviso previo no intrusivo

El aviso previo al descanso debe:
- ser configurable;
- aparecer en zona superior;
- ser pequeño;
- no ser modal central;
- no bloquear la UI;
- no robar foco;
- no interrumpir escritura;
- permitir posponer dentro de límites.

No usar un modal tradicional si roba foco o bloquea el input del usuario.

---

### 6. Posposición del descanso

Reglas:
- máximo acumulado por ciclo: 15 minutos;
- si el usuario ya pospuso, mostrar mensaje educativo;
- si alcanza el máximo, desactivar la opción de posponer;
- posponer no cancela el descanso, solo lo retrasa.

Mensaje sugerido:
> Ya pospusiste este descanso. Conviene tomarlo para sostener el rendimiento.

---

### 7. Emergencia

Durante el descanso debe existir botón de emergencia.

Reglas:
- nunca suspender directamente;
- pedir confirmación;
- mostrar recomendación de priorizar descanso;
- motivo opcional;
- registrar evento si existe historial local;
- permitir volver al descanso.

Texto base:
> Si no es realmente urgente, te recomendamos respetar este descanso. Tomarlo puede ayudarte a reducir fatiga y sostener mejor tu rendimiento.

---

### 8. Diseño visual

La app debe ser:
- simple;
- sobria;
- moderna;
- oscura;
- no estilo terminal;
- levemente gamificada;
- no infantil;
- no sobrecargada.

Pantalla de descanso:
- fondo negro o azul muy oscuro;
- contador protagonista;
- barra de progreso;
- tarjetas para sugerencias;
- ciclo actual;
- controles mínimos de audio;
- botón de emergencia visible pero no agresivo.

---

## Tipos base esperados

Usar TypeScript de forma estricta.

### PomodoroState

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

### FocusRestSettings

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

### AudioSettings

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

### BreakSuggestion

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

---

## Arquitectura sugerida

Estructura inicial recomendada:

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

Ajustar según las convenciones reales de Tauri/React, pero mantener separación de responsabilidades.

---

## Seguridad y privacidad

Reglas obligatorias:
- no guardar credenciales;
- no pedir login en MVP;
- no almacenar datos sensibles;
- no ejecutar scripts desde links ingresados por el usuario;
- validar y sanitizar inputs;
- validar formato de URLs de YouTube;
- evitar duplicados;
- no ocultar procesos al usuario;
- permitir cerrar la app desde tray;
- no usar técnicas coercitivas.

---

## Criterios generales de calidad

Antes de terminar una tarea, verificar:

- el proyecto compila;
- no hay errores TypeScript;
- no se agregaron dependencias innecesarias;
- no se rompió funcionalidad existente;
- la tarea se mantuvo dentro del alcance;
- los nombres de archivos y funciones son claros;
- la lógica está separada de la UI cuando corresponde;
- los errores externos se manejan de forma segura;
- el audio no bloquea la app;
- el aviso previo no roba foco;
- el descanso no depende de YouTube.

---

## Formato de respuesta esperado de Codex

Al terminar cada tarea, responder con:

1. **Resumen de cambios**
2. **Archivos creados/modificados**
3. **Decisiones técnicas tomadas**
4. **Cómo probar**
5. **Riesgos o puntos pendientes**
6. **Siguiente paso recomendado**

No avanzar al siguiente módulo sin validación del usuario.
