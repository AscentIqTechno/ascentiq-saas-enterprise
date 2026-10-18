const ts = () => new Date().toISOString();
const c = { reset:'\x1b[0m', gray:'\x1b[90m', red:'\x1b[31m', yellow:'\x1b[33m', green:'\x1b[32m', cyan:'\x1b[36m' };

export const logger = {
  info:  (...a) => console.log(`${c.green}[INFO ]${c.reset} ${c.gray}${ts()}${c.reset}`, ...a),
  warn:  (...a) => console.warn(`${c.yellow}[WARN ]${c.reset} ${c.gray}${ts()}${c.reset}`, ...a),
  error: (...a) => console.error(`${c.red}[ERROR]${c.reset} ${c.gray}${ts()}${c.reset}`, ...a),
  debug: (...a) => { if (process.env.NODE_ENV !== 'production') console.log(`${c.cyan}[DEBUG]${c.reset} ${c.gray}${ts()}${c.reset}`, ...a); },
};
