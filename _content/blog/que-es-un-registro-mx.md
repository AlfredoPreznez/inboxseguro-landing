---
title: "Qué es un registro MX y cómo revisarlo"
slug: que-es-un-registro-mx
description: "Qué es un registro MX, cómo lo usan los servidores para entregarte correo, qué indica la prioridad y cómo revisarlo si tu empresa dejó de recibir correos."
excerpt: "El registro MX indica a qué servidor se entrega el correo de tu dominio. Cómo funciona, qué es la prioridad y qué revisar si dejaste de recibir correos."
category: Entregabilidad
date: 2026-11-30
updated: 2026-11-30
tags: [registro-mx, mx, dns, correo-entrante, google-workspace, microsoft-365, empresas]
keyword_objetivo: registro MX
featured: false
resumen: "Un registro MX es un registro DNS que indica qué servidores reciben el correo de un dominio y en qué orden intentarlos. Según la RFC 1035, cada MX tiene una preferencia (un número de 16 bits, donde el menor se prefiere) y el nombre de un servidor. Según la RFC 5321, quien te envía un correo busca primero tus MX y, si existen, entrega solo a esos servidores. Si tu empresa dejó de recibir correos después de cambiar de proveedor, revisa que los MX publicados sean los que indica tu proveedor actual y que no queden MX del anterior."
faq:
  - q: "¿Qué pasa si mi dominio no tiene registro MX?"
    a: "Según la RFC 5321 (sección 5.1), si no hay registros MX, quien envía trata el dominio como si tuviera un MX implícito con preferencia 0 que apunta al propio dominio, y usa sus registros A o AAAA. Si en esas direcciones no hay un servidor de correo, la RFC 7505 explica que el remitente puede seguir reintentando por mucho tiempo, típicamente una semana, antes de rendirse."
  - q: "¿Qué significa el número de prioridad del MX?"
    a: "Es la preferencia del registro. La RFC 1035 la define como un número de 16 bits donde los valores menores se prefieren. Según la RFC 5321, quien envía debe intentar primero el MX con el número más bajo y, si hay varios con el mismo número, repartir los intentos entre ellos al azar."
  - q: "¿Cuánto tarda en funcionar un registro MX nuevo?"
    a: "Depende del DNS y del proveedor. Google indica que los registros MX nuevos de Google Workspace pueden tardar hasta 72 horas en reconocerse y que, mientras tanto, el correo puede seguir llegando al proveedor anterior."
draft: false
---

Cambiaste de proveedor de correo y, unos días después, un cliente te avisa que sus mensajes rebotan o que nunca recibiste su respuesta. Antes de revisar filtros o buzones, mira el **registro MX** de tu dominio: es lo que usan los demás servidores para saber dónde entregarte el correo.

> **¿Tienes prisa?** Revisa los MX publicados de tu dominio con el [MX Lookup](/mx-lookup).

## Qué es un registro MX

Un **registro MX** (*Mail Exchanger*) es un registro del **DNS**, el sistema que guarda la información pública de tu dominio, que indica qué servidores reciben el correo de ese dominio. Tienes la definición corta en el [glosario: registro MX](/glosario/registro-mx/).

Según la RFC 1035 (sección 3.3.9), cada registro MX tiene dos partes:

- **Preferencia:** un número entero de 16 bits. Los valores menores se prefieren.
- **Servidor de intercambio:** el nombre de un servidor dispuesto a recibir correo para el dominio.

Así se ve un MX de Google Workspace para el dominio de ejemplo `ejemplo.cl`, con el valor que Google documenta hoy:

```
ejemplo.cl.   3600   IN   MX   1 smtp.google.com.
```

El `1` es la preferencia y `smtp.google.com.` es el servidor que recibe. Google aclara que las cuentas que empezaron antes de 2023 pueden tener valores distintos que comienzan con `aspmx` y que, si el correo funciona, no hace falta cambiarlos: los valores heredados se siguen admitiendo.

## Cómo lo usa quien te envía un correo

Cuando alguien escribe a `ventas@ejemplo.cl`, su servidor hace estos pasos, descritos en la RFC 5321 (sección 5.1):

1. **Busca los registros MX** de `ejemplo.cl`.
2. **Si encuentra uno o más MX**, entrega solo a esos servidores. No debe usar las direcciones del dominio (registros A o AAAA) salvo que lleguen a través de un MX.
3. **Si no encuentra ningún MX**, trata el dominio como si tuviera un MX implícito con preferencia 0 que apunta al propio dominio.
4. **Si el dominio no existe**, debe reportarlo como error. **Si hay un error temporal** del DNS, debe dejar el mensaje en cola y reintentar más tarde.

