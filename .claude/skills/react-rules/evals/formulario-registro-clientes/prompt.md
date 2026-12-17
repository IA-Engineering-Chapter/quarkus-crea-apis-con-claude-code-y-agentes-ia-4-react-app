---
tags: [skill-creator]
max_turns: 60
timeout_seconds: 900
allowed_tools: [Read, Glob, Grep, Skill, Write, Edit, Bash]
---

En clientes-app agrega un formulario de registro de clientes con nombre, email y teléfono. Todos son obligatorios, el email tiene que ser válido y el teléfono de 9 dígitos. Al guardar se envía por POST a /api/customers, y debajo del formulario muestra la lista de clientes que devuelve GET /api/customers, que se tiene que actualizar sola al registrar uno.

Input files: clientes-app
