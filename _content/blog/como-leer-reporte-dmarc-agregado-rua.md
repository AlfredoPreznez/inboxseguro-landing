---
title: "Cómo leer un reporte DMARC agregado (RUA)"
slug: como-leer-reporte-dmarc-agregado-rua
description: "Cómo leer un reporte DMARC agregado (RUA) campo por campo: qué significa cada parte del XML y cómo distinguir un servicio mal alineado de una suplantación."
excerpt: "Llegan reportes DMARC en XML y nadie los abre. Qué significa cada campo y cómo saber si un fallo es un servicio mal configurado o una suplantación."
category: DMARC
date: 2026-12-21
updated: 2026-12-21
tags: [dmarc, rua, reportes-dmarc, xml, alineacion, suplantacion, empresas]
keyword_objetivo: dmarc rua
featured: false
resumen: "Un reporte DMARC agregado (RUA) es un archivo XML que los receptores envían a la dirección indicada en la etiqueta rua, normalmente una vez al día y comprimido. Para leerlo, compara dos bloques: auth_results muestra si SPF y DKIM pasaron, y policy_evaluated muestra si además estaban alineados con el dominio del From. Un servicio legítimo suele pasar SPF o DKIM pero fallar la alineación; una IP desconocida con volumen alto donde todo falla puede ser una suplantación."
faq:
  - q: "¿Cada cuánto llegan los reportes DMARC?"
    a: "Según Microsoft, los correos con el reporte agregado se envían típicamente una vez al día y contienen los resultados del día anterior. La RFC 9990 indica que, por lo general, el período del reporte abarca un solo día UTC. La RFC 9989 recomienda que los receptores envíen reportes al menos una vez cada 24 horas, pero aclara que algunos optan por no enviarlos, así que no todos lo hacen."
  - q: "¿Por qué SPF aparece como pass y DMARC falla?"
    a: "Porque SPF puede pasar con un dominio distinto del que aparece en el From. Microsoft explica que, si auth_results muestra SPF pass y policy_evaluated muestra SPF fail, SPF pasó pero los dominios no se alinean. DMARC solo pasa si SPF o DKIM pasan con un dominio alineado con el del From."
  - q: "¿Necesito p=reject para recibir reportes?"
    a: "No. Según la RFC 9989, los reportes dependen de la etiqueta rua: si no está, los receptores no deben generarlos. La etiqueta rua no depende de la política, y la RFC 9989 describe el modo de monitoreo como p=none mientras el dueño del dominio recibe reportes agregados. Con p=none recibes reportes sin pedir a los receptores que cambien el trato de tus correos."
audio_alias:
  "rua": "erre u a"
  "RUA": "erre u a"
  "XML": "equis eme ele"
  "source_ip": "sors ip"
  "policy_evaluated": "pólisi eváluited"
  "auth_results": "oz risólts"
  "report_metadata": "ripórt metadata"
  "policy_published": "pólisi páblishd"
  "org_name": "org neim"
  "date_range": "deit réinch"
  "header_from": "jéder from"
  "envelope_from": "énvelop from"
  "disposition": "disposición"
  "reason": "ríson"
  "From": "from"
  "MAIL FROM": "meil from"
  "p=none": "pe igual none"
  "p=quarantine": "pe igual quarantine"
  "p=reject": "pe igual reject"
  "v=DMARC1": "ve igual di marc uno"
  "GZIP": "yi zip"
  ".gz": "punto yi zeta"
  ".xml.gz": "punto equis eme ele punto yi zeta"
  "ejemplo.cl": "ejemplo punto ce ele"
  "example.com": "ejemplo punto com"
  "_report._dmarc": "guion bajo ripórt punto guion bajo di marc"
draft: false
---

Desde que activaste DMARC, llega a una casilla un correo con un adjunto de nombre extraño y extensión `.xml.gz`, y nadie lo abre. Ese archivo guarda algo útil: qué servidores envían correos con tu dominio y cuáles pasan o fallan DMARC.

Esta guía explica **cómo leer un reporte DMARC agregado (RUA)** campo por campo, con un ejemplo en XML, y la diferencia entre "SPF pasó" y "SPF pasó alineado", clave para distinguir un servicio legítimo mal configurado de una posible suplantación. Si todavía no sabes qué hace cada política, empieza por [DMARC p=none: qué significa y cuánto dejarlo](/blog/dmarc-p-none-cuanto-tiempo/).

