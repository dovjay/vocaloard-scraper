const fs = require("fs");
const path = require("path");
const axios = require("axios");
const cheerio = require("cheerio");

const DATE = "2024-12";
const PARAMS = 'k=1&p=0&s=4'; // to get 1 year ranking
const BASE_URL = `https://vocaloard.injpok.tokyo/en/?d=${encodeURIComponent(DATE)}&${PARAMS}`;
const PAGE_SIZE = 2;
const OUTPUT_FILE = path.join(__dirname, "ranking-links.txt");

async function fetchPage(page) {
  const url = `${BASE_URL}&g=${page}`;
  const response = await axios.get(url, {
    headers: {
      "User-Agent": "vocaloard-scraper/1.0",
    },
    timeout: 15000,
  });
  return response.data;
}

function extractLinks(html) {
  const $ = cheerio.load(html);
  const links = [];

  $(".RankingItem > a").each((_, element) => {
    const href = $(element).attr("href");
    if (!href) {
      return;
    }
    const absolute = new URL(href, BASE_URL).toString();
    links.push(absolute);
  });

  return links;
}

async function main() {
  const allLinks = [];

  for (let page = 1; page <= PAGE_SIZE; page += 1) {
    try {
      const html = await fetchPage(page);
      const links = extractLinks(html);
      allLinks.push(...links);
      console.log(`Page ${page}: ${links.length} links`);
    } catch (error) {
      const message = error && error.message ? error.message : String(error);
      console.warn(`Page ${page} failed: ${message}`);
    }
  }

  const uniqueLinks = Array.from(new Set(allLinks));
  fs.writeFileSync(OUTPUT_FILE, uniqueLinks.join("\n"), "utf8");
  console.log(`Saved ${uniqueLinks.length} links to ${OUTPUT_FILE}`);
}

main();
