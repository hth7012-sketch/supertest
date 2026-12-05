load('config.js');

function execute(url) {
    if (url.startsWith("/")) {
        url = BASE_URL + url;
    } else {
        url = url.replace(/^(?:https?:\/\/)?(?:[^@\n]+@)?(?:www\.)?([^:\/\n?]+)/img, BASE_URL);
    }

    var browser = Engine.newBrowser();
    // Chặn các trang quảng cáo mở tab mới hoặc chuyển hướng ra ngoài domain lxmanga
    browser.block([".*doubleclick.*", ".*googlesyndication.*", ".*adserver.*", ".*popads.*", ".*shopee.*", ".*lazada.*"]);
    
    // Mở trang chương và chờ tối đa 20 giây
    browser.launch(url, 20000);

    // Kiểm tra xem trang có bị trắng (<html><head></head><body></body></html>) không; nếu trắng thì ép reload bằng JS
    var bodyLen = browser.callJs("return document.body ? document.body.innerHTML.length : 0;", 2000);
    if (!bodyLen || parseInt(bodyLen) < 50) {
        browser.callJs("window.location.href = '" + url + "';", 5000);
    }

    var scriptExtract = ""
        + "window.open = function() { return null; };"
        + "window._vbookResult = null;"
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
        + "           window._vbookResult = JSON.stringify(out);"
        + "       }"
        + "   }"
        + "}, 1200);";

    browser.callJs(scriptExtract, 2000);

    var raw = null;
    for (var t = 0; t < 15; t++) {
        var r = browser.callJs("return window._vbookResult;", 1500);
        if (r && r !== "null" && r !== "undefined" && r.length > 10) {
            raw = r;
            break;
        }
    }

    var debugUrl = browser.callJs("return window.location.href;", 1000);
    var debugHtml = browser.callJs("return document.body ? document.body.innerText.substring(0, 120) : 'EMPTY';", 1000);
    browser.close();

    if (!raw) {
        return Response.error("URL hiện tại: " + debugUrl + " | Nội dung: " + debugHtml);
    }

    var data = JSON.parse(raw);
    if (data && data.length > 0) {
        return Response.success(data);
    }
    return Response.error("Không có ảnh tại: " + debugUrl);
}
