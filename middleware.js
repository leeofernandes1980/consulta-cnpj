export const config = {
  matcher: "/:path*",
};

const encoder = new TextEncoder();

// Compara os hashes SHA-256 byte a byte, sem parar na primeira diferenca, para
// que o tempo de resposta nao revele o tamanho nem o conteudo da credencial.
async function safeEqual(receivedBytes, expectedText) {
  const [a, b] = await Promise.all(
    [receivedBytes, encoder.encode(expectedText)].map((bytes) => crypto.subtle.digest("SHA-256", bytes))
  );
  const left = new Uint8Array(a);
  const right = new Uint8Array(b);
  let diff = 0;
  for (let i = 0; i < left.length; i++) diff |= left[i] ^ right[i];
  return diff === 0;
}

function readCredentials(header) {
  const match = /^Basic ([A-Za-z0-9+/]+={0,2})$/i.exec(header || "");
  if (!match) return null;
  try {
    const bytes = Uint8Array.from(atob(match[1]), (c) => c.charCodeAt(0));
    // O usuario nao pode conter ":"; a senha pode.
    const separator = bytes.indexOf(":".charCodeAt(0));
    if (separator < 0) return null;
    return [bytes.slice(0, separator), bytes.slice(separator + 1)];
  } catch {
    return null;
  }
}

export default async function middleware(request) {
  const user = process.env.BASIC_AUTH_USER;
  const pass = process.env.BASIC_AUTH_PASSWORD;

  // Falha fechada: sem as duas variaveis preenchidas, ninguem entra.
  if (!user?.trim() || !pass?.trim()) {
    return new Response("Servico indisponivel.", { status: 503 });
  }

  const received = readCredentials(request.headers.get("authorization"));
  if (received) {
    const [userOk, passOk] = await Promise.all([safeEqual(received[0], user), safeEqual(received[1], pass)]);
    if (userOk & passOk) return;
  }

  return new Response("Autenticação necessária.", {
    status: 401,
    headers: { "WWW-Authenticate": 'Basic realm="Consulta CNPJ"' },
  });
}
