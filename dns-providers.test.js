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

assert.strictEqual(d.matchProviderId('ns1045.ui-dns.de'), 'ionos');
assert.strictEqual(d.matchProviderId('ns1016.ui-dns.com'), 'ionos');
assert.strictEqual(d.matchProviderId('ns-1and1.ui-dns.biz'), 'ionos');
assert.strictEqual(d.matchProviderId('ns-us.1and1-dns.com'), 'ionos');
assert.strictEqual(d.matchProviderId('ns-arsys.ui-dns.com'), 'unknown');
assert.strictEqual(d.matchProviderId('ns1.digitalocean.com'), 'digitalocean');
assert.strictEqual(d.matchProviderId('ns3.digitalocean.com'), 'digitalocean');
assert.strictEqual(d.matchProviderId('ns-cloud-a1.googledomains.com'), 'googlecloud');
assert.strictEqual(d.matchProviderId('ns-cloud-e4.googledomains.com'), 'googlecloud');
assert.strictEqual(d.matchProviderId('ns1.googledomains.com'), 'unknown');
assert.strictEqual(d.matchProviderId('ns1.bluehost.com'), 'bluehost');
assert.strictEqual(d.matchProviderId('curitiba.ns.porkbun.com'), 'porkbun');
assert.strictEqual(d.matchProviderId('salvador.ns.porkbun.com'), 'porkbun');
assert.strictEqual(d.matchProviderId('ns1.vercel-dns.com'), 'vercel');
assert.strictEqual(d.matchProviderId('ns2.vercel-dns-3.com'), 'vercel');
assert.strictEqual(d.matchProviderId('ns01.netlifydns.com'), 'netlify');
assert.strictEqual(d.matchProviderId('ns1.dreamhost.com'), 'dreamhost');
assert.strictEqual(d.matchProviderId('ns1.hostgator.com'), 'hostgator');
assert.strictEqual(d.matchProviderId('ns1.hostgator.com.br'), 'hostgatorbr');
assert.strictEqual(d.matchProviderId('ns-154-a.gandi.net'), 'gandi');
assert.strictEqual(d.matchProviderId('dns0.gandi.net'), 'gandi');
assert.strictEqual(d.matchProviderId('a.dns.gandi.net'), 'gandi');
assert.strictEqual(d.matchProviderId('e.gandi-ns.fr'), 'gandi');
assert.strictEqual(d.matchProviderId('hydrogen.ns.hetzner.com'), 'hetzner');
assert.strictEqual(d.matchProviderId('helium.ns.hetzner.de'), 'hetzner');
assert.strictEqual(d.matchProviderId('ns1.your-server.de'), 'hetzner');
assert.strictEqual(d.matchProviderId('ns.second-ns.com'), 'hetzner');
assert.strictEqual(d.matchProviderId('ns1.hover.com'), 'hover');
assert.strictEqual(d.matchProviderId('ns1.dynadot.com'), 'dynadot');
assert.strictEqual(d.matchProviderId('ns1.linode.com'), 'linode');
assert.strictEqual(d.matchProviderId('ns5.linode.com'), 'linode');
assert.strictEqual(d.matchProviderId('ns1.vultr.com'), 'vultr');
assert.strictEqual(d.matchProviderId('coco.bunny.net'), 'bunny');
assert.strictEqual(d.matchProviderId('kiki.bunny.net'), 'bunny');
assert.strictEqual(d.matchProviderId('cdn.bunny.net'), 'unknown');
assert.strictEqual(d.matchProviderId('ns1.dnsimple.com'), 'dnsimple');
assert.strictEqual(d.matchProviderId('ns2.dnsimple-edge.net'), 'dnsimple');
assert.strictEqual(d.matchProviderId('pns1.cloudns.net'), 'cloudns');
assert.strictEqual(d.matchProviderId('pns64.cloudns.uk'), 'cloudns');
assert.strictEqual(d.matchProviderId('ns.rackspace.com'), 'rackspace');
assert.strictEqual(d.matchProviderId('dns1.stabletransit.com'), 'rackspace');
assert.strictEqual(d.matchProviderId('ns53.worldnic.com'), 'networksolutions');
assert.strictEqual(d.matchProviderId('ns1.locaweb.com.br'), 'locaweb');
assert.strictEqual(d.matchProviderId('dns1.kinghost.com.br'), 'kinghost');
assert.strictEqual(d.matchProviderId('ns1.p201.dns.oraclecloud.net'), 'oracle');
assert.strictEqual(d.matchProviderId('ns1.wordpress.com'), 'wordpress');
assert.strictEqual(d.matchProviderId('ns2.dinahosting.com'), 'dinahosting');
assert.strictEqual(d.matchProviderId('dns1.webempresa.eu'), 'webempresa');
assert.strictEqual(d.matchProviderId('dns1.easydns.com'), 'easydns');
assert.strictEqual(d.matchProviderId('dns3.easydns.org'), 'easydns');
assert.strictEqual(d.matchProviderId('a1-249.akam.net'), 'akamai');
assert.strictEqual(d.matchProviderId('a12-65.akam.net'), 'akamai');
assert.strictEqual(d.matchProviderId('ns301.cloud-mx-ns.net'), 'neubox');
assert.strictEqual(d.matchProviderId('ns1.zohocorp.com'), 'zoho');
assert.strictEqual(d.matchProviderId('ns11.zns-53.com'), 'zoho');
assert.strictEqual(d.matchProviderId('ns21.zns-53.net'), 'zoho');
assert.strictEqual(d.matchProviderId('pdns90.ultradns.com'), 'unknown');
assert.strictEqual(d.matchProviderId('ns1.shopify.com'), 'unknown');
assert.strictEqual(d.matchProviderId('dns1.hosting.cl'), 'unknown');

