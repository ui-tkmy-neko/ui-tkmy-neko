const username = "ui-tkmy-neko";
const profileRepo = "ui-tkmy-neko";
const endpoint = `https://api.github.com/users/${username}/repos?sort=updated&per_page=100`;

const response = await fetch(endpoint, {
  headers: {
    "Accept": "application/vnd.github+json",
    "User-Agent": "profile-readme-recent-repositories"
  }
});

if (!response.ok) {
  throw new Error(`GitHub API request failed: ${response.status} ${response.statusText}`);
}

const repositories = await response.json();
const recent = repositories
  .filter(repo => !repo.private && !repo.fork && repo.name !== profileRepo)
  .sort((a, b) => new Date(b.updated_at) - new Date(a.updated_at))
  .slice(0, 5);

const rows = recent.length
  ? [
      "| Repository | Description | Language |",
      "|---|---|---|",
      ...recent.map(repo => {
        const name = repo.name.replaceAll("|", "\\|");
        const description = (repo.description || "—").replaceAll("|", "\\|").replaceAll("\n", " ");
        const language = repo.language || "—";
        return `| [${name}](${repo.html_url}) | ${description} | ${language} |`;
      })
    ].join("\n")
  : "公開中のリポジトリはまだありません。";

const readmePath = "README.md";
const fs = await import("node:fs/promises");
let content = await fs.readFile(readmePath, "utf8");
const start = "<!-- RECENT-REPOS:START -->";
const end = "<!-- RECENT-REPOS:END -->";
const startIndex = content.indexOf(start);
const endIndex = content.indexOf(end);

if (startIndex === -1 || endIndex === -1 || endIndex < startIndex) {
  throw new Error("Recent repositories markers were not found in README.md");
}

content = content.slice(0, startIndex + start.length)
  + "\n" + rows + "\n"
  + content.slice(endIndex);
await fs.writeFile(readmePath, content);
