load('config.js');

function execute(url) {
    if (url.startsWith("/")) {
        url = BASE_URL + url;
    } else {
        url = url.replace(/^(?:https?:\/\/)?(?:[^@\n]+@)?(?:www\.)?([^:\/\n?]+)/img, BASE_URL);
    }

    var browser = Engine.newBrowser();
    browser.launch(url, 15000);

    // Script chạy trong trang: tự bấm xác minh, cuộn tải hết puzzle canvas, và ghép 36 mảnh mỗi trang thành 1 ảnh Base64
    var scriptMergePuzzle = ""
        + "window.open = function() { return null; };"
        + "window._vbookImages = null;"
        + "var _step = 0;"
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
        + "   if (!clicked && containers.length > 0) {"
        + "       window.scrollBy(0, 2500);"
        + "       _step++;"
        + "       if (_step >= 4) {"
        + "           clearInterval(_timer);"
        + "           var result = [];"
        + "           for (var c = 0; c < containers.length; c++) {"
        + "               var box = containers[c];"
        + "               var pieces = box.querySelectorAll('canvas.puzzle-piece');"
        + "               if (pieces.length === 0) continue;"
        + "               var origW = parseInt(box.getAttribute('data-original-width')) || box.offsetWidth;"
        + "               var origH = parseInt(box.getAttribute('data-original-height')) || box.offsetHeight;"
        + "               var boxW = box.offsetWidth || origW;"
        + "               var boxH = box.offsetHeight || origH;"
        + "               var scaleX = origW / boxW;"
        + "               var scaleY = origH / boxH;"
        + "               var merged = document.createElement('canvas');"
        + "               merged.width = origW;"
        + "               merged.height = origH;"
        + "               var ctx = merged.getContext('2d');"
        + "               for (var p = 0; p < pieces.length; p++) {"
        + "                   var piece = pieces[p];"
        + "                   var left = parseFloat(piece.style.left) || 0;"
        + "                   var top = parseFloat(piece.style.top) || 0;"
        + "                   var pw = parseFloat(piece.style.width) || piece.width;"
        + "                   var ph = parseFloat(piece.style.height) || piece.height;"
        + "                   ctx.drawImage(piece, Math.round(left * scaleX), Math.round(top * scaleY), Math.round(pw * scaleX), Math.round(ph * scaleY));"
        + "               }"
        + "               result.push(merged.toDataURL('image/jpeg', 0.85));"
        + "           }"
        + "           window._vbookImages = JSON.stringify(result);"
        + "       }"
        + "   }"
        + "}, 1200);";

    browser.callJs(scriptMergePuzzle, 2000);

    var rawJson = null;
    // Chờ linh hoạt tối đa ~25 giây để bấm xong xác minh và ghép xong toàn bộ trang canvas
    for (var t = 0; t < 17; t++) {
        var res = browser.callJs("return window._vbookImages;", 1500);
        if (res && res !== "null" && res !== "undefined" && res.length > 10) {
            rawJson = res;
            break;
        }
    }

    browser.close();

    if (!rawJson) {
        return Response.error("Chưa ghép được ảnh puzzle (hoặc còn kẹt xác minh) tại: " + url);
    }

    try {
        var data = JSON.parse(rawJson);
        if (data && data.length > 0) {
            return Response.success(data);
        }
    } catch (e) {
        return Response.error("Lỗi giải mã dữ liệu ảnh: " + e.message);
    }

    return Response.error("Danh sách ảnh puzzle rỗng tại: " + url);
}
