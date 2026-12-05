load('config.js');

function execute(url) {
    url = url.replace(/^(?:https?:\/\/)?(?:[^@\n]+@)?(?:www\.)?([^:\/\n?]+)/img, BASE_URL);

    var browser = Engine.newBrowser();
    browser.launch(url, 8000);

    // Chặn popup quảng cáo, tự bấm nút "OK / Tiếp tục / Đọc" và cuộn trang để load lazy-load
    var scriptAutoClick = ""
        + "window.open = function() { return null; };"
        + "var count = 0;"
        + "var timer = setInterval(function() {"
        + "   var btns = document.querySelectorAll('button, a');"
        + "   for (var i = 0; i < btns.length; i++) {"
        + "       var txt = (btns[i].innerText || '').trim();"
        + "       if (txt.indexOf('OK') >= 0 || txt.indexOf('tiếp tục') >= 0 || txt.indexOf('Tiếp tục') >= 0) {"
        + "           btns[i].click();"
        + "           break;"
        + "       }"
        + "   }"
        + "   window.scrollBy(0, 1500);"
        + "   count++;"
        + "   if (count >= 6) clearInterval(timer);"
        + "}, 1000);";

    browser.callJs(scriptAutoClick, 7000);

    var doc = browser.html();
    browser.close();

    if (doc) {
        var data = [];
        // Ưu tiên lấy ảnh trong khung nội dung chap; nếu không có (OneShot) thì quét toàn bộ img
        var imgs = doc.select("#content_chap img, .chapter-content img, .box-chap img");
        if (imgs.size() === 0) {
            imgs = doc.select("img");
        }

        for (var i = 0; i < imgs.size(); i++) {
            var e = imgs.get(i);
            var link = e.attr("data-src") || e.attr("data-original") || e.attr("data-lazy-src") || e.attr("src");

            if (!link) continue;
            link = link.trim();

            if (link.startsWith("//")) {
                link = "https:" + link;
            }

            // Loại bỏ ảnh rác: base64 placeholder, gif quảng cáo, avatar, ảnh bìa, logo/icon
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
        return Response.success(data);
    }
    return null;
}
