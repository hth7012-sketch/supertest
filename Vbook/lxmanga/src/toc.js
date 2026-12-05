load('config.js');

function execute(url) {
    url = url.replace(/^(?:https?:\/\/)?(?:[^@\n]+@)?(?:www\.)?([^:\/\n?]+)/img, BASE_URL);
    var response = fetch(url);
    if (response.ok) {
        var doc = response.html();
        var list = [];
        // Lấy đường dẫn gốc của truyện (vd: /truyen/imaizumi-dua-ca-bay-gyaru-ve-nha-minh)
        var storyPath = url.replace(BASE_URL, "").split("?")[0].replace(/\/$/, "");
        var el = doc.select("ul.overflow-y-auto a");

        for (var i = 0; i < el.size(); i++) {
            var e = el.get(i);
            var name = e.select("span.text-ellipsis").text().trim();
            var href = e.attr("href");

            // Chỉ nhận link chương thuộc đúng bộ truyện này (loại bỏ hoàn toàn Top 20 manga)
            if (name && href && href.indexOf(storyPath + "/") >= 0) {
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
