#!/usr/bin/env node
/**
 * Simula o deslocamento do PROFISSIONAL até a casa do cliente com GPS simulado.
 *
 * No DelBicos quem se desloca é o profissional: o app dele lê o GPS do aparelho
 * (useDeslocamentoTracking) e envia `location:send`; o app do cliente só recebe
 * `location:update` e mostra o profissional chegando no mapa.
 *
 * Modos:
 *   --mode api       teste sem interface. O script faz tudo pelo profissional:
 *                    "a caminho" -> rota pelo socket -> "cheguei" -> iniciar com
 *                    o código do cliente -> concluir -> trilha de auditoria. O
 *                    cliente escuta `location:update` para provar que o
 *                    rastreamento chega a ele.
 *   --mode emulator  gravação das duas telas. O app do PROFISSIONAL roda no
 *                    emulador Android que recebe o GPS (`adb emu geo fix`); o
 *                    app do CLIENTE roda em outra tela (segundo emulador ou
 *                    web). O script só move o GPS: quem toca em "A caminho",
 *                    "Cheguei" e digita o código é você, nas telas gravadas.
 *                    O script posiciona o GPS na origem, espera o status virar
 *                    "a caminho" (toque no app do profissional) e então percorre
 *                    a rota. No fim mostra o código que o cliente vê.
 *
 * Roteiro de gravação:
 *   1. Emulador A: app logado como profissional. Tela B: app logado como cliente.
 *   2. Rode o script com --mode emulator --adb-serial <serial do emulador A>.
 *   3. No app do profissional, toque em "A caminho"; o cliente vê o mapa se mover.
 *   4. Ao fim da rota, toque em "Cheguei" e digite o código que o cliente vê.
 *
 * Flags:
 *   --api <url>           API (padrão http://localhost:3000)
 *   --appointment <id>    id ou short_id do agendamento (obrigatório)
 *   --steps <n>           pontos de GPS (padrão 20)
 *   --interval <ms>       intervalo entre pontos (padrão 1500; o app do
 *                         profissional envia a posição a cada ~4 s)
 *   --from lat,lng        origem (padrão: endereço principal do profissional)
 *   --to lat,lng          destino (padrão: endereço do cliente no agendamento)
 *   --mode api|emulator   ver acima (padrão api)
 *   --adb-serial <serial> emulador do profissional (`adb devices`)
 *   --no-wait             emulator: percorre a rota sem esperar "a caminho"
 *   --no-finish           api: para depois de "cheguei"
 *   --accept-consent      registra o consentimento LGPD de localização do
 *                         profissional se faltar (só em contas de teste)
 *   --dry-run             só mostra o que faria (sem HTTP, socket ou adb)
 *
 * Variáveis de ambiente (nunca grave senhas em arquivos):
 *   DELBICOS_PRO_EMAIL, DELBICOS_PRO_PASSWORD        sempre
 *   DELBICOS_CLIENT_EMAIL, DELBICOS_CLIENT_PASSWORD  api: obrigatórias;
 *                         emulator: opcionais, só para mostrar o código
 *
 * Exemplos:
 *   node scripts/simulate-home-visit.mjs --api http://localhost:3000 \
 *     --appointment RKQHUL --steps 10 --interval 300
 *   node scripts/simulate-home-visit.mjs --api http://10.0.2.2:3000 \
 *     --appointment RKQHUL --mode emulator --adb-serial emulator-5554 \
 *     --steps 40 --interval 2000
 */
import { execFileSync } from 'node:child_process';
import { parseArgs } from 'node:util';
import { io } from 'socket.io-client';

// Aceita valores negativos (--from -23.5,-47.4) juntando-os à flag com "="
const argv = process.argv.slice(2).reduce((acc, a, i, all) => {
  if (/^-\d/.test(a) && /^--[\w-]+$/.test(all[i - 1] || '')) acc[acc.length - 1] += `=${a}`;
  else acc.push(a);
  return acc;
}, []);

