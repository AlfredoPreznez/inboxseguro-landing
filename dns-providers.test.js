const assert = require('assert');
const d = require('./dns-providers.js');

assert.deepStrictEqual(
    d.extractNS({
        Status: 0,
        Answer: [
            { type: 2, data: 'alexia.ns.cloudflare.com.' },
            { type: 2, data: 'roan.ns.cloudflare.com.' },
            { type: 2, data: 'alexia.ns.cloudflare.com.' },
            { type: 16, data: 'v=spf1' }
        ]
    }),
    ['alexia.ns.cloudflare.com', 'roan.ns.cloudflare.com']
);
assert.deepStrictEqual(d.extractNS({ Status: 0 }), []);
assert.strictEqual(d.dnsQuerySucceeded({ Status: 0 }), true);
assert.strictEqual(d.dnsQuerySucceeded({ Status: 2 }), false);
assert.strictEqual(d.dnsQuerySucceeded(null), false);

assert.strictEqual(d.matchProviderId('alexia.ns.cloudflare.com'), 'cloudflare');
assert.strictEqual(d.matchProviderId('ns3.cloudflare.com'), 'cloudflare');
assert.strictEqual(d.matchProviderId('ns29.domaincontrol.com'), 'godaddy');
assert.strictEqual(d.matchProviderId('cns1.secureserver.net'), 'godaddy');
assert.strictEqual(d.matchProviderId('edns3.registrar-servers.com'), 'namecheap');
assert.strictEqual(d.matchProviderId('dns1.namecheaphosting.com'), 'namecheap');
assert.strictEqual(d.matchProviderId('dns1.hostinger.com'), 'hostinger');
assert.strictEqual(d.matchProviderId('ns1.dns-parking.com'), 'hostinger');
assert.strictEqual(d.matchProviderId('ns-44.awsdns-05.com'), 'route53');
assert.strictEqual(d.matchProviderId('ns-1422.awsdns-49.org'), 'route53');
assert.strictEqual(d.matchProviderId('ns-2015.awsdns-59.co.uk'), 'route53');
assert.strictEqual(d.matchProviderId('ns1-37.azure-dns.com'), 'azure');
assert.strictEqual(d.matchProviderId('ns2-37.azure-dns.net'), 'azure');
assert.strictEqual(d.matchProviderId('ns01.squarespacedns.com'), 'squarespace');
assert.strictEqual(d.matchProviderId('nsr1.wixdns.net'), 'wix');
assert.strictEqual(d.matchProviderId('ns1.donweb.com'), 'donweb');
assert.strictEqual(d.matchProviderId('ns3.hostmar.com'), 'donweb');
assert.strictEqual(d.matchProviderId('ns13.hostmar.com'), 'donweb');
assert.strictEqual(d.matchProviderId('ns1.name.com'), 'namecom');
assert.strictEqual(d.matchProviderId('ns1dns.name.com'), 'namecom');
assert.strictEqual(d.matchProviderId('ns2nsy.name.com'), 'namecom');
assert.strictEqual(d.matchProviderId('ns1.siteground.net'), 'siteground');
assert.strictEqual(d.matchProviderId('ns2.siteground.net'), 'siteground');
assert.strictEqual(d.matchProviderId('a.nic.cl'), 'nicchile');
assert.strictEqual(d.matchProviderId('secundario.nic.cl'), 'nic-secondary');
assert.strictEqual(d.matchProviderId('ns1.uchile.cl'), 'unknown');
assert.strictEqual(d.matchProviderId('ns31.dattatec.com'), 'unknown');
assert.strictEqual(d.matchProviderId('dns1.p06.nsone.net'), 'unknown');

var cf = d.detectFromNs(['alexia.ns.cloudflare.com.', 'roan.ns.cloudflare.com']);
assert.strictEqual(cf.providerId, 'cloudflare');
assert.strictEqual(cf.platformGuided, true);
assert.strictEqual(cf.mixed, false);
assert.strictEqual(cf.nicSecondary, false);

var gd = d.detectFromNs(['ns29.domaincontrol.com', 'ns30.domaincontrol.com']);
assert.strictEqual(gd.providerId, 'godaddy');
assert.strictEqual(gd.platformGuided, true);

