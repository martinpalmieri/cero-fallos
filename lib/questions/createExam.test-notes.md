# createExamQuestions — checklist manual

`createExamQuestions(questions, options)` vive en `createExam.ts` y selecciona
las preguntas para un simulacro. Esta lista resume los comportamientos que
deberían cumplirse al ejecutarlo a mano (por ejemplo desde una consola o un
script temporal).

- Devuelve `[]` si el dataset usable está vacío.
- Devuelve 30 preguntas cuando hay 30 o más usables.
- Devuelve todas las preguntas cuando hay menos de 30 usables.
- Nunca incluye preguntas con `status: "reference_only"` (también descarta
  `reviewed` y `archived`).
- Nunca repite el mismo `id` dentro de un mismo simulacro.
- Sin `seed`, dos llamadas seguidas devuelven órdenes distintos casi siempre.
- Con el mismo `seed`, dos llamadas devuelven exactamente la misma secuencia.
- Con seeds distintos, el resultado puede variar tanto en orden como en
  preguntas seleccionadas.
- Intenta cubrir varios `topic` en vez de agotar uno solo.
