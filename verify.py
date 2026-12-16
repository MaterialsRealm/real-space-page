"""Check the static site offline with the Python standard library."""

from hashlib import sha256
from html.parser import HTMLParser
from pathlib import Path
import re
from urllib.parse import unquote, urljoin, urlsplit

ROOT = Path(__file__).resolve().parent / "docs"
PROJECTS = [
    [
        "PARSEC-real-space-code",
        "PARSEC"
    ],
    [
        "PARSEC-real-space-code",
        "NanoGW"
    ],
    [
        "PARSEC-real-space-code",
        "Matlab_Real_Space"
    ]
]
BASE = "https://preview.invalid/project/"


def require(condition, message):
    if not condition:
        raise ValueError(message)


class Page(HTMLParser):
    def __init__(self, path):
        super().__init__()
        self.path = path
        self.ids = set()
        self.links = []
        self.feed((ROOT / path).read_text(encoding="utf-8"))
        self.close()

    def handle_starttag(self, tag, attributes):
        attrs = dict(attributes)
        require(tag not in {"iframe", "embed", "object", "base", "form"}, f"Embedded content in {self.path}")
        require(not any(k.startswith("on") for k in attrs), f"Inline handler in {self.path}")
        if tag == "script":
            require("src" in attrs, f"Inline script in {self.path}")
        if "id" in attrs:
            require(attrs["id"] not in self.ids, f"Duplicate id in {self.path}")
            self.ids.add(attrs["id"])
        for key in ("src", "href", "action", "poster"):
            if key in attrs:
                self.links.append((tag, attrs[key]))
        if tag == "meta" and attrs.get("http-equiv", "").lower() == "refresh":
            self.links.append((tag, attrs["content"].split("url=", 1)[1]))


def check_links(files):
    pages = {n: Page(n) for n in files if n.endswith(".html")}
    for name, page in pages.items():
        for tag, href in page.links:
            raw = urlsplit(href)
            if raw.scheme or raw.netloc:
                require(tag == "a" and raw.scheme == "https" and raw.netloc == "github.com"
                        and not raw.query and not raw.fragment and raw.path.split("/")[1:3] in PROJECTS,
                        f"Unapproved external reference in {name}")
                continue
            path = urlsplit(urljoin(BASE + name, href))
            require(path.path.startswith("/project/"), f"Reference leaves the project in {name}")
            target = unquote(path.path.removeprefix("/project/"))
            if not target or target.endswith("/"):
                target += "index.html"
            require(target in files, f"Missing target in {name}")
            if target in pages and path.fragment:
                require(unquote(path.fragment) in pages[target].ids, f"Broken fragment in {name}")
    for css in ROOT.rglob("*.css"):
        for asset in re.findall(r"""url\(\s*['"]?([^'")]+)""", css.read_text(encoding="utf-8")):
            resource = (css.parent / asset).resolve()
            require(resource.is_relative_to(ROOT) and resource.is_file(), "Missing or external CSS asset")
    return len(pages)


def main():
    files = {}
    for path in ROOT.rglob("*"):
        require(not path.is_symlink(), "Symlink inside the site")
        if path.is_file() and path.name != ".DS_Store" and not path.name.startswith("._"):
            files[path.relative_to(ROOT).as_posix()] = sha256(path.read_bytes()).digest()
    require(len(files) == len(set(files.values())), "Duplicate file in the site")
    pages = check_links(files)
    publication_page = (ROOT / "publications/index.html").read_text(encoding="utf-8")
    keys = re.findall(r"<pre>@article\{([^,]+),", publication_page)
    titles = re.findall(r'<article class="paper".*?<h2>(.*?)</h2>', publication_page, re.S)
    require(len(keys) == len(set(keys)) == len(titles) == len(set(titles)) == 100,
            "Publication count, citation keys or titles changed")
    print(f"Verified {len(files)} unique files, {pages} HTML documents and {len(keys)} publications.")


if __name__ == "__main__":
    main()
