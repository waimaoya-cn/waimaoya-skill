/**
 * collect-supervised.js — 深度采集监督器（v6.5）
 *
 * 包装 collect-site-images.js，提供：
 *   1. 崩溃/异常退出自动重启（--resume 幂等续采，已完成站点跳过）
 *   2. 崩溃降并发（jobs: 4 → 3 → 2），降低资源压力
 *   3. 心跳停滞检测（--stall-min 分钟无心跳则终止并重启），防挂起
 *   4. 全程落盘 collect-supervised.log / collect-crash.log，杜绝静默退出
 *
 * 用法:
 *   node scripts/builder/collect-supervised.js --sites="https://a.com,..." --top=15 --cases --images=1 --force
 *        [--max-restarts=3] [--stall-min=12] [--reduce-on-crash=1]
 */
const { spawn } = require('child_process');
const fs = require('fs');
const path = require('path');

const SKILL_ROOT = path.resolve(__dirname, '..', '..');
const COLLECTOR = path.join(SKILL_ROOT, 'scripts', 'builder', 'collect-site-images.js');
const PROGRESS_FILE = require('../base/runtime-context').tempPath('site-builder', 'collect-progress.json');
const SUP_LOG = require('../base/runtime-context').tempPath('site-builder', 'collect-supervised.log');

function log(msg) {
  const s = '[' + new Date().toISOString() + '] ' + msg;
  console.log(s);
  try { fs.appendFileSync(SUP_LOG, s + '\n'); } catch (_) {}
}

function getOpt(name, def) {
  const a = process.argv.find((x) => x.startsWith('--' + name + '='));
  return a ? a.split('=').slice(1).join('=') : def;
}

function heartbeatFresh(maxStaleMs) {
  try {
    if (!fs.existsSync(PROGRESS_FILE)) return true;
    const p = JSON.parse(fs.readFileSync(PROGRESS_FILE, 'utf8'));
    if (!p.lastHeartbeat) return true;
    return Date.now() - new Date(p.lastHeartbeat).getTime() < maxStaleMs;
  } catch (_) { return true; }
}

async function main() {
  const argv = process.argv.slice(2);
  // v6.10 优化：未传 --sites 时自动从 candidate-sites.json 读取 Top N（按 score 排序，缺省按文件顺序），避免 runner 任务缺参失败
  if (!argv.some((a) => a.startsWith('--sites='))) {
    const topArg = argv.find((a) => a.startsWith('--top='));
    const topN = topArg ? (parseInt(topArg.split('=')[1], 10) || 0) : 0;
    const candFile = require('../base/runtime-context').tempPath('site-builder', 'cases', 'candidate-sites.json');
    if (topN > 0 && fs.existsSync(candFile)) {
      try {
        const cj = JSON.parse(fs.readFileSync(candFile, 'utf8'));
        const sites = (cj.sites || []).map((c, i) => ({ url: c.url, score: Number(c.score || c.qualityScore || 0) || (1000 - i) }))
          .sort((a, b) => b.score - a.score).slice(0, topN).map((x) => x.url).filter((u) => /^https?:\/\//i.test(u));
        if (sites.length) {
          argv.push('--sites=' + sites.join(','));
          log('自动从 candidate-sites.json 读取 Top ' + sites.length + ' 站');
        }
      } catch (_) {}
    }
    if (!argv.some((a) => a.startsWith('--sites='))) {
      log('错误: 必须传 --sites="url1,url2,..."（或提供 --top=N + temp/site-builder/cases/candidate-sites.json）');
      process.exit(2);
    }
  }
  const maxRestarts = parseInt(getOpt('max-restarts', '3'), 10) || 3;
  const stallMin = parseInt(getOpt('stall-min', '12'), 10) || 12;
  const reduceOnCrash = getOpt('reduce-on-crash', '1') !== '0';
  const collectorArgs = argv.filter((a) => !/^--(max-restarts|stall-min|reduce-on-crash)=/.test(a));
  const jobsSeq = ['4', '3', '2'];

  let restarts = 0;
  let run = 0;
  while (true) {
    run++;
    const args = [...collectorArgs, '--resume'];
    if (reduceOnCrash && restarts > 0) {
      const j = jobsSeq[Math.min(restarts - 1, jobsSeq.length - 1)];
      const setOrPush = (name, val) => {
        const idx = args.findIndex((a) => a.startsWith('--' + name + '='));
        if (idx >= 0) args[idx] = '--' + name + '=' + val;
        else args.push('--' + name + '=' + val);
      };
      setOrPush('jobs', j);
      setOrPush('dl-jobs', String(parseInt(j, 10) * 2));
      log('第 ' + run + ' 次运行：崩溃降级并发 jobs=' + j + ' dl-jobs=' + (j * 2));
    } else {
      log('第 ' + run + ' 次运行启动');
    }

    const child = spawn(process.execPath, [COLLECTOR, ...args], { stdio: 'inherit', cwd: SKILL_ROOT, env: process.env, windowsHide: true });
    const startedAt = Date.now();
    let stalled = false;
    const stallTimer = setInterval(() => {
      if (!heartbeatFresh(stallMin * 60 * 1000)) {
        stalled = true;
        log('检测到心跳停滞超过 ' + stallMin + ' 分钟，终止进程并重启');
        try { child.kill('SIGKILL'); } catch (_) {}
      }
    }, 30000);

    const exitInfo = await new Promise((res) => child.on('exit', (code, sig) => res({ code, sig })));
    clearInterval(stallTimer);
    const durMin = Math.round((Date.now() - startedAt) / 60000);

    if (exitInfo.code === 0) {
      log('采集完成（第 ' + run + ' 次运行，耗时约 ' + durMin + ' 分钟）');
      process.exit(0);
    }
    log('采集进程异常退出 code=' + exitInfo.code + ' signal=' + (exitInfo.sig || '') + '（运行约 ' + durMin + ' 分钟）' + (stalled ? '，原因为心跳停滞' : ''));
    if (restarts >= maxRestarts) {
      log('已超过最大重启次数 ' + maxRestarts + '，放弃（可用 --resume 手动续采）');
      process.exit(exitInfo.code == null ? 1 : exitInfo.code);
    }
    restarts++;
    const waitS = Math.max(1, 8 - restarts);
    log(waitS + ' 秒后自动重启（--resume 幂等续采）...');
    await new Promise((r) => setTimeout(r, waitS * 1000));
  }
}

main().catch((e) => { log('FATAL: ' + ((e && e.stack) || e)); process.exit(1); });
