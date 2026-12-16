# real-space-page

Real Space is a static website for PARSEC, NanoGW and the associated
research publications. The complete deployable site is in
`docs/`. No build or package installation is required.

## Preview and check

From the repository root, run these commands with Python 3.10 or later.

```sh
python3 verify.py
python3 -m http.server 8000 --bind localhost --directory docs
```

Open [the local site](http://localhost:8000/). Press Ctrl+C to stop the server.
Use HTTP for site search, which reads the local publications page
on demand. Search terms stay in the browser. For GitHub Pages, the publishing
source is the `main` branch and the `/docs` folder.

## Content and maintenance

- `docs/index.html` is the homepage. The navigation and footer appear in all
  four main HTML documents so the main links work without JavaScript.
- `docs/software/` links to the public project repositories and user guides.
  `docs/about/` covers methods, books, the original gallery and acknowledgements.
- `docs/publications/index.html` contains the article list and BibTeX entries.
  The export button includes the currently filtered selection.
- `docs/assets/` contains local styles, scripts, icons and the Roboto Latin
  font with its SIL Open Font License in `OFL.txt`. The molecular and orbital
  illustrations are schematic, with no calculated data behind the diagrams.
- Five old routes lead to the relevant local section, including the former
  downloads, books, gallery, developers and acknowledgements pages.

## Migration record

See [the old-to-new site comparison](MIGRATION.md) for the destination of
each original page, publication deduplication, file counts, and
the changes to privacy and external dependencies.

The collection contains 100 unique publications. Update the checks in
`verify.py` alongside intentional changes to the collection.