const { values: o } = parseArgs({
  args: argv,
  options: {
    api: { type: 'string', default: 'http://localhost:3000' },
    appointment: { type: 'string' },
    steps: { type: 'string', default: '20' },
    interval: { type: 'string', default: '1500' },
    from: { type: 'string' },
    to: { type: 'string' },
    mode: { type: 'string', default: 'api' },
    'adb-serial': { type: 'string' },
    'no-finish': { type: 'boolean', default: false },
    'no-wait': { type: 'boolean', default: false },
    'accept-consent': { type: 'boolean', default: false },
    'dry-run': { type: 'boolean', default: false },
  },
});

const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const die = (msg) => {
  console.error(`ERRO: ${msg}`);
  process.exit(1);
};
const log = (msg) => console.log(msg);

const API = o.api.replace(/\/$/, '');
const STEPS = Math.max(2, Number(o.steps));
const INTERVAL = Number(o.interval);
const MODE = o.mode;
const DRY = o['dry-run'];
if (!o.appointment) die('informe --appointment <id|short_id>');
if (!['api', 'emulator'].includes(MODE)) die('--mode deve ser api ou emulator');

const env = (k) => process.env[k] || die(`defina a variável de ambiente ${k}`);

const parseCoord = (s, flag) => {
  const p = String(s).split(',').map(Number);
  if (p.length !== 2 || p.some((n) => !Number.isFinite(n))) die(`${flag} deve ser lat,lng`);
  return { lat: p[0], lng: p[1] };
};

async function http(method, path, token, body) {
  const res = await fetch(`${API}${path}`, {
    method,
    headers: {
      'content-type': 'application/json',
      ...(token ? { authorization: `Bearer ${token}` } : {}),
    },
    body: body ? JSON.stringify(body) : undefined,
  });
  const text = await res.text();
  let data;
  try {
    data = text ? JSON.parse(text) : {};
  } catch {
    data = { raw: text };
  }
  if (!res.ok) {
    die(`${method} ${path} -> HTTP ${res.status}: ${data.error || data.message || text}`);
  }
  log(`  ${method} ${path} -> HTTP ${res.status}`);
  return data;
}

const login = async (email, password) =>
  (await http('POST', '/api/user/login', null, { email, password })).token;

// Rota: reta com jitter leve (~5 m), terminando exatamente no destino
function buildRoute(from, to, n) {
  const pts = [];
  for (let i = 0; i < n; i++) {
    const t = i / (n - 1);
    const last = i === 0 || i === n - 1;
    const jitter = () => (last ? 0 : (Math.random() - 0.5) * 0.00008);
    pts.push({
      lat: from.lat + (to.lat - from.lat) * t + jitter(),
      lng: from.lng + (to.lng - from.lng) * t + jitter(),
    });
  }
  return pts;
}

function adbFix({ lat, lng }) {
  // adb recebe longitude primeiro
  const args = [...(o['adb-serial'] ? ['-s', o['adb-serial']] : []), 'emu', 'geo', 'fix', lng.toFixed(6), lat.toFixed(6)];
  if (DRY) return log(`    [dry-run] adb ${args.join(' ')}`);
  execFileSync('adb', args, { stdio: 'pipe' });
}

function connect(token, label) {
  return new Promise((resolve, reject) => {
    const s = io(API, { auth: { token }, transports: ['websocket'] });
    s.once('connect', () => resolve(s));
    s.once('connect_error', (e) => reject(new Error(`socket ${label}: ${e.message}`)));
  });
}

