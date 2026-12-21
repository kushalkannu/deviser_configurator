// Sends email through an SMTP server, using only Node.js built-in modules.
// secure: "none" (plain, port 25), "starttls" (port 587), "ssl" (port 465)
import net from "node:net";
import tls from "node:tls";
import os from "node:os";

const b64 = (s) => Buffer.from(String(s), "utf8").toString("base64");
const encodeHeader = (s) => (/^[\x20-\x7e]*$/.test(s) ? s : `=?UTF-8?B?${b64(s)}?=`);

function buildMessage({ fromName, from, to, subject, text }) {
  const body = Buffer.from(text, "utf8").toString("base64").replace(/.{1,76}/g, "$&\r\n");
  return [
    `From: ${fromName ? encodeHeader(fromName) + " " : ""}<${from}>`,
    `To: <${to}>`,
    `Subject: ${encodeHeader(subject)}`,
    `Date: ${new Date().toUTCString()}`,
    "MIME-Version: 1.0",
    "Content-Type: text/plain; charset=UTF-8",
    "Content-Transfer-Encoding: base64",
    "",
    body,
  ].join("\r\n");
}

export function smtpSend(cfg, msg) {
  return new Promise((resolve, reject) => {
    let sock = cfg.secure === "ssl"
      ? tls.connect({ host: cfg.host, port: Number(cfg.port) || 465, servername: cfg.host })
      : net.connect({ host: cfg.host, port: Number(cfg.port) || (cfg.secure === "none" ? 25 : 587) });
    let buf = "";
    let waiting = null;
    const onData = (chunk) => { buf += chunk.toString("utf8"); if (waiting) waiting(); };
    const watch = (s) => { s.on("data", onData); s.on("error", (e) => fail(e)); };
    const timer = setTimeout(() => fail(new Error("The mail server did not respond in time.")), 20000);
    const fail = (err) => { clearTimeout(timer); try { sock.destroy(); } catch {} reject(err); };
    watch(sock);

    // Reads one complete reply (possibly several lines) from the server
    const readReply = () => new Promise((res) => {
      const check = () => {
        let idx = 0;
        while (true) {
          const e = buf.indexOf("\r\n", idx);
          if (e < 0) { waiting = check; return; }
          const line = buf.slice(idx, e);
          idx = e + 2;
          if (/^\d{3} /.test(line)) {
            buf = buf.slice(idx);
            waiting = null;
            return res(line);
          }
        }
      };
      check();
    });
    const cmd = async (line, ok) => {
      sock.write(line + "\r\n");
      const reply = await readReply();
      const code = Number(reply.slice(0, 3));
      if (!ok.includes(code)) throw new Error(`Mail server refused "${line.split(" ")[0]}": ${reply}`);
      return reply;
    };

    (async () => {
      const greeting = await readReply();
      if (Number(greeting.slice(0, 3)) !== 220) throw new Error("Mail server did not greet us: " + greeting);
      await cmd("EHLO " + os.hostname(), [250]);
      if (cfg.secure === "starttls") {
        await cmd("STARTTLS", [220]);
        const plain = sock;
        sock = tls.connect({ socket: plain, servername: cfg.host });
        buf = "";
        waiting = null;
        watch(sock);
        await new Promise((r, j) => { sock.once("secureConnect", r); sock.once("error", j); });
        await cmd("EHLO " + os.hostname(), [250]);
      }
      if (cfg.user) {
        await cmd("AUTH LOGIN", [334]);
        await cmd(b64(cfg.user), [334]);
        await cmd(b64(cfg.pass || ""), [235]);
      }
      await cmd(`MAIL FROM:<${msg.from}>`, [250]);
      await cmd(`RCPT TO:<${msg.to}>`, [250, 251]);
      await cmd("DATA", [354]);
      sock.write(buildMessage(msg) + "\r\n.\r\n");
      const accepted = await readReply();
      if (Number(accepted.slice(0, 3)) !== 250) throw new Error("Message refused: " + accepted);
      await cmd("QUIT", [221]).catch(() => {});
      clearTimeout(timer);
      sock.end();
      resolve();
    })().catch(fail);
  });
}
