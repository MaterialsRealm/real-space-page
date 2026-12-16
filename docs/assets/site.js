"use strict";

const $ = (selector, root = document) => root.querySelector(selector);
const all = (selector, root = document) => Array.from(root.querySelectorAll(selector));
const show = node => { node.hidden = false; };
const words = text => text.trim().toLowerCase().normalize("NFD").replace(/\p{M}/gu, "").replace(/\s+/g, " ");
const matches = (text, query) => words(query).split(" ").every(term => words(text).includes(term));
const plural = (n, name) => n + " " + name + (n === 1 ? "" : "s");
const site = new URL("../", document.currentScript.src);

const menu = $(".mobile-toggle");
const nav = $("#nav");
function expand(open) {
  menu.setAttribute("aria-expanded", String(open));
  nav.classList.toggle("open", open);
}
$(".topbar").classList.add("enhanced");
menu.addEventListener("click", () => expand(!nav.classList.contains("open")));
nav.addEventListener("click", () => expand(false));
show(menu);

const sections = all(".reading section");
if (sections.length) {
  function trackSection() {
    const current = sections.filter(s => s.getBoundingClientRect().top < innerHeight / 3).pop() || sections[0];
    for (const link of all(".contents a")) {
      if (link.hash === "#" + current.id) link.setAttribute("aria-current", "location");
      else link.removeAttribute("aria-current");
    }
  }
  trackSection();
  window.addEventListener("scroll", trackSection, { passive: true });
}

function paperText(article) {
  return ["h2", ".authors", ".journal", "time"].map(sel => $(sel, article).textContent).join(" ");
}

function publicationList() {
  const list = $("#papers");
  const query = $("#paper-query");
  const year = $("#year");
  const order = $("#sort");
  const download = $("#export");
  const papers = all(".paper", list);
  const index = new Map(papers.map(node => [node, paperText(node)]));
  function filter() {
    const results = papers.filter(node => {
      node.hidden = !!(year.value && node.dataset.year !== year.value) || !matches(index.get(node), query.value);
      return !node.hidden;
    }).length;
    $("#paper-count").textContent = plural(results, "publication");
    download.disabled = !results;
    $(".empty").hidden = results !== 0;
  }
  function clear() {
    year.value = query.value = "";
    filter();
  }
  function targetPaper() {
    const paper = document.getElementById(location.hash.slice(1));
    if (!paper?.matches(".paper")) return;
    if (paper.hidden) clear();
    paper.scrollIntoView();
  }
  year.addEventListener("change", filter);
  query.addEventListener("input", filter);
  order.addEventListener("change", () => {
    const direction = order.value === "old" ? 1 : -1;
    list.append(...[...papers].sort((a, b) => direction * (a.dataset.year - b.dataset.year)));
  });
  $("#clear-papers").addEventListener("click", () => { clear(); query.focus(); });
  download.addEventListener("click", () => {
    const records = all(".paper:not([hidden]) pre", list).map(node => node.textContent);
    const file = new Blob([records.join("\n\n") + "\n"], {type: "application/x-bibtex;charset=utf-8"});
    const url = URL.createObjectURL(file);
    const link = document.createElement("a");
    link.download = "real-space.bib";
    link.href = url;
    document.body.append(link);
    link.click();
    link.remove();
    setTimeout(() => URL.revokeObjectURL(url), 30000);
  });
  for (const button of all(".copy", list)) {
    button.addEventListener("click", async () => {
      const pre = button.previousElementSibling;
      const label = $("span", button);
      try {
        await navigator.clipboard.writeText(pre.textContent);
        label.textContent = "Copied";
      } catch {
        const range = document.createRange();
        range.selectNodeContents(pre);
        const selection = getSelection();
        selection.removeAllRanges();
        selection.addRange(range);
        label.textContent = "Selected for manual copy";
      }
      setTimeout(() => { label.textContent = "Copy"; }, 2500);
    });
    show(button);
  }
  show($(".filters"));
  show(download);
  filter();
  window.addEventListener("hashchange", targetPaper);
  targetPaper();
}