> **¿Tienes prisa?** Revisa si tu registro DMARC existe y qué política tiene con el [verificador DMARC](/dmarc-checker), un diagnóstico gratis.

## Qué es un reporte agregado DMARC y cómo llega

Un **reporte agregado DMARC** es un resumen periódico de los resultados de DMARC de los correos que usan tu dominio. Lo envían los **receptores** (los servidores que reciben esos correos) a la dirección de la etiqueta [`rua`](/glosario/rua/) de tu registro DMARC:

~~~
_dmarc.ejemplo.cl  TXT  "v=DMARC1; p=none; rua=mailto:reportes@ejemplo.cl"
~~~

Según la RFC 9989, el estándar actual de DMARC, si la etiqueta `rua` no está, los receptores no deben generar reportes agregados para el dominio.

Sobre el formato y la frecuencia:

- **Es un archivo XML**, un texto organizado en etiquetas como `<org_name>`. Según la RFC 9990, que define estos reportes, va como adjunto del correo (sección 3.5.2).
- **Suele estar comprimido.** La RFC 9990 dice que el XML debería comprimirse con GZIP; si está comprimido, el tipo es `application/gzip`, y si no, `text/xml`. Microsoft indica que el adjunto probablemente está comprimido en GZIP.
- **El nombre del archivo** sigue el patrón receptor, dominio, inicio y fin del período, separados por signos `!`. Por ejemplo, `mail.receiver.example!example.com!1013662812!1013749130.xml.gz`, como muestra la RFC 9990 (sección 3.5.2).
- **Llega más o menos a diario.** Microsoft dice que estos correos se envían típicamente una vez al día, con los resultados del día anterior. La RFC 9989 recomienda a los receptores enviarlos al menos una vez cada 24 horas, aunque algunos optan por no hacerlo (sección 5.3.8).

Google recomienda revisar los informes de DMARC a diario mientras la política está en `none`, para identificar problemas con tus correos salientes o tus remitentes.

## Cómo abrir el reporte

1. Descarga el archivo adjunto del correo.
2. Si termina en `.gz`, descomprímelo con el descompresor de tu sistema. Obtendrás un archivo `.xml`.
3. Abre el XML con un editor de texto. Verás las etiquetas, una dentro de otra.

Microsoft advierte que la información del reporte agregado puede ser mucha y difícil de analizar, y sugiere usar automatización o un servicio externo. Para empezar, basta con entender estos campos.

## Las partes del reporte, campo por campo

Este ejemplo se basa en el Apéndice B de la RFC 9990 y en el ejemplo de Microsoft, con dominios de ejemplo e IP de documentación:

~~~xml
<?xml version="1.0" encoding="UTF-8"?>
<feedback>
  <report_metadata>
    <org_name>mail.receiver.example</org_name>
    <report_id>ejemplo-0001</report_id>
    <date_range>
      <begin>1796774400</begin>
      <end>1796860799</end>
    </date_range>
  </report_metadata>
  <policy_published>
    <domain>ejemplo.cl</domain>
    <p>none</p>
    <sp>none</sp>
  </policy_published>
  <record>
    <row>
      <source_ip>192.0.2.10</source_ip>
      <count>120</count>
      <policy_evaluated>
        <disposition>none</disposition>
        <dkim>pass</dkim>
        <spf>fail</spf>
      </policy_evaluated>
    </row>
    <identifiers>
      <header_from>ejemplo.cl</header_from>
      <envelope_from>rebotes.example.com</envelope_from>
    </identifiers>
    <auth_results>
      <dkim>
        <domain>ejemplo.cl</domain>
        <result>pass</result>
        <selector>s1</selector>
      </dkim>
      <spf>
        <domain>rebotes.example.com</domain>
        <result>pass</result>
      </spf>
    </auth_results>
  </record>
</feedback>
~~~

### report_metadata: quién envía el reporte y de qué período

- `org_name`: el nombre de la organización que envía el reporte, es decir, el receptor (RFC 9990, sección 3.1.1.3).
- `report_id`: un identificador único del reporte.
- `date_range`: el período que cubre, con `begin` y `end` en segundos desde el 1 de enero de 1970, en UTC (sección 3.1.1.4). En el ejemplo, corresponde a un día completo. La RFC indica que, por lo general, el período abarca un solo día UTC.

### policy_published: la política DMARC que vio el receptor

- `domain`: el dominio al que se aplica la política, aquí `ejemplo.cl`.
- `p`: la política del dominio, aquí `none`.
- `sp`: la política para los subdominios (sección 3.1.1.5).

