load('config.js');

function execute(url) {
    if (url.startsWith("/")) {
        url = BASE_URL + url;
    } else {
        url = url.replace(/^(?:https?:\/\/)?(?:[^@\n]+@)?(?:www\.)?([^:\/\n?]+)/img, BASE_URL);
    }

    var doc = null;

    // Cách 1: Thử tải trực tiếp bằng fetch (vượt qua lỗi trình duyệt ngầm không load được)
    var response = fetch(url, {
        headers: {
            "Referer": BASE_URL + "/",
            "User-Agent": "Mozilla/5.0 (Linux; Android 13) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Mobile Safari/537.36"
        }
    });

    if (response.ok) {
        doc = response.html();
    }

    // Cách 2: Nếu fetch không lấy được HTML hoặc không thấy thẻ img, mới mở Browser
    if (!doc || doc.select("img").size() < 3) {
        var browser = Engine.newBrowser();
        browser.launch(url, 10000);
        browser.callJs("window.open = function(){ return null; }; window.scrollTo(0, document.body.scrollHeight);", 5000);
        doc = browser.html();
        browser.close();
    }

    if (!doc) {
        return Response.error("Không tải được trang: " + url);
    }

    var data = [];
    var imgs = doc.select("img");

    for (var i = 0; i < imgs.size(); i++) {
        var e = imgs.get(i);
        var link = e.attr("data-src") || e.attr("data-original") || e.attr("data-lazy-src") || e.attr("src");
        if (!link) continue;
        link = link.trim();

        if (link.startsWith("//")) {
            link = "https:" + link;
        } else if (link.startsWith("/")) {
            link = BASE_URL + link;
        }

        // Lọc đúng link ảnh (bỏ qua icon, logo, avatar, gif, ảnh bìa)
        if (link.startsWith("http")
            && link.indexOf("data:image") < 0
            && link.indexOf(".gif") < 0
            && link.indexOf("/gifs/") < 0
            && link.indexOf("/covers/") < 0
            && link.indexOf("/avatars/") < 0
            && link.indexOf("logo") < 0
            && link.indexOf("icon") < 0
            && data.indexOf(link) < 0) {
            data.push(link);
        }
    }

    if (data.length === 0) {
        return Response.error("0 ảnh tìm thấy tại URL: " + url);
    }

    return Response.success(data);
}
