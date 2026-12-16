---
title: "DMARC p=none: qué significa y cuánto dejarlo"
slug: dmarc-p-none-cuanto-tiempo
description: "Qué significa DMARC p=none, qué hace y qué no hace, cuánto tiempo dejarlo según Google y Microsoft y cómo pasar a quarantine y reject sin cortar correos."
excerpt: "p=none te da reportes, pero no le pide nada al receptor. Cuánto tiempo dejarlo, qué señal indica que puedes avanzar y cómo subir a quarantine y reject."
category: DMARC
date: 2026-12-14
updated: 2026-12-14
tags: [dmarc, p-none, quarantine, reject, pct, rua, empresas]
keyword_objetivo: dmarc p=none
featured: false
resumen: "DMARC p=none es la política de monitoreo: pides reportes de quién envía con tu dominio, pero no pides a los receptores que hagan nada con los correos que fallan. Google propone mantenerla una semana revisando los reportes a diario antes de pasar a quarantine para un porcentaje pequeño de mensajes; Microsoft indica subir después de suficiente tiempo de monitoreo. La señal para avanzar es que todos tus remitentes legítimos pasen DMARC con SPF o DKIM alineado."
faq:
  - q: "¿p=none protege mi dominio?"
    a: "No por sí solo. Según Microsoft, p=none no sugiere ninguna acción para los mensajes que fallan DMARC y se usa para pruebas y ajuste. Su valor está en los reportes: te muestran qué servidores envían con tu dominio y cuáles pasan o fallan."
  - q: "¿Cuánto tiempo dejo p=none?"
    a: "Google propone comenzar con una política none durante una semana, revisando los reportes a diario, y dice que por lo general una semana basta para tener datos representativos de todos tus flujos de correo. Microsoft indica pasar a quarantine después de suficiente tiempo de monitoreo, sin fijar un plazo. La señal para avanzar es que tus propios remitentes legítimos pasen DMARC."
  - q: "¿Qué pasa si salto directo a reject?"
    a: "Con p=reject, según Google, los servidores receptores rechazan los mensajes que no pasan DMARC y nunca se entregan. Si algún sistema legítimo de tu empresa todavía falla, sus correos pueden perderse. Por eso Google y Microsoft recomiendan avanzar de forma gradual."
audio_alias:
  "p=none": "pe igual none"
  "p=quarantine": "pe igual quarantine"
  "p=reject": "pe igual reject"
  "pct=5": "pe ce te igual cinco"
  "pct=10": "pe ce te igual diez"
  "pct=25": "pe ce te igual veinticinco"
  "pct=50": "pe ce te igual cincuenta"
  "pct=75": "pe ce te igual setenta y cinco"
  "pct=100": "pe ce te igual cien"
  "pct": "pe ce te"
  "rua": "erre u a"
  "t=y": "te igual i griega"
  "v=DMARC1": "ve igual di marc uno"
  "v=dmarc1; p=quarantine": "ve igual di marc uno, pe igual quarantine"
  "_dmarc.ejemplo.cl": "guion bajo di marc punto ejemplo punto ce ele"
  "dmarc@ejemplo.cl": "di marc arroba ejemplo punto ce ele"
  "reportes@ejemplo.cl": "reportes arroba ejemplo punto ce ele"
draft: false
---

"Activamos DMARC hace meses y seguimos en p=none". Si esa frase te suena, conviene revisar qué hace esa política y cuándo conviene cambiarla. El problema es que **DMARC p=none no le pide nada a quien recibe tus correos**. Si alguien envía un correo haciéndose pasar por tu empresa, con p=none te enteras por los reportes, pero el receptor no tiene instrucción tuya para frenarlo.

Aquí verás qué significa p=none, cuánto tiempo dejarlo según Google y Microsoft, qué señal indica que puedes avanzar y cómo subir a quarantine y reject sin cortar correos legítimos. Para la explicación general de DMARC, empieza por la [guía completa sobre qué es DMARC y cómo activarlo](/blog/que-es-dmarc-como-activarlo/).

> **¿Tienes prisa?** Revisa qué política DMARC tiene hoy tu dominio con el [verificador DMARC](/dmarc-checker).

## Qué significa DMARC p=none

**DMARC** es un registro TXT que publicas en el **DNS**, el sistema que guarda la información pública de tu dominio. Se publica en `_dmarc.ejemplo.cl`, empieza con `v=DMARC1` y le dice a los servidores que reciben tus correos qué hacer con los mensajes que usan tu dominio y no pasan la autenticación.

La etiqueta `p` es la **política**. Tiene tres valores, que explicamos en el [glosario de política DMARC](/glosario/politica-dmarc/): `p=none` (no pide ninguna acción), `p=quarantine` (pide tratar como sospechosos los correos que fallan) y `p=reject` (pide rechazarlos).