// Origem (base do profissional) e destino (endereço do cliente no agendamento)
async function resolveRoute(appt, proToken) {
  let from = o.from ? parseCoord(o.from, '--from') : null;
  let to = o.to ? parseCoord(o.to, '--to') : null;
  if (appt && !to && appt.Address) to = { lat: Number(appt.Address.lat), lng: Number(appt.Address.lng) };
  if (appt && !from) {
    const mainId = appt.Professional?.main_address_id;
    const addrs = await http('GET', '/api/address/session', proToken);
    const list = Array.isArray(addrs) ? addrs : addrs.addresses || [];
    const a = list.find((x) => x.id === mainId) || list[0];
    if (a) from = { lat: Number(a.lat), lng: Number(a.lng) };
  }
  if (!from) die('não foi possível obter a origem; use --from lat,lng');
  if (!to) die('não foi possível obter o destino; use --to lat,lng');
  log(`Rota: ${from.lat},${from.lng} -> ${to.lat},${to.lng} (${STEPS} pontos, modo ${MODE})`);
  return { from, to, route: buildRoute(from, to, STEPS) };
}

// Sem consentimento LGPD do profissional o servidor descarta o location:send em silêncio
async function ensureConsent(proToken) {
  const consent = await http('GET', '/api/user/location-consent', proToken);
  if (consent.accepted) return;
  if (!o['accept-consent']) {
    die(
      'o profissional não aceitou o consentimento de localização; aceite no app ' +
        'ou rode com --accept-consent (apenas contas de teste)',
    );
  }
  log('  consentimento de localização do profissional ausente; registrando');
  await http('POST', '/api/user/location-consent', proToken);
}

// Teste sem interface: o script faz o papel do app do profissional
async function runApi(id) {
  let proToken = 'dry';
  let cliToken = 'dry';
  let appt = null;
  if (!DRY) {
    log('1) Login');
    proToken = await login(env('DELBICOS_PRO_EMAIL'), env('DELBICOS_PRO_PASSWORD'));
    cliToken = await login(env('DELBICOS_CLIENT_EMAIL'), env('DELBICOS_CLIENT_PASSWORD'));
    log('2) Detalhes do agendamento (visão do cliente, que vê o código)');
    appt = await http('GET', `/api/appointments/${id}`, cliToken);
    log(`  status=${appt.status} numeric_id=${appt.numeric_id}`);
  }
  const { to, route } = await resolveRoute(appt, proToken);

  let proSock;
  let cliSock;
  let updates = 0;
  if (!DRY) {
    await ensureConsent(proToken);
    log('3) A caminho');
    await http('POST', `/api/appointments/${id}/in-transit`, proToken);
    proSock = await connect(proToken, 'profissional');
    cliSock = await connect(cliToken, 'cliente');
    // O servidor emite na sala do agendamento e na do usuário: deduplica pelo timestamp
    const seen = new Set();
    cliSock.on('location:update', (u) => {
      const key = `${u.timestamp}|${u.latitude}|${u.longitude}`;
      if (!seen.has(key)) {
        seen.add(key);
        updates++;
      }
    });
    const ack = await new Promise((r) => cliSock.emit('appointment:join', appt.numeric_id, r));
    if (!ack?.ok) die(`appointment:join falhou: ${ack?.error}`);
  } else {
    log('3) [dry-run] pularia login/in-transit/socket');
  }

  log('4) Percorrendo a rota (location:send como o app do profissional)');
  for (let i = 0; i < route.length; i++) {
    const p = route[i];
    log(`  ponto ${i + 1}/${route.length}: ${p.lat.toFixed(6)}, ${p.lng.toFixed(6)}`);
    if (DRY) log('    [dry-run] location:send');
    else {
      proSock.emit('location:send', {
        appointment_id: appt.numeric_id,
        latitude: p.lat,
        longitude: p.lng,
        dest_lat: to.lat,
        dest_lng: to.lng,
        heading: 0,
        speed: 8,
      });
    }
    if (i < route.length - 1) await sleep(DRY ? 0 : INTERVAL);
  }
  if (DRY) return log('[dry-run] pararia aqui (arrived/start/complete não executados)');

  await sleep(500); // deixa os últimos eventos chegarem
  log(`  location:update recebidos pelo cliente: ${updates}/${route.length}`);

  const end = route[route.length - 1];
  log('5) Cheguei');
  await http('POST', `/api/appointments/${id}/arrived`, proToken, { latitude: end.lat, longitude: end.lng });

  if (o['no-finish']) {
    log('--no-finish: parando após "cheguei"');
  } else {
    const code = appt.verification_code;
    if (!code) die('código de verificação ausente na visão do cliente');
    log('6) Iniciar atendimento');
    await http('POST', `/api/appointments/${id}/start-service`, proToken, { code });
    log('7) Concluir atendimento');
    await http('POST', `/api/appointments/${id}/complete-service`, proToken, { code });
  }

  log('8) Trilha de auditoria');
  const trail = await http('GET', `/api/appointments/${id}/audit-trail`, proToken);
  const items = Array.isArray(trail) ? trail : trail.logs || [];
  for (const e of items) log(`  ${e.created_at || e.createdAt || ''} ${e.from_status ?? ''} -> ${e.to_status ?? e.status ?? JSON.stringify(e)}`);

  proSock.disconnect();
  cliSock.disconnect();
  log('Concluído.');
  if (updates === 0) die('o cliente não recebeu nenhum location:update');
}

