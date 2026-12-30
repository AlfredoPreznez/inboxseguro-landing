---
title: "Registro PTR y DNS inverso: guía para correo"
slug: registro-ptr-dns-inverso-correo
description: "Qué es un registro PTR, cómo comprobar el DNS inverso de tu IP de envío en ambos sentidos y por qué Google lo pide a quien envía correo."
excerpt: "El registro PTR asocia la IP que envía tus correos con un nombre de servidor. Qué es, cómo comprobarlo en los dos sentidos y qué dicen Google y Microsoft."
category: Entregabilidad
date: 2026-12-24
updated: 2026-12-24
tags: [registro-ptr, dns-inverso, ptr, ipv6, entregabilidad, empresas]
keyword_objetivo: registro ptr
featured: false
resumen: "Un registro PTR asocia una dirección IP con un nombre de host y forma parte del DNS inverso. Para comprobarlo, la IP pública del servidor que envía debe tener un PTR que se resuelva en un nombre de host, y ese nombre debe tener un registro A (IPv4) o AAAA (IPv6) que vuelva a la misma IP. Google pide a todos los remitentes registros DNS válidos en ambas direcciones, y Microsoft explica que algunos servidores pueden rechazar el mensaje o marcarlo como spam si no encuentran un PTR válido."
faq:
  - q: "¿Qué es un registro PTR?"
    a: "Es un registro DNS que asocia una dirección IP con un nombre de host. Según la RFC 1035, es un puntero a un nombre de dominio. Google llama registros PTR a los registros DNS inversos, y la consulta que los busca se arma invirtiendo la IP y agregando in-addr.arpa."
  - q: "¿Cómo sé si el DNS inverso de mi IP de envío está bien?"
    a: "Compruébalo en los dos sentidos. Según Google, la IP pública del servidor que envía debe tener un PTR que se resuelva en un nombre de host, y ese nombre debe tener un registro A (IPv4) o AAAA (IPv6) que se resuelva en la misma IP pública. Google indica usar la herramienta Dig de la Caja de herramientas de Google Admin para buscar un registro PTR."
  - q: "¿Un PTR faltante hace que el correo se rechace o vaya a spam?"
    a: "Puede pasar. Microsoft explica que algunos servidores de correo revisan el registro inverso como control antispam básico y pueden rechazar los mensajes o marcarlos como spam si no encuentran un PTR válido para el servidor que envía. Además, Google incluye los registros DNS válidos en ambas direcciones entre los requisitos para todos los remitentes que envían correos a cuentas de Gmail."
audio_alias:
  "PTR": "pe te erre"
  "DNS": "de ene ese"
  "IPv4": "i pe versión cuatro"
  "IPv6": "i pe versión seis"
  "HELO": "jelo"
  "EHLO": "ielo"
  "SMTP": "ese eme te pe"
  "ISP": "i ese pe"
  "in-addr.arpa": "in ader punto arpa"
  "A.B.C.D": "a punto be punto ce punto de"
  "D.C.B.A.in-addr.arpa": "de punto ce punto be punto a punto in ader punto arpa"
  "192.0.2.10": "ciento noventa y dos punto cero punto dos punto diez"
  "10.2.0.192.in-addr.arpa": "diez punto dos punto cero punto ciento noventa y dos punto in ader punto arpa"
  "correo.ejemplo.cl": "correo punto ejemplo punto ce ele"
  "ejemplo.cl": "ejemplo punto ce ele"
  "example.com": "ejemplo punto com"
  "550 5.7.1": "quinientos cincuenta, cinco punto siete punto uno"
  "A/AAAA": "a o cuádruple a"
  "AAAA": "cuádruple a"
draft: false
---

Un correo de tu empresa rebota con el código `550 5.7.1`, y lo primero que piensas es en una lista negra. A veces la causa es otra: el **registro PTR** de la IP desde la que sale tu correo, es decir, su DNS inverso.

Esta guía explica qué es un registro PTR, cómo comprobar el DNS inverso de tu IP de envío en los dos sentidos y qué piden Google y Microsoft. Si el rebote sí apunta a una lista negra, revisa [cómo saber si tu IP está en una lista negra](/blog/como-saber-si-mi-ip-esta-en-lista-negra/).

## Qué es un registro PTR y qué es el DNS inverso

