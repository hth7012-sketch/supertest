load('config.js');

function execute() {
    return Response.success([
        { title: "Mới cập nhật", input: "/danh-sach?sort=-updated_at", script: "gen.js" },
        { title: "Xem nhiều nhất", input: "/danh-sach?sort=-views", script: "gen.js" },
        { title: "Truyện mới", input: "/danh-sach?sort=-created_at", script: "gen.js" }
    ]);
}
