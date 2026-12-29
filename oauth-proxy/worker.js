// Decap CMS GitHub OAuth proxy for Cloudflare Workers.
// Routes: GET /auth -> redirect to GitHub; GET /callback -> exchange code and
// send the token to the Decap CMS popup opener.
// Required secrets: GITHUB_OAUTH_ID, GITHUB_OAUTH_SECRET.

function randomHex(bytes) {
  const buf = new Uint8Array(bytes);
  crypto.getRandomValues(buf);
  return Array.from(buf, (b) => b.toString(16).padStart(2, "0")).join("");
}

function htmlEscape(value) {
  return String(value)
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;");
}

function callbackPage(token, siteOrigin) {
  const tokenJson = JSON.stringify(JSON.stringify({ token }));
  return `<!doctype html>
<html>
<head><meta charset="utf-8"><title>Đang đăng nhập...</title></head>
<body>
<p>Đang xác thực GitHub...</p>
<script>
  const token = ${tokenJson};
  const targetOrigin = ${JSON.stringify(siteOrigin)};
  const receiveMessage = () => {
    window.opener.postMessage("authorization:github:success:" + token, targetOrigin);
    window.removeEventListener("message", receiveMessage, false);
  };
  window.addEventListener("message", receiveMessage, false);
  window.opener.postMessage("authorizing:github", targetOrigin);
</script>
</body>
</html>`;
}

function errorPage(message) {
  return new Response(
    `<!doctype html><html><body><h3>Đăng nhập thất bại</h3><p>${htmlEscape(message)}</p></body></html>`,
    { status: 400, headers: { "Content-Type": "text/html; charset=utf-8" } }
  );
}

export default {
  async fetch(request, env) {
    const url = new URL(request.url);
    const siteOrigin = env.SITE_ORIGIN || "*";
    const clientId = env.GITHUB_OAUTH_ID;
    const clientSecret = env.GITHUB_OAUTH_SECRET;

    if (url.pathname === "/") {
      return new Response("Decap OAuth proxy is running.");
    }

    if (!clientId || !clientSecret) {
      return errorPage("Thiếu GITHUB_OAUTH_ID hoặc GITHUB_OAUTH_SECRET trên Worker.");
    }

    if (url.pathname === "/auth") {
      if (url.searchParams.get("provider") !== "github") {
        return errorPage("Provider không hợp lệ.");
      }
      const state = randomHex(16);
      const scope = env.GITHUB_REPO_PRIVATE === "1" ? "repo,user" : "public_repo,user";
      const redirectUri = `https://${url.host}/callback`;
      const authorize = new URL("https://github.com/login/oauth/authorize");
      authorize.searchParams.set("client_id", clientId);
      authorize.searchParams.set("redirect_uri", redirectUri);
      authorize.searchParams.set("scope", scope);
      authorize.searchParams.set("state", state);

      return new Response(null, {
        status: 302,
        headers: {
          Location: authorize.toString(),
          "Set-Cookie": `decap_oauth_state=${state}; HttpOnly; Secure; SameSite=Lax; Max-Age=600; Path=/`,
        },
      });
    }

    if (url.pathname === "/callback") {
      const code = url.searchParams.get("code");
      const state = url.searchParams.get("state");
      const cookie = request.headers.get("Cookie") || "";
      const savedState = cookie
        .split(";")
        .map((part) => part.trim())
        .find((part) => part.startsWith("decap_oauth_state="))
        ?.slice("decap_oauth_state=".length);

      if (!code) return errorPage("Thiếu mã xác thực từ GitHub.");
      if (!state || !savedState || state !== savedState) {
        return errorPage("Phiên đăng nhập không hợp lệ. Hãy thử lại.");
      }

      const redirectUri = `https://${url.host}/callback`;
      const tokenResponse = await fetch("https://github.com/login/oauth/access_token", {
        method: "POST",
        headers: {
          Accept: "application/json",
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          client_id: clientId,
          client_secret: clientSecret,
          code,
          redirect_uri: redirectUri,
        }),
      });
      const tokenData = await tokenResponse.json().catch(() => ({}));
      if (!tokenResponse.ok || !tokenData.access_token) {
        return errorPage(tokenData.error_description || tokenData.error || "Không đổi được mã lấy token.");
      }

      return new Response(callbackPage(tokenData.access_token, siteOrigin), {
        headers: {
          "Content-Type": "text/html; charset=utf-8",
          "Set-Cookie": "decap_oauth_state=; HttpOnly; Secure; SameSite=Lax; Max-Age=0; Path=/",
        },
      });
    }

    return new Response("Not found", { status: 404 });
  },
};
