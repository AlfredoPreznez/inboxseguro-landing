const assert = require('assert');
const api = require('./email-security-check.js');

const realMx = {
    Status: 0,
    Answer: [
        { type: 15, data: '50 mx3.zoho.com.' },
        { type: 15, data: '10 mx.zoho.com.' },
        { type: 15, data: '20 mx2.zoho.com.' },
        { type: 5, data: 'ignored.example.' }
    ]
};

const records = api.extractMX(realMx);
assert.deepStrictEqual(records.map(function (row) { return row.host; }), ['mx.zoho.com', 'mx2.zoho.com', 'mx3.zoho.com']);
assert.strictEqual(api.identifyMxProvider('mx.zoho.com'), 'Zoho Mail');
assert.strictEqual(api.identifyMxProvider('empresa-com.mail.protection.outlook.com'), 'Microsoft 365');
assert.strictEqual(api.identifyMxProvider('aspmx.l.google.com'), 'Google Workspace');
assert.strictEqual(api.identifyMxProvider('mail.empresa.com'), '');

const mx = api.analyzeMxRecords(records, true);
assert.strictEqual(mx.status, 'ok');
assert.strictEqual(mx.label, 'Correcto');
assert.match(mx.text, /recibe el correo/);
assert.match(mx.text, /No confirma autorización ni actividad de envío/);
assert.doesNotMatch(mx.text, /autorizado para enviar/);

assert.strictEqual(api.analyzeMxRecords([], true).status, 'missing');
assert.strictEqual(api.analyzeMxRecords([], false).status, 'unknown');
assert.strictEqual(api.dnsQuerySucceeded({ Status: 2 }), false);
assert.strictEqual(api.dnsQuerySucceeded({ Status: 3 }), true);

assert.strictEqual(api.analyzeSpfFromTxt([], true).status, 'missing');
assert.strictEqual(api.analyzeSpfFromTxt(['v=spf1 include:_spf.google.com ~all'], true).status, 'ok');
assert.strictEqual(api.analyzeSpfFromTxt(['v=spf1 +all'], true).status, 'attention');
assert.strictEqual(api.analyzeSpfFromTxt(['v=spf1 include:a.com', 'v=spf1 include:b.com -all'], true).status, 'attention');
assert.strictEqual(api.analyzeSpfFromTxt([], false).status, 'unknown');

assert.strictEqual(api.dmarcPolicy('v=DMARC1; p=none; sp=reject'), 'none');
assert.strictEqual(api.dmarcPolicy('v=DMARC1; sp=reject; p=quarantine'), 'quarantine');
assert.strictEqual(api.analyzeDmarcFromTxt(['v=DMARC1; p=none; sp=reject'], true).status, 'attention');
assert.strictEqual(api.analyzeDmarcFromTxt(['v=DMARC1; p=quarantine'], true).status, 'ok');
assert.strictEqual(api.analyzeDmarcFromTxt(['v=DMARC1; p=reject'], true).status, 'ok');
assert.strictEqual(api.analyzeDmarcFromTxt([], true).status, 'missing');
assert.strictEqual(api.analyzeDmarcFromTxt(['v=DMARC1; p=reject'], true).canShowReports, true);
assert.deepStrictEqual(api.analyzeDmarcFromTxt(['v=DMARC1; p=reject'], true).rua, []);
assert.strictEqual(api.analyzeDmarcFromTxt(['v=DMARC1; p=reject'], true).hasRuaTag, false);
assert.strictEqual(api.analyzeDmarcFromTxt([], true).canShowReports, false);
assert.strictEqual(api.analyzeDmarcFromTxt(['v=DMARC1; p=none', 'v=DMARC1; p=reject'], true).canShowReports, false);

const manyRua = api.parseReportUris('mailto:a@one.example,mailto:b@two.example,mailto:c@three.example,mailto:d@four.example!10m');
assert.strictEqual(manyRua.length, 4);
assert.strictEqual(manyRua[0].display, 'a@one.example');
assert.strictEqual(manyRua[0].href, 'mailto:a@one.example');
assert.strictEqual(manyRua[0].host, 'one.example');
assert.strictEqual(manyRua[3].display, 'd@four.example');
assert.strictEqual(manyRua[3].size, '10m');
assert.strictEqual(manyRua[3].href, 'mailto:d@four.example');

