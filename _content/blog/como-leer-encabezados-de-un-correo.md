---
title: "Cómo leer los encabezados de un correo"
slug: como-leer-encabezados-de-un-correo
description: "Cómo ver los encabezados de un correo en Gmail y Outlook, encontrar la IP que lo envió y leer los resultados de SPF, DKIM y DMARC sin adivinar."
excerpt: "Dónde ver el encabezado completo en Gmail y Outlook, cómo encontrar la IP de envío en Received y qué significa cada resultado de SPF, DKIM y DMARC."
category: Entregabilidad
date: 2026-12-10
updated: 2026-12-10
tags: [encabezados, cabecera, received, authentication-results, spf, dkim, dmarc, gmail, outlook, empresas]
keyword_objetivo: cómo ver los encabezados de un correo
featured: false
resumen: "El encabezado de un correo es la parte oculta del mensaje que registra por qué servidores pasó y cómo se autenticó. En Gmail se ve con Más > Mostrar original; en Outlook, con Más acciones > Ver > Detalles del mensaje o, en Outlook clásico, con Archivo > Propiedades. Las líneas Received se agregan siempre arriba, así que se leen de abajo hacia arriba, y la que agregó el servidor del destinatario muestra la IP que entregó el correo. La línea Authentication-Results muestra el resultado de SPF, DKIM y DMARC y el dominio que evaluó cada uno."
faq:
  - q: "¿Dónde veo el encabezado completo de un correo en Gmail?"
    a: "Según la ayuda de Gmail, abre el correo en Gmail desde la computadora, haz clic en Más al lado de Responder y elige Mostrar original. La cabecera completa se abre en una ventana nueva y puedes copiarla con Copiar en el portapapeles."
  - q: "¿Qué línea Received tiene la IP que envió el correo?"
    a: "La que agregó el servidor del destinatario al recibir el mensaje desde fuera. Según la RFC 5321 (sección 4.4), cada servidor agrega su línea Received al inicio y esa línea debería incluir la IP de quien se conectó. Por eso se leen de abajo hacia arriba y la IP está en la parte from de esa línea."
  - q: "¿Qué significa dmarc=fail si SPF y DKIM dicen pass?"
    a: "Que ninguno de los dos pasó con un dominio alineado con el del From. Según la RFC 7489 (sección 4.2), DMARC pasa solo si SPF o DKIM dan pass con un dominio alineado. Si smtp.mailfrom y header.d son de tu plataforma de envío y no de tu dominio, DMARC puede fallar aunque ambos pasen."
  - q: "¿Puedo confiar en cualquier línea Authentication-Results?"
    a: "No. La RFC 8601 indica que cada línea empieza con el identificador del servicio que hizo la revisión y que solo deberías usar las que agregó tu propio proveedor. Una línea agregada fuera de tu proveedor puede ser falsa."
audio_alias:
  "203.0.113.25": "doscientos tres punto cero punto ciento trece punto veinticinco"
  "192.0.2.44": "ciento noventa y dos punto cero punto dos punto cuarenta y cuatro"
draft: false
---

Un cliente dice que tu correo le llegó a spam, o un rebote dice que tu IP está bloqueada, y no sabes desde qué servidor salió el mensaje. La respuesta casi siempre está en el **encabezado** del correo: una parte que tu programa de correo no muestra, pero que registra por dónde pasó el mensaje y si SPF, DKIM y DMARC lo aprobaron.

> **¿Tienes prisa?** Si ya tienes la IP de envío, revísala con el [verificador de listas negras](/verificar-lista-negra).

## Qué es el encabezado de un correo y para qué sirve

Según la RFC 5322, un correo tiene dos partes: el **encabezado** y el **cuerpo**, separados por una línea vacía. El encabezado es una lista de campos, cada uno con un nombre, dos puntos y un valor (sección 2.2). Algunos los ves siempre, como `From`, `To` o `Subject`. Otros quedan ocultos.

Según Microsoft, el encabezado trae detalles como quién envió el mensaje y los servidores por los que pasó hasta llegar al destinatario, y sirve para detectar si la dirección real del remitente es distinta de la que aparece.

