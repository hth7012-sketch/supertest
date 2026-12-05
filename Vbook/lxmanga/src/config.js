var BASE_URL = 'https://lxmanga.top';
try {
    if (CONFIG_URL) {
        BASE_URL = CONFIG_URL;
    }
} catch (error) {
}

BASE_URL = BASE_URL.replace(/\/+$/, '');

function normalizeUrl(url) {
    if (!url) return '';
    url = url.trim();
    if (url.indexOf('//') === 0) return 'https:' + url;
    if (url.indexOf('/') === 0) return BASE_URL + url;
    if (/^https?:\/\//i.test(url)) return url;
    return BASE_URL + '/' + url;
}

function replacePage(url, page) {
    url = normalizeUrl(url);
    url = url.replace(/([?&])page=[^&#]*(&?)/, function (match, separator, amp) {
        return separator === '?' ? '?page=' + page + (amp ? '&' : '') : '&page=' + page + (amp ? '&' : '');
    });
    if (!/[?&]page=[^&#]*/.test(url)) {
        url += (url.indexOf('?') >= 0 ? '&' : '?') + 'page=' + page;
    }
    return url;
}
