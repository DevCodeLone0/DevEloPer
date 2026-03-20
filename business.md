# 📊 Documento de Requerimientos de Negocio (business.md)

---

## 🧾 1. Descripción general
Estamos desarrollando una aplicación llamada ‘Hidraulicalc’. Esta herramienta permite calcular rápidamente y con precisión el volumen de agua almacenada en tres tipos de estructuras hidráulicas comunes: embalses cilíndricos, canales rectangulares y tanques cilíndricos verticales. Es una solución práctica para estudiantes de ingeniería civil e hidráulica que necesitan realizar estos cálculos como parte de sus estudios, así como para profesionales que buscan una herramienta eficiente para tareas relacionadas con la gestión de recursos hídricos
### 📌 Nombre del sistema
> Nombre del proyecto

### 🧠 Descripción
> Este proyecto consiste en el desarrollo de una aplicación (utilizando OpenCode) para calcular rápidamente y con precisión el volumen de agua almacenada en tres tipos de estructuras hidráulicas comunes: embalses cilíndricos, canales rectangulares y tanques cilíndricos verticales. La aplicación proporciona una herramienta intuitiva y fácil de usar para estudiantes de ingeniería civil e hidráulica, así como para cualquier persona que necesite realizar estos cálculos de forma rápida y precisa.

Problemas que Resuelve:

Cálculos Manuales Laboriosos: Los cálculos manuales del volumen de estas estructuras pueden ser tediosos, propensos a errores y consumir mucho tiempo.
Falta de Herramientas Especializadas: No existe una herramienta sencilla y accesible para realizar estos cálculos de forma rápida y precisa en un entorno académico o profesional.
Necesidad de Precisión: En aplicaciones de ingeniería civil e hidráulica, la precisión en el cálculo del volumen es crucial para tomar decisiones informadas sobre el diseño y la gestión de recursos hídricos.
Para Quién Está Dirigido:

Estudiantes de Ingeniería Civil e Hidráulica: La aplicación está diseñada específicamente para estudiantes que están aprendiendo los principios básicos del cálculo de volúmenes en estas áreas, proporcionándoles una herramienta práctica para aplicar sus conocimientos y desarrollar habilidades.
Ingenieros Junior: Puede ser útil para ingenieros junior que necesitan realizar cálculos rápidos y precisos como parte de su trabajo diario.
Profesionales Independientes: Cualquier persona que necesite calcular el volumen de estructuras hidráulicas de forma ocasional puede beneficiarse del uso de esta aplicación.

### 🎯 Objetivos del sistema
Crear una herramienta funcional y fácil de usar para calcular el volumen de agua almacenada en embalses cilíndricos, canales rectangulares y tanques cilíndricos verticales.
Proporcionar una forma rápida y precisa de realizar estos cálculos.

---

## 👥 2. Actores del sistema

Usuario: El estudiante que utiliza la aplicación para realizar los cálculos.

---

## 🔄 3. Procesos del negocio

Selección de Estructura: El usuario selecciona el tipo de estructura a calcular.
Ingreso de Datos: El usuario ingresa las dimensiones necesarias para la estructura seleccionada.
Cálculo del Volumen: OpenCode utiliza las dimensiones ingresadas y la fórmula correspondiente para calcular el volumen.
Visualización del Resultado: OpenCode muestra el resultado del cálculo al usuario.
---

## 📌 4. Requerimientos funcionales

El sistema debe permitir al usuario seleccionar entre tres tipos de estructuras: embalse cilíndrico, canal rectangular y tanque cilíndrico vertical.
El sistema debe solicitar al usuario las dimensiones necesarias para cada estructura (radio/diámetro, longitud, ancho, altura).
El sistema debe calcular el volumen del agua almacenada en la estructura seleccionada utilizando las fórmulas apropiadas.
El sistema debe mostrar el resultado del cálculo de forma clara y legible.
El sistema debe permitir al usuario cambiar entre unidades de medida (m³ y ft³).

---

## ⚙️ 5. Requerimientos no funcionales

Usabilidad: La interfaz de usuario debe ser intuitiva y fácil de usar para un estudiante de ingeniería de software.
Rendimiento: Los cálculos deben realizarse rápidamente (tiempo de respuesta < 3 segundos).
Precisión: Los resultados del cálculo deben ser precisos hasta dos decimales.
Robustez: El sistema debe manejar errores de entrada de datos de forma elegante y evitar fallas.

---

## 📚 6. Casos de uso


### 📌 Caso de uso: Calculo

- Actor: Usuario
- Descripción: Calcular el volumen de un embalse cilíndrico dado su radio y altura. Calcular el volumen de un canal rectangular dado su longitud, ancho y altura.
Calcular el volumen de un tanque cilíndrico vertical dado su radio y altura.

### 📌 Caso de uso: Ver historial

Actor: Usuario

Flujo:
1. El usuario accede a la sección de historial
2. El sistema muestra los cálculos anteriores

#### Flujo principal:
1. El usuario selecciona la estructura.
2. El sistema solicita las dimensiones.
3. El usuario ingresa las dimensiones.

#### Flujo alternativo:
- Si el usuario ingresa una dimensión inválida (por ejemplo, un número negativo), el sistema mostrará un mensaje de error y solicitará que se ingrese un valor válido.

---

## 🧩 7. Modelo de dominio (conceptual)

Identifica las entidades principales del negocio:

- La estructura de datos principal será la representación de cada tipo de estructura, incluyendo sus dimensiones.


## 🔗 8. Reglas de negocio

- Las dimensiones ingresadas deben ser números positivos.

---

## 🧱 9. Requisitos del sistema (para arquitectura)

- Tipo de sistema (web, móvil, API)
- Tecnologías sugeridas
- Integraciones necesarias

---

## 🧪 10. Criterios de aceptación

- El sistema debe calcular correctamente el volumen para cada tipo de estructura con una precisión de dos decimales.
La interfaz de usuario debe ser intuitiva y fácil de usar.
El sistema debe manejar errores de entrada de datos de forma elegante.

---


## 🚀 11. Instrucción para OpenCode

```text
Analiza este documento como un arquitecto de software.

1. Identifica el dominio del negocio
2. Define entidades y relaciones
3. Propón arquitectura del sistema
4. Diseña estructura del proyecto
5. NO generar código hasta validar diseño
```

---

## 🧠 Notas

- Este documento es la base del sistema
- Todo desarrollo debe partir de aquí
- Mantener actualizado durante el proyecto