### record: una fila por origen y resultado

Cada `record` agrupa los correos de una IP con el mismo resultado. Tiene tres partes:

- **`row`**: `source_ip` es la IP que envió los correos y `count` es la cantidad de mensajes (sección 3.1.1.8). Dentro, `policy_evaluated` trae `disposition` (qué hizo el receptor) y el resultado de alineación de DKIM y SPF.
- **`identifiers`**: `header_from` es el dominio del remitente visible (el `From`) y `envelope_from` es el dominio del remitente del sobre, el que revisa SPF (sección 3.1.1.10).
- **`auth_results`**: los resultados de DKIM y SPF sin considerar DMARC (sección 3.1.1.11). En DKIM aparecen `domain` (el dominio que firmó), `selector` y `result`; en SPF, `domain` y `result`.

## La diferencia clave: pasar no es lo mismo que estar alineado

Dos bloques parecen repetir lo mismo, pero no lo hacen:

- **`auth_results`** muestra si SPF y DKIM **pasaron**. Un SPF `pass` solo dice que la IP estaba autorizada por el dominio que revisó SPF.
- **`policy_evaluated`** muestra si SPF y DKIM además estaban **alineados**, es decir, si el dominio que validaron coincide con el dominio del `From`.

Esa coincidencia se llama **alineación**; más detalle en el [glosario de alineación DMARC](/glosario/alineacion-dmarc/). Según la RFC 9989, un mensaje pasa DMARC si al menos uno de los identificadores autenticados (SPF o DKIM) está alineado con el dominio del `From`, y falla si ninguno lo está (sección 5.3.5).

Microsoft lo resume así: la idea más importante de los reportes agregados es identificar la brecha entre "authentication pass" (la autenticación pasó) y "alignment pass" (la alineación pasó). Su ejemplo es este:

> `auth_results` SPF `pass` + `policy_evaluated` SPF `fail` = SPF pasó, pero los dominios no se alinean.

Es justo lo que ocurre en el XML de ejemplo:

- En `auth_results`, SPF dice `pass`, pero con el dominio `rebotes.example.com`.
- En `identifiers`, el `header_from` es `ejemplo.cl`.
- Como `rebotes.example.com` no coincide con `ejemplo.cl`, en `policy_evaluated` SPF dice `fail`.
- En cambio, DKIM dice `pass` en ambos bloques, porque firmó `ejemplo.cl`. Como basta una alineación, estos correos **pasan DMARC**.

Para ver estos mismos resultados en un correo concreto, revisa [cómo leer los encabezados de un correo](/blog/como-leer-encabezados-de-un-correo/).

## disposition: qué hizo el receptor

`disposition` indica qué hizo el receptor con esos mensajes. El esquema de la RFC 9990 (Apéndice A) define cuatro valores:

| Valor | Qué significa según la RFC 9990 |
|---|---|
| `none` | No se tomó ninguna acción |
| `pass` | No se tomó ninguna acción; el mensaje pasó DMARC con una política de aplicación |
| `quarantine` | Falló DMARC y el mensaje se marcó para cuarentena |
| `reject` | Falló DMARC y se marcó para rechazo |

Microsoft también lo describe como la acción del receptor, pero solo lista `none`, `quarantine` y `reject`.

Con `p=none`, el dueño del dominio no expresa preferencia sobre qué hacer con los mensajes que fallan DMARC, según la RFC 9989 (sección 3.2.12). Por eso, con `p=none`, lo esperable es ver `disposition` en `none` aunque los correos fallen.

## Patrones comunes y qué hacer

Microsoft resume en una tabla los patrones frecuentes y qué hacer en cada caso:

| Lo que ves en el reporte | Qué significa según Microsoft | Qué hacer |
|---|---|---|
| IP conocida, SPF pasa, pero SPF no alineado | Servicio legítimo con un dominio equivocado en el remitente del sobre | Configurar el servicio para usar tu dominio en el remitente del sobre, o firmar DKIM con tu dominio |
| IP conocida, DKIM pasa, pero DKIM no alineado | El servicio firma DKIM con su propio dominio | Configurar DKIM personalizado en el servicio con tu dominio |
| IP desconocida, volumen alto, todo falla | Posible campaña de suplantación o phishing | Según Microsoft, no hace falta actuar: tu política DMARC protege a los destinatarios |
| Correo reenviado (IP de listas de correo), todo falla | El reenvío rompe SPF; si se modifica el cuerpo, también falla DKIM | Es normal en correo reenviado; Microsoft menciona usar ARC o aceptar algunos fallos |

