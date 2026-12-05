load('config.js');

function execute(url) {
    url = normalizeUrl(url);

    function collectImages(doc) {
        var data = [];
        var seen = {};
        var imgs = doc.select("#image-container img.lazy-image, #content_chap img, .chapter-content img, .box-chap img, img.lazy-image");
        for (var i = 0; i < imgs.size(); i++) {
            var img = imgs.get(i);
            var link = img.attr("data-src")
                || img.attr("data-original")
                || img.attr("data-lazy-src")
                || img.attr("src");
            if (!link) continue;
            link = normalizeUrl(link.trim());
            var lower = link.toLowerCase();
            if (!/^https?:\/\//.test(link)
                || lower.indexOf("data:image") >= 0
                || /\.gif(?:\?|$)/.test(lower)
                || lower.indexOf("/gifs/") >= 0
                || lower.indexOf("/covers/") >= 0
                || lower.indexOf("/avatars/") >= 0
                || lower.indexOf("logo") >= 0
                || lower.indexOf("icon") >= 0
                || seen[link]) continue;
            seen[link] = true;
            data.push(link);
        }
        return data;
    }

    var response = fetch(url, {
        headers: {
            "Referer": BASE_URL + "/",
            "User-Agent": "Mozilla/5.0 (Linux; Android 13) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Mobile Safari/537.36"
        }
    });
    if (response.ok) {
        var directImages = collectImages(response.html());
        if (directImages.length > 0) return Response.success(directImages);
    }

    var browser = null;
    var lastDoc = null;
    try {
        browser = Engine.newBrowser();
        browser.block([".*doubleclick.*", ".*googlesyndication.*", ".*adserver.*", ".*popads.*", ".*shopee.*", ".*lazada.*"]);
        browser.launch(url, 15000);

        var jsWorker = ""
            + "window.open = function() { return null; };"
            + "var confirmBtns = document.querySelectorAll('button.swal2-confirm, button[class*=swal2-confirm]');"
            + "for (var i = 0; i < confirmBtns.length; i++) {"
            + "    var btn = confirmBtns[i];"
            + "    if (btn.offsetParent !== null && !btn.disabled) { btn.click(); break; }"
            + "}"
            + "window.scrollBy(0, 3000);"
            + "var containers = document.querySelectorAll('[id^=\"puzzle-container-img-\"]');"
            + "var normalImgs = document.querySelectorAll('img');"
            + "var out = [];"
            + "for (var c = 0; c < containers.length; c++) {"
            + "    var box = containers[c];"
            + "    var pieces = box.querySelectorAll('canvas.puzzle-piece');"
            + "    if (pieces.length === 0) continue;"
            + "    var origW = parseInt(box.getAttribute('data-original-width')) || box.offsetWidth;"
            + "    var origH = parseInt(box.getAttribute('data-original-height')) || box.offsetHeight;"
            + "    var scaleX = origW / (box.offsetWidth || origW);"
            + "    var scaleY = origH / (box.offsetHeight || origH);"
            + "    var merged = document.createElement('canvas');"
            + "    merged.width = origW; merged.height = origH;"
            + "    var ctx = merged.getContext('2d');"
            + "    for (var p = 0; p < pieces.length; p++) {"
            + "        var pc = pieces[p];"
            + "        ctx.drawImage(pc, Math.round((parseFloat(pc.style.left)||0)*scaleX), Math.round((parseFloat(pc.style.top)||0)*scaleY), Math.round((parseFloat(pc.style.width)||pc.width)*scaleX), Math.round((parseFloat(pc.style.height)||pc.height)*scaleY));"
            + "    }"
            + "    out.push(merged.toDataURL('image/jpeg', 0.85));"
            + "}"
            + "if (out.length === 0) {"
            + "    for (var k = 0; k < normalImgs.length; k++) {"
            + "        var s = normalImgs[k].getAttribute('data-src') || normalImgs[k].getAttribute('data-original') || normalImgs[k].getAttribute('src') || '';"
            + "        if (s.indexOf('http') === 0 && s.indexOf('.gif') < 0 && s.indexOf('/gifs/') < 0 && s.indexOf('/covers/') < 0 && s.indexOf('logo') < 0 && s.indexOf('icon') < 0) out.push(s);"
            + "    }"
            + "}"
            + "var div = document.getElementById('vbook-out');"
            + "if (!div) { div = document.createElement('div'); div.id = 'vbook-out'; div.style.display = 'none'; document.body.appendChild(div); }"
            + "div.textContent = JSON.stringify(out);";

        for (var attempt = 0; attempt < 20; attempt++) {
            browser.callJs(jsWorker, 1500);
            lastDoc = browser.html();
            if (lastDoc) {
                var outEl = lastDoc.select("#vbook-out");
                if (outEl.size() > 0) {
                    var rawJson = outEl.text().trim();
                    if (rawJson.length > 5) {
                        var data = JSON.parse(rawJson);
                        if (data && data.length > 0) return Response.success(data);
                    }
                }
                var browserImages = collectImages(lastDoc);
                if (browserImages.length > 0) return Response.success(browserImages);
            }
        }
    } catch (error) {
        return Response.error("Không thể mở trang chương: " + error);
    } finally {
        if (browser) browser.close();
    }

    var title = lastDoc ? lastDoc.title() : "NO_DOC";
    return Response.error("Chưa lấy được ảnh của chương | URL: " + url + " | Title: " + title);
}
