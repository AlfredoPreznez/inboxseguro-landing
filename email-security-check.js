/* Interpreta respuestas DNS públicas para Email Security Check.
   No inventa actividad de envío ni autorización a partir del MX. */
(function (root, factory) {
    var api = factory();
    if (typeof module === 'object' && module.exports) module.exports = api;
    if (root) root.InboxSeguroEmailSecurity = api;
})(typeof window !== 'undefined' ? window : null, function () {
    var MX_PROVIDERS = [
        { name: 'Google Workspace', pattern: /(^|\.)google\.com$|(^|\.)googlemail\.com$/ },
        { name: 'Microsoft 365', pattern: /(^|\.)protection\.outlook\.com$/ },
        { name: 'Zoho Mail', pattern: /(^|\.)zoho\.com$|(^|\.)zoho\.eu$|(^|\.)zoho\.in$/ }
    ];

    var INBOXSEGURO_RUA_MAILBOX = 'reportes@inboxseguro.com';

    // Sufijos públicos de más de una etiqueta, para estimar el dominio organizacional
    // sin incluir una PSL completa. RFC 9989 usa un recorrido DNS; esta lista cubre
    // los casos habituales en LATAM y ccTLD con segundo nivel.
    var MULTI_PART_PUBLIC_SUFFIXES = {
        'ac.uk': true, 'co.uk': true, 'gov.uk': true, 'ltd.uk': true, 'me.uk': true, 'org.uk': true,
        'com.au': true, 'edu.au': true, 'gov.au': true, 'net.au': true, 'org.au': true,
        'ac.nz': true, 'co.nz': true, 'govt.nz': true, 'net.nz': true, 'org.nz': true,
        'ac.jp': true, 'co.jp': true, 'go.jp': true, 'ne.jp': true, 'or.jp': true,
        'ac.za': true, 'co.za': true, 'gov.za': true, 'org.za': true, 'web.za': true,
        'com.br': true, 'adv.br': true, 'edu.br': true, 'gov.br': true, 'net.br': true, 'org.br': true,
        'com.mx': true, 'edu.mx': true, 'gob.mx': true, 'net.mx': true, 'org.mx': true,
        'com.ar': true, 'edu.ar': true, 'gob.ar': true, 'gov.ar': true, 'net.ar': true, 'org.ar': true,
        'com.co': true, 'edu.co': true, 'gov.co': true, 'net.co': true, 'nom.co': true, 'org.co': true,
        'com.pe': true, 'edu.pe': true, 'gob.pe': true, 'net.pe': true, 'org.pe': true,
        'co.cl': true, 'gob.cl': true, 'gov.cl': true, 'org.cl': true,
        'com.ec': true, 'edu.ec': true, 'gob.ec': true, 'gov.ec': true, 'net.ec': true, 'org.ec': true,
        'com.uy': true, 'edu.uy': true, 'gub.uy': true, 'net.uy': true, 'org.uy': true,
        'com.py': true, 'edu.py': true, 'gov.py': true, 'net.py': true, 'org.py': true,
        'com.bo': true, 'edu.bo': true, 'gob.bo': true, 'net.bo': true, 'org.bo': true,
        'co.ve': true, 'com.ve': true, 'edu.ve': true, 'gob.ve': true, 'net.ve': true, 'org.ve': true,
        'com.pa': true, 'gob.pa': true, 'net.pa': true, 'org.pa': true,
        'com.do': true, 'edu.do': true, 'gob.do': true, 'net.do': true, 'org.do': true,
        'com.gt': true, 'gob.gt': true, 'net.gt': true, 'org.gt': true,
        'com.sv': true, 'gob.sv': true, 'org.sv': true,
        'com.hn': true, 'gob.hn': true, 'org.hn': true,
        'com.ni': true, 'gob.ni': true, 'org.ni': true,
        'co.cr': true, 'com.cr': true, 'ed.cr': true, 'fi.cr': true, 'go.cr': true, 'or.cr': true,
        'com.sg': true, 'edu.sg': true, 'gov.sg': true, 'net.sg': true, 'org.sg': true,
        'com.hk': true, 'edu.hk': true, 'gov.hk': true, 'net.hk': true, 'org.hk': true,
        'com.tw': true, 'edu.tw': true, 'gov.tw': true, 'net.tw': true, 'org.tw': true,
        'com.tr': true, 'edu.tr': true, 'gov.tr': true, 'net.tr': true, 'org.tr': true,
        'com.cn': true, 'edu.cn': true, 'gov.cn': true, 'net.cn': true, 'org.cn': true,
        'co.in': true, 'ac.in': true, 'edu.in': true, 'gov.in': true, 'net.in': true, 'org.in': true,
        'com.pt': true, 'edu.pt': true, 'gov.pt': true, 'org.pt': true
    };

    var MAILTO_ADDRESS_RE = /^[^\s@<>]+@[^\s@<>]+\.[^\s@<>]+$/;
    var DNS_LABEL_RE = /^[a-z0-9](?:[a-z0-9-]{0,61}[a-z0-9])?$/i;

    function state(status, text) {
        var labels = {
            ok: 'Correcto',
            attention: 'Requiere atención',
            missing: 'No detectado',
            unknown: 'No verificable'
        };
        return { status: status, label: labels[status], text: text };
    }

    function dnsQuerySucceeded(data) {
        return !!(data && (data.Status === 0 || data.Status === 3));
    }

    function analyzeSpfFromTxt(records, queryOk) {
        if (!queryOk) {
            return state('unknown', 'No pudimos consultar el TXT del dominio, así que no afirmamos si hay SPF.');
        }
        var spf = (records || []).filter(function (record) {
            return String(record || '').toLowerCase().indexOf('v=spf1') === 0;
        });
        if (!spf.length) {
            return state('missing', 'No hay un registro SPF. El dominio no publica qué servidores están autorizados para enviar.');
        }
        if (spf.length > 1) {
            return state('attention', 'Hay más de un registro SPF. Conviene dejar uno solo, porque varios pueden hacer fallar la comprobación.');
        }
        var record = spf[0];
        if (/\+all\b/i.test(record)) {
            return state('attention', 'El SPF termina en +all y autoriza a cualquier servidor. Registro: ' + record);
        }
        if (/(?:~all|-all)\b/i.test(record)) {
            return state('ok', 'Hay un SPF que cierra con ~all o -all. No expandimos los include ni contamos el límite de consultas DNS. Registro: ' + record);
        }
        return state('attention', 'Hay un SPF, pero no cierra con ~all ni -all. Registro: ' + record);
    }

    function dmarcPolicy(record) {
        var match = String(record || '').match(/(?:^|;)\s*p\s*=\s*([^;\s]+)/i);
        return match ? match[1].toLowerCase() : '';
    }

    function dmarcTag(record, name) {
        var escaped = String(name || '').replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
        var match = String(record || '').match(new RegExp('(?:^|;)\\s*' + escaped + '\\s*=\\s*([^;]*)', 'i'));
        return match ? match[1].trim() : null;
    }

    function normalizeHost(host) {
        return String(host || '').trim().toLowerCase().replace(/\.$/, '');
    }

    function isDnsName(name) {
        var host = normalizeHost(name);
        if (!host || host.length > 253 || host.indexOf('..') !== -1) return false;
        var labels = host.split('.');
        if (labels.length < 1) return false;
        for (var i = 0; i < labels.length; i++) {
            if (!DNS_LABEL_RE.test(labels[i])) return false;
        }
        return true;
    }

    function organizationalDomain(host) {
        var parts = normalizeHost(host).split('.').filter(Boolean);
        if (!parts.length) return '';
        if (parts.length === 1) return parts[0];
        var last2 = parts.slice(-2).join('.');
        if (MULTI_PART_PUBLIC_SUFFIXES[last2]) {
            if (parts.length >= 3) return parts.slice(-3).join('.');
            return last2;
        }
        return last2;
    }

    function sameOrganizationalDomain(a, b) {
        var left = organizationalDomain(a);
        var right = organizationalDomain(b);
        return !!(left && right && left === right);
    }

    function isInboxSeguroReportMailbox(address) {
        return String(address || '').trim().toLowerCase() === INBOXSEGURO_RUA_MAILBOX;
    }

    function splitSizeSuffix(token) {
        var match = String(token || '').match(/^(.*)!(?=[0-9])(\d+[kmgt]?)$/i);
        if (!match) return { token: String(token || ''), size: null };
        return { token: match[1].trim(), size: match[2] };
    }

    function safeMailtoHref(address) {
        var value = String(address || '').trim();
        if (!MAILTO_ADDRESS_RE.test(value)) return '';
        return 'mailto:' + value;
    }

    function parseReportUris(raw) {
        if (raw == null) return [];
        var chunks = String(raw).split(',');
        var out = [];
        for (var i = 0; i < chunks.length; i++) {
            var original = chunks[i].trim();
            if (!original) continue;
            var sized = splitSizeSuffix(original);
            var token = sized.token;
            var dest = {
                raw: original,
                size: sized.size,
                scheme: '',
                address: '',
                host: '',
                href: '',
                display: token
            };
            var schemeMatch = token.match(/^(mailto|https|http):([\s\S]+)$/i);
            if (!schemeMatch) {
                if (MAILTO_ADDRESS_RE.test(token)) {
                    dest.scheme = 'mailto';
                    dest.address = token;
                    dest.display = token;
                    dest.host = normalizeHost(token.slice(token.lastIndexOf('@') + 1));
                    dest.href = safeMailtoHref(token);
                }
                out.push(dest);
                continue;
            }
            dest.scheme = schemeMatch[1].toLowerCase();
            if (dest.scheme === 'mailto') {
                var mailbox = schemeMatch[2].split('?')[0].trim();
                try {
                    mailbox = decodeURIComponent(mailbox);
                } catch (err) { /* leave encoded */ }
                dest.address = mailbox;
                dest.display = mailbox;
                var at = mailbox.lastIndexOf('@');
                dest.host = at >= 0 ? normalizeHost(mailbox.slice(at + 1)) : '';
                dest.href = safeMailtoHref(mailbox);
            } else {
                try {
                    var url = new URL(token);
                    dest.host = normalizeHost(url.hostname);
                    dest.display = token;
                    if (url.protocol === 'https:' || url.protocol === 'http:') {
                        dest.href = url.href;
                    }
                } catch (err) {
                    dest.display = token;
                }
            }
            out.push(dest);
        }
        return out;
    }

    function emptyReportsMeta() {
        return {
            canShowReports: false,
            hasRuaTag: false,
            hasRufTag: false,
            rua: [],
            ruf: []
        };
    }

    function attachReports(result, meta) {
        result.canShowReports = !!meta.canShowReports;
        result.hasRuaTag = !!meta.hasRuaTag;
        result.hasRufTag = !!meta.hasRufTag;
        result.rua = meta.rua || [];
        result.ruf = meta.ruf || [];
        return result;
    }

    function analyzeDmarcFromTxt(records, queryOk) {
        if (!queryOk) {
            return attachReports(
                state('unknown', 'No pudimos consultar _dmarc, así que no afirmamos si hay DMARC.'),
                emptyReportsMeta()
            );
        }
        var dmarc = (records || []).filter(function (record) {
            return String(record || '').toLowerCase().indexOf('v=dmarc1') === 0;
        });
        if (!dmarc.length) {
            return attachReports(
                state('missing', 'No hay un registro DMARC. El dominio no publica qué hacer con el correo que no autentica.'),
                emptyReportsMeta()
            );
        }
        if (dmarc.length > 1) {
            return attachReports(
                state('attention', 'Hay más de un registro DMARC. Conviene publicar uno solo.'),
                emptyReportsMeta()
            );
        }
        var ruaRaw = dmarcTag(dmarc[0], 'rua');
        var rufRaw = dmarcTag(dmarc[0], 'ruf');
        var meta = {
            canShowReports: true,
            hasRuaTag: ruaRaw != null && ruaRaw !== '',
            hasRufTag: rufRaw != null && rufRaw !== '',
            rua: parseReportUris(ruaRaw),
            ruf: parseReportUris(rufRaw)
        };
        var policy = dmarcPolicy(dmarc[0]);
        var result;
        if (policy === 'none') {
            result = state('attention', 'La política publicada es p=none. Sirve para recibir informes. No pide a los receptores que aparten o rechacen el correo no autenticado.');
        } else if (policy === 'quarantine') {
            result = state('ok', 'La política publicada es p=quarantine. Los receptores que respetan DMARC pueden apartar el correo no autenticado.');
        } else if (policy === 'reject') {
            result = state('ok', 'La política publicada es p=reject. Los receptores que respetan DMARC pueden rechazar el correo no autenticado.');
        } else {
            result = state('attention', 'Hay un registro DMARC, pero no publica una política p=none, p=quarantine o p=reject reconocible.');
        }
        return attachReports(result, meta);
    }

    function authorizationQueryName(policyDomain, destHost) {
        return normalizeHost(policyDomain) + '._report._dmarc.' + normalizeHost(destHost);
    }

    function authorizationRecordsValid(txtRecords) {
        return (txtRecords || []).some(function (record) {
            return /^v\s*=\s*DMARC1\b/i.test(String(record || '').trim());
        });
    }

    function classifyReportDestination(policyDomain, dest) {
        if (!dest) return 'unknown';
        if (dest.scheme === 'mailto' && isInboxSeguroReportMailbox(dest.address)) {
            return 'inboxseguro';
        }
        if (dest.host && sameOrganizationalDomain(policyDomain, dest.host)) {
            return 'same-org';
        }
        if (dest.host) return 'external';
        return 'unknown';
    }

    function missingRuaText() {
        return 'El registro no publica rua. Sin esa etiqueta, los receptores no tienen un destino para los informes agregados (RFC 9990).';
    }

    function destinationNote(kind, tag, auth, authName) {
        if (kind === 'inboxseguro') {
            return 'Los reportes llegan al panel de InboxSeguro, no al buzón de la empresa.';
        }
        if (kind === 'same-org') {
            return tag === 'ruf'
                ? 'El destino está en el mismo dominio organizacional. Los informes de fallo se piden a esa dirección.'
                : 'El destino está en el mismo dominio organizacional. Los informes agregados se piden a esa dirección.';
        }
        if (kind === 'external') {
            if (auth === 'authorized') {
                return 'Destino externo. Encontramos el registro de autorización ' + authName + '.';
            }
            if (auth === 'unknown') {
                return 'Destino externo. No pudimos comprobar la autorización en este momento.';
            }
            if (tag === 'ruf') {
                return 'Destino externo. No encontramos el registro de autorización ' + authName + '. Los receptores que siguen RFC 9991 (antes RFC 7489, sección 7.1) no deberían enviar informes a esta dirección.';
            }
            return 'Destino externo. No encontramos el registro de autorización ' + authName + '. Los receptores que siguen RFC 9990 (antes RFC 7489, sección 7.1) no deberían enviar informes a esta dirección.';
        }
        return 'No pudimos interpretar este destino.';
    }

    function decorateDestination(policyDomain, dest, tag, authByHost) {
        var kind = classifyReportDestination(policyDomain, dest);
        var auth = 'not-needed';
        var authName = '';
        if (kind === 'external' && dest.host) {
            authName = authorizationQueryName(policyDomain, dest.host);
            if (authByHost[dest.host]) auth = authByHost[dest.host].status;
            else auth = 'unknown';
        }
        return {
            display: dest.display,
            href: dest.href || '',
            scheme: dest.scheme,
            host: dest.host,
            size: dest.size,
            kind: kind,
            auth: auth,
            authName: authName,
            note: destinationNote(kind, tag, auth, authName)
        };
    }

    function enrichDmarcReports(policyDomain, analysis, lookupTxt) {
        var rua = analysis && analysis.rua ? analysis.rua.slice() : [];
        var ruf = analysis && analysis.ruf ? analysis.ruf.slice() : [];
        var hosts = [];
        function consider(dest) {
            if (classifyReportDestination(policyDomain, dest) !== 'external') return;
            if (!dest.host || hosts.indexOf(dest.host) !== -1) return;
            if (!isDnsName(dest.host) || !isDnsName(policyDomain)) return;
            hosts.push(dest.host);
        }
        rua.forEach(consider);
        ruf.forEach(consider);

        var lookups = hosts.map(function (host) {
            var name = authorizationQueryName(policyDomain, host);
            return Promise.resolve()
                .then(function () { return lookupTxt ? lookupTxt(name) : null; })
                .then(function (records) {
                    if (records == null) return { host: host, name: name, status: 'unknown' };
                    return {
                        host: host,
                        name: name,
                        status: authorizationRecordsValid(records) ? 'authorized' : 'missing'
                    };
                })
                .catch(function () {
                    return { host: host, name: name, status: 'unknown' };
                });
        });

        return Promise.all(lookups).then(function (rows) {
            var authByHost = {};
            rows.forEach(function (row) {
                authByHost[row.host] = { status: row.status, name: row.name };
            });
            var ruaPresent = !!(analysis && analysis.hasRuaTag && rua.length);
            return {
                rua: {
                    present: ruaPresent,
                    missing: !ruaPresent,
                    missingText: missingRuaText(),
                    destinations: rua.map(function (dest) {
                        return decorateDestination(policyDomain, dest, 'rua', authByHost);
                    })
                },
                ruf: {
                    present: !!(analysis && analysis.hasRufTag && ruf.length),
                    destinations: ruf.map(function (dest) {
                        return decorateDestination(policyDomain, dest, 'ruf', authByHost);
                    })
                }
            };
        });
    }

    function createEl(tag, className, text) {
        var node = document.createElement(tag);
        if (className) node.className = className;
        if (text != null) node.textContent = text;
        return node;
    }

    function appendDestination(list, dest) {
        var item = createEl('div');
        var href = dest && dest.href ? String(dest.href) : '';
        var linkable = /^(mailto:|https:|http:)/i.test(href);
        if (linkable) {
            var link = createEl('a', 'block font-mono text-sm text-brand-600 hover:underline break-all', dest.display);
            link.setAttribute('href', href);
            if (/^https?:/i.test(href)) {
                link.setAttribute('target', '_blank');
                link.setAttribute('rel', 'noopener noreferrer');
            }
            item.appendChild(link);
        } else {
            item.appendChild(createEl('p', 'font-mono text-sm text-slate-200 break-all', dest.display || ''));
        }
        if (dest && dest.size) {
            item.appendChild(createEl('p', 'text-xs text-slate-400', 'Límite de tamaño declarado: ' + dest.size + '.'));
        }
        item.appendChild(createEl('p', 'text-xs text-slate-400 leading-relaxed mt-1', dest && dest.note ? dest.note : ''));
        list.appendChild(item);
    }

    function renderReportDestinations(container, reports) {
        if (!container) return;
        while (container.firstChild) container.removeChild(container.firstChild);
        var canRender = reports && reports.rua && (reports.rua.present || reports.rua.missing || (reports.ruf && reports.ruf.present));
        if (!canRender) {
            container.classList.add('hidden');
            return;
        }
        if (typeof document === 'undefined' || !document.createElement) {
            container.classList.add('hidden');
            return;
        }
        container.classList.remove('hidden');

        var ruaSection = createEl('div');
        ruaSection.appendChild(createEl('p', 'text-white font-bold text-sm mb-1', 'Informes agregados (rua)'));
        if (reports.rua.missing) {
            ruaSection.appendChild(createEl('p', 'text-xs text-slate-400 leading-relaxed', reports.rua.missingText));
        }
        if (reports.rua.destinations && reports.rua.destinations.length) {
            var ruaList = createEl('div', 'space-y-2');
            reports.rua.destinations.forEach(function (dest) { appendDestination(ruaList, dest); });
            ruaSection.appendChild(ruaList);
        }
        container.appendChild(ruaSection);

        if (reports.ruf && reports.ruf.present) {
            var rufSection = createEl('div', 'mt-3');
            rufSection.appendChild(createEl('p', 'text-white font-bold text-sm mb-1', 'Informes de fallo (ruf)'));
            var rufList = createEl('div', 'space-y-2');
            reports.ruf.destinations.forEach(function (dest) { appendDestination(rufList, dest); });
            rufSection.appendChild(rufList);
            container.appendChild(rufSection);
        }
    }

    function analyzeDkimLookup(lookup, queryOk) {
        if (!queryOk || !lookup) {
            return state('unknown', 'No pudimos completar la búsqueda de selectores DKIM.');
        }
        if (lookup.found && lookup.selector) {
            return state('ok', 'Hay una clave DKIM en el selector «' + lookup.selector + '». Solo revisamos selectores habituales; puede haber otros.');
        }
        return state('unknown', 'No apareció una clave DKIM en los selectores habituales. Un selector propio puede existir igual. Esto no demuestra que falte DKIM.');
    }

    function extractMX(data) {
        if (!data || !data.Answer) return [];
        return data.Answer.filter(function (answer) {
            return answer && answer.type === 15;
        }).map(function (answer) {
            var parts = String(answer.data || '').trim().split(/\s+/);
            var priority = parseInt(parts[0], 10);
            var host = parts.slice(1).join(' ').replace(/\.$/, '').toLowerCase();
            if (!host || isNaN(priority)) return null;
            return { priority: priority, host: host };
        }).filter(Boolean).sort(function (a, b) {
            return a.priority - b.priority || a.host.localeCompare(b.host);
        });
    }

    function identifyMxProvider(host) {
        var name = String(host || '').toLowerCase();
        for (var i = 0; i < MX_PROVIDERS.length; i++) {
            if (MX_PROVIDERS[i].pattern.test(name)) return MX_PROVIDERS[i].name;
        }
        return '';
    }

    function analyzeMxRecords(records, queryOk) {
        if (!queryOk) {
            return state('unknown', 'No pudimos consultar los registros MX.');
        }
        var rows = records || [];
        if (!rows.length) {
            return state('missing', 'No hay registros MX. El dominio no publica dónde recibe el correo. Esto no dice quién está autorizado para enviar.');
        }
        var shown = rows.slice(0, 8).map(function (row) {
            return row.priority + ' ' + row.host;
        });
        var providers = [];
        rows.forEach(function (row) {
            var provider = identifyMxProvider(row.host);
            if (provider && providers.indexOf(provider) === -1) providers.push(provider);
        });
        var text = 'MX publicados: ' + shown.join(', ') + '. ';
        text += providers.length
            ? 'El host coincide con ' + providers.join(', ') + '. '
            : 'No identificamos el proveedor solo con el nombre del host. ';
        text += 'El MX indica dónde se recibe el correo. No confirma autorización ni actividad de envío.';
        if (rows.length > 8) text += ' Mostramos 8 de ' + rows.length + '.';
        return state('ok', text);
    }

    return {
        dnsQuerySucceeded: dnsQuerySucceeded,
        analyzeSpfFromTxt: analyzeSpfFromTxt,
        analyzeDmarcFromTxt: analyzeDmarcFromTxt,
        dmarcPolicy: dmarcPolicy,
        dmarcTag: dmarcTag,
        parseReportUris: parseReportUris,
        organizationalDomain: organizationalDomain,
        sameOrganizationalDomain: sameOrganizationalDomain,
        isInboxSeguroReportMailbox: isInboxSeguroReportMailbox,
        classifyReportDestination: classifyReportDestination,
        authorizationQueryName: authorizationQueryName,
        authorizationRecordsValid: authorizationRecordsValid,
        enrichDmarcReports: enrichDmarcReports,
        renderReportDestinations: renderReportDestinations,
        missingRuaText: missingRuaText,
        INBOXSEGURO_RUA_MAILBOX: INBOXSEGURO_RUA_MAILBOX,
        analyzeDkimLookup: analyzeDkimLookup,
        extractMX: extractMX,
        identifyMxProvider: identifyMxProvider,
        analyzeMxRecords: analyzeMxRecords
    };
});