if ($("#papers")) publicationList();

// Only public local pages are read. Search terms stay in this tab.
const dialog = $("#find");
const input = $(".query-bar input", dialog);
const results = $("#matches");
const searchButton = $(".open-search");
const links = [
  ["PARSEC", "Software · Ground state and density functional theory", "software/#parsec"],
  ["NanoGW", "Software · Excited states and optical spectra", "software/#nanogw"],
  ["Publications", "Research · Search papers and export BibTeX", "publications/"],
  ["Books and code", "About · MATLAB examples and further reading", "about/#books"],
  ["Real-space methods", "About · Grid methods for electronic structure", "about/#methods"],
  ["Project gallery", "About · Original illustrations", "about/#gallery"],
  ["Acknowledgements", "About · Contributors and research support", "about/#acknowledgements"]
];
let loading;
let unavailable = false;
const local = new Map();
async function readIndex(folder, selector, describe) {
  try {
    let page = document;
    if (!$(selector)) {
      const response = await fetch(new URL(folder + "/index.html", site), {credentials: "omit", redirect: "error"});
      if (!response.ok) throw Error();
      page = new DOMParser().parseFromString(await response.text(), "text/html");
    }
    for (const node of all(selector, page)) {
      const [name, label, extra] = describe(node);
      local.set(node.id, [name, label, folder + "/#" + node.id, extra]);
    }
  } catch {
    unavailable = true;
  }
}
function loadIndex() {
  if (!loading) {
    loading = readIndex("publications", ".paper", p => [
      $("h2", p).textContent, "Publication · " + p.dataset.year, paperText(p)
    ]).then(renderResults);
  }
}
function renderResults() {
  const q = words(input.value);
  const entries = q ? [...links, ...local.values()] : links;
  const found = entries.filter(([title, label, , extra]) => matches(title + " " + label + " " + (extra || ""), q));
  function score(row) {
    if (!q) return 0;
    const text = words(row[0]);
    if (text === q) return 0;
    if (text.startsWith(q)) return 1;
    return text.includes(q) ? 2 : 3;
  }
  found.sort((a,b) => score(a) - score(b));
  results.replaceChildren();
  for (const [title, label, path] of found) {
    const a = document.createElement("a");
    a.href = new URL(path, site);
    a.textContent = title;
    const tag = document.createElement("span");
    tag.textContent = label;
    a.append(tag);
    results.append(a);
  }
  if (!found.length || unavailable) {
    const note = document.createElement("p");
    note.textContent = unavailable ? "Some records are unavailable. Open the publications page directly." :
      "No results found. Try a software name, title or author.";
    results.append(note);
  }
}
function openSearch() {
  expand(false);
  input.value = "";
  renderResults();
  dialog.showModal();
  input.focus();
  loadIndex();
}
searchButton.addEventListener("click", openSearch);
show(searchButton);
input.addEventListener("input", renderResults);
input.addEventListener("keydown", e => {
  if (e.key === "Enter") $("a", results)?.click();
  if (e.key === "ArrowDown") { e.preventDefault(); $("a", results)?.focus(); }
});
results.addEventListener("keydown", e => {
  if (e.key === "ArrowDown" || e.key === "ArrowUp") {
    e.preventDefault();
    (e.key === "ArrowUp" ? e.target.previousElementSibling || input : e.target.nextElementSibling)?.focus();
  }
});
dialog.addEventListener("click", e => {
  if (e.target.closest("a, .close-search") || e.target === dialog) dialog.close();
});
document.addEventListener("keydown", e => {
  if (e.key === "Escape") expand(false);
  if (dialog.open || e.target.closest("input, select, textarea, [contenteditable]")) return;
  if (e.key === "/" && !e.metaKey && !e.altKey && !e.ctrlKey) {
    e.preventDefault();
    openSearch();
  }
});
