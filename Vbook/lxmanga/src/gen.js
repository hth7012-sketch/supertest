load('config.js');

function execute(url, page) {
    if (!page) page = '1';

    // Nếu url chưa chứa tên miền thì nối thêm BASE_URL
    if (url.indexOf("http") !== 0) {
        url = BASE_URL + url;
    }

    // Xử lý nối tham số phân trang ?page= hoặc &page= cho LXManga
    var targetUrl = url;
    if (targetUrl.indexOf("?") >= 0) {
        targetUrl += "&page=" + page;
    } else {
        targetUrl += "?page=" + page;
    }

    var response = fetch(targetUrl);
    if (response.ok) {
        var doc = response.html();
        var novelList = [];

        // Tìm nút trang tiếp theo (nếu có) hoặc tự động tăng số trang
        var next = "";
        var nextBtn = doc.select("a[rel=next]").first();
        if (nextBtn) {
            next = (parseInt(page) + 1).toString();
        } else if (doc.select("a:has(.cover-frame)").size() > 0) {
            next = (parseInt(page) + 1).toString();
        }

        // Duyệt qua từng ô truyện của LXManga
        var el = doc.select("a:has(.cover-frame)");
        for (var i = 0; i < el.size(); i++) {
            var e = el.get(i);
            var coverDiv = e.select(".cover").first();
            if (coverDiv) {
                var cover = coverDiv.attr("data-bg");
                if (!cover) cover = coverDiv.attr("data-src");

                novelList.push({
                    name: coverDiv.attr("aria-label"),
                    link: e.attr("href"),
                    description: "",
                    cover: cover,
                    host: BASE_URL
                });
            }
        }

        return Response.success(novelList, next);
    }

    return null;
}
