load('config.js');

function execute(url) {
    url = url.replace(/^(?:https?:\/\/)?(?:[^@\n]+@)?(?:www\.)?([^:\/\n?]+)/img, BASE_URL);
    var response = fetch(url);
    if (response.ok) {
        var doc = response.html();

        // Tách link ảnh bìa từ thuộc tính style="background-image: url('...')"
        var coverStyle = doc.select(".cover-frame .cover").first().attr("style");
        var coverMatch = coverStyle.match(/url\(['"]?(.*?)['"]?\)/);
        var cover = coverMatch ? coverMatch[1] : "";

        // Lấy danh sách thể loại
        var genres = [];
        var genreEls = doc.select("a[href*='/the-loai/']");
        for (var i = 0; i < genreEls.size(); i++) {
            genres.push(genreEls.get(i).text().trim());
        }

        // Lấy tác giả
        var author = doc.select("a[href*='/tac-gia/']").text().trim();
        if (!author) author = "Đang cập nhật";

        var infoText = doc.select(".md\\:col-span-2 .grow").first().text();

        return Response.success({
            name: doc.select("span.grow.text-lg.font-semibold").first().text().trim(),
            cover: cover,
            host: BASE_URL,
            author: author,
            description: genres.length > 0 ? "Thể loại: " + genres.join(", ") : "",
            detail: doc.select(".md\\:col-span-2 .grow").first().html(),
            ongoing: infoText.indexOf("Đang tiến hành") >= 0
        });
    }
    return null;
}
