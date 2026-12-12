/**
 * theme-plugins.js — 装修后插件检查 + 配色同步
 *
 * 逻辑（用户规则）:
 *   🎨 插件配色机制：每个插件有自己的配色选项（后台可单独设置），
 *      其中一部分颜色同时受模版全局配色（settings_data color_schemes）影响。
 *      sync = 把插件自己的颜色字段设为当前主题色，未单独设色部分自然跟随全局配色。
 *   1. 检查 4 个前端插件是否存在、状态是否开启：
 *        fixedcart（购物车悬浮栏）/ gcookie（Cookie意见征求）
 *        prodviewed（商品浏览记录）/ barrage（商品购买弹幕）
 *   2. 存在且开启 → 把配色同步为当前模版主题色（settings_data color_schemes.default）
 *
 * 特殊处理:
 *   - prodviewed：文档注明"颜色仅对 vue 模版生效，新架构 liquid 模版(mirox/birox)走全局配色方案"
 *     → 不单独 set 颜色，只检查状态并提示（避免误导/无效写入）
 *   - fixedcart/gcookie/barrage：先 get 完整配置 → 只改颜色字段 → set 全量（避免清空其他配置）
 *
 * 用法:
 *   node scripts/theme/theme-plugins.js <theme_id> --check   # 只检查状态（不改任何配置）
 *   node scripts/theme/theme-plugins.js <theme_id> [--sync]  # 检查 + 同步开启插件的配色
 */

const fileCache = require('../base/file-cache');
const api = require('../base/api-client');

const PLUGINS = [
  { key: 'fixedcart', name: '购物车悬浮栏', colorPath: 'color_info', colorTypeKey: 'color_type' },
  { key: 'gcookie', name: 'Cookie意见征求', colorPath: 'color_diy', colorTypeKey: null },
  { key: 'prodviewed', name: '商品浏览记录', colorPath: 'diy_config', colorTypeKey: null, themeFollows: true },
  { key: 'barrage', name: '商品购买弹幕', colorPath: null, colorTypeKey: 'color_type', custom: true },
];

// 主题 default scheme 字段 → 插件颜色字段映射
const COLOR_MAP = {
  fixedcart: {
    background: 'background',          // 模块背景 → 主题背景
    button_background: 'button',       // 按钮背景 → 主题按钮
    button_text: 'button_label',       // 按钮文字 → 主题按钮文字
    price: 'price_sale',               // 售价 → 主题促销价
    original_price: 'subtext',         // 原价 → 主题副文字
    border_color: 'border',            // 边框 → 主题边框
    attribute_color: 'subtext',        // 规格名 → 主题副文字
    other_text: 'text',                // 其他文字 → 主题正文
  },
  gcookie: {
    background: 'background',
    approved_button_bg: 'button',
    approved_button_text: 'button_label',
    reject_button_bg: 'background_secondary',
    reject_button_text: 'text',
    text_anchor_color: 'button',
    explain_text: 'subtext',
  },
  barrage: {
    background_color: 'background',    // 弹幕条背景 → 主题背景（深蓝，与 header/footer 一致）
    text_color: 'text',                // 弹幕文字 → 主题正文（浅色）
  },
};

async function getThemePalette(themeId) {
  const hr = await fileCache.getFresh(themeId, 'config', 'settings_data.json');
  if (!hr || !hr.content) throw new Error('读取 settings_data.json 失败');
  const data = JSON.parse(hr.content);
  const def = data.current && data.current.color_schemes && data.current.color_schemes.default;
  if (!def || !def.settings) throw new Error('settings_data.json 缺少 color_schemes.default');
  return def.settings;
}

async function getPlugin(key) {
  try {
    const r = await api.get(`/api/skill/addons-${key}/get`);
    if (r.code === 200 && r.data && r.data.status !== undefined) {
      return { exists: true, config: r.data, raw: r };
    }
    return { exists: false, config: null, raw: r };
  } catch (e) {
    return { exists: false, config: null, error: e.message };
  }
}

async function setPlugin(key, body) {
  const r = await api.post(`/api/skill/addons-${key}/set`, body);
  return r;
}

function applyPalette(config, pluginKey, palette) {
  const map = COLOR_MAP[pluginKey];
  const path = PLUGINS.find((p) => p.key === pluginKey).colorPath;
  if (!map || !path) return 0;
  let colorObj = config[path];
  if (!colorObj || typeof colorObj !== 'object') colorObj = {};
  let changed = 0;
  for (const [pluginField, themeField] of Object.entries(map)) {
    const v = palette[themeField];
    if (v && colorObj[pluginField] !== v) {
      colorObj[pluginField] = v;
      changed++;
    }
  }
  config[path] = colorObj;
  return changed;
}

async function main() {
  const args = process.argv.slice(2);
  const themeId = args[0];
  const checkOnly = args.includes('--check');
  if (!themeId) {
    console.log('用法: node scripts/theme/theme-plugins.js <theme_id> [--check|--sync]');
    process.exit(1);
  }

  const palette = await getThemePalette(themeId);
  console.log(`模版 ${themeId} 主题色（default）: bg=${palette.background} button=${palette.button} text=${palette.text}\n`);

  const report = [];
  for (const p of PLUGINS) {
    const g = await getPlugin(p.key);
    if (!g.exists) {
      report.push({ plugin: p.name, key: p.key, exists: false, status: '-', action: '插件不存在，跳过' });
      console.log(`[${p.name}] ❌ 不存在（API 异常或未安装）`);
      continue;
    }
    const status = g.config.status; // 1 开 / 2 关
    const on = status === 1;
    console.log(`[${p.name}] ✅ 存在 | 状态: ${on ? '开启' : '关闭'}`);

    if (!on) {
      report.push({ plugin: p.name, key: p.key, exists: true, status, action: '关闭，跳过配色' });
      continue;
    }
    if (checkOnly) {
      report.push({ plugin: p.name, key: p.key, exists: true, status, action: '已开启（--check 仅检查）' });
      continue;
    }
    if (p.themeFollows) {
      console.log(`  ⚠️ 新架构 liquid 模版下颜色跟随全局配色方案，无需单独配置（跳过）`);
      report.push({ plugin: p.name, key: p.key, exists: true, status, action: '跟随主题，无需配置' });
      continue;
    }

    // 配色同步
    const config = JSON.parse(JSON.stringify(g.config));
    if (p.key === 'barrage') {
      config.color_type = 2;
      config.background_color = palette.background;
      config.text_color = palette.text;
    } else {
      const changed = applyPalette(config, p.key, palette);
      if (p.colorTypeKey) config[p.colorTypeKey] = 2; // fixedcart: color_type=2 自定义
      if (changed === 0) {
        console.log(`  ⏭ 颜色已与主题一致，无需更新`);
        report.push({ plugin: p.name, key: p.key, exists: true, status, action: '颜色已一致，未改动' });
        continue;
      }
    }
    const r = await setPlugin(p.key, config);
    const ok = r.code === 200;
    console.log(`  ${ok ? '✅' : '❌'} 配色同步 ${ok ? '成功' : '失败: ' + (r.message || '').slice(0, 80)}`);
    report.push({ plugin: p.name, key: p.key, exists: true, status, action: ok ? '配色已同步主题色' : '同步失败' });
  }

  console.log('\n===== 汇总 =====');
  console.log(JSON.stringify(report, null, 2));
}

main().catch((e) => {
  console.error('FATAL:', e.message);
  process.exit(1);
});
