require('./legacy-compat').importLegacyEnvironment();
/**
 * 保存站点配置（导入的辅助脚本入口）
 * 推荐: <TOKEN> | node scripts/base/save-config.js <URL> --token-stdin
 * Token 不接受命令行位置参数，避免进入进程列表和 shell 历史。
 */
const siteConfig = require('./site-config');
const fs = require('fs');
const url = process.argv[2];
const tokenFileArg = process.argv.find((x) => x.startsWith('--token-file='));
let token = '';

try {
  if (tokenFileArg) token = fs.readFileSync(tokenFileArg.slice('--token-file='.length), 'utf8').trim();
  else if (process.argv.includes('--token-stdin')) token = fs.readFileSync(0, 'utf8').trim();
  else if (process.env.WAI_MAO_YA_TOKEN) token = process.env.WAI_MAO_YA_TOKEN.trim();

  if (!url || !token) {
    console.error('用法: <TOKEN> | node scripts/base/save-config.js <URL> --token-stdin');
    process.exit(2);
  }
  const parsed = new URL(url);
  if (!['http:', 'https:'].includes(parsed.protocol)) throw new Error('URL 只允许 http/https');
  if (parsed.username || parsed.password) throw new Error('URL 不得包含用户名或密码');
  if (parsed.protocol !== 'https:') console.error('⚠️ 当前站点使用 HTTP，Token 将缺少传输加密保护；生产环境应优先使用 HTTPS。');
  siteConfig.saveConfig(parsed.hostname, parsed.toString().replace(/\/$/, ''), token);
  console.log(JSON.stringify({ code: 200, saved: true, domain: parsed.hostname, session: siteConfig.getSessionId() }));
} catch (error) {
  console.error(JSON.stringify({ code: -1, message: error.message }));
  process.exit(1);
}
