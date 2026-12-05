load('config.js');

function execute(url) {
    url = url.replace(/^(?:https?:\/\/)?(?:[^@\n]+@)?(?:www\.)?([^:\/\n?]+)/img, BASE_URL);
    var response = fetch(url);
    if (response.ok) {
        var doc = response.html();
        var list = [];
        var el = doc.select("ul.overflow-y-auto a");

        for (var i = 0; i < el.size(); i++) {
            var e = el.get(i);
            var name = e.select("span.text-ellipsis").text().trim();
            var href = e.attr("href");

            // Chỉ lấy các thẻ <a> thực sự có tên chương và đường dẫn hợp lệ (bỏ qua 84 thẻ ảnh rỗng tên)
            if (name && href) {
                list.unshift({
                    name: name,
                    url: href,
                    host: BASE_URL
                });
            }
        }

        // Nếu không tìm thấy chương nào (truyện OneShot hiển thị thẳng ảnh), tạo 1 chương duy nhất
        if (list.length === 0) {
            list.push({
                name: "OneShot",
                url: url,
                host: BASE_URL
            });
        }

        return Response.success(list);
    }
    return null;
}

