/* eslint-disable */
/**
 * 数据选择器（data-select）唯一写入入口与规范定义（v6.70，rules #117）
 *
 * 背景（真实事故）：绑定脚本把选择器整体覆盖导致 section_item_type 被写成通用
 * 'collection'，平台只认 product_collection_products / product_collection 等规范类型，
 * 类型不匹配时平台不会注入 section_item_data.product_list，精选商品卡渲染为占位卡。
 *
 * 铁律：
 *   1) 所有写入/修正数据选择器的代码必须通过本模块的 builder，禁止整体覆盖 section_item_type；
 *   2) canonical 类型集合见 CANONICAL_TYPES，出现 'collection' 等非规范类型即违规；
 *   3) collection/product 选择器必须带 handle（与实体一致）；section_item_data 必须为字符串（"" 允许）。
 */
'use strict';

/** 平台可识别的规范类型集合（与后台编辑器写入一致） */
const CANONICAL_TYPES = [
  'product_collection_products', // 精选商品网格卡（平台注入 section_item_data.product_list）
  'product_collection',          // 专辑列表卡（链接式）
  'product',                     // 单个商品卡
  'blog_collection_articles',    // 博客文章列表
  'blog_collection',             // 博客专辑（通用）
  'brand'                        // 品牌
];

/** 需要平台注入 product_list 的网格卡类型（featured-collection 等） */
const PRODUCT_GRID_TYPES = ['product_collection_products'];

function isCanonicalType(type) {
  return CANONICAL_TYPES.includes(String(type || ''));
}

function isProductGridType(type) {
  return PRODUCT_GRID_TYPES.includes(String(type || ''));
}

/**
 * 构建专辑选择器。
 * @param {{id:number|string, title:string, handle?:string}} coll 专辑对象
 * @param {'products'|'list'} mode products=精选商品网格卡(product_collection_products) / list=专辑列表卡(product_collection)
 */
function buildCollectionSelector(coll, mode) {
  const type = mode === 'products' ? 'product_collection_products' : 'product_collection';
  return {
    section_item_type: type,
    section_item_param: {
      id: coll.id,
      title: coll.title || '',
      handle: coll.handle || ''
    },
    section_item_data: ''
  };
}

/** 构建单个商品选择器 */
function buildProductSelector(prod) {
  return {
    section_item_type: 'product',
    section_item_param: {
      id: prod.id,
      title: prod.title || '',
      handle: prod.handle || ''
    },
    section_item_data: ''
  };
}

/** 构建博客专辑选择器 */
function buildBlogSelector(blog) {
  return {
    section_item_type: 'blog_collection_articles',
    section_item_param: {
      id: blog.id,
      title: blog.title || blog.name || '',
      handle: blog.handle || ''
    },
    section_item_data: ''
  };
}

module.exports = {
  CANONICAL_TYPES,
  PRODUCT_GRID_TYPES,
  isCanonicalType,
  isProductGridType,
  buildCollectionSelector,
  buildProductSelector,
  buildBlogSelector
};