El **DNS** traduce nombres de dominio a direcciones IP: preguntas por `correo.ejemplo.cl` y obtienes, por ejemplo, `192.0.2.10`. El **DNS inverso** hace el camino contrario, y el registro que guarda esa respuesta es el **registro PTR**. Según la [RFC 1035](https://www.rfc-editor.org/rfc/rfc1035.html), el PTR es un puntero a un nombre de dominio (sección 3.3.12). En la práctica, asocia una IP con un nombre de host, es decir, el nombre de un servidor.

Para buscar un PTR no se consulta el nombre del dominio, sino un nombre armado con la propia IP. Microsoft lo describe así: las zonas inversas tienen el formato de la IP invertida más `in-addr.arpa`. Por ejemplo, si la IP es A.B.C.D, la consulta es D.C.B.A.in-addr.arpa.

Con una IP de documentación:

~~~
IP:      192.0.2.10
Consulta inversa: 10.2.0.192.in-addr.arpa
~~~

Microsoft también indica que, por lo general, las zonas inversas las mantiene tu proveedor de internet (ISP). Por eso, para cambiar el PTR de una IP hay que acudir a quien la administra, a diferencia de registros de tu dominio como [el registro MX](/blog/que-es-un-registro-mx/).

## Por qué importa al enviar correo

Google incluye este punto en sus [directrices para remitentes de correos](https://support.google.com/a/answer/81126?hl=es), dentro de los requisitos para todos los remitentes que envían correos a cuentas de Gmail desde el 1 de febrero de 2024:

> Asegúrate de que los dominios o las IPs de envío tengan registros DNS válidos en ambas direcciones (tanto directos como inversos, también denominados "registros PTR").

Google explica que seguir estas directrices ayuda a que los correos lleguen a Gmail y a evitar que los limite, los bloquee o los marque como spam.

Microsoft, en su documentación del [analizador de conectividad](https://learn.microsoft.com/en-us/connectivity-analyzer/ip-address-does-not-have-ptr-record-dns), agrega el punto de vista de otros destinatarios: algunos servidores de correo revisan el registro inverso como un control antispam básico. Si no encuentran un PTR válido para el servidor que envía, pueden rechazar los mensajes de tu dominio o marcarlos como spam.

En resumen, un PTR faltante o que no coincide puede traducirse en correos que rebotan o que terminan en la carpeta de spam. Otras causas de ese problema están en [por qué tus correos llegan a spam](/blog/mis-correos-llegan-a-spam/).

## La comprobación en los dos sentidos

Un PTR tiene que coincidir en ambos sentidos. Google lo explica así:

1. **De la IP al nombre (DNS inverso).** La IP pública del servidor SMTP que envía debe tener un PTR que se resuelva en un nombre de host.
2. **Del nombre a la IP (DNS directo).** Ese mismo nombre de host debe tener un registro A (para IPv4) o AAAA (para IPv6) que se resuelva en la misma IP pública que usa el servidor de envío.

Google lo resume como algo importante: la IP de envío debe coincidir con la IP del nombre de host indicado en el registro PTR.

Un ejemplo con dominios e IP de documentación:

~~~
192.0.2.10            PTR   correo.ejemplo.cl
correo.ejemplo.cl     A     192.0.2.10
~~~

Si el PTR de `192.0.2.10` apunta a `correo.ejemplo.cl`, pero `correo.ejemplo.cl` se resuelve en otra IP, la comprobación no cierra. Lo mismo pasa si la IP no tiene PTR.

Para buscar un registro PTR, Google indica usar la herramienta **Dig** de la Caja de herramientas de Google Admin. Google también recomienda configurar registros DNS inversos válidos de las IP de tu servidor de envío que dirijan a tu dominio.

Si necesitas identificar la IP desde la que salió un correo concreto, revisa [cómo leer los encabezados de un correo](/blog/como-leer-encabezados-de-un-correo/).

## Si envías con un proveedor de correo

Si tu empresa envía con un proveedor de correo, es posible que no administres la IP desde la que salen tus mensajes. En ese caso, el PTR de esa IP depende de quien la controla. Como las zonas inversas las suele mantener quien administra la IP, lo razonable es pedirle a quien controla la IP de envío que confirme su PTR.

Un caso documentado muestra por qué conviene leer bien los rebotes. Microsoft explica que algunos servidores destinatarios exigen que el nombre del servidor incluido en el **HELO** del mensaje, el saludo con el que el servidor de envío se identifica ante el servidor destinatario, tenga un registro PTR correspondiente. Si no se cumple, pueden rechazar el correo con un error que suele decir que el nombre de host del servidor de origen no coincide con su IP.

Microsoft documenta que [Microsoft 365](https://learn.microsoft.com/en-us/troubleshoot/exchange/antispam-and-protection/cannot-send-emails-to-external-recipients) usa varias direcciones IP para enviar correo y que, por limitaciones del DNS, no todas pueden asociarse mediante el PTR al nombre de servidor que aparece en el HELO. También explica que sus IP de envío tienen DNS inverso confirmado en sentido directo: cada una tiene un registro inverso y uno directo con información coincidente.

Microsoft aclara que usar varias IP para enviar es algo estándar en la mayoría de los sistemas de correo grandes y es así por diseño. Si un destinatario rechaza por este motivo, Microsoft indica contactar al administrador del sistema del destinatario. No es, entonces, un fallo de la empresa que envía.

## IPv6: cuando el PTR no usa IPv6

**IPv6** es el formato de direcciones más nuevo. Google explica que los errores de autorización de IPv6 pueden indicar que el registro PTR del servidor de envío no utiliza IPv6. Si usas un proveedor de servicios de correo, Google indica asegurarte de que use un registro PTR de IPv6.

Este es el ejemplo de error de autorización de IPv6 que muestra Google:

~~~
550, "5.7.1": el mensaje no cumple las directrices de envío de IPv6 relativas a registros PTR y a autenticación.
~~~

Ojo con el código: Google también documenta `550, "5.7.1"` para mensajes rechazados porque la IP del servidor de envío está en una lista de IP suspendidas, algo que puede pasar si envías desde una IP compartida con mala reputación. Por eso, antes de concluir nada, lee el texto completo del rebote, no solo el código. Si el texto habla de una lista de IP suspendidas, sigue [cómo saber si tu dominio está en una lista negra](/blog/como-saber-si-mi-dominio-esta-en-lista-negra/).

## IP compartida: un tema aparte del PTR

Una **IP compartida** es una dirección IP que usan varios remitentes de correo. Google explica que la actividad de los remitentes que usan una IP compartida afecta la reputación de todos los remitentes de esa IP, y que una reputación negativa puede afectar el porcentaje de entrega.

Si envías desde una IP compartida, Google recomienda asegurarte de que no figure en ninguna lista de direcciones IP bloqueadas de internet, porque es más probable que los mensajes enviados desde IP incluidas en una lista de bloqueadas se marquen como spam.

Es una revisión distinta de la del PTR. Para las listas de bloqueo, usa el [verificador de listas negras](/verificar-lista-negra) y, si quieres entender cómo funcionan esas listas, lee [qué es una RBL o lista negra DNS](/blog/que-es-una-rbl-lista-negra-dns/). Sobre la valoración que hacen los receptores de tus envíos, revisa [la reputación de dominio de correo](/blog/reputacion-de-dominio-de-correo/).

## Cómo ayuda InboxSeguro

El registro PTR es solo una pieza de la entrega de tus correos. InboxSeguro te ayuda con la parte que depende de tu dominio:

- Te muestra qué sistemas envían correo con tu dominio y te permite asignar un responsable a cada uno.
- Te guía para avanzar con DMARC de forma gradual, de `p=none` a `quarantine` y `reject`, sin cortar correos legítimos.
- Monitorea 6 listas negras cada hora.
- Muestra el estado DNS de SPF, DKIM, DMARC, BIMI, MTA-STS y RUA.
- Detecta posibles suplantaciones de tu dominio.

Para revisar el PTR, usa la comprobación en los dos sentidos de esta guía, con la herramienta Dig que recomienda Google, o consulta a quien administra la IP de envío.

## Fuentes

- [RFC 1035: Domain names - implementation and specification](https://www.rfc-editor.org/rfc/rfc1035.html), sección 3.3.12 (PTR).
- [Google: Directrices para remitentes de correos](https://support.google.com/a/answer/81126?hl=es), secciones "Requisitos para todos los remitentes", "Direcciones IP", "Direcciones IP compartidas", "Solucionar los motivos por los que se rechaza el correo" y "Corregir errores de autorización de IPv6".
- [Microsoft Learn: IP Address does not have a PTR record in DNS](https://learn.microsoft.com/en-us/connectivity-analyzer/ip-address-does-not-have-ptr-record-dns).
- [Microsoft Learn: Recipient rejects mail from Microsoft 365 and host name does not match IP address error](https://learn.microsoft.com/en-us/troubleshoot/exchange/antispam-and-protection/cannot-send-emails-to-external-recipients).