El nombre de cada servidor MX debe tener al menos un registro de dirección (A o AAAA) con la IP a la que se entrega el mensaje (misma sección).

### Qué significa la prioridad

Si tu dominio tiene varios MX, el número decide el orden. La RFC 5321 (sección 5.1) indica que los números menores se prefieren, que el remitente debe poder intentar cada dirección de la lista en orden hasta lograr la entrega y que debería intentar al menos dos. Si dos MX tienen el mismo número y no hay un motivo claro para preferir uno, debe repartir los intentos entre ellos al azar.

Por ejemplo, con estos dos registros:

```
ejemplo.cl.   IN   MX   10 mx1.example.com.
ejemplo.cl.   IN   MX   20 mx2.example.com.
```

El remitente intenta primero `mx1.example.com` y, si no logra entregar, pasa a `mx2.example.com`.

### Recibir no es lo mismo que enviar

El MX solo dice **dónde se recibe** el correo de tu dominio. No dice qué servicios están autorizados a enviar con tu nombre: eso lo publica tu registro SPF. Un MX de Google o Microsoft no demuestra quién envía tus facturas o tus campañas. Para eso revisa [quién está enviando correos con tu dominio](/blog/quien-esta-enviando-correos-con-mi-dominio/) o usa el [verificador de remitentes](/quien-puede-enviar-correos).

## Errores frecuentes en el registro MX

### Quedó el MX del proveedor anterior

Es el error típico después de una migración. Google pide quitar cualquier otro registro MX al configurar Google Workspace y advierte que el correo puede no funcionar bien si conservas registros MX antiguos o incorrectos.

Microsoft indica que, si ya existe un MX del proveedor anterior, debes quitarlo o darle menos prioridad que el MX de Microsoft 365 para que el correo empiece a entregarse en Microsoft 365. Recuerda que, en el MX, menos prioridad significa un número **mayor**.

### El MX apunta a un alias (CNAME)

La RFC 2181 (sección 10.3) dice que el nombre usado en un registro MX no debe ser un alias: debe tener uno o más registros de dirección, y nunca un CNAME. La RFC 5321 (sección 5.1) deja fuera del estándar cualquier MX cuyo nombre devuelva un CNAME.

### El MX apunta a una IP

Según la RFC 5321 (sección 5.1), el valor de un MX debe ser un nombre de dominio, no una dirección IP. La IP va en el registro A o AAAA de ese nombre.

### El dominio no tiene MX

Si no hay MX, se aplica la regla del MX implícito y el remitente intenta entregar en las direcciones A o AAAA del propio dominio, que pueden ser las de tu sitio web. La RFC 7505 (sección 1) explica que, si ahí no hay un servidor de correo, el remitente puede reintentar durante mucho tiempo, típicamente una semana, antes de rendirse.

Si un dominio de tu empresa **no envía ni recibe correo**, por ejemplo uno que solo usas para una página, la RFC 7505 (sección 3) define el **MX nulo**: un único MX con preferencia 0 y un punto como servidor. Así, los intentos de entrega fallan de inmediato:

```
ejemplo.cl.   IN   MX   0 .
```

> **Advertencia:** no publiques un MX nulo en un dominio que usas para recibir o enviar correo. Según la RFC 7505, ese dominio no puede tener ningún otro MX (sección 3); al rechazar correos dirigidos a él, los servidores deberían usar el código `556` y el código extendido `5.1.10` (sección 4.1); y si envías con ese dominio, te arriesgas a que rechacen tus correos (sección 4.2).

### El valor quedó mal escrito

Cada registrador tiene su formato. Google advierte que algunos piden un punto al final (`smtp.google.com.`) y otros incluyen la prioridad y el destino en la misma línea (`1 smtp.google.com`). Sigue el formato que indique el tuyo.

## Cómo revisar el MX de tu dominio

1. **Consulta los MX publicados.** Escribe tu dominio en el [MX Lookup](/mx-lookup): muestra el nombre y la prioridad de cada MX. Si quieres revisar SPF, DKIM, DMARC y MX juntos, usa el [chequeo de seguridad del correo](/domain-checker).
2. **Compáralos con los de tu proveedor actual.** Para Google Workspace, el valor es `smtp.google.com` con prioridad 1. Para Microsoft 365, copia el valor que muestra la página **Agregar registros DNS** del Centro de administración de Microsoft 365; Microsoft indica usar la prioridad más alta disponible, normalmente 0. Para otros proveedores, usa los valores de su documentación.
3. **Busca MX que sobren.** Si aparece un servidor de tu proveedor anterior, quítalo o, en Microsoft 365, déjalo con menos prioridad, como se explicó arriba.
4. **Si cambiaste el MX hace poco, espera.** Google indica que los registros MX nuevos pueden tardar hasta 72 horas en reconocerse.

