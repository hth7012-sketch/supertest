load('config.js');

function execute(url) {
    url = normalizeUrl(url);
    var response = fetch(url);
    if (response.ok) {
        var doc = response.html();

        var coverEl = doc.select(".cover-frame .cover").first();
        var coverStyle = coverEl ? coverEl.attr("style") : "";
        var coverMatch = coverStyle ? coverStyle.match(/url\(['"]?(.*?)['"]?\)/) : null;
        var cover = coverMatch ? normalizeUrl(coverMatch[1]) : "";
        if (!cover && coverEl) cover = normalizeUrl(coverEl.attr("data-bg"));

        var genres = [];
        var genreEls = doc.select("a[href*='/the-loai/']");
        for (var i = 0; i < genreEls.size(); i++) {
            var genre = genreEls.get(i).text().trim();
            if (genre && genres.indexOf(genre) < 0) genres.push(genre);
        }

        var author = doc.select("a[href*='/tac-gia/']").text().trim();
        if (!author) author = "Đang cập nhật";

        var nameEl = doc.select("span.grow.text-lg.font-semibold").first();
        if (!nameEl) nameEl = doc.select("h1").first();
        var name = nameEl ? nameEl.text().trim() : "";

        var infoEl = doc.select(".md\\:col-span-2 .grow").first();
        var infoText = infoEl ? infoEl.text() : doc.text();
        var detailEl = doc.select(".description, [id*='description'], .md\\:col-span-2 .grow").first();
        var detail = detailEl ? detailEl.html() : "";
        if (!detail) detail = genres.length > 0 ? "Thể loại: " + genres.join(", ") : "";

        return Response.success({
            name: name,
            cover: cover,
            host: BASE_URL,
            author: author,
            description: genres.length > 0 ? "Thể loại: " + genres.join(", ") : "",
            detail: detail,
            ongoing: infoText.indexOf("Đang tiến hành") >= 0 || infoText.indexOf("ongoing") >= 0
        });
    }
    return null;
}