Para una empresa, el encabezado sirve para tres cosas:

- **Encontrar la IP** del servidor que entregó el correo, para revisarla en listas negras.
- **Ver si SPF, DKIM y DMARC pasaron**, y con qué dominio.
- **Distinguir un correo legítimo de uno que suplanta** tu dominio.

## Cómo ver los encabezados de un correo

### En Gmail

Según la ayuda de Gmail:

1. Abre Gmail en la computadora y abre el correo.
2. Al lado de **Responder**, haz clic en **Más** y luego en **Mostrar original**.
3. La cabecera completa se abre en una ventana nueva. Haz clic en **Copiar en el portapapeles** si quieres analizarla.

Google sugiere pegarla en [Messageheader](https://toolbox.googleapps.com/apps/messageheader/), de la Caja de herramientas de Google Admin, y hacer clic en **Analizar la cabecera anterior** para verla ordenada.

### En Outlook

La página de soporte de Microsoft da estos pasos:

- **Nuevo Outlook para Windows, Outlook en la web y Outlook.com:** selecciona el botón **Más acciones** en la parte superior del mensaje y luego **Ver > Detalles del mensaje**.
- **Outlook clásico para Windows:** abre el mensaje con doble clic (fuera del panel de lectura) y ve a **Archivo > Propiedades**. El encabezado aparece en el cuadro **Encabezados de Internet**. Microsoft sugiere copiarlo con Ctrl+C y pegarlo en el Bloc de notas para verlo completo.

Para revisar el correo que **tú envías**, mándate un mensaje de prueba a una cuenta de Gmail o de Outlook.com y abre ahí el encabezado.

## Cómo leer las líneas Received

### Se leen de abajo hacia arriba

Según la RFC 5321 (sección 4.4), cada servidor que recibe el mensaje debe agregar una línea `Received` **al inicio**. Ningún servidor puede cambiar, borrar ni reordenar las líneas anteriores. Resultado: la línea de más arriba es la más reciente y la de más abajo, la más antigua. Para seguir el viaje del correo desde el origen, lee de abajo hacia arriba.

La misma sección indica que la parte `from` de cada línea debería traer el nombre con que se presentó el servidor que se conectó y su IP, tomada de la conexión.

### Cómo encontrar la IP que envió el correo

Un ejemplo ficticio y simplificado:

```
Received: from mail.ejemplo.cl (mail.ejemplo.cl [203.0.113.25])
        by mx.example.com; Thu, 3 Dec 2026 10:15:02 -0300
Received: from [192.0.2.44]
        by mail.ejemplo.cl; Thu, 3 Dec 2026 10:15:01 -0300
```

- La línea de abajo muestra el primer paso: el equipo `192.0.2.44` entregó el mensaje al servidor de correo de la empresa, `mail.ejemplo.cl`.
- La línea de arriba la agregó `mx.example.com`, el servidor del destinatario. Anotó que recibió el correo desde `203.0.113.25`.

Esa segunda IP, la que aparece en el `from` de la línea que agregó el servidor del destinatario, es la que entregó tu correo y la que debes [revisar en listas negras](/blog/como-saber-si-mi-ip-esta-en-lista-negra/). Si el destinatario agregó varias líneas internas, busca la primera en la que uno de sus servidores recibió el correo desde fuera.

> **Advertencia:** las líneas que agregaron servidores fuera del proveedor del destinatario pueden ser falsas. La RFC 5321 (sección 7.1) advierte que es posible armar mensajes que hagan creer a quien los recibe que vienen de otro lugar.

## Cómo leer Authentication-Results

El campo `Authentication-Results`, definido en la RFC 8601, lo agrega el servidor que recibe el correo para dejar el resultado de cada revisión. Un ejemplo ficticio:

```
Authentication-Results: mx.example.com;
       spf=pass smtp.mailfrom=ejemplo.cl;
       dkim=pass header.d=ejemplo.cl;
       dmarc=pass header.from=ejemplo.cl
```

El primer dato, `mx.example.com`, identifica al servicio que hizo la revisión (RFC 8601, sección 2.5). Después viene un resultado por método. Microsoft documenta qué indica cada dominio:

- **`smtp.mailfrom`:** el dominio de la dirección `MAIL FROM` (también llamada remitente del sobre o `5321.MailFrom`). Es el que evalúa SPF y adonde llegan los rebotes.
- **`header.d`:** el dominio que firmó con DKIM. La RFC 6376 lo llama SDID (sección 2.5). En el DNS de ese dominio se busca la clave pública.
- **`header.from`:** el dominio del `From` que ve el destinatario. Es el que evalúa DMARC.

### Qué significa cada resultado

Para SPF, la RFC 8601 (sección 2.7.2) usa los resultados de la RFC 7208 (sección 2.6):

| Resultado | Qué significa |
|---|---|
| `pass` | La IP está autorizada a enviar con ese dominio. |
| `fail` | El dominio declara que la IP no está autorizada. |
| `softfail` | El dominio dice que la IP probablemente no está autorizada, sin una política más estricta. |
| `neutral` | El dominio declaró explícitamente que no afirma si la IP está autorizada. |
| `none` | No había dominio válido que revisar o no se encontró registro SPF. |
| `temperror` | Error temporal, normalmente de DNS. Un reintento podría funcionar. |
| `permerror` | El registro publicado no se pudo interpretar. Hay que corregirlo en el DNS. |

Para DKIM, la RFC 8601 (sección 2.7.1) define `none` (el mensaje no venía firmado), `pass` (la firma se verificó), `fail` (la firma no pasó la verificación), `temperror` (error transitorio, por ejemplo al obtener la clave pública) y `permerror` (error que un reintento no va a resolver).

Para DMARC, Microsoft documenta `pass`, `fail` y `none` (el dominio no publica registro DMARC), además de `bestguesspass`, un valor propio de Microsoft: el dominio no tiene registro DMARC, pero el mensaje lo habría pasado si lo tuviera.

### El caso que más confunde: SPF y DKIM pasan, DMARC falla

```
Authentication-Results: mx.example.com;
       spf=pass smtp.mailfrom=boletin.example.com;
       dkim=pass header.d=example.com;
       dmarc=fail header.from=ejemplo.cl
```

SPF y DKIM pasan, pero con `example.com`, el dominio de una plataforma de envío, no con `ejemplo.cl`. Según la RFC 7489 (sección 4.2), DMARC pasa solo si SPF o DKIM dan `pass` **con un dominio alineado** con el del `From`. En modo relajado, alineado significa que ambos comparten el mismo dominio organizacional (sección 3.1). Aquí ninguno lo está, así que DMARC falla. Revisa el concepto en el [glosario: alineación DMARC](/glosario/alineacion-dmarc/).

> **Ojo:** según la RFC 8601 (secciones 2.5 y 5), el identificador del inicio sirve para decidir si confiar en la línea. Si ves varias `Authentication-Results`, usa la que agregó el servidor del destinatario.

### Las líneas ARC

Si el correo pasó por un reenvío o una lista de distribución, puedes ver campos `ARC-Authentication-Results`, `ARC-Message-Signature` y `ARC-Seal`. Son parte de ARC, un protocolo experimental (RFC 8617) que deja una "cadena de custodia": permite que cada servidor que maneja el mensaje vea quién lo manejó antes y cuál fue el resultado de autenticación en cada paso.

## Encabezados de Microsoft 365

Cuando el destinatario usa Microsoft 365, Microsoft documenta campos adicionales:

- **`compauth`** (en `Authentication-Results`): la autenticación compuesta. Microsoft combina SPF, DKIM, DMARC y otras partes del mensaje para decidir si está autenticado, tomando como base el dominio del `From`. Va acompañado de `reason`, un código de tres dígitos. Por ejemplo, `reason=000` indica que el mensaje falló DMARC con política `p=quarantine` o `p=reject`. Microsoft aclara que un mensaje con `compauth=fail` igual puede entregarse si otras evaluaciones no lo ven sospechoso.
- **`X-Forefront-Antispam-Report`:** pares de campo y valor separados por punto y coma. `CIP` es la IP que se conectó; `SFV:SPM` indica que el filtro lo marcó como spam y `SFV:NSPM`, que no; `CAT` dice qué tipo de política se aplicó, como `SPOOF` (suplantación) o `PHSH` (phishing).

## Qué hacer con lo que encuentras

1. **Si encontraste la IP de envío**, consúltala en el [verificador de listas negras](/verificar-lista-negra). La guía [cómo saber si mi IP está en lista negra](/blog/como-saber-si-mi-ip-esta-en-lista-negra/) explica qué hacer si aparece.
2. **Si SPF dice `softfail`, `fail` o `permerror`**, revisa tu registro con el [verificador SPF](/spf-checker): lee el registro y cuenta las consultas DNS frente al límite de 10. Los pasos están en [cómo verificar el SPF de tu dominio](/blog/como-verificar-spf-de-tu-dominio/).
3. **Si DKIM dice `none` o `fail`**, toma el selector del campo `DKIM-Signature` (`s=`) y revísalo con el [verificador DKIM](/dkim-checker). Más detalle en [cómo verificar DKIM](/blog/como-verificar-dkim-de-tu-dominio/) y en el [glosario: selector DKIM](/glosario/selector-dkim/).
4. **Si DMARC dice `none` o `fail`**, revisa la política publicada con el [verificador DMARC](/dmarc-checker) y lee [qué es DMARC y cómo activarlo](/blog/que-es-dmarc-como-activarlo/).
5. **Si además hubo un rebote**, compara con los errores [550 5.7.26 de Gmail](/blog/error-550-5-7-26-gmail-dmarc/) y [550 5.7.515 de Outlook](/blog/error-550-5-7-515-outlook/).
6. **Si el `From` muestra tu dominio pero tú no enviaste ese correo**, revisa [cómo saber si suplantan tu dominio](/blog/como-saber-si-suplantan-tu-dominio/).

## Cómo ayuda InboxSeguro

Un encabezado te muestra un solo correo. Para ver el panorama de tu dominio, la plataforma InboxSeguro:

- Te muestra qué sistemas envían correo con tu dominio y te permite asignar un responsable a cada uno.
- Te guía para avanzar con DMARC de `p=none` a `quarantine` y `reject` sin cortar correos legítimos.
- Muestra el estado DNS de SPF, DKIM, DMARC, BIMI, MTA-STS y RUA.
- Detecta posibles suplantaciones de tu dominio.
- Revisa cada hora 6 listas negras.

Para empezar, revisa gratis la IP que encontraste con el [verificador de listas negras](/verificar-lista-negra).

## Fuentes

- [Ayuda de Gmail: Rastrear un correo mediante su cabecera completa](https://support.google.com/mail/answer/29436?hl=es).
- [Caja de herramientas de Google Admin: Messageheader](https://toolbox.googleapps.com/apps/messageheader/).
- [Microsoft Support: Ver encabezados de mensajes de Internet en Outlook](https://support.microsoft.com/es-es/office/ver-encabezados-de-mensajes-de-internet-en-outlook-cd039382-dc6e-4264-ac74-c048563d212c).
- [Microsoft Learn: Anti-spam message headers in Microsoft 365](https://learn.microsoft.com/en-us/defender-office-365/message-headers-eop-mdo).
- [RFC 5321: Simple Mail Transfer Protocol](https://www.rfc-editor.org/rfc/rfc5321), secciones 4.4 y 7.1.
- [RFC 5322: Internet Message Format](https://www.rfc-editor.org/rfc/rfc5322), secciones 2.1, 2.2 y 3.6.7.
- [RFC 8601: Message Header Field for Indicating Message Authentication Status](https://www.rfc-editor.org/rfc/rfc8601), secciones 2.5, 2.7.1, 2.7.2 y 5.
- [RFC 7208: SPF](https://www.rfc-editor.org/rfc/rfc7208), sección 2.6.
- [RFC 6376: DKIM Signatures](https://www.rfc-editor.org/rfc/rfc6376), sección 2.5.
- [RFC 7489: DMARC](https://www.rfc-editor.org/rfc/rfc7489), secciones 3.1 y 4.2.
- [RFC 8617: The Authenticated Received Chain (ARC) Protocol](https://www.rfc-editor.org/rfc/rfc8617).