const paypalLike = api.parseReportUris('mailto:d@rua.agari.com,mailto:dmarc_agg@vali.email');
assert.strictEqual(paypalLike.length, 2);
assert.strictEqual(paypalLike[1].host, 'vali.email');

const httpsUri = api.parseReportUris('https://reports.example.net/dmarc');
assert.strictEqual(httpsUri[0].scheme, 'https');
assert.strictEqual(httpsUri[0].host, 'reports.example.net');
assert.strictEqual(httpsUri[0].href, 'https://reports.example.net/dmarc');

assert.strictEqual(api.organizationalDomain('mail.google.com'), 'google.com');
assert.strictEqual(api.organizationalDomain('dmarc.facebookmail.com'), 'facebookmail.com');
assert.strictEqual(api.sameOrganizationalDomain('google.com', 'mailauth.google.com'), true);
assert.strictEqual(api.sameOrganizationalDomain('correo.empresa.com.mx', 'empresa.com.mx'), true);
assert.strictEqual(api.sameOrganizationalDomain('foo.co.uk', 'bar.co.uk'), false);
assert.strictEqual(api.sameOrganizationalDomain('paypal.com', 'rua.agari.com'), false);

assert.strictEqual(api.isInboxSeguroReportMailbox('reportes@inboxseguro.com'), true);
assert.strictEqual(api.isInboxSeguroReportMailbox('Reportes@InboxSeguro.com'), true);
assert.strictEqual(api.isInboxSeguroReportMailbox('contacto@inboxseguro.com'), false);
assert.strictEqual(api.isInboxSeguroReportMailbox('reportes@mail.inboxseguro.com'), false);

const sameOrgDest = { scheme: 'mailto', address: 'dmarc@github.com', host: 'github.com' };
assert.strictEqual(api.classifyReportDestination('github.com', sameOrgDest), 'same-org');
const inboxDest = { scheme: 'mailto', address: 'reportes@inboxseguro.com', host: 'inboxseguro.com' };
assert.strictEqual(api.classifyReportDestination('cliente.cl', inboxDest), 'inboxseguro');
const extDest = { scheme: 'mailto', address: 'd@rua.agari.com', host: 'rua.agari.com' };
assert.strictEqual(api.classifyReportDestination('paypal.com', extDest), 'external');

assert.strictEqual(api.authorizationQueryName('paypal.com', 'rua.agari.com'), 'paypal.com._report._dmarc.rua.agari.com');
assert.strictEqual(api.authorizationRecordsValid(['v=DMARC1;']), true);
assert.strictEqual(api.authorizationRecordsValid(['v=DMARC1']), true);
assert.strictEqual(api.authorizationRecordsValid(['p=none; v=DMARC1']), false);
assert.strictEqual(api.authorizationRecordsValid([]), false);

const analyzedPaypal = api.analyzeDmarcFromTxt([
    'v=DMARC1; p=reject; rua=mailto:d@rua.agari.com,mailto:dmarc_agg@vali.email; ruf=mailto:d@ruf.agari.com,mailto:MTc4Mzcw@ruf.vali.email'
], true);
assert.strictEqual(analyzedPaypal.status, 'ok');
assert.strictEqual(analyzedPaypal.canShowReports, true);
assert.strictEqual(analyzedPaypal.rua.length, 2);
assert.strictEqual(analyzedPaypal.ruf.length, 2);
assert.doesNotMatch(analyzedPaypal.text, /@rua\.agari\.com|vali\.email|reportes@/);

assert.strictEqual(api.analyzeDkimLookup({ found: true, selector: 'google' }, true).status, 'ok');
assert.strictEqual(api.analyzeDkimLookup({ found: false, selector: null }, true).status, 'unknown');
assert.match(api.analyzeDkimLookup({ found: false, selector: null }, true).text, /no demuestra que falte DKIM/);

console.log('email-security-check tests ok');

