/**
 * Discovery script - run this first to find the correct selectors on spodeli.net
 * Paste in browser console, then check the output to see which classes/IDs exist.
 */

fetch("https://spodeli.net/6/story-190545.html")
  .then(r => r.text())
  .then(html => {
    const parser = new DOMParser();
    const doc = parser.parseFromString(html, "text/html");

    // Collect ALL unique class names
    const classes = new Set();
    doc.querySelectorAll("[class]").forEach(el => {
      el.className.toString().trim().split(/\s+/).forEach(c => c && classes.add(c));
    });
    console.log("=== ALL UNIQUE CLASSES (first 80) ===");
    console.log([...classes].slice(0, 80).join(", "));

    // Collect ALL unique IDs
    const ids = new Set();
    doc.querySelectorAll("[id]").forEach(el => { if (el.id) ids.add(el.id); });
    console.log("\n=== ALL UNIQUE IDs (first 40) ===");
    console.log([...ids].slice(0, 40).join(", "));

    // All headings
    console.log("\n=== ALL h1, h2, h3, h4 ===");
    const headings = doc.querySelectorAll("h1, h2, h3, h4");
    headings.forEach(el => console.log(el.tagName, el.className, el.id, "|", el.textContent?.trim()?.substring(0, 100)));
    if (headings.length === 0) console.log("(none found)");

    // Divs with class that have substantial text
    console.log("\n=== DIVs WITH CLASS (sample, >20 chars text) ===");
    doc.querySelectorAll("div[class]").forEach((el, i) => {
      const t = el.textContent?.trim() || "";
      if (t.length > 20 && t.length < 500 && i < 25) {
        console.log(el.className, "|", t.substring(0, 80));
      }
    });

    // Full body text preview
    const bodyText = doc.body?.textContent?.trim() || "";
    console.log("\n=== BODY TEXT (first 800 chars) ===");
    console.log(bodyText.substring(0, 800));
  })
  .catch(err => console.error("Fetch error:", err));
