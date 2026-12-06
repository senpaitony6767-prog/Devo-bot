'use strict';

const mineflayer = require('mineflayer');

const config = {
  host: process.env.MC_HOST || 'devosmpv1.mchostapp.com',
  port: Number(process.env.MC_PORT || 57713),
  username: process.env.MC_USERNAME || 'DEVO_BOT',
  version: process.env.MC_VERSION || '1.21.11',
  reconnect: (process.env.AUTO_RECONNECT || 'true').toLowerCase() === 'true',
  minDelay: Math.max(5, Number(process.env.RECONNECT_DELAY_SECONDS || 15)) * 1000,
  maxDelay: Math.max(30, Number(process.env.MAX_RECONNECT_DELAY_SECONDS || 120)) * 1000
};

let bot = null;
let stopping = false;
let reconnectTimer = null;
let attempts = 0;

function log(message) {
  console.log(`[${new Date().toISOString()}] ${message}`);
}

function scheduleReconnect(reason) {
  if (stopping || !config.reconnect || reconnectTimer) return;

  attempts += 1;
  const delay = Math.min(config.minDelay * (2 ** Math.min(attempts - 1, 4)), config.maxDelay);
  log(`${reason}. Reconnecting in ${Math.round(delay / 1000)} seconds (attempt ${attempts}).`);

  reconnectTimer = setTimeout(() => {
    reconnectTimer = null;
    connect();
  }, delay);
}

function connect() {
  if (stopping) return;

  log(`Connecting to ${config.host}:${config.port} as ${config.username} (Java ${config.version})...`);

  try {
    bot = mineflayer.createBot({
      host: config.host,
      port: config.port,
      username: config.username,
      auth: 'offline',
      version: config.version,
      hideErrors: false
    });
  } catch (error) {
    scheduleReconnect(`Could not create bot: ${error.message}`);
    return;
  }

  bot.once('login', () => {
    attempts = 0;
    log(`Logged in as ${bot.username}.`);
  });

  bot.once('spawn', () => {
    attempts = 0;
    log('Spawned in the world. AFK mode: staying still.');
    // Deliberately do not move, jump, attack, or interact with the world.
  });

  bot.on('kicked', (reason) => {
    log(`Kicked by server: ${typeof reason === 'string' ? reason : JSON.stringify(reason)}`);
  });

  bot.on('error', (error) => {
    log(`Bot error: ${error.message}`);
  });

  bot.once('end', (reason) => {
    log(`Disconnected: ${reason || 'connection ended'}`);
    bot = null;
    scheduleReconnect('Connection closed');
  });
}

function shutdown(signal) {
  if (stopping) return;
  stopping = true;
  log(`${signal} received. Shutting down...`);
  if (reconnectTimer) clearTimeout(reconnectTimer);
  reconnectTimer = null;
  if (bot) {
    try { bot.quit('AFK bot shutting down'); } catch (_) {}
  }
  setTimeout(() => process.exit(0), 1000).unref();
}

process.on('SIGINT', () => shutdown('SIGINT'));
process.on('SIGTERM', () => shutdown('SIGTERM'));

process.on('uncaughtException', (error) => {
  log(`Uncaught exception: ${error.stack || error.message}`);
  shutdown('uncaughtException');
});

process.on('unhandledRejection', (reason) => {
  log(`Unhandled rejection: ${reason && reason.stack ? reason.stack : reason}`);
});

log('DEVO_BOT starting...');
log(`Target: ${config.host}:${config.port}`);
connect();
