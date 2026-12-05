load('config.js');

function execute(key, page) {
    if (!page) page = '1';
    var searchUrl = BASE_URL + "/tim-kiem?filter%5Bname%5D=" + encodeURIComponent(key) + "&page=" + page;

    var response = fetch(searchUrl);
    if (response.ok) {
        var doc = response.html();
        var novelList = [];
        var el = doc.select("a:has(.cover-frame)");

        for (var i = 0; i < el.size(); i++) {
            var e = el.get(i);
            var coverDiv = e.select(".cover").first();
            if (coverDiv) {
                var cover = coverDiv.attr("data-bg");
                if (!cover) cover = coverDiv.attr("data-src");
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

        var next = "";
        if (novelList.length > 0) {
            next = (parseInt(page) + 1).toString();
        }

        return Response.success(novelList, next);
    }
    return null;
}
