/**
 * Parse spodeli.net story page - fetches HTML and extracts title, body, and author.
 * Run in browser console on spodeli.net or any page.
 * 
 * Usage: Copy and paste this entire script into the browser console, then run:
 *   parseSpodeliStory("https://spodeli.net/6/story-190545.html")
 */

function parseSpodeliStory(url) {
  fetch(url)
    .then(r => r.text())
    .then(html => {
      const parser = new DOMParser();
      const doc = parser.parseFromString(html, "text/html");

      // Spodeli.net structure: title in <title>, content in #content or #body
      let title = doc.querySelector("title")?.textContent?.trim() || "No title";
      if (title.endsWith(" - Spodeli.net")) {
        title = title.replace(" - Spodeli.net", "").trim();
      }

      // Body: spodeli.net - #content, #body, #content1, or layout classes t16, t13, .p
      const bodySelectors = ["#content", "#body", "#content1", ".t16", ".t13", ".t12", ".p", "table td"];
      let body = "No content";
      for (const sel of bodySelectors) {
        const el = doc.querySelector(sel);
        if (el) {
          const text = el.textContent?.trim() || "";
          if (text.length > 50 && !text.startsWith("Copyright") && !text.includes("cookieconsent")) {
            body = text;
            break;
          }
        }
      }

      // Author: skip "Полезно" (Useful) - avoid buttons/links
      const authorSelectors = [".author", "[itemprop='author']", ".date", ".meta"];
      let author = "Unknown";
      for (const sel of authorSelectors) {
        const el = doc.querySelector(sel);
        if (el && el.textContent?.trim() && el.textContent.trim().length < 100) {
          author = el.textContent.trim();
          break;
        }
      }

      const result = {
        title,
        body: body.substring(0, 500) + (body.length > 500 ? "..." : ""),
        bodyLength: body.length,
        author,
        url
      };

      console.log("Parsed result:", result);
      return result;
    })
    .catch(err => console.error("Fetch error:", err));
}

// Run it (fetches the page)
parseSpodeliStory("https://spodeli.net/6/story-190545.html");

/**
 * If body is "No content", the story might load via JavaScript.
 * Run this WHILE you're ON the story page (same tab as spodeli.net/6/story-190545.html):
 *
 * parseSpodeliFromPage()
 */
function parseSpodeliFromPage() {
  const doc = document;
  let title = doc.querySelector("title")?.textContent?.trim() || "No title";
  if (title.endsWith(" - Spodeli.net")) title = title.replace(" - Spodeli.net", "").trim();

  const bodySelectors = ["#content", "#body", "#content1", ".t16", ".t13", ".t12", ".p", "main", "article"];
  let body = "No content";
  for (const sel of bodySelectors) {
    const el = doc.querySelector(sel);
    if (el) {
      const text = el.textContent?.trim() || "";
      if (text.length > 50 && !text.startsWith("Copyright") && !text.includes("cookieconsent")) {
        body = text;
        break;
      }
    }
  }

  const result = { title, body: body.substring(0, 500) + (body.length > 500 ? "..." : ""), bodyLength: body.length, url: location.href };
  console.log("Parsed (from current page):", result);
  return result;
}
