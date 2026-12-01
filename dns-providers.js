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
            patterns: [/\.ns\.cloudflare\.com$/, /^ns\d+\.cloudflare\.com$/]
        },
        {
            id: 'godaddy',
            name: 'GoDaddy',
            platformGuided: true,
            patterns: [/\.domaincontrol\.com$/, /\.secureserver\.net$/]
        },
        {
            id: 'namecheap',
            name: 'Namecheap',
            platformGuided: true,
            patterns: [/\.registrar-servers\.com$/, /\.namecheaphosting\.com$/]
        },
        {
            id: 'hostinger',
            name: 'Hostinger',
            platformGuided: false,
            patterns: [/(?:^|\.)hostinger\.com$/, /\.dns-parking\.com$/]
        },
        {
            id: 'route53',
            name: 'Amazon Route 53',
            platformGuided: true,
            patterns: [/awsdns-\d+\.(com|net|org|co\.uk)$/]
        },
        {
            id: 'azure',
            name: 'Azure DNS',
            platformGuided: false,
            patterns: [/azure-dns\.(com|net|org|info)$/]
        },
        {
            id: 'squarespace',
            name: 'Squarespace',
            platformGuided: true,
            patterns: [/\.squarespacedns\.com$/]
        },
        {
            id: 'wix',
            name: 'Wix',
            platformGuided: true,
            patterns: [/\.wixdns\.net$/]
        },
        {
            id: 'donweb',
            name: 'DonWeb',
            platformGuided: false,
            patterns: [/(?:^|\.)donweb\.com$/, /(?:^|\.)hostmar\.com$/]
        },
        {
            id: 'namecom',
            name: 'Name.com',
            platformGuided: true,
            patterns: [/^ns\d+[a-z]*\.name\.com$/]
        },
        {
            id: 'siteground',
            name: 'SiteGround',
            platformGuided: true,
            patterns: [/^ns\d+\.siteground\.net$/]
        },
        {
            id: 'nicchile',
            name: 'NIC Chile',
            platformGuided: true,
            patterns: [/\.nic\.cl$/]
        },
        {
            id: 'cpanel',
            name: 'cPanel o hosting',
            platformGuided: true,
            patterns: []
        },
        {
            id: 'unknown',
            name: 'Otro proveedor',
            platformGuided: true,
            patterns: []
        }
    ];

    var PROVIDER_BY_ID = {};
    PROVIDERS.forEach(function (provider) {
        PROVIDER_BY_ID[provider.id] = provider;
    });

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

    function normalizeProviderId(raw) {
        if (!raw || typeof raw !== 'string') return '';
        var id = raw.trim().toLowerCase().replace(/[^a-z0-9]+/g, '');
        if (id === 'name' || id === 'nameid') return 'namecom';
        if (id === 'aws' || id === 'amazon' || id === 'amazonroute53') return 'route53';
        if (id === 'nic' || id === 'niccl') return 'nicchile';
        if (id === 'squarespacedomains' || id === 'googledomains') return 'squarespace';
        return PROVIDER_BY_ID[id] ? id : '';
    }

    function isSquarespaceCompanion(host) {
        return /\.nsone\.net$/.test(host);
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
        if (hasSquarespace) {
            classified = classified.filter(function (row) {
                return !(row.id === 'unknown' && isSquarespaceCompanion(row.host));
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
        normalizeProviderId: normalizeProviderId,
        normalizeNs: normalizeNs,
        detectFromNs: detectFromNs,
        dnsQuerySucceeded: dnsQuerySucceeded
    };
});
