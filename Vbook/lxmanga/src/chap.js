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

    // Tạo thẻ ẩn #vbook-out trong DOM để giao tiếp dữ liệu giữa JS và vBook
    var scriptInject = ""
        + "window.open = function() { return null; };"
        + "var _tick = 0;"
        + "var _timer = setInterval(function() {"
        + "   var btns = document.querySelectorAll('button, a');"
        + "   var clicked = false;"
        + "   for (var i = 0; i < btns.length; i++) {"
        + "       var txt = (btns[i].innerText || '').trim();"
        + "       if (txt.indexOf('OK, tiếp tục') >= 0 || txt === 'OK' || txt.indexOf('tiếp tục') >= 0) {"
        + "           if (!btns[i].disabled && btns[i].offsetParent !== null) {"
        + "               btns[i].click();"
        + "               clicked = true;"
        + "               break;"
        + "           }"
        + "       }"
        + "   }"
        + "   var containers = document.querySelectorAll('[id^=\"puzzle-container-img-\"]');"
        + "   var normalImgs = document.querySelectorAll('img');"
        + "   var validImgs = [];"
        + "   for (var k = 0; k < normalImgs.length; k++) {"
        + "       var s = normalImgs[k].getAttribute('data-src') || normalImgs[k].getAttribute('src') || '';"
        + "       if (s.indexOf('http') === 0 && s.indexOf('.gif') < 0 && s.indexOf('/gifs/') < 0 && s.indexOf('/covers/') < 0 && s.indexOf('logo') < 0 && s.indexOf('icon') < 0) {"
        + "           validImgs.push(s);"
        + "       }"
        + "   }"
        + "   if (!clicked && (containers.length > 0 || validImgs.length >= 3)) {"
        + "       window.scrollBy(0, 2500);"
        + "       _tick++;"
        + "       if (_tick >= 4) {"
        + "           clearInterval(_timer);"
        + "           var out = [];"
        + "           if (containers.length > 0) {"
        + "               for (var c = 0; c < containers.length; c++) {"
        + "                   var box = containers[c];"
        + "                   var pieces = box.querySelectorAll('canvas.puzzle-piece');"
        + "                   if (pieces.length === 0) continue;"
        + "                   var origW = parseInt(box.getAttribute('data-original-width')) || box.offsetWidth;"
        + "                   var origH = parseInt(box.getAttribute('data-original-height')) || box.offsetHeight;"
        + "                   var scaleX = origW / (box.offsetWidth || origW);"
        + "                   var scaleY = origH / (box.offsetHeight || origH);"
        + "                   var merged = document.createElement('canvas');"
        + "                   merged.width = origW; merged.height = origH;"
        + "                   var ctx = merged.getContext('2d');"
        + "                   for (var p = 0; p < pieces.length; p++) {"
        + "                       var pc = pieces[p];"
        + "                       ctx.drawImage(pc, Math.round((parseFloat(pc.style.left)||0)*scaleX), Math.round((parseFloat(pc.style.top)||0)*scaleY), Math.round((parseFloat(pc.style.width)||pc.width)*scaleX), Math.round((parseFloat(pc.style.height)||pc.height)*scaleY));"
        + "                   }"
        + "                   out.push(merged.toDataURL('image/jpeg', 0.85));"
        + "               }"
        + "           } else {"
        + "               out = validImgs;"
        + "           }"
        + "           var div = document.getElementById('vbook-out') || document.createElement('div');"
        + "           div.id = 'vbook-out';"
        + "           div.style.display = 'none';"
        + "           div.textContent = JSON.stringify(out);"
        + "           document.body.appendChild(div);"
        + "       }"
        + "   }"
        + "}, 1200);";

    browser.callJs(scriptInject, 2000);

    var rawJson = "";
    var lastDoc = null;

    // Đọc DOM thực tế qua browser.html() tối đa 15 lần (mỗi lần cách nhau 1.5s)
    for (var t = 0; t < 15; t++) {
        lastDoc = browser.html();
        if (lastDoc) {
            var outEl = lastDoc.select("#vbook-out");
            if (outEl.size() > 0) {
                rawJson = outEl.text().trim();
                if (rawJson.length > 5) break;
            }
        }
        // Ngủ 1.5 giây bằng callJs rỗng để chờ WebView xử lý
        browser.callJs("void(0);", 1500);
    }

    browser.close();

    if (!rawJson) {
        var title = lastDoc ? lastDoc.title() : "NO_DOC";
        var bodyPreview = lastDoc ? lastDoc.body().text().substring(0, 120) : "NO_BODY";
        return Response.error("Chưa lấy được #vbook-out | Title: " + title + " | Text: " + bodyPreview);
    }

    var data = JSON.parse(rawJson);
    if (data && data.length > 0) {
        return Response.success(data);
    }
    return Response.error("Mảng ảnh rỗng sau khi ghép canvas tại: " + url);
}