var ionos = d.detectFromNs(['ns1045.ui-dns.de', 'ns1045.ui-dns.com', 'ns1045.ui-dns.biz', 'ns1045.ui-dns.org']);
assert.strictEqual(ionos.providerId, 'ionos');
assert.strictEqual(ionos.providerName, 'IONOS');
assert.strictEqual(ionos.fullGuide, false);
assert.strictEqual(ionos.platformGuided, false);
assert.ok(ionos.docsUrl.indexOf('ionos.com') !== -1);

var doe = d.detectFromNs(['ns1.digitalocean.com', 'ns2.digitalocean.com', 'ns3.digitalocean.com']);
assert.strictEqual(doe.providerId, 'digitalocean');
assert.strictEqual(doe.fullGuide, false);

var gcp = d.detectFromNs([
    'ns-cloud-a1.googledomains.com',
    'ns-cloud-a2.googledomains.com',
    'ns-cloud-a3.googledomains.com',
    'ns-cloud-a4.googledomains.com'
]);
assert.strictEqual(gcp.providerId, 'googlecloud');

var nl = d.detectFromNs([
    'ns01.netlifydns.com',
    'ns02.netlifydns.com',
    'dns1.p04.nsone.net',
    'dns2.p04.nsone.net'
]);
assert.strictEqual(nl.providerId, 'netlify');
assert.strictEqual(nl.mixed, false);
assert.strictEqual(nl.platformGuided, false);

var nlOnlyNs1 = d.detectFromNs(['dns1.p01.nsone.net', 'dns2.p01.nsone.net']);
assert.strictEqual(nlOnlyNs1.providerId, 'unknown');

var bun = d.detectFromNs(['coco.bunny.net', 'kiki.bunny.net']);
assert.strictEqual(bun.providerId, 'bunny');

var ak = d.detectFromNs(['a1-249.akam.net', 'a12-65.akam.net']);
assert.strictEqual(ak.providerId, 'akamai');
assert.strictEqual(ak.fullGuide, false);

var nbx = d.detectFromNs(['ns301.cloud-mx-ns.net', 'ns302.cloud-mx-ns.net']);
assert.strictEqual(nbx.providerId, 'neubox');

var zh = d.detectFromNs(['ns1.zohocorp.com', 'ns11.zns-53.com', 'ns21.zns-53.net']);
assert.strictEqual(zh.providerId, 'zoho');

var zhMixedUltra = d.detectFromNs([
    'ns1.zohocorp.com',
    'ns11.zns-53.com',
    'pdns90.ultradns.com'
]);
assert.strictEqual(zhMixedUltra.providerId, 'zoho');
assert.strictEqual(zhMixedUltra.mixed, true);

assert.strictEqual(d.hasFullGuide('cloudflare'), true);
assert.strictEqual(d.hasFullGuide('ionos'), false);
assert.strictEqual(d.hasFullGuide('unknown'), true);
assert.strictEqual(d.normalizeProviderId('Google-Cloud-DNS'), 'googlecloud');
assert.strictEqual(d.normalizeProviderId('1and1'), 'ionos');
assert.strictEqual(d.normalizeProviderId('HostGator-Brasil'), 'hostgatorbr');
assert.strictEqual(d.normalizeProviderId('wp.com'), 'wordpress');
assert.ok(d.getProvider('ionos').docsUrl);
assert.strictEqual(d.getProvider('ionos').platformGuided, false);
assert.strictEqual(d.getProvider('route53').platformGuided, true);

var selectable = d.selectableProviders();
assert.ok(selectable.length >= 40);
assert.strictEqual(selectable[selectable.length - 1].id, 'unknown');
assert.strictEqual(selectable[selectable.length - 2].id, 'cpanel');
var addedIds = selectable.filter(function (p) { return !p.fullGuide; }).map(function (p) { return p.id; });
[
    'ionos', 'digitalocean', 'googlecloud', 'bluehost', 'porkbun', 'vercel', 'netlify',
    'dreamhost', 'hostgator', 'hostgatorbr', 'gandi', 'hetzner', 'hover', 'dynadot',
    'linode', 'vultr', 'bunny', 'dnsimple', 'cloudns', 'rackspace', 'networksolutions',
    'locaweb', 'kinghost', 'oracle', 'wordpress', 'dinahosting', 'webempresa', 'easydns',
    'akamai', 'neubox', 'zoho'
].forEach(function (id) {
    assert.ok(addedIds.indexOf(id) !== -1, 'missing added provider ' + id);
});

console.log('dns-providers extra tests ok');
