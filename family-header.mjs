import { build } from "./showbox-build.mjs";

// A deployment may supply its own release. Campaign versions identify content only.
const version = document.querySelector('meta[name="application-version"]')?.content.trim();
const home = document.querySelector('header a[href="./"]');
if (home && !home.querySelector(".family-version")) {
  const identity = document.createElement("span");
  identity.className = "family-identity";
  const name = document.createElement("span");
  name.append(...home.childNodes);
  const label = document.createElement("span");
  label.className = "family-version";
  label.textContent = version ? "v" + version.replace(/^v/, "") : "Build " + build;
  identity.append(name, label);
  home.append(identity);
}