En una frase: **con p=none pides reportes, pero no pides a los receptores que hagan nada con los correos que fallan.** Según Microsoft, p=none no sugiere ninguna acción para los mensajes que fallan DMARC, y este valor se usa "para pruebas y ajuste de la política DMARC".

~~~
_dmarc.ejemplo.cl  TXT  "v=DMARC1; p=none; rua=mailto:reportes@ejemplo.cl"
~~~

La etiqueta `rua` indica dónde quieres recibir los reportes.

### Cuándo pasa DMARC un correo

Según Microsoft, un mensaje pasa DMARC si pasa la revisión de SPF o la de DKIM, y falla si fallan las dos. Además, el dominio que valida SPF o DKIM debe coincidir con el que aparece en el remitente (el campo `From`). Esa coincidencia se llama **alineación**.

- **SPF** es la lista de servidores autorizados a enviar con un dominio.
- **DKIM** es una firma digital que se agrega al mensaje.

## Qué hace y qué no hace p=none

### No protege contra la suplantación por sí solo

La RFC 9989, el estándar actual de DMARC, describe p=none como un "modo de monitoreo": el dueño del dominio **no expresa preferencia** sobre qué hacer con los mensajes que fallan (sección 3.2.12). Google agrega que los mensajes se entregan con normalidad y no hay riesgo de que se rechacen o se marquen como spam.

La ventaja es que tus propios correos no se ven afectados, aunque alguno falle. La desventaja: quien suplanta tu dominio tampoco recibe un trato especial por tu política. La RFC 9989 llama "enforcement" (aplicación) al estado en que la política **no** es p=none, y señala que quarantine y reject han sido históricamente señales de más valor para los receptores (sección 3.2.9).

### Sí te da los reportes rua

La etiqueta `rua` indica dónde recibir los **reportes agregados**, resúmenes periódicos de los resultados de DMARC. Más detalle en el [glosario de rua](/glosario/rua/). Según Microsoft, suelen llegar una vez al día y muestran las direcciones IP de los servidores o servicios que envían con tu dominio, y si pasan o fallan DMARC. Sirven para ver cuánto de tu correo legítimo está cubierto y también cuántos mensajes fraudulentos se envían.

La RFC 9989 explica por qué se empieza en p=none: para asegurarse de que nada quedó fuera al configurar SPF y DKIM, porque se puede pasar por alto un servidor o no conocer un tercero que envía por ti (sección 5.1.5). Para encontrarlos, lee [quién está enviando correos con mi dominio](/blog/quien-esta-enviando-correos-con-mi-dominio/).

### Gmail acepta p=none para quienes envían mucho

Las directrices de Google para remitentes piden configurar DMARC a quienes envían más de 5.000 mensajes al día a cuentas de Gmail, y aclaran que la política **puede tener el valor none**. Cumplir el requisito no obliga a estar en quarantine o reject, pero tampoco convierte a p=none en una protección.

## Cuánto tiempo dejar DMARC en p=none

### Google: una semana revisando a diario

La página de implementación recomendada de DMARC de Google Workspace propone:

- Comenzar con una política none **durante una semana**.
- **Revisar los informes de DMARC a diario** para identificar problemas con tus correos salientes o tus remitentes.
- Por lo general, una semana basta para que los informes diarios tengan datos representativos de todos tus flujos de correo.
- Después de supervisarlos **durante al menos una semana** y no ver problemas, cambiar a quarantine para un pequeño porcentaje de mensajes.

### Microsoft: "suficiente tiempo"

Microsoft recomienda un enfoque gradual y dice que, **después de suficiente tiempo monitoreando los efectos de p=none**, puedes subir a p=quarantine. No fija días ni semanas.

### Lo que agrega la RFC 9989

La RFC 9989 (sección 5.1.7) advierte que, según la frecuencia de envío, **pueden pasar muchos meses** revisando reportes antes de estar seguro de que todo tu correo está bien autenticado. Para dominios con usuarios que publican en listas de correo, recomienda, antes de usar p=reject, **p=none durante al menos un mes** y luego p=quarantine otro tanto (sección 7.4).

### La señal para avanzar

Más que el calendario, decide lo que muestran los reportes. La RFC 9989 (sección 5.1.6) explica que los fallos pueden venir de usos ilegítimos, como la suplantación, o de servicios legítimos que envían por ti sin estar alineados o sin autenticación. Estos últimos **deben corregirse antes** de publicar una política de aplicación.

La señal para salir de p=none es, entonces, que **todos tus remitentes legítimos pasen DMARC**, es decir, que pasen SPF o DKIM con un dominio alineado con el tuyo. Los fallos que queden deberían ser de remitentes que no reconoces.

## Cómo pasar a quarantine de a poco

Con `p=quarantine`, según Google, los mensajes que no pasan DMARC van a la carpeta de spam del destinatario. Microsoft indica que deben aceptarse, pero marcarse, y que el resultado depende del sistema de destino.

### Usar pct para aplicar la política a una parte

La etiqueta `pct` indica a qué porcentaje de los mensajes que fallan se aplica la política. Google muestra este ejemplo:

~~~
v=DMARC1; p=quarantine; pct=5; rua=mailto:dmarc@example.com
~~~

- **Google:** tú decides con qué porcentaje empezar y cuándo aumentarlo. Una organización pequeña puede comenzar con el 10 % de sus mensajes y una grande con el 1 %. Luego se aumenta gradualmente hasta el 100 %.
- **Microsoft:** propone subir en incrementos de `pct=10`, `pct=25`, `pct=50`, `pct=75` y `pct=100`. Si no usas `pct`, el valor por defecto es 100.

Sube solo cuando los reportes no muestren fallos en tus propios correos.

> **Advertencia:** al pasar a quarantine, los correos de un sistema legítimo que todavía falle DMARC pueden terminar en spam. No subas el porcentaje mientras tus propias herramientas aparezcan con fallas.

### ¿Cuánto tiempo quedarse en quarantine?

Microsoft usa la misma pauta: después de suficiente tiempo monitoreando los efectos de p=quarantine, puedes subir a p=reject. Ni Google ni Microsoft fijan un plazo en días para esta etapa.

## Llegar a reject

Con `v=dmarc1; p=quarantine` aplicada al 100 %, el siguiente paso es `p=reject`. Según Google, con reject los servidores receptores rechazan los mensajes que no pasan DMARC y **nunca se entregan**. Microsoft propone un orden para reducir el riesgo: empezar por un dominio o subdominio **con poco volumen de correo o menos fuentes de envío**, seguir con los demás subdominios de volumen o complejidad creciente y **dejar el dominio principal para el final**. También señala que es casi inevitable tener algunos falsos positivos, y recomienda avanzar despacio.

> **Advertencia:** en reject, un correo legítimo que falle DMARC, como una factura o una confirmación de pedido, puede no llegar nunca a tu cliente. Si saltas directo de p=none a reject, sin la etapa intermedia de quarantine, no tendrás una fase para detectar esos fallos antes de que los correos se rechacen.

Si ya recibes rechazos de Gmail relacionados con DMARC, revisa la guía del [error 550 5.7.26 de Gmail](/blog/error-550-5-7-26-gmail-dmarc/). Según tu proveedor, sigue las guías de [DKIM y DMARC en Google Workspace](/como-configurar-dkim-dmarc-google-workspace) o de [DKIM y DMARC en Microsoft 365](/como-configurar-dkim-dmarc-microsoft-365).

## Nota técnica: pct y la etiqueta t

La RFC 9989, publicada en mayo de 2026, reemplaza a la RFC 7489. En su registro de etiquetas, `pct` figura como **histórica**, es decir, obsoleta. En su lugar agrega la etiqueta `t`, de "testing" (prueba): con **`t=y`**, el dueño del dominio está probando su política y espera que a los mensajes que fallan se les aplique **un nivel menos** que la política declarada. Con quarantine se aplica none, y con reject se aplica quarantine. El valor por defecto, `t=n`, aplica la política tal como está.

En la RFC 7489 (sección 6.3), `pct` era un entero de 0 a 100, con 100 por defecto, pensado para un despliegue gradual.

Sin embargo, las páginas de Google y Microsoft citadas aquí todavía documentan `pct`. Por eso mencionamos ambas cosas, sin decidir por ti: según qué guía siga tu equipo técnico, verás `pct` o `t`.

## Cómo ayuda InboxSeguro

Salir de p=none exige saber quién envía con tu dominio y avanzar sin perder correos legítimos. InboxSeguro te ayuda con eso:

- Te muestra qué sistemas envían correo con tu dominio y te permite asignar un responsable a cada uno.
- Te guía para avanzar con DMARC de p=none a quarantine y reject sin cortar correos legítimos.
- Muestra el estado DNS de SPF, DKIM, DMARC, BIMI, MTA-STS y RUA.
- Detecta posibles suplantaciones de tu dominio.

Conoce más en [DMARC para empresas](/dmarc-para-empresas) o empieza revisando tu política actual con el [verificador DMARC](/dmarc-checker), un diagnóstico gratis.

## Fuentes

- [Google Workspace: Implementación recomendada de DMARC](https://support.google.com/a/answer/10032473?hl=es).
- [Google: Directrices para remitentes de correos](https://support.google.com/a/answer/81126?hl=es).
- [Microsoft Learn: Set up DMARC to validate the From address domain for cloud senders](https://learn.microsoft.com/en-us/defender-office-365/email-authentication-dmarc-configure).
- [RFC 9989: DMARC](https://www.rfc-editor.org/rfc/rfc9989.html), secciones 3.2.9, 3.2.12, 4.7, 5.1.5 a 5.1.7, 7.4, registro de etiquetas y apéndice A.6. Reemplaza a la RFC 7489.
- [RFC 7489: DMARC](https://www.rfc-editor.org/rfc/rfc7489), sección 6.3 (etiqueta `pct`, referencia histórica).
