"use strict";

const http = require("http");
const fs = require("fs");
const path = require("path");

const host = "0.0.0.0";
const port = Number(process.env.PORT || 4173);
const dataFile = path.join(__dirname, "submissions.json");
const publicFiles = new Map([
  ["/", "index.html"],
  ["", "index.html"],
  ["/index.html", "index.html"],
  ["/styles.css", "styles.css"],
  ["/app.js", "app.js"]
]);

function readSubmissions() {
  try {
    const data = JSON.parse(fs.readFileSync(dataFile, "utf8"));
    return Array.isArray(data) ? data : [];
  } catch {
    return [];
  }
}

function sendJson(response, status, value) {
  response.writeHead(status, {
    "Content-Type": "application/json",
    "Cache-Control": "no-store"
  });
  response.end(JSON.stringify(value));
}

const server = http.createServer((request, response) => {
  const url = new URL(request.url, `http://${request.headers.host || "localhost"}`);

  if (url.pathname === "/api/submissions" && request.method === "GET") {
    sendJson(response, 200, readSubmissions());
    return;
  }

  if (url.pathname === "/api/submissions" && request.method === "PUT") {
    let body = "";
    request.on("data", (chunk) => {
      body += chunk;
      if (body.length > 5_000_000) {
        request.destroy();
      }
    });
    request.on("end", () => {
      try {
        const submissions = JSON.parse(body);
        if (!Array.isArray(submissions)) throw new Error("Invalid submissions");
        fs.writeFileSync(dataFile, JSON.stringify(submissions, null, 2));
        sendJson(response, 200, { ok: true });
      } catch {
        sendJson(response, 400, { error: "Invalid submissions data" });
      }
    });
    return;
  }

  const fileName = publicFiles.get(url.pathname);
  if (!fileName) {
    sendJson(response, 404, { error: "Not found" });
    return;
  }

  fs.readFile(path.join(__dirname, fileName), (error, content) => {
    if (error) {
      response.writeHead(404);
      response.end("Not found");
      return;
    }
    const type = fileName.endsWith(".css")
      ? "text/css"
      : fileName.endsWith(".js")
        ? "text/javascript"
        : "text/html";
    response.writeHead(200, { "Content-Type": `${type}; charset=utf-8` });
    response.end(content);
  });
});

server.listen(port, host, () => {
  console.log(`Weekly Tech Pulse running at http://localhost:${port}`);
});
