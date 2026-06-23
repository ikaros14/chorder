# Chorder 🎹🎸

**Chorder** es un explorador premium e interactivo de diccionarios de acordes y voicings, diseñado para músicos, productores y estudiantes. Construido con una interfaz responsiva que simula la experiencia de un instrumento virtual (VST) profesional, permite visualizar, descubrir y escuchar acordes avanzados tanto en piano como en guitarra.

🌍 **Sitio Web Oficial:** [chorder.im](https://chorder.im)  
💻 **Repositorio:** [github.com/ikaros14/chorder](https://github.com/ikaros14/chorder)  

---

## 🚀 Características Principales

- **Instrumentos Interactivos:** Visualiza acordes perfectamente mapeados en un teclado de piano interactivo y en el mástil de la guitarra.
- **Motor de Voicings Avanzado:** Explora múltiples voicings profesionales, inversiones y *spreads* para cualquier acorde (M, m, dim, aug, 7, maj7, m9, 13, 7alt, etc.).
- **Secuenciador de Progresiones:** Crea, reproduce a un BPM personalizado y organiza líneas de tiempo de progresiones armónicas.
- **Motor de Rearmonización:** Un módulo matemático que sugiere sustituciones funcionales (tritono, relativos, prestamos modales) para enriquecer cualquier acorde de tu progresión.
- **Exportación Rápida:** Descarga capturas (snapshots) en alta resolución (.png) de tus voicings favoritos con un solo clic, ideal para apuntes o compartir.
- **Diseño Responsivo Premium:** Un *dark mode* vibrante con diseño *Glassmorphism* que se adapta fluidamente desde pantallas ultra anchas hasta un formato de "sintetizador de bolsillo" en teléfonos móviles.

---

## 🛠️ Instalación y Uso Local

Chorder está construido puramente con **Vanilla HTML, CSS y JavaScript** moderno, por lo que no requiere complicados procesos de compilación.

1. **Clona el repositorio:**
   ```bash
   git clone https://github.com/ikaros14/chorder.git
   ```

2. **Accede al directorio:**
   ```bash
   cd chorder
   ```

3. **Inicia un servidor local:**  
   Puedes usar extensiones como *Live Server* en VSCode, o usar Python si lo tienes instalado:
   ```bash
   python -m http.server 3000
   ```

4. **Abre la aplicación:**  
   Navega en tu explorador web a `http://localhost:3000`.

---

## 🏗️ Arquitectura

La aplicación está dividida semánticamente para ser escalable:
- **`src/js/core/`**: El cerebro musical. Contiene la teoría pura, los cálculos de intervalos, estiramiento de dedos y reglas de rearmonización.
- **`src/js/ui/`**: Controladores de vista que conectan la lógica matemática con el DOM para renderizar el piano y la guitarra dinámicamente.
- **`src/css/`**: Sistema de diseño basado en *CSS Grid* y *Flexbox*, estructurado por componentes para facilitar la adaptación a dispositivos táctiles.

---

## 📄 Licencia

Este proyecto está bajo la Licencia **MIT**. Consulta el archivo `LICENSE` para más detalles.

Desarrollado por **Absa**.