Si los MX están bien y aun así no recibes correo, revisa con tu proveedor los buzones, las reglas y los filtros. El MX solo resuelve a qué servidor se entrega el mensaje.

## Antes de cambiar el MX en una migración

Los proveedores recomiendan preparar el cambio para no perder correos:

- **Crea primero los buzones.** Google pide crear las cuentas de usuario en Google Workspace antes de cambiar los MX. Microsoft pide agregar usuarios y configurar buzones en Microsoft 365 antes de actualizar el MX, para que el correo siga funcionando sin interrupción.
- **Elige un momento de bajo volumen.** Google recomienda cambiar los MX cuando llegue poco correo, por ejemplo de noche o el fin de semana, y avisar a tus contactos clave la fecha del cambio, cómo reenviar un mensaje rebotado y otra vía para temas urgentes.
- **Ten en cuenta el correo anterior.** Google advierte que, hasta que los registros nuevos estén activos, los correos se dirigen al proveedor anterior. Microsoft indica que el correo existente se queda en el proveedor anterior, a menos que lo migres.

Si además envías con otros servicios, como tu sistema de facturación o tu plataforma de campañas, una migración también es buen momento para [verificar tu SPF](/blog/como-verificar-spf-de-tu-dominio/) y revisar las guías de [Google Workspace](/como-configurar-dkim-dmarc-google-workspace) o [Microsoft 365](/como-configurar-dkim-dmarc-microsoft-365) para DKIM y DMARC.

## Para tu equipo técnico

En Windows, `nslookup` acepta la opción `-type=` para pedir un tipo de registro, según la documentación de Microsoft:

```
nslookup -type=MX ejemplo.cl
```

Google sugiere la herramienta [Dig de la Caja de herramientas para administradores](https://toolbox.googleapps.com/apps/dig/#MX/) para comprobar si los MX publicados en internet coinciden con los que configuraste. En el campo de nombre, escribe el dominio sin `www.`.

Revisa que cada nombre MX tenga registros A o AAAA y no sea un CNAME (RFC 5321, sección 5.1, y RFC 2181, sección 10.3). En Microsoft 365, ten presente que Exchange Online solo admite TTL de menos de 6 horas (21.600 segundos); Microsoft sugiere 3600.

Si no sabes en qué panel publicar el registro, la [guía de registros DNS](/guia-registros-dns) consulta los servidores de nombres y te indica el proveedor.

## Cómo ayuda InboxSeguro

Para el MX, InboxSeguro tiene herramientas gratuitas: el [MX Lookup](/mx-lookup) muestra dónde recibe correo tu dominio y el [chequeo de seguridad del correo](/domain-checker) revisa SPF, DKIM, DMARC y MX en una sola consulta.

Para el correo que sale con tu dominio, la plataforma InboxSeguro:

- Te muestra qué sistemas envían correo con tu dominio y te permite asignar un responsable a cada uno.
- Te guía para avanzar con DMARC de `p=none` a `quarantine` y `reject` sin cortar correos legítimos.
- Muestra el estado DNS de SPF, DKIM, DMARC, BIMI, MTA-STS y RUA.
- Detecta posibles suplantaciones de tu dominio.
- Revisa cada hora 6 listas negras y, si apareces, te guía para pedir la salida.

Para empezar, revisa tus MX gratis con el [MX Lookup](/mx-lookup).

## Fuentes

- [RFC 1035: Domain Names - Implementation and Specification](https://www.rfc-editor.org/rfc/rfc1035), sección 3.3.9.
- [RFC 5321: Simple Mail Transfer Protocol](https://www.rfc-editor.org/rfc/rfc5321), sección 5.1.
- [RFC 2181: Clarifications to the DNS Specification](https://www.rfc-editor.org/rfc/rfc2181), sección 10.3.
- [RFC 7505: A "Null MX" No Service Resource Record for Domains That Accept No Mail](https://www.rfc-editor.org/rfc/rfc7505), secciones 1, 3, 4.1 y 4.2.
- [Google Workspace: Configura los registros MX para Google Workspace](https://knowledge.workspace.google.com/admin/domains/set-up-mx-records-for-google-workspace?hl=es-419).
- [Google Workspace: Evita problemas cuando cambies los registros MX](https://knowledge.workspace.google.com/admin/domains/avoid-issues-when-changing-mx-records?hl=es-419).
- [Microsoft Learn: Agregar registros DNS para conectar el dominio](https://learn.microsoft.com/es-es/microsoft-365/admin/get-help-with-domains/create-dns-records-at-any-dns-hosting-provider).
- [Microsoft Learn: nslookup](https://learn.microsoft.com/es-es/windows-server/administration/windows-commands/nslookup).