Así, un servicio legítimo mal configurado suele pasar SPF o DKIM sin alinear, mientras que una IP desconocida con volumen alto y todo en fallo apunta a una posible suplantación. Antes de concluir, pregunta dentro de tu empresa, por si es una herramienta contratada sin avisar. Otras señales en [cómo saber si suplantan tu dominio](/blog/como-saber-si-suplantan-tu-dominio/).

Ojo: lo que dice Microsoft para la suplantación supone una política que protege; con `p=none`, el receptor no aplica ninguna preferencia tuya.

> **Advertencia:** no endurezcas tu política DMARC solo porque ves fallos en el reporte. Si esos fallos vienen de un servicio legítimo mal alineado o de correo reenviado, pasar a `p=quarantine` o `p=reject` puede mandar a spam o impedir que lleguen correos de tu propia empresa. Primero corrige lo legítimo y avanza de forma gradual.

Si en `policy_evaluated` aparece `reason`, la RFC 9990 explica que indica por qué la acción aplicada no coincide con la política publicada, por ejemplo, una excepción local del receptor (sección 3.1.1.9). Sus valores posibles son `local_policy`, `mailing_list`, `trusted_forwarder`, `policy_test_mode` y `other` (sección 3.1.6 y Apéndice A).

Para decidir qué hacer con cada sistema que aparece, sigue [cómo usar la lista de remitentes](/blog/quien-esta-enviando-correos-con-mi-dominio/).

## Si no llegan reportes

Si configuraste DMARC y no recibes nada, revisa dos cosas:

1. **Que el registro DMARC tenga `rua`.** Sin esa etiqueta, según la RFC 9989, los receptores no deben generar reportes.
2. **Que el buzón pueda recibirlos.** Si la dirección de `rua` está en otro dominio, ese dominio debe autorizar la recepción. La RFC 9990 (sección 4) pide al receptor consultar un registro TXT con la forma `<tu-dominio>._report._dmarc.<dominio-del-buzón>`.

Por ejemplo, si `ejemplo.cl` pide enviar los reportes a `reportes@example.com`, el receptor consulta:

~~~
ejemplo.cl._report._dmarc.example.com  TXT  "v=DMARC1"
~~~

Según la RFC 9990, basta un TXT con `v=DMARC1` para confirmar la relación; si no se confirma, el receptor debe ignorar esa dirección. Microsoft agrega que, sin ese registro, los receptores no entregan los reportes a la dirección externa, y que otra causa posible es un buzón de `rua` inaccesible.

## Cómo ayuda InboxSeguro

Como dice Microsoft, la información de los reportes agregados puede ser mucha y difícil de analizar. InboxSeguro te ayuda con lo que viene después:

- Te muestra qué sistemas envían correo con tu dominio y te permite asignar un responsable a cada uno.
- Detecta posibles suplantaciones de tu dominio.
- Te guía para avanzar con DMARC de `p=none` a `p=quarantine` y `p=reject` sin cortar correos legítimos.
- Muestra el estado DNS de SPF, DKIM, DMARC, BIMI, MTA-STS y RUA.

Como primer paso, revisa tu registro con el [verificador DMARC](/dmarc-checker), un diagnóstico gratis que comprueba el registro DMARC de tu dominio. Para la visión general, lee [qué es DMARC y cómo activarlo](/blog/que-es-dmarc-como-activarlo/).

## Fuentes

- [RFC 9990: DMARC Aggregate Reporting](https://www.rfc-editor.org/rfc/rfc9990.html), secciones 3.1, 3.1.1.3 a 3.1.1.13, 3.1.6, 3.5.2 y 4, y Apéndices A y B. Reemplaza, junto con la RFC 9989 y la RFC 9991, a la RFC 7489.
- [RFC 9989: DMARC](https://www.rfc-editor.org/rfc/rfc9989.html), secciones 3.2.12, 4.7 (etiqueta `rua`), 5.3.5 y 5.3.8.
- [Microsoft Learn: Set up DMARC to validate the From address domain for cloud senders](https://learn.microsoft.com/en-us/defender-office-365/email-authentication-dmarc-configure), secciones "DMARC reports", "DMARC report interpretation", "Common aggregate report patterns and fixes", "Cross-domain reporting" y "DMARC troubleshooting quick-reference".
- [Google Workspace: Implementación recomendada de DMARC](https://support.google.com/a/answer/10032473?hl=es).
