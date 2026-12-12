#!/usr/bin/env node
/**
 * 确认单共享校验（v7.29）：GEO 数据处理（geo-confirm）与商品优化（optimize-confirm）共用，
 * 避免等级/handle 规则在两套确认单间漂移。
 */
'use strict';

const LEVELS = [1, 2, 3, 4, 5];

function hasLevel(v) {
  return (typeof v === 'string' || typeof v === 'number') && LEVELS.includes(Number(v));
}

function handleOk(choice) {
  return choice === undefined || choice === null || ['sync', 'keep'].includes(choice);
}

module.exports = { LEVELS, hasLevel, handleOk };