// Gravação: só move o GPS do emulador do profissional; as ações são feitas nas telas
async function runEmulator(id) {
  let proToken = 'dry';
  let appt = null;
  let code = null;
  if (!DRY) {
    log('1) Login do profissional');
    proToken = await login(env('DELBICOS_PRO_EMAIL'), env('DELBICOS_PRO_PASSWORD'));
    appt = await http('GET', `/api/appointments/${id}`, proToken);
    log(`  status=${appt.status}`);
    if (process.env.DELBICOS_CLIENT_EMAIL && process.env.DELBICOS_CLIENT_PASSWORD) {
      const cliToken = await login(process.env.DELBICOS_CLIENT_EMAIL, process.env.DELBICOS_CLIENT_PASSWORD);
      code = (await http('GET', `/api/appointments/${id}`, cliToken)).verification_code;
    }
    await ensureConsent(proToken);
  }
  const { route } = await resolveRoute(appt, proToken);
  const gps = (p) => {
    try {
      adbFix(p);
    } catch (e) {
      die(`adb falhou: ${e.message.split('\n')[0]}`);
    }
  };

  log('2) GPS do emulador do profissional na origem');
  gps(route[0]);

  if (!DRY && !o['no-wait'] && appt.status !== 'in_transit') {
    log('3) Aguardando o toque em "A caminho" no app do profissional...');
    for (;;) {
      await sleep(2000);
      const cur = await getQuiet(`/api/appointments/${id}`, proToken);
      if (cur?.status === 'in_transit') break;
      if (cur && !['confirmed', 'in_transit'].includes(cur.status)) die(`status inesperado: ${cur.status}`);
    }
  }

  log('4) Percorrendo a rota no GPS do emulador');
  for (let i = 1; i < route.length; i++) {
    await sleep(DRY ? 0 : INTERVAL);
    const p = route[i];
    log(`  ponto ${i + 1}/${route.length}: ${p.lat.toFixed(6)}, ${p.lng.toFixed(6)}`);
    gps(p);
  }

  log('5) Chegou ao destino. No app do profissional, toque em "Cheguei"');
  log(code ? `   e digite o código que o cliente vê: ${code}` : '   e digite o código que aparece no app do cliente.');
}

// GET sem log nem saída em erro, para o polling
async function getQuiet(path, token) {
  try {
    const res = await fetch(`${API}${path}`, { headers: { authorization: `Bearer ${token}` } });
    return res.ok ? res.json() : null;
  } catch {
    return null;
  }
}

const run = MODE === 'api' ? runApi : runEmulator;
run(o.appointment)
  .then(() => process.exit(process.exitCode ?? 0))
  .catch((e) => die(e.message));
