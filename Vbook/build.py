# -*- coding: utf-8 -*-
"""Đóng gói tất cả plugin và tạo plugin.json tổng cho vBook.

Cách dùng:  python build.py
- Mỗi thư mục con có plugin.json + src/ là một plugin.
- Tạo <thư mục>/plugin.zip (gồm plugin.json, icon.png, src/).
- Tạo plugin.json ở thư mục gốc để thêm vào vBook làm "kho tiện ích".
Sửa GITHUB_USER / REPO / BRANCH bên dưới cho đúng repo của bạn.
"""
import json, os, zipfile

GITHUB_USER = "hth7012-sketch"
REPO = "supertest"
BRANCH = "main"
AUTHOR = "Hà Hiếu"
DESCRIPTION = "Kho tiện ích vBook cá nhân"

SKIP = {".git", ".github", "NClientV3", "__pycache__"}

ROOT = os.path.dirname(os.path.abspath(__file__))
RAW = "https://raw.githubusercontent.com/%s/%s/%s/Vbook" % (GITHUB_USER, REPO, BRANCH)


def build_zip(folder):
    out = os.path.join(folder, "plugin.zip")
    with zipfile.ZipFile(out, "w", zipfile.ZIP_DEFLATED) as z:
        z.write(os.path.join(folder, "plugin.json"), "plugin.json")
        icon = os.path.join(folder, "icon.png")
        if os.path.exists(icon):
            z.write(icon, "icon.png")
        src = os.path.join(folder, "src")
        for base, _, files in os.walk(src):
            for f in sorted(files):
                p = os.path.join(base, f)
                z.write(p, os.path.relpath(p, folder).replace(os.sep, "/"))


def main():
    data = []
    for name in sorted(os.listdir(ROOT)):
        folder = os.path.join(ROOT, name)
        pj = os.path.join(folder, "plugin.json")
        if name in SKIP or not os.path.isdir(folder) or not os.path.exists(pj) or not os.path.isdir(os.path.join(folder, "src")):
            continue
        with open(pj, encoding="utf-8") as f:
            meta = json.load(f)["metadata"]
        build_zip(folder)
        item = {
            "name": meta.get("name", name),
            "author": meta.get("author", AUTHOR),
            "path": "%s/%s/plugin.zip" % (RAW, name),
            "version": meta.get("version", 1),
            "source": meta.get("source", ""),
            "icon": "%s/%s/icon.png" % (RAW, name),
            "description": meta.get("description", ""),
            "type": meta.get("type", "novel"),
            "locale": meta.get("locale", "vi_VN"),
        }
        if meta.get("tag"):
            item["tag"] = meta["tag"]
        data.append(item)
        print("  + %-20s v%s" % (name, item["version"]))
    with open(os.path.join(ROOT, "plugin.json"), "w", encoding="utf-8") as f:
        json.dump({"metadata": {"author": AUTHOR, "description": DESCRIPTION}, "data": data}, f, ensure_ascii=False, indent=2)
    print("Xong: %d plugin -> plugin.json" % len(data))
    print("Link thêm vào vBook: %s/plugin.json" % RAW)


if __name__ == "__main__":
    main()