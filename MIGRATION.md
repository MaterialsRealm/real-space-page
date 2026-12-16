# Real Space website migration

The new site retains all 100 distinct publication records from the public
WordPress site captured on 15 December 2026. On 16 December 2026, the theme
and plugins were replaced with static HTML, local CSS and JavaScript. The site
requires no WordPress installation or build step. The element library and its
downloads are deferred.

## Where the old pages went

Paths are relative to the site's publishing directory. Three pages kept their
paths, five paths forward to local sections, one page is deferred and three
demo pages were retired. The new [About page](docs/about/index.html) gathers
the project background, teaching materials, gallery and acknowledgements.

| Old page | New destination | Change |
| --- | --- | --- |
| `/` | [Home](docs/index.html) | Introduces the research tools, with interactive orbital illustrations and links to the collections. |
| `/software/` | [Software](docs/software/index.html) | Brings together PARSEC and NanoGW, their input requirements, user guides and citation guidance. |
| `/downloads/` | [Software](docs/software/index.html) | Forwards to the project downloads and guides. |
| `/pseudopotentials/` | Deferred | This revision leaves out the library page, download files and element search. |
| `/publications/` | [Publications](docs/publications/index.html) | Combines six result pages into one collection with search, year filters, sorting and BibTeX export. |
| `/books/` | [Books and code](docs/about/index.html#books) | Forwards to the reading list and MATLAB examples. |
| `/gallery/` | [Project gallery](docs/about/index.html#gallery) | Forwards to three illustrations from the original pages. |
| `/acknowledgements/` | [Acknowledgements](docs/about/index.html#acknowledgements) | Forwards to the project history, contributions and research support. |
| `/developers/` | [Acknowledgements](docs/about/index.html#acknowledgements) | Forwards to a summary of contributions. Personal profiles and portraits were omitted. |
| `/contact/` | Retired | Removed the theme’s placeholder contact information. |
| `/packages/` | Retired | Removed the theme's sample pricing plans and testimonials. |
| `/sample-page/` | Retired | Removed the WordPress example page. |

The five forwarding pages use relative paths and include a link for browsers
that block automatic navigation. Direct links to old WordPress media paths
and paginated search results were not recreated.

## What was preserved

### Publications

The original six result pages contained 102 BibTeX entries from 1994 through
2023. Comparing title, year, journal, volume and page or article number yielded
100 distinct records. All 100 appear in the new collection. Two papers each
appeared twice with variations in the author fields.

| Paper | Original entries | New entries |
| --- | ---: | ---: |
| Silicon nanoshells, Physical Review B **80**, 153411 (2009) | 2 | 1 |
| General periodic and partially periodic systems, Physical Review B **78**, 075109 (2008) | 2 | 1 |

The merged 2009 entry retains the DOI supplied by one of the originals.
Public authorship remains in citations. Each BibTeX record has a unique key.
The comparison checks the supplied bibliography. It does not independently
verify citations against the journals.

### Deferred downloads

The original Software and Pseudopotentials pages each listed the same 94
element archives. This revision includes neither the archives nor their 122
input files. The software pages still explain the calculation inputs and link
to the public user guides. The navigation and site search omit the library
so visitors never encounter a download link to a missing file.

## Privacy and external dependencies

- The original homepage contained four unrelated links hidden in one-pixel
  blocks, including gambling links. Their domains and link text are absent
  from the new site, including the searchable text and page descriptions.
- The retained images are one book cover and three scientific illustrations.
  Their metadata was stripped. Personal contact details, profile links and
  camera identifiers were omitted.
- Search reads local pages on demand. Search terms stay in the browser.
  The site loads its scripts, styles, font and images locally. The six distinct
  external links lead to public software repositories, guides and a license
  on GitHub. Following them requires internet access.

## Size and file inventory

The old column counts the complete saved static copy of the original site.
The new column counts only the files committed under `docs/`, including the
publishing marker. These directory sizes exclude server software, databases,
project documentation and the private capture of HTTP responses.

| File category | Old site | New site |
| --- | ---: | ---: |
| HTML documents | 12 | 9 (4 main pages and 5 forwarding pages) |
| JavaScript | 62 | 2 |
| CSS | 12 | 1 |
| Font files | 50 | 1 |
| Raster images | 161 | 4 |
| SVG files | 9 | 2 |
| Element ZIP downloads | 94 | 0 (deferred) |
| License text, cursor and publishing marker | 3 | 2 |
| **Total files** | **403** | **21** |
| **Total bytes** | **43,457,866** | **681,850** |

The old ZIP downloads account for 9,840,332 bytes of the difference. Excluding
ZIP downloads from both sides gives 33,617,534 bytes for the old site and
681,850 bytes for this revision. All 21 committed site files have distinct
SHA-256 digests.

## Verification

Run `python3 verify.py` from a clean checkout with Python 3.10 or later.
It checks local links and fragments, remote link destinations against the
approved GitHub projects, duplicate files, publication titles and BibTeX keys.

The browser checks covered navigation, search, publication filters, BibTeX
export and the five forwarding paths. The orbital illustrations are schematic.
They do not represent computed research results.

The checkout contains the finished website for this revision. The private
HTTP capture and one-time conversion tools are excluded. The verifier checks
the committed files and does not rerun the conversion.
