# BYTE BANDIDO – *El Robin Hood de los datos*

Juego web para aprender SQL desde cero. Sos **Skitch**, un ladrón/hacker de barrio con una **notebook** donde escribís comandos y un **celular** con apps. Elegís a quién robarle y tus decisiones te hacen un ladrón bueno o malo (**sistema de honor**).

## Cómo jugarlo

Necesitás [Node.js](https://nodejs.org) 22.12 o más nuevo.

```bash
npm install        # solo la primera vez
npm run dev        # abre el juego en http://localhost:5173
```

## Cómo se juega

- **Notebook (abajo):** una terminal. Escribís SQL (`SELECT ...`) o comandos: `ayuda`, `objetivo`, `tablas`, `transferir <cuenta> <monto>` y `limpiar`. Enter ejecuta, Shift+Enter hace una nueva línea y las flechas ↑↓ recorren el historial.
- **Celular (derecha):** seis apps.
  - **Objetivos:** elegir a quién robarle.
  - **Mensajes:** el historial de diálogos.
  - **Banco:** tu botín, el barrio y tu honor.
  - **Tienda:** mate, guantes y buzos.
  - **Libreta:** el diccionario SQL.
  - **Ajustes:** tono de piel, sonido y código de partida.
- **Escena (arriba):** pixel art de 8 bits. Skitch reacciona a lo que pasa: festeja si acertás, se asusta si te equivocás y lo persigue el patrullero si te atrapan.

# Hecho por developeric and Claude.