const dkim = require('./dkim-lookup.js');
assert.deepStrictEqual(dkim.normalizeDkimSelector(''), { ok: true, selector: '' });
assert.deepStrictEqual(dkim.normalizeDkimSelector(' Google '), { ok: true, selector: 'google' });
assert.strictEqual(dkim.normalizeDkimSelector('selector.extra').ok, false);
assert.strictEqual(dkim.normalizeDkimSelector('../x').ok, false);

const present = dkim.interpretSelectorQuery(['v=DKIM1; k=rsa; p=ABC'], 'google', true);
assert.strictEqual(present.status, 'ok');
assert.match(present.text, /no demuestra/);

const revoked = dkim.interpretSelectorQuery(['v=DKIM1; p=;'], 'old', true);
assert.strictEqual(revoked.status, 'attention');

const absent = dkim.interpretSelectorQuery(['v=spf1 include:example.com'], 'mail', true);
assert.strictEqual(absent.status, 'missing');
assert.match(absent.text, /Otros selectores/);

assert.strictEqual(dkim.interpretSelectorQuery([], 'google', false).status, 'unknown');
const scan = dkim.interpretCommonScan(false, null);
assert.strictEqual(scan.status, 'unknown');
assert.match(scan.text, /no demuestra que falte DKIM/);
const scanGoogle = dkim.interpretCommonScan(true, 'google');
assert.strictEqual(scanGoogle.status, 'ok');
assert.match(scanGoogle.serviceNote, /Google Workspace/);
assert.match(scanGoogle.text, /no demuestra/);

const services = {
    google: 'Google Workspace',
    titan1: 'Titan Email',
    titan2: 'Titan Email',
    selector1: 'Microsoft 365',
    selector2: 'Microsoft 365',
    zmail: 'Zoho Mail',
    zoho: 'Zoho Mail',
    k1: 'Mailchimp',
    k2: 'Mailchimp',
    k3: 'Mailchimp',
    s1: 'SendGrid',
    s2: 'SendGrid',
    hs1: 'HubSpot',
    hs2: 'HubSpot',
    mandrill: 'Mandrill',
    amazonses: 'Amazon SES',
    ses: 'Amazon SES',
    mailjet: 'Mailjet',
    pm: 'Postmark',
    brevo: 'Brevo',
    sendinblue: 'Brevo'
};
Object.keys(services).forEach(function (selector) {
    const found = dkim.interpretSelectorQuery(['v=DKIM1; k=rsa; p=ABC'], selector, true);
    assert.strictEqual(found.status, 'ok');
    assert.strictEqual(found.serviceNote, 'Este selector suele estar relacionado con ' + services[selector] + '.');
    assert.strictEqual(found.businessNote, 'Eso significa que ese servicio puede firmar correos con tu dominio.');
    assert.doesNotMatch(found.serviceNote + found.businessNote, /pyme|precio|coincide con tu MX/i);
    assert.match(found.text, /no demuestra/);
});

const unknownSelector = dkim.interpretSelectorQuery(['v=DKIM1; p=QQQ'], 'correo1', true);
assert.match(unknownSelector.serviceNote, /El selector existe, pero no pudimos identificar el servicio a partir de su nombre/);
assert.match(unknownSelector.businessNote, /quien publicó esa clave puede firmar correos con tu dominio/);

assert.strictEqual(revoked.serviceNote, undefined);
assert.strictEqual(absent.serviceNote, undefined);
assert.strictEqual(dkim.interpretSelectorQuery([], 'titan1', false).serviceNote, undefined);
assert.strictEqual(scan.serviceNote, undefined);
assert.match(present.serviceNote, /Google Workspace/);
console.log('dkim-lookup tests ok');

