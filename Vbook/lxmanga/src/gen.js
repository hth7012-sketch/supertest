load('config.js');

function execute(url, page) {
    if (!page) page = '1';
    var targetUrl = replacePage(url, page);

    var response = fetch(targetUrl);
    if (response.ok) {
        var doc = response.html();
        var novelList = [];

        var next = "";
        var nextBtn = doc.select("a[rel=next]").first();
        if (nextBtn) {
            next = (parseInt(page) + 1).toString();
        }

        var el = doc.select("a:has(.cover-frame)");
        for (var i = 0; i < el.size(); i++) {
            var e = el.get(i);
            var coverDiv = e.select(".cover").first();
            if (coverDiv) {
                var cover = coverDiv.attr("data-bg");
                if (!cover) cover = coverDiv.attr("data-src");
                if (!cover) {
                    var style = coverDiv.attr("style");
                    var match = style ? style.match(/url\(['"]?(.*?)['"]?\)/) : null;
                    cover = match ? match[1] : "";
                }

                var name = coverDiv.attr("aria-label") || e.attr("title") || "";
                var link = e.attr("href");
                if (!name || !link) continue;

                novelList.push({
                    name: name,
                    link: normalizeUrl(link),
                    description: "",
                    cover: normalizeUrl(cover),
                    host: BASE_URL
                });
            }
        }

        if (novelList.length > 0 && !next) {
            var current = parseInt(page);
            if (current < 1000) next = (current + 1).toString();
        }
        return Response.success(novelList, next);
    }

    return null;
}
