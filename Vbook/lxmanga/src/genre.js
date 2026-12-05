load('config.js');

function execute() {
    var response = fetch(BASE_URL + "/the-loai");
    if (response.ok) {
        var doc = response.html();
        var genreList = [];
        var addedUrls = {};
        var el = doc.select("a[href*='/the-loai/']");

        for (var i = 0; i < el.size(); i++) {
            var e = el.get(i);
            var href = e.attr("href");
            var title = e.text().trim();

            href = normalizeUrl(href);
            if (href && title && !addedUrls[href]) {
                var key = href.replace(/\/+$/, '');
                addedUrls[key] = true;
                genreList.push({
                    title: title,
                    input: key,
                    script: "gen.js"
                });
            }
        }
        return Response.success(genreList);
    }
    return null;
}
