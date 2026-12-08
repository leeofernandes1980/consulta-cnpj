/* global process, Buffer */
import { test, beforeEach } from "node:test";
import assert from "node:assert/strict";
import { randomUUID } from "node:crypto";
import middleware from "../middleware.js";

// Credenciais geradas a cada execucao: nada fixo no repositorio.
const USER = `u-${randomUUID()}`;
const PASS = `p:${randomUUID()}-çã`;

const basic = (text) => `Basic ${Buffer.from(text, "utf8").toString("base64")}`;
const call = (authorization) =>
  middleware(new Request("https://exemplo.test/", authorization ? { headers: { authorization } } : {}));

function setEnv(user, pass) {
  delete process.env.BASIC_AUTH_USER;
  delete process.env.BASIC_AUTH_PASSWORD;
  if (user !== undefined) process.env.BASIC_AUTH_USER = user;
  if (pass !== undefined) process.env.BASIC_AUTH_PASSWORD = pass;
}

beforeEach(() => setEnv(USER, PASS));

const ATTEMPTS = [
  undefined,
  basic(`${USER}:${PASS}`),
  basic(USER),
  basic(`${USER}:`),
  basic(`:${PASS}`),
  basic(":"),
  basic("undefined:undefined"),
  "Basic %%%",
];

for (const [name, user, pass] of [
  ["as duas ausentes", undefined, undefined],
  ["so o usuario presente", USER, undefined],
  ["so a senha presente", undefined, PASS],
  ["as duas vazias", "", ""],
  ["usuario vazio", "", PASS],
  ["senha vazia", USER, ""],
  ["so espacos", "  ", "  "],
]) {
  test(`bloqueia tudo com 503: ${name}`, async () => {
    setEnv(user, pass);
    for (const attempt of ATTEMPTS) {
      const response = await call(attempt);
      assert.equal(response?.status, 503);
      assert.equal(await response.text(), "Servico indisponivel.");
    }
  });
}

test("credencial errada ou malformada recebe 401", async () => {
  for (const attempt of [
    undefined,
    basic(`${USER}:errada`),
    basic(`errado:${PASS}`),
    basic(`${USER}:${PASS}x`),
    basic(USER),
    basic(`${USER}:`),
    basic(":"),
    "Basic %%%",
    "Basic abc=def",
    `Bearer ${Buffer.from(`${USER}:${PASS}`).toString("base64")}`,
  ]) {
    const response = await call(attempt);
    assert.equal(response?.status, 401);
    assert.match(response.headers.get("www-authenticate"), /^Basic /);
  }
});

test("credencial certa passa (inclusive senha com ':' e acentos)", async () => {
  assert.equal(await call(basic(`${USER}:${PASS}`)), undefined);
});