var gd2 = d.detectFromNs(['cns1.secureserver.net', 'cns2.secureserver.net']);
assert.strictEqual(gd2.providerId, 'godaddy');

var r53 = d.detectFromNs([
    'ns-1422.awsdns-49.org',
    'ns-2015.awsdns-59.co.uk',
    'ns-44.awsdns-05.com',
    'ns-594.awsdns-10.net'
]);
assert.strictEqual(r53.providerId, 'route53');
assert.strictEqual(r53.platformGuided, true);

var az = d.detectFromNs(['ns1-37.azure-dns.com', 'ns2-37.azure-dns.net']);
assert.strictEqual(az.providerId, 'azure');
assert.strictEqual(az.platformGuided, false);

var hi = d.detectFromNs(['dns1.hostinger.com', 'dns2.hostinger.com']);
assert.strictEqual(hi.providerId, 'hostinger');
assert.strictEqual(hi.platformGuided, false);

var dw = d.detectFromNs(['ns3.hostmar.com', 'ns4.hostmar.com']);
assert.strictEqual(dw.providerId, 'donweb');
assert.strictEqual(dw.platformGuided, false);

var sq = d.detectFromNs([
    'ns01.squarespacedns.com',
    'dns1.p06.nsone.net',
    'dns2.p06.nsone.net'
]);
assert.strictEqual(sq.providerId, 'squarespace');
assert.strictEqual(sq.mixed, false);
assert.strictEqual(sq.platformGuided, true);

var ns1only = d.detectFromNs(['dns1.p03.nsone.net', 'dns2.p03.nsone.net']);
assert.strictEqual(ns1only.providerId, 'unknown');

var nic = d.detectFromNs(['a.nic.cl', 'b.nic.cl', 'c.nic.cl']);
assert.strictEqual(nic.providerId, 'nicchile');
assert.strictEqual(nic.hasNicChileNs, true);
assert.strictEqual(nic.nicSecondary, false);
assert.strictEqual(nic.platformGuided, true);

var nicSec = d.detectFromNs(['ns1.chilexpress.cl', 'secundario.nic.cl']);
assert.strictEqual(nicSec.providerId, 'unknown');
assert.strictEqual(nicSec.nicSecondary, true);
assert.strictEqual(nicSec.hasNicChileNs, false);

var nicSecCf = d.detectFromNs(['alexia.ns.cloudflare.com', 'roan.ns.cloudflare.com', 'secundario.nic.cl']);
assert.strictEqual(nicSecCf.providerId, 'cloudflare');
assert.strictEqual(nicSecCf.nicSecondary, true);
assert.strictEqual(nicSecCf.mixed, false);

var gob = d.detectFromNs(['a.nic.cl', 'b.nic.cl', 'ns.gob.cl', 'ns2.gob.cl']);
assert.strictEqual(gob.providerId, 'unknown');
assert.strictEqual(gob.hasNicChileNs, true);

var mixed = d.detectFromNs(['alexia.ns.cloudflare.com', 'ns29.domaincontrol.com']);
assert.strictEqual(mixed.mixed, true);
assert.strictEqual(mixed.providerId, 'unknown');

var custom = d.detectFromNs(['ns1.uchile.cl', 'ns2.uchile.cl']);
assert.strictEqual(custom.providerId, 'unknown');
assert.strictEqual(custom.platformGuided, true);
assert.deepStrictEqual(custom.unknownHosts, ['ns1.uchile.cl', 'ns2.uchile.cl']);

assert.strictEqual(d.getProvider('donweb').platformGuided, false);
assert.strictEqual(d.getProvider('cpanel').platformGuided, true);
assert.strictEqual(d.normalizeProviderId('Route-53'), 'route53');
assert.strictEqual(d.normalizeProviderId('NIC-Chile'), 'nicchile');
assert.strictEqual(d.normalizeProviderId('name.com'), 'namecom');
assert.strictEqual(d.normalizeProviderId('nope'), '');

assert.strictEqual(d.matchProviderId('ns31.dattatec.com'), 'unknown');

console.log('dns-providers tests ok');
