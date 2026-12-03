# Academia del Dragon

Aplicacion web educativa SPA para practicar Matematicas, Lengua y Comprension Lectora.

## Ejecucion

Abrir `index.html` directamente en el navegador o servir la carpeta con un servidor web local.

No necesita instalar dependencias externas.

## Modelo de uso

Cada miniportatil contiene una copia de la carpeta. Al abrir la aplicacion por primera vez, el alumno escribe su nombre. No existe una lista de 22 alumnos ni seleccion entre varios perfiles.

Los datos se guardan localmente en `localStorage`, en la clave `dragon_data_local_v2`.

## Contenidos

- Matematicas: categorias 1-16, incluyendo las unidades del primer trimestre de 3º, y refuerzo 101-102.
- Para Kiko: conjunto gradual de ocho actividades de numeración, cálculo, medidas, compras, tiempo, multiplicación y repartos, gestionado desde Profesor.
- Estos retos pueden usar rectas numéricas, tarjetas ordenables, uniones visuales y opciones accesibles por clic, toque, arrastre o teclado.
- Lengua: ortografia, mayusculas, sinonimos y antonimos, silabas, sustantivos, pronombres, adjetivos, verbos, tipos de oracion, puntuacion, familias lexicas y cohesion.
- Misterio: historias guiadas por parrafos.

Las sesiones contienen 20 ejercicios de la categoria elegida. El progreso de Para Kiko se guarda por separado en `progresoKiko`, `sesionesKiko` y `actividadesCompletadasKiko`.
Las estrategias desbloqueadas se guardan en `estrategiasActivas`:

```javascript
{
  math3: [1, 2, 3, 4],
  math2: [101, 102],
  kiko: [301, 302, 303, 304]
}
```

El panel de Profesor permite configurar los tres itinerarios en un único bloque. Las estrategias desactivadas no aparecen al alumno.

## Panel de Profesor

Usar el boton Profesor e introducir el PIN `5210`.

Desde el panel se puede editar el nombre, activar el refuerzo de 2º, consultar resultados, exportar CSV y resetear el progreso.
Desde el panel de Profesor se puede activar o desactivar «Para Kiko» y cada bloque 301-308 sin borrar el progreso ya conseguido.
En la vista del alumno, las actividades aparecen con los mismos títulos y avisos que el resto de la práctica, sin una insignia especial.
