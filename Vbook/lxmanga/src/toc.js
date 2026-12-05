load('config.js');

function execute(url) {
    url = url.replace(/^(?:https?:\/\/)?(?:[^@\n]+@)?(?:www\.)?([^:\/\n?]+)/img, BASE_URL);
    var response = fetch(url);
    if (response.ok) {
        var doc = response.html();
        var list = [];
        var el = doc.select("ul.overflow-y-auto a");

        for (var i = 0; i < el.size(); i++) {
            var e = el.get(i);
            var name = e.select("span.text-ellipsis").text().trim();
            var href = e.attr("href");

            if (name && href) {
                if (href.startsWith("/")) {
                    href = BASE_URL + href;
                }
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
