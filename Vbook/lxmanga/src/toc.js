load('config.js');

function execute(url) {
    url = normalizeUrl(url);
    var response = fetch(url);
    if (response.ok) {
        var doc = response.html();
        var list = [];
        var storyPath = url.replace(BASE_URL, "").split("?")[0].replace(/\/$/, "");
        var el = doc.select("ul.overflow-y-auto a");
        var seen = {};

        for (var i = 0; i < el.size(); i++) {
            var e = el.get(i);
            var name = e.select("span.text-ellipsis").text().trim();
            var href = e.attr("href");

            if (name && href && href.indexOf(storyPath + "/") >= 0) {
                href = normalizeUrl(href);
                if (seen[href]) continue;
                seen[href] = true;
                list.unshift({
                    name: name,
                    url: href,
                    host: BASE_URL
                });
            }
        }
        return Response.success(list);
    }
    return null;
}
