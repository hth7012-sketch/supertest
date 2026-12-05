load('config.js');

function execute(url) {
    if (url.startsWith("/")) {
        url = BASE_URL + url;
    } else {
        url = url.replace(/^(?:https?:\/\/)?(?:[^@\n]+@)?(?:www\.)?([^:\/\n?]+)/img, BASE_URL);
    }

    var browser = Engine.newBrowser();
    browser.block([".*doubleclick.*", ".*googlesyndication.*", ".*adserver.*", ".*popads.*", ".*shopee.*", ".*lazada.*"]);
    browser.launch(url, 15000);

    // Hàm tạo đoạn JS tự động bấm nút SweetAlert2 (button.swal2-confirm), cuộn trang và ghép ảnh vào #vbook-out
    var jsWorker = ""
        + "window.open = function() { return null; };"
        + "var confirmBtn = document.querySelector('button.swal2-confirm');"
        + "if (confirmBtn && confirmBtn.offsetParent !== null && !confirmBtn.disabled) {"
        + "    confirmBtn.click();"
        + "} else {"
        + "    var containers = document.querySelectorAll('[id^=\"puzzle-container-img-\"]');"
        + "    var normalImgs = document.querySelectorAll('img');"
        + "    var validImgs = [];"
        + "    for (var k = 0; k < normalImgs.length; k++) {"
        + "        var s = normalImgs[k].getAttribute('data-src') || normalImgs[k].getAttribute('src') || '';"
        + "        if (s.indexOf('http') === 0 && s.indexOf('.gif') < 0 && s.indexOf('/gifs/') < 0 && s.indexOf('/covers/') < 0 && s.indexOf('logo') < 0 && s.indexOf('icon') < 0) {"
        + "            validImgs.push(s);"
        + "        }"
        + "    }"
        + "    if (containers.length > 0 || validImgs.length >= 3) {"
        + "        window.scrollBy(0, 3000);"
        + "        window._vbookScrollCount = (window._vbookScrollCount || 0) + 1;"
        + "        if (window._vbookScrollCount >= 3 && !document.getElementById('vbook-out')) {"
        + "            var out = [];"
        + "            if (containers.length > 0) {"
        + "                for (var c = 0; c < containers.length; c++) {"
        + "                    var box = containers[c];"
        + "                    var pieces = box.querySelectorAll('canvas.puzzle-piece');"
        + "                    if (pieces.length === 0) continue;"
        + "                    var origW = parseInt(box.getAttribute('data-original-width')) || box.offsetWidth;"
        + "                    var origH = parseInt(box.getAttribute('data-original-height')) || box.offsetHeight;"
        + "                    var scaleX = origW / (box.offsetWidth || origW);"
        + "                    var scaleY = origH / (box.offsetHeight || origH);"
        + "                    var merged = document.createElement('canvas');"
        + "                    merged.width = origW; merged.height = origH;"
        + "                    var ctx = merged.getContext('2d');"
        + "                    for (var p = 0; p < pieces.length; p++) {"
        + "                        var pc = pieces[p];"
        + "                        ctx.drawImage(pc, Math.round((parseFloat(pc.style.left)||0)*scaleX), Math.round((parseFloat(pc.style.top)||0)*scaleY), Math.round((parseFloat(pc.style.width)||pc.width)*scaleX), Math.round((parseFloat(pc.style.height)||pc.height)*scaleY));"
        + "                    }"
        + "                    out.push(merged.toDataURL('image/jpeg', 0.85));"
        + "                }"
        + "            } else {"
        + "                out = validImgs;"
        + "            }"
        + "            var div = document.createElement('div');"
        + "            div.id = 'vbook-out';"
        + "            div.style.display = 'none';"
        + "            div.textContent = JSON.stringify(out);"
        + "            document.body.appendChild(div);"
        + "        }"
        + "    }"
        + "}";

    var rawJson = "";
    var lastDoc = null;

    // Lặp tối đa 20 nhịp (mỗi nhịp 1.5s): liên tục bấm button.swal2-confirm dù trang có reload bao nhiêu lần
    for (var t = 0; t < 20; t++) {
        browser.callJs(jsWorker, 1500);
        lastDoc = browser.html();
        if (lastDoc) {
            var outEl = lastDoc.select("#vbook-out");
            if (outEl.size() > 0) {
                rawJson = outEl.text().trim();
                if (rawJson.length > 5) break;
            }
        }
    }

    browser.close();

    if (!rawJson) {
        var title = lastDoc ? lastDoc.title() : "NO_DOC";
        var hasSwal = lastDoc ? lastDoc.select("button.swal2-confirm").size() : -1;
        return Response.error("Chưa lấy được ảnh | Title: " + title + " | Nút swal2 còn lại: " + hasSwal);
    }

    var data = JSON.parse(rawJson);
    if (data && data.length > 0) {
        return Response.success(data);
    }
    return Response.error("Danh sách ảnh rỗng sau khi xử lý tại: " + url);
}
