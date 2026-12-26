# MORSEL

Emisor y receptor de codigo Morse por luz: **el canal es la luz**, no hay ningun servidor
entre los dos aparatos. Emite con la linterna y/o la pantalla; recibe con la camara.

App en uso: **<https://morselcero.github.io/>** (abrela en el movil, no hace falta instalarla).
La version es la que lleva escrita la cabecera de la app: `VERSION` en `index.html` es la unica
cifra que la manda, y aqui no se copia para que no ande desfasada.

Todo el codigo esta en **un unico fichero HTML**: 51 KB, **cero dependencias y cero build**. Al
rededor solo hay lo que exige una PWA para instalarse y abrir sin red.

## Usarlo en 30 segundos

1. Abrir la URL en el movil.
2. Pestana **ENVIAR**: escribir el texto, elegir salida (pantalla, linterna, tono) y dar a
   ENVIAR. El boton del pie **BUCLE** lo repite hasta que pares.
3. Pestana **RECIBIR**: INICIAR CAMARA, encajar la luz dentro del cuadro y esperar. La velocidad
   se aprende sola; las primeras letras pueden salir mal mientras converge y se corrigen delante
   de ti.

Se puede emitir y recibir sin tocar ninguna instalacion y sin conexion.

## Que necesita cada aparato

| Funcion | Android (Chrome) | iPhone (Safari) |
|---|---|---|
| Recibir con la camara | si | si |
| Emitir con la pantalla | si | si |
| Emitir con la linterna | si | si |
| Pantalla despierta sola (`wake lock`) | si | si |
| Instalarse y abrir en modo avion | si | si (por Compartir > Anadir a pantalla de inicio) |

Camara y linterna exigen `https://` o `localhost`. Abierto con doble clic (`file://`) se ve la
interfaz y se puede emitir con la pantalla, pero ahi la camara no funciona.

En iPhone hay dos cosas que conviene saber: la app de la pantalla de inicio tiene **su propio
almacen** de datos (hay que abrirla una vez con red antes de probar el modo avion) y iOS borra
los datos de una web app **si no se abre en 7 dias**.

## Offline e instalacion

`sw.js` deja `index.html` en el cache, y con eso la app abre sin red. Hay una pestana
**SISTEMA** que dice la verdad de lo que esta pasando (worker activo, contenido del cache,
contraste de la camara, capacidades del aparato), porque desde el movil no hay DevTools.

Al publicar una version nueva aparece el boton **ACTUALIZAR**; nunca recarga si estas emitiendo o
descodificando. La version del proyecto es una sola cifra (`VERSION` en `index.html` y `sw.js`), y
de ella sale tambien el nombre del cache: publicar version nueva ya es abrir cache nuevo.

## Como funciona el receptor (lo unico delicado)

Guarda el **flujo crudo de intervalos** encendido/apagado y estima la unidad con el percentil 25
de los ultimos intervalos, porque el punto y el hueco intra-caracter miden ambos 1 unidad. Con esa
estimacion decide donde acaba una letra, asi que la re-decodifica entera cuando la estimacion se
mueve mas de un 8 %: si no, dos letras mal separadas ya no se pueden separar.

Velocidades medidas en bucle cerrado (emisor de pantalla contra camara): **8 de 8 mensajes** a 5,
10, 18 y 25 PPM sin jitter, y 8 de 8 con 15 % de jitter en el paso de muestreo.

Cosas que **no** hace: espaciado Farnsworth, tecla manual, dos luces a la vez en el cuadro, ni
transmitir por red.

## Licencia

MIT, see [LICENSE](LICENSE). Copyright (c) 2026 morselcero.

---

## English summary

**MORSEL** is a Morse code transmitter and receiver that uses **light as the channel**: one phone
flashes its torch or screen, another one decodes it through its camera. There is no server, no
account and no network traffic between the two devices.

The whole app is a **single HTML file** - 51 KB, zero dependencies, no build step. Around it there
is only what a PWA needs to be installable and to open in airplane mode.

- Live app: <https://morselcero.github.io/> - open it on a phone, installation is optional.
- Works on Android (Chrome) and iPhone (Safari): camera receiving, screen and torch emission,
  wake lock, install and offline all tested.
- Camera and torch require `https://` or `localhost`.
- The receiver stores the raw on/off interval stream and re-decodes it whenever its speed estimate
  moves by more than 8 %, so early characters self-correct on screen as it converges. Measured in a
  closed loop: 8 out of 8 messages at 5, 10, 18 and 25 WPM, with and without 15 % sampling jitter.

MIT licensed, see [LICENSE](LICENSE).
