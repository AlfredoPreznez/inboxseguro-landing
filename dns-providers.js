// Mapa de servidores de nombres (NS) a proveedor DNS.
// Solo lectura: no publica ni modifica registros.
(function (root, factory) {
    if (typeof module === 'object' && module.exports) {
        module.exports = factory();
    } else {
        root.InboxSeguroDnsProviders = factory();
    }
})(typeof window !== 'undefined' ? window : this, function () {
    var NIC_SECONDARY = 'secundario.nic.cl';

    var PROVIDERS = [
        {
            id: 'cloudflare',
            name: 'Cloudflare',
            platformGuided: true,
            fullGuide: true,
            docsUrl: 'https://developers.cloudflare.com/dns/manage-dns-records/how-to/create-dns-records/',
            patterns: [/\.ns\.cloudflare\.com$/, /^ns\d+\.cloudflare\.com$/]
        },
        {
            id: 'godaddy',
            name: 'GoDaddy',
            platformGuided: true,
            fullGuide: true,
            docsUrl: 'https://www.godaddy.com/es/help/agregar-un-registro-txt-19232',
            patterns: [/\.domaincontrol\.com$/, /\.secureserver\.net$/]
        },
        {
            id: 'namecheap',
            name: 'Namecheap',
            platformGuided: true,
            fullGuide: true,
            docsUrl: 'https://www.namecheap.com/support/knowledgebase/article.aspx/317/2237/how-do-i-add-txtspfdkimdmarc-records-for-my-domain/',
            patterns: [/\.registrar-servers\.com$/, /\.namecheaphosting\.com$/]
        },
        {
            id: 'hostinger',
            name: 'Hostinger',
            platformGuided: false,
            fullGuide: true,
            docsUrl: 'https://docs.hostinger.com/domains/dns',
            patterns: [/(?:^|\.)hostinger\.com$/, /\.dns-parking\.com$/]
        },
        {
            id: 'route53',
            name: 'Amazon Route 53',
            platformGuided: true,
            fullGuide: true,
            docsUrl: 'https://docs.aws.amazon.com/es_es/Route53/latest/DeveloperGuide/resource-record-sets-creating.html',
            patterns: [/awsdns-\d+\.(com|net|org|co\.uk)$/]
        },
        {
            id: 'azure',
            name: 'Azure DNS',
            platformGuided: false,
            fullGuide: true,
            docsUrl: 'https://learn.microsoft.com/es-es/azure/dns/dns-operations-recordsets-portal',
            patterns: [/azure-dns\.(com|net|org|info)$/]
        },
        {
            id: 'squarespace',
            name: 'Squarespace',
            platformGuided: true,
            fullGuide: true,
            docsUrl: 'https://support.squarespace.com/hc/es/articles/31120980444429-Agregar-registros-TXT',
            patterns: [/\.squarespacedns\.com$/]
        },
        {
            id: 'wix',
            name: 'Wix',
            platformGuided: true,
            fullGuide: true,
            docsUrl: 'https://support.wix.com/es/article/agregar-o-actualizar-registros-txt-en-tu-cuenta-de-wix',
            patterns: [/\.wixdns\.net$/]
        },
        {
            id: 'donweb',
            name: 'DonWeb',
            platformGuided: false,
            fullGuide: true,
            docsUrl: 'https://soporte.donweb.com/es/articles/15901641-dominios-y-zona-dns-gestionar-la-zona-dns-de-tu-dominio',
            patterns: [/(?:^|\.)donweb\.com$/, /(?:^|\.)hostmar\.com$/]
        },
        {
            id: 'namecom',
            name: 'Name.com',
            platformGuided: true,
            fullGuide: true,
            docsUrl: 'https://cs.name.com/hc/en-us/articles/115004972547-Adding-a-TXT-Record',
            patterns: [/^ns\d+[a-z]*\.name\.com$/]
        },
        {
            id: 'siteground',
            name: 'SiteGround',
            platformGuided: true,
            fullGuide: true,
            docsUrl: 'https://www.siteground.com/kb/manage-dns-records',
            patterns: [/^ns\d+\.siteground\.net$/]
        },
        {
            id: 'nicchile',
            name: 'NIC Chile',
            platformGuided: true,
            fullGuide: true,
            docsUrl: 'https://www.nic.cl/ayuda/faq/tec-01.html',
            patterns: [/\.nic\.cl$/]
        },
        {
            id: 'ionos',
            name: 'IONOS',
            platformGuided: false,
            fullGuide: false,
            docsUrl: 'https://www.ionos.com/help/domains/configuring-txt-and-srv-records/managing-txt-records/',
            patterns: [
                /^ns1\d{3}\.ui-dns\.(com|biz|org|de)$/,
                /^ns-1and1\.ui-dns\.(com|biz|org|de)$/,
                /(?:^|\.)1and1-dns\.(com|net|org|de|info)$/
            ]
        },
        {
            id: 'digitalocean',
            name: 'DigitalOcean',
            platformGuided: false,
            fullGuide: false,
            docsUrl: 'https://docs.digitalocean.com/products/networking/dns/how-to/manage-records/',
            patterns: [/^ns\d+\.digitalocean\.com$/]
        },
        {
            id: 'googlecloud',
            name: 'Google Cloud DNS',
            platformGuided: false,
            fullGuide: false,
            docsUrl: 'https://docs.cloud.google.com/dns/docs/records',
            patterns: [/^ns-cloud-[a-z]\d+\.googledomains\.com$/]
        },
        {
            id: 'bluehost',
            name: 'Bluehost',
            platformGuided: false,
            fullGuide: false,
            docsUrl: 'https://www.bluehost.com/help/article/dm-guide-to-the-dns-tab-in-the-account-manager',
            patterns: [/^ns\d+\.bluehost\.com$/]
        },
        {
            id: 'porkbun',
            name: 'Porkbun',
            platformGuided: false,
            fullGuide: false,
            docsUrl: 'https://kb.porkbun.com/article/231-how-to-add-dns-records-on-porkbun',
            patterns: [/\.ns\.porkbun\.com$/]
        },
        {
            id: 'vercel',
            name: 'Vercel',
            platformGuided: false,
            fullGuide: false,
            docsUrl: 'https://vercel.com/docs/domains/managing-dns-records',
            patterns: [/\.vercel-dns(?:-\d+)?\.com$/]
        },
        {
            id: 'netlify',
            name: 'Netlify',
            platformGuided: false,
            fullGuide: false,
            docsUrl: 'https://docs.netlify.com/manage/domains/configure-domains/dns-records/',
            patterns: [/\.netlifydns\.com$/]
        },
        {
            id: 'dreamhost',
            name: 'DreamHost',
            platformGuided: false,
            fullGuide: false,
            docsUrl: 'https://help.dreamhost.com/hc/en-us/articles/360035516812-Adding-custom-DNS-records',
            patterns: [/^ns\d+\.dreamhost\.com$/]
        },
        {
            id: 'hostgator',
            name: 'HostGator',
            platformGuided: false,
            fullGuide: false,
            docsUrl: 'https://www.hostgator.com/help/article/how-to-change-dns-zones-mx-cname-and-a-records',
            patterns: [/^ns\d+\.hostgator\.com$/]
        },
        {
            id: 'hostgatorbr',
            name: 'HostGator Brasil',
            platformGuided: false,
            fullGuide: false,
            docsUrl: 'https://suporte.hostgator.com.br/hc/pt-br/articles/30813120385427-Como-criar-ou-alterar-um-registro-A-MX-TXT-CNAME-e-outros-na-Zona-DNS',
            patterns: [/\.hostgator\.com\.br$/]
        },
        {
            id: 'gandi',
            name: 'Gandi',
            platformGuided: false,
            fullGuide: false,
            docsUrl: 'https://docs.gandi.net/en/domain_names/common_operations/dns_records.html',
            patterns: [
                /^ns-\d+-[abc]\.gandi\.net$/,
                /^dns\d+\.gandi\.net$/,
                /^[a-z]\.dns\.gandi\.net$/,
                /\.gandi-ns\.fr$/
            ]
        },
        {
            id: 'hetzner',
            name: 'Hetzner',
            platformGuided: false,
            fullGuide: false,
            docsUrl: 'https://docs.hetzner.com/networking/dns/getting-started/adding-records/',
            patterns: [
                /\.ns\.hetzner\.(com|de)$/,
                /^ns\d*\.your-server\.de$/,
                /(?:^|\.)second-ns\.(com|de)$/
            ]
        },
        {
            id: 'hover',
            name: 'Hover',
            platformGuided: false,
            fullGuide: false,
            docsUrl: 'https://support.hover.com/support/solutions/articles/201000064728-managing-dns-records-at-hover',
            patterns: [/^ns\d+\.hover\.com$/]
        },
        {
            id: 'dynadot',
            name: 'Dynadot',
            platformGuided: false,
            fullGuide: false,
            docsUrl: 'https://www.dynadot.com/help/question/create-TXT-record',
            patterns: [/^ns\d+\.dynadot\.com$/]
        },
        {
            id: 'linode',
            name: 'Linode',
            platformGuided: false,
            fullGuide: false,
            docsUrl: 'https://techdocs.akamai.com/cloud-computing/docs/getting-started-with-dns-manager',
            patterns: [/^ns\d+\.linode\.com$/]
        },
        {
            id: 'vultr',
            name: 'Vultr',
            platformGuided: false,
            fullGuide: false,
            docsUrl: 'https://docs.vultr.com/products/network/dns/',
            patterns: [/^ns\d+\.vultr\.com$/]
        },
        {
            id: 'bunny',
            name: 'Bunny DNS',
            platformGuided: false,
            fullGuide: false,
            docsUrl: 'https://bunny.net/docs/dns/records',
            patterns: [/^(coco|kiki)\.bunny\.net$/]
        },
        {
            id: 'dnsimple',
            name: 'DNSimple',
            platformGuided: false,
            fullGuide: false,
            docsUrl: 'https://support.dnsimple.com/articles/how-to-add-dns-records/',
            patterns: [
                /^ns\d+\.dnsimple\.com$/,
                /^ns\d+\.dnsimple-edge\.(com|net|org|io)$/
            ]
        },
        {
            id: 'cloudns',
            name: 'ClouDNS',
            platformGuided: false,
            fullGuide: false,
            docsUrl: 'https://www.cloudns.net/wiki/article/58/',
            patterns: [/(?:^|\.)cloudns\.(net|uk|us|eu)$/]
        },
        {
            id: 'rackspace',
            name: 'Rackspace',
            platformGuided: false,
            fullGuide: false,
            docsUrl: 'https://docs.rackspace.com/docs/cloud-dns',
            patterns: [/^ns\d*\.rackspace\.com$/, /^dns\d+\.stabletransit\.com$/]
        },
        {
            id: 'networksolutions',
            name: 'Network Solutions',
            platformGuided: false,
            fullGuide: false,
            docsUrl: 'https://www.networksolutions.com/help/article/manage-dns-adns-records',
            patterns: [/^ns\d+\.worldnic\.com$/]
        },
        {
            id: 'locaweb',
            name: 'Locaweb',
            platformGuided: false,
            fullGuide: false,
            docsUrl: 'https://www.locaweb.com.br/ajuda/wiki/como-acessar-a-zona-de-dns-registro-de-dominio/',
            patterns: [/\.locaweb\.com\.br$/]
        },
        {
            id: 'kinghost',
            name: 'KingHost',
            platformGuided: false,
            fullGuide: false,
            docsUrl: 'https://king.host/wiki/artigo/como-configurar-sua-zona-dns-na-kinghost/',
            patterns: [/\.kinghost\.com\.br$/]
        },
        {
            id: 'oracle',
            name: 'Oracle Cloud DNS',
            platformGuided: false,
            fullGuide: false,
            docsUrl: 'https://docs.oracle.com/en-us/iaas/Content/DNS/Tasks/record-add.htm',
            patterns: [/\.dns\.oraclecloud\.net$/]
        },
        {
            id: 'wordpress',
            name: 'WordPress.com',
            platformGuided: false,
            fullGuide: false,
            docsUrl: 'https://wordpress.com/support/domains/custom-dns/add-a-new-dns-record/',
            patterns: [/^ns\d+\.wordpress\.com$/]
        },
        {
            id: 'dinahosting',
            name: 'dinahosting',
            platformGuided: false,
            fullGuide: false,
            docsUrl: 'https://dinahosting.com/ayuda/como-creo-un-registro-dns/',
            patterns: [/\.dinahosting\.com$/]
        },
        {
            id: 'webempresa',
            name: 'Webempresa',
            platformGuided: false,
            fullGuide: false,
            docsUrl: 'https://guias.webempresa.com/preguntas-frecuentes/editar-los-registros-dns-dominio-cpanel/',
            patterns: [/\.webempresa\.eu$/]
        },
        {
            id: 'easydns',
            name: 'easyDNS',
            platformGuided: false,
            fullGuide: false,
            docsUrl: 'https://kb.easydns.com/knowledge/how-to-make-a-dns-entry/',
            patterns: [/\.easydns\.(com|net|org|info)$/]
        },
        {
            id: 'akamai',
            name: 'Akamai Edge DNS',
            platformGuided: false,
            fullGuide: false,
            docsUrl: 'https://techdocs.akamai.com/edge-dns/docs/config-prim-zones',
            patterns: [/^a\d+-\d+\.akam\.net$/]
        },
        {
            id: 'neubox',
            name: 'NEUBOX',
            platformGuided: false,
            fullGuide: false,
            docsUrl: 'https://neubox.com/tutoriales/base-de-conocimientos/como-activar-la-administacion-dns-de-dominio-en-tu-panel-de-clientes-neubox/',
            patterns: [/^ns\d+\.cloud-mx-ns\.net$/]
        },
        {
            id: 'zoho',
            name: 'Zoho Domains',
            platformGuided: false,
            fullGuide: false,
            docsUrl: 'https://help.zoho.com/portal/en/kb/zoho-domains/help-guide/manage-domain/articles/how-do-i-add-a-dns-record-and-what-information-do-i-need-to-provide',
            patterns: [/(?:^|\.)zohocorp\.com$/, /\.zns-53\.(com|net)$/]
        },
        {
            id: 'cpanel',
            name: 'cPanel o hosting',
            platformGuided: true,
            fullGuide: true,
            docsUrl: 'https://docs.cpanel.net/cpanel/domains/zone-editor/',
            patterns: []
        },
        {
            id: 'unknown',
            name: 'Otro proveedor',
            platformGuided: true,
            fullGuide: true,
            docsUrl: '',
            patterns: []
        }
    ];

    var PROVIDER_BY_ID = {};
    PROVIDERS.forEach(function (provider) {
        PROVIDER_BY_ID[provider.id] = provider;
    });

    var ALIASES = {
        name: 'namecom',
        nameid: 'namecom',
        aws: 'route53',
        amazon: 'route53',
        amazonroute53: 'route53',
        nic: 'nicchile',
        niccl: 'nicchile',
        squarespacedomains: 'squarespace',
        googledomains: 'squarespace',
        '1and1': 'ionos',
        '1und1': 'ionos',
        do: 'digitalocean',
        gcp: 'googlecloud',
        googlecloud: 'googlecloud',
        googleclouddns: 'googlecloud',
        clouddns: 'googlecloud',
        hostgatorus: 'hostgator',
        hostgatorbrasil: 'hostgatorbr',
        hostgatorcombr: 'hostgatorbr',
        akamailinode: 'linode',
        akamaicloud: 'linode',
        bunnydns: 'bunny',
        oci: 'oracle',
        oraclecloud: 'oracle',
        oracledns: 'oracle',
        wordpresscom: 'wordpress',
        wpcom: 'wordpress',
        akamaiedge: 'akamai',
        akamaiedgedns: 'akamai',
        edgedns: 'akamai',
        netsol: 'networksolutions',
        worldnic: 'networksolutions',
        zohodomains: 'zoho'
    };

    function normalizeNs(value) {
        if (!value || typeof value !== 'string') return '';
        return value.trim().toLowerCase().replace(/\.$/, '');
    }

    function extractNS(data) {
        if (!data || !data.Answer) return [];
        var seen = {};
        var out = [];
        data.Answer.forEach(function (answer) {
            if (answer && (answer.type === 2 || answer.type === 'NS')) {
                var host = normalizeNs(answer.data);
                if (host && !seen[host]) {
                    seen[host] = true;
                    out.push(host);
                }
            }
        });
        out.sort();
        return out;
    }

    function matchProviderId(hostname) {
        var host = normalizeNs(hostname);
        if (!host) return null;
        if (host === NIC_SECONDARY) return 'nic-secondary';
        for (var i = 0; i < PROVIDERS.length; i += 1) {
            var provider = PROVIDERS[i];
            if (!provider.patterns.length) continue;
            for (var j = 0; j < provider.patterns.length; j += 1) {
                if (provider.patterns[j].test(host)) return provider.id;
            }
        }
        return 'unknown';
    }

    function getProvider(id) {
        return PROVIDER_BY_ID[id] || null;
    }

    function hasFullGuide(id) {
        var provider = getProvider(id);
        return !!(provider && provider.fullGuide);
    }

    function normalizeProviderId(raw) {
        if (!raw || typeof raw !== 'string') return '';
        var id = raw.trim().toLowerCase().replace(/[^a-z0-9]+/g, '');
        if (ALIASES[id]) id = ALIASES[id];
        return PROVIDER_BY_ID[id] ? id : '';
    }

    function isNs1Companion(host) {
        return /\.nsone\.net$/.test(host);
    }

    function selectableProviders() {
        return PROVIDERS.slice();
    }

    function detectFromNs(nameservers) {
        var list = (nameservers || []).map(normalizeNs).filter(Boolean);
        var nicSecondary = false;
        var classified = [];

        list.forEach(function (host) {
            var id = matchProviderId(host);
            if (id === 'nic-secondary') {
                nicSecondary = true;
                return;
            }
            classified.push({ host: host, id: id });
        });

        var hasSquarespace = classified.some(function (row) { return row.id === 'squarespace'; });
        var hasNetlify = classified.some(function (row) { return row.id === 'netlify'; });
        if (hasSquarespace || hasNetlify) {
            classified = classified.filter(function (row) {
                return !isNs1Companion(row.host);
            });
        }

        var counts = {};
        var unknownHosts = [];
        classified.forEach(function (row) {
            counts[row.id] = (counts[row.id] || 0) + 1;
            if (row.id === 'unknown') unknownHosts.push(row.host);
        });

        var commercial = Object.keys(counts).filter(function (id) {
            return id !== 'unknown' && id !== 'nicchile';
        });
        var hasUnknown = !!counts.unknown;
        var hasNic = !!counts.nicchile;
        var providerId = 'unknown';
        var mixed = false;

        if (commercial.length === 1 && !hasUnknown) {
            providerId = commercial[0];
        } else if (commercial.length > 1) {
            mixed = true;
            providerId = 'unknown';
        } else if (commercial.length === 1 && hasUnknown) {
            mixed = true;
            providerId = commercial[0];
        } else if (hasNic && !hasUnknown && commercial.length === 0) {
            providerId = 'nicchile';
        } else {
            providerId = 'unknown';
        }

        var provider = getProvider(providerId) || getProvider('unknown');
        return {
            nameservers: list.slice().sort(),
            providerId: provider.id,
            providerName: provider.name,
            platformGuided: !!provider.platformGuided,
            fullGuide: !!provider.fullGuide,
            docsUrl: provider.docsUrl || '',
            nicSecondary: nicSecondary,
            hasNicChileNs: hasNic,
            mixed: mixed,
            unknownHosts: unknownHosts,
            recognizedIds: commercial.concat(hasNic ? ['nicchile'] : [])
        };
    }

    function dnsQuerySucceeded(data) {
        return !!(data && typeof data.Status === 'number' && data.Status !== 2);
    }

    return {
        NIC_SECONDARY: NIC_SECONDARY,
        PROVIDERS: PROVIDERS,
        extractNS: extractNS,
        matchProviderId: matchProviderId,
        getProvider: getProvider,
        hasFullGuide: hasFullGuide,
        selectableProviders: selectableProviders,
        normalizeProviderId: normalizeProviderId,
        normalizeNs: normalizeNs,
        detectFromNs: detectFromNs,
        dnsQuerySucceeded: dnsQuerySucceeded
    };
});
