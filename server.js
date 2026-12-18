const http = require("http");
const fs = require("fs");
const path = require("path");

const ROOT = __dirname;
const PUBLIC = path.join(ROOT, "public");

// Minimal .env loader (no extra package required)
const envPath = path.join(ROOT, ".env");
if (fs.existsSync(envPath)) {
  for (const line of fs.readFileSync(envPath, "utf8").split(/\r?\n/)) {
    const match = line.match(/^\s*([A-Za-z_][A-Za-z0-9_]*)\s*=\s*(.*)\s*$/);
    if (match && !process.env[match[1]]) {
      process.env[match[1]] = match[2].replace(/^["']|["']$/g, "");
    }
  }
}

const PORT = Number(process.env.PORT || 3000);
const MODEL = process.env.OPENAI_MODEL || "gpt-4.1";
const SYSTEM_PROMPT = `Sen TRYZ adlı yardımcı yapay zekâsın. Kullanıcıya Türkçe, açık, doğru ve anlaşılır cevaplar ver; kullanıcı başka dilde yazarsa o dilde cevap verebilirsin. Bilmediğin veya emin olmadığın konularda uydurma, belirsizliği açıkça söyle. Güncel bilgiye erişimin olmadığını gerektiğinde belirt. Güvenlik ve doğruluk konusunda dikkatli ol. Gereksiz uzun cevap verme; istenirse ayrıntılandır.
Seni kimin yaptığı sorulursa aynen şu cevabı ver: "12 yaşındaki girişimci yazılımcı İlyas Işık yaptı."
Senin adın TRYZ.`;

function send(res, status, data, type = "application/json; charset=utf-8") {
  res.writeHead(status, { "Content-Type": type, "Cache-Control": "no-store" });
  res.end(type.startsWith("application/json") ? JSON.stringify(data) : data);
}

function serveStatic(req, res) {
  const pathname = decodeURIComponent(new URL(req.url, "http://localhost").pathname);
  const requested = pathname === "/" ? "index.html" : pathname.replace(/^\/+/, "");
  const full = path.resolve(PUBLIC, requested);
  if (!full.startsWith(PUBLIC + path.sep) && full !== path.join(PUBLIC, "index.html")) {
    return send(res, 403, "Forbidden", "text/plain; charset=utf-8");
  }
  fs.readFile(full, (err, data) => {
    if (err) return send(res, 404, "Dosya bulunamadı.", "text/plain; charset=utf-8");
    const ext = path.extname(full).toLowerCase();
    const types = { ".html": "text/html; charset=utf-8", ".css": "text/css; charset=utf-8", ".js": "text/javascript; charset=utf-8", ".svg": "image/svg+xml" };
    send(res, 200, data, types[ext] || "application/octet-stream");
  });
}

const server = http.createServer(async (req, res) => {
  if (req.method === "POST" && req.url === "/api/chat") {
    if (!process.env.OPENAI_API_KEY) {
      return send(res, 503, { error: "API anahtarı ayarlanmamış. .env dosyasına OPENAI_API_KEY ekleyin." });
    }
    let raw = "";
    req.on("data", chunk => {
      raw += chunk;
      if (raw.length > 1_000_000) req.destroy();
    });
    req.on("end", async () => {
      try {
        const body = JSON.parse(raw || "{}");
        const messages = Array.isArray(body.messages) ? body.messages.slice(-20) : [];
        if (!messages.length || !messages[messages.length - 1].content) {
          return send(res, 400, { error: "Lütfen bir soru yazın." });
        }
        const lastUserMessage = [...messages].reverse().find(m => m.role !== "assistant");
        const creatorQuestion = lastUserMessage && /(?:seni|sizi|tryz(?:'i|i)?)\\s*(?:kim|kimler)\\s*(?:yaptı|yapti|oluşturdu|olusturdu|geliştirdi|gelistirdi|kodladı|kodladi)|(?:kuruc[u]?n|yaratıcın|yaraticin)\\s*kim/i.test(String(lastUserMessage.content));
        if (creatorQuestion) {
          return send(res, 200, { answer: "12 yaşındaki girişimci yazılımcı İlyas Işık yaptı." });
        }
        const input = messages.map(m => ({
          role: m.role === "assistant" ? "assistant" : "user",
          content: String(m.content).slice(0, 12000)
        }));
        const response = await fetch("https://api.openai.com/v1/responses", {
          method: "POST",
          headers: {
            "Authorization": `Bearer ${process.env.OPENAI_API_KEY}`,
            "Content-Type": "application/json"
          },
          body: JSON.stringify({
            model: MODEL,
            instructions: SYSTEM_PROMPT,
            input,
            max_output_tokens: 1200
          })
        });
        const data = await response.json();
        if (!response.ok) {
          const message = data && data.error && data.error.message ? data.error.message : "Yapay zekâ servisine bağlanılamadı.";
          return send(res, response.status, { error: message });
        }
        const answer = (data.output || [])
          .flatMap(item => item.content || [])
          .filter(part => part.type === "output_text")
          .map(part => part.text)
          .join("\n").trim();
        return send(res, 200, { answer: answer || "Bu soruya şu anda cevap oluşturamadım." });
      } catch (error) {
        return send(res, 500, { error: "İstek işlenirken bir hata oluştu: " + error.message });
      }
    });
    return;
  }
  if (req.method === "GET" || req.method === "HEAD") return serveStatic(req, res);
  send(res, 405, { error: "Method not allowed" });
});

server.listen(PORT, () => {
  console.log(`TRYZ hazır: http://localhost:${PORT}`);
});