const enrichOk = api.enrichDmarcReports('paypal.com', analyzedPaypal, function (name) {
    const authorized = {
        'paypal.com._report._dmarc.rua.agari.com': ['v=DMARC1;'],
        'paypal.com._report._dmarc.vali.email': ['v=DMARC1;'],
        'paypal.com._report._dmarc.ruf.agari.com': ['v=DMARC1;'],
        'paypal.com._report._dmarc.ruf.vali.email': ['v=DMARC1;']
    };
    return Promise.resolve(authorized[name] || []);
}).then(function (reports) {
    assert.strictEqual(reports.rua.present, true);
    assert.strictEqual(reports.rua.missing, false);
    assert.strictEqual(reports.rua.destinations.length, 2);
    assert.strictEqual(reports.ruf.present, true);
    assert.strictEqual(reports.ruf.destinations.length, 2);
    assert.strictEqual(reports.rua.destinations[0].display, 'd@rua.agari.com');
    assert.strictEqual(reports.rua.destinations[0].kind, 'external');
    assert.strictEqual(reports.rua.destinations[0].auth, 'authorized');
    assert.match(reports.rua.destinations[0].note, /paypal.com\._report\._dmarc\.rua\.agari\.com/);
    assert.strictEqual(reports.ruf.destinations[1].display, 'MTc4Mzcw@ruf.vali.email');
    assert.strictEqual(reports.ruf.destinations[1].auth, 'authorized');

    const four = api.analyzeDmarcFromTxt([
        'v=DMARC1; p=none; rua=mailto:a@ext-one.test,mailto:b@ext-two.test,mailto:c@ext-three.test,mailto:d@ext-four.test'
    ], true);
    assert.strictEqual(four.rua.length, 4);
    return api.enrichDmarcReports('empresa.cl', four, function () { return Promise.resolve([]); });
}).then(function (reports) {
    assert.strictEqual(reports.rua.destinations.length, 4);
    reports.rua.destinations.forEach(function (dest) {
        assert.strictEqual(dest.kind, 'external');
        assert.strictEqual(dest.auth, 'missing');
        assert.match(dest.note, /RFC 9990/);
        assert.match(dest.note, /no deberían enviar informes/);
    });

    const noRua = api.analyzeDmarcFromTxt(['v=DMARC1; p=quarantine'], true);
    return api.enrichDmarcReports('github.com', noRua, function () { throw new Error('no debe consultar'); });
}).then(function (reports) {
    assert.strictEqual(reports.rua.missing, true);
    assert.strictEqual(reports.rua.destinations.length, 0);
    assert.strictEqual(reports.rua.missingText, api.missingRuaText());
    assert.match(reports.rua.missingText, /RFC 9990/);
    assert.strictEqual(reports.ruf.present, false);

    const mixed = api.analyzeDmarcFromTxt([
        'v=DMARC1; p=none; rua=mailto:dmarc@empresa.cl,mailto:reportes@inboxseguro.com,mailto:ops@vendor.example'
    ], true);
    return api.enrichDmarcReports('mail.empresa.cl', mixed, function (name) {
        if (name === 'mail.empresa.cl._report._dmarc.vendor.example') return Promise.resolve(null);
        return Promise.resolve([]);
    });
}).then(function (reports) {
    assert.strictEqual(reports.rua.destinations.length, 3);
    assert.strictEqual(reports.rua.destinations[0].kind, 'same-org');
    assert.match(reports.rua.destinations[0].note, /mismo dominio organizacional/);
    assert.strictEqual(reports.rua.destinations[1].kind, 'inboxseguro');
    assert.strictEqual(reports.rua.destinations[1].note, 'Los reportes llegan al panel de InboxSeguro, no al buzón de la empresa.');
    assert.strictEqual(reports.rua.destinations[2].kind, 'external');
    assert.strictEqual(reports.rua.destinations[2].auth, 'unknown');
    assert.match(reports.rua.destinations[2].note, /No pudimos comprobar la autorización/);

    const failedAuth = api.analyzeDmarcFromTxt(['v=DMARC1; p=reject; ruf=mailto:fail@external.example'], true);
    return api.enrichDmarcReports('marca.com', failedAuth, function () { return Promise.resolve([]); });
}).then(function (reports) {
    assert.strictEqual(reports.rua.missing, true);
    assert.strictEqual(reports.ruf.present, true);
    assert.strictEqual(reports.ruf.destinations[0].auth, 'missing');
    assert.match(reports.ruf.destinations[0].note, /RFC 9991/);
    console.log('dmarc report destination tests ok');
});

enrichOk.catch(function (err) {
    console.error(err);
    process.exitCode = 1;
});
