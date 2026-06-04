# 4Tune · Afinador de instrumentos y analizador FFT

> Aplicación práctica de la **Transformada de Fourier** para la asignatura de Señales y Sistemas.
> 4Tune captura el sonido del micrófono en tiempo real, descompone su espectro con la **FFT** e identifica
> la nota musical con precisión de centésimas de semitono (cents).

La aplicación tiene dos modos:

- **Modo Aprendizaje** — recorre paso a paso las 5 etapas del procesamiento FFT (captura del audio,
  ventaneo, transformada, espectro y detección de la nota), de forma visual e interactiva.
- **Modo Afinador Profesional** — afina guitarra, ukelele o bajo en tiempo real, con aguja de afinación,
  espectro en vivo y panel técnico de DSP.

## Resumen en 4 pasos

1. Instalar **Node.js** (un programa gratuito; solo se hace una vez)[Descargue [aqui](https://nodejs.org/en/download)].
2. Abrir la carpeta del proyecto en una **terminal**.
3. Escribir **dos comandos**.
4. La aplicación se abre sola en el navegador. Listo.

## Paso 1 · Instalar Node.js

Node.js es el motor que hace funcionar la aplicación. Incluye automáticamente la herramienta `npm`
que se menciona más abajo. **Solo hay que instalarlo una vez.**

1. Entra a la página oficial: **https://nodejs.org**
2. Descarga el botón grande que dice **"LTS"** (es la versión recomendada y estable).
3. Abre el archivo descargado y pulsa **Siguiente → Siguiente → Instalar**, aceptando todas las
   opciones por defecto. No necesitas cambiar nada.
4. Cuando termine, reinicia el computador (recomendado, no obligatorio).

## Paso 2 · Abrir la terminal en la carpeta del proyecto

La "terminal" es una ventana donde se escriben comandos. Sigue la guía según tu sistema:

### En Windows

1. Abre la **carpeta del proyecto** (`4tune`) en el Explorador de archivos.
2. Haz clic en la **barra de direcciones** de esa carpeta (donde aparece la ruta), borra lo que haya,
   escribe `cmd` y pulsa **Enter**.
3. Se abrirá una ventana negra: esa es la terminal, ya ubicada en la carpeta correcta.

### En Mac

1. Abre la app **Terminal** (búscala con `Cmd + Espacio` y escribe "Terminal").
2. Escribe `cd ` (con un espacio al final) **pero no pulses Enter todavía**.
3. Arrastra la carpeta del proyecto (`4tune`) sobre la ventana de la terminal y suéltala.
   La ruta se escribirá sola.
4. Ahora sí, pulsa **Enter**.

## Paso 3 · Instalar la aplicación (solo la primera vez)

En la terminal que abriste, escribe este comando y pulsa **Enter**:

```bash
npm install
```

Esto descarga las piezas internas que la aplicación necesita. Verás texto avanzando: es normal.
Espera a que termine (puede tardar 1–3 minutos). Cuando vuelva a aparecer la línea para escribir,
ya terminó.

> ⚠️ Si aparece el mensaje `npm no se reconoce como un comando`, significa que Node.js no quedó bien
> instalado. Cierra la terminal, vuelve al **Paso 1**, reinstala Node.js y reinicia el computador.

## Paso 4 · Iniciar la aplicación

Escribe este comando y pulsa **Enter**:

```bash
npm run dev
```

A los pocos segundos:

- La aplicación se abrirá **sola** en tu navegador (normalmente en la dirección `http://localhost:5173`).
- Si no se abre sola, copia esa dirección y pégala en Google Chrome.

> !! Para **cerrar** la aplicación: vuelve a la terminal y pulsa `Ctrl + C`.
> Para **volver a abrirla** otro día, repite solo el **Paso 2** y el **Paso 4** (el Paso 3 ya no hace falta).

## Cómo usar la aplicación

1. En la pantalla de inicio elige un modo:
   - **Explorar FFT** (Modo Aprendizaje) — para ver la teoría en acción.
   - **Comenzar Afinación** (Modo Afinador) — para afinar un instrumento.
2. El navegador pedirá **permiso para usar el micrófono**. Pulsa **"Permitir"**.
   - El audio se procesa **localmente en tu equipo**; nunca se envía a internet.
3. En el afinador, **elige tu instrumento** (Guitarra, Ukelele o Bajo) y toca una cuerda.
   La aguja y el indicador te dirán si estás **afinado** (centro/verde) o si debes subir o bajar el tono.

> 💡 Dentro de la app hay un botón de **ayuda (?)** arriba a la derecha con estas mismas indicaciones.

### Instrumentos y afinaciones incluidas


| Instrumento | Afinación estándar |
| ----------- | -------------------- |
| Guitarra    | E A D G B E          |
| Ukelele     | G C E A              |
| Bajo        | E A D G              |

---

## Problemas frecuentes


| Problema                                        | Solución                                                                              |
| ----------------------------------------------- | -------------------------------------------------------------------------------------- |
| `npm no se reconoce` / `command not found: npm` | Node.js no está instalado. Repite el**Paso 1** y reinicia el equipo.                  |
| La aguja no se mueve / no detecta sonido        | Revisa que diste permiso al micrófono y que no esté silenciado. Recarga la página.  |
| El navegador no pide permiso de micrófono      | Usa**Chrome** o **Edge** y entra por `http://localhost:5173` (no por otra dirección). |
| No se abrió el navegador solo                  | Abre Chrome y escribe a mano`http://localhost:5173`                                    |
| Quiero cerrar todo                              | En la terminal pulsa`Ctrl + C`, luego cierra la ventana.                               |

---

## Detalles técnicos (opcional, para curiosos)

- **Tecnología:** React + Vite, audio nativo con la **Web Audio API**.
- **Detección de tono:** FFT de 4096 puntos + autocorrelación (robusta en frecuencias graves).
- **Precisión:** medición de afinación en **cents** (centésimas de semitono).
- El código de la transformada vive en `src/dsp/` (`fourier.js`, `pitch.js`, `notes.js`, `window.js`).

> 📄 El informe completo del proyecto está en el archivo **`InformeFinal.pdf`** incluido en esta carpeta.
