// Points the website's download links at the latest published release. Each link in
// docs/index.html names its installer by suffix in data-asset. A link whose installer is
// not in the release yet is left alone, so it keeps working. Run by site-links.yml.

import { readFile, writeFile } from "node:fs/promises";
import { fileURLToPath } from "node:url";

interface Release {
  tag_name: string;
  assets: { name: string; state: string; browser_download_url: string }[];
}

const page = fileURLToPath(new URL("../docs/index.html", import.meta.url));
const token = process.env.GITHUB_TOKEN;

const response = await fetch("https://api.github.com/repos/wyasyn/grabit/releases/latest", {
  headers: token ? { Authorization: `Bearer ${token}` } : {},
});
if (!response.ok) throw new Error(`Could not read the latest release: HTTP ${response.status}`);
const release = (await response.json()) as Release;

let links = 0;
const html = await readFile(page, "utf8");
const updated = html.replace(
  /href="([^"]*)"(\s+data-asset="([^"]+)")/g,
  (link, _href: string, rest: string, suffix: string) => {
    links += 1;
    const asset = release.assets.find((a) => a.state === "uploaded" && a.name.endsWith(suffix));
    if (!asset) {
      console.warn(`${release.tag_name} has no *${suffix} yet, link left as it is`);
      return link;
    }
    return `href="${asset.browser_download_url}"${rest}`;
  },
);
if (links === 0) throw new Error("No download links found in docs/index.html");

if (updated !== html) await writeFile(page, updated);
console.log(
  `${updated === html ? "Already up to date with" : "Links updated to"} ${release.tag_name}`,
);
