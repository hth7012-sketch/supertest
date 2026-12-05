load('config.js');

function execute(url) {
    url = url.replace(/^(?:https?:\/\/)?(?:[^@\n]+@)?(?:www\.)?([^:\/\n?]+)/img, BASE_URL);

    var browser = Engine.newBrowser();
    browser.launch(url, 6000);

    // 1. Chặn web tự mở tab quảng cáo mới (window.open)
    // 2. Tự động bấm nút "OK, tiếp tục" tối đa 6 lần liên tiếp
    var scriptAutoClick = ""
        + "window.open = function() { return null; };"
        + "var count = 0;"
        + "var timer = setInterval(function() {"
        + "   var btns = document.querySelectorAll('button, a');"
        + "   for (var i = 0; i < btns.length; i++) {"
        + "       var txt = btns[i].innerText || '';"
        + "       if (txt.indexOf('OK') >= 0 || txt.indexOf('tiếp tục') >= 0) {"
        + "           btns[i].click();"
        + "           break;"
        + "       }"
        + "   }"
        + "   count++;"
        + "   if (count >= 6) clearInterval(timer);"
        + "}, 1000);";

    // Chạy script tự động bấm trong 7 giây
    browser.callJs(scriptAutoClick, 7000);

    var doc = browser.html();
    browser.close();

    if (doc) {
        var data = [];
        var imgs = doc.select("img");

        for (var i = 0; i < imgs.size(); i++) {
            var e = imgs.get(i);
            var link = e.attr("data-src");
            if (!link) link = e.attr("data-original");
            if (!link) link = e.attr("src");

            // Lọc đúng ảnh truyện từ server ảnh của LXManga
            if (link && (link.indexOf("s3.lxmanga") >= 0 || link.indexOf("/images/") >= 0) && link.indexOf("/gifs/") < 0 && link.indexOf("/covers/") < 0) {
                if (link.startsWith("//")) {
                    link = "https:" + link;
                }
                data.push({
                    link: link,
                    headers: {
                        "Referer": BASE_URL + "/"
                    }
                });
            }
        }
        return Response.success(data);
    }
    return null;
}
