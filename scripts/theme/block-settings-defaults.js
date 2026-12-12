/**
 * WaiMaoYa 模版装修 — Block Settings 默认值模板
 * 
 * ⚠️ 铁律：block.settings 的 key 必须与 section.liquid 的 {% schema %} 中
 *   blocks[].settings[].id 严格一致。本文件提供完整默认值。
 * 
 * 数据来源：26 个 sample_data 示例 + section.liquid 的 {% schema %}
 * 
 * 使用：
 *   const { getBlockDefaults, getBlockImageFields } = require('./block-settings-defaults');
 *   const defaults = getBlockDefaults('icon-box', 'iconbox');
 *   // → { card_color_scheme: null, image: makeEmptyImageValue(), ... }
 * 
 * 获取特定 block 的图片字段名：
 *   const fields = getBlockImageFields('icon-box', 'iconbox');
 *   // → ['image']
 */

// ============================================================
// 通用值构造器
// ============================================================

/** language_input 类型默认值 */
function languageInput(text = '') {
  return { text, lang_params: [] };
}

/** image_picker 类型空值 */
function emptyImageValue() {
  return { src: '', alt: { text: '', lang_params: [] }, width: '', height: '', ratio: '', type: '' };
}

/** url 类型空值 */
function urlEmpty() {
  return { url_type: '', url_value: '', object_id: '', object_title: '' };
}

// ============================================================
// 完整默认值映射表
// ============================================================

const BLOCK_DEFAULTS = {
  'icon-box': {
    iconbox: {
      card_color_scheme: null,
      image: emptyImageValue(),
      image_by_url: null,
      title: languageInput(),
      description: languageInput(),
      image: emptyImageValue(),
      image_by_url: null,
      card_color_scheme: 'default',
      link: urlEmpty(),
      button_label: languageInput(),
      button_link: urlEmpty(),
      button_style: 'f-button--link',
      button_size: ' ',
    },
  },

  slider: {
    slider_item: {
      background: emptyImageValue(),
      mb_background: emptyImageValue(),
      title: languageInput(),
      subheading: languageInput(),
      description: languageInput(),
      text_color: 'light',
      text_size: 'medium',
      text_alignment: 'center',
      content_position: 'center',
      content_in_container: true,
      image_link: urlEmpty(),
      button_text: languageInput(),
      button_link: urlEmpty(),
      button_style: 'f-button--primary',
      button_size: '',
      second_button_text: languageInput(),
      second_button_link: urlEmpty(),
      second_button_style: 'f-button--secondary',
      second_button_size: '',
      show_footer: false,
      footer_text: languageInput(),
      footer_link: urlEmpty(),
      footer_button: false,
      footer_alignment: 'center',
      enable_preload_image: false,
    },
    video_slide: {
      video: null,
      background: emptyImageValue(),
      mb_background: emptyImageValue(),
      title: languageInput(),
      subheading: languageInput(),
      description: languageInput(),
      text_color: 'light',
      text_size: 'medium',
      text_alignment: 'center',
      content_position: 'center',
      content_in_container: true,
      image_link: urlEmpty(),
      button_text: languageInput(),
      button_link: urlEmpty(),
      button_style: 'f-button--primary',
      button_size: '',
      show_footer: false,
      footer_text: languageInput(),
      footer_link: urlEmpty(),
      footer_button: false,
      footer_alignment: 'center',
    },
  },

  'collection-list': {
    collection_block: {
      collection: null,
      item_image: emptyImageValue(),
      title: languageInput(),
    },
  },

  testimonials: {
    testimonial: {
      image: emptyImageValue(),
      title: languageInput(),
      description: languageInput(''),
      footer: languageInput(),
      image_text: languageInput(),
      image_link: urlEmpty(),
      product: null,
    },
  },

  'brand-list': {
    image: {
      image: emptyImageValue(),
      image_by_url: null,
      image_link: urlEmpty(),
      max_width: '',
    },
  },

  gallery: {
    image: {
      image: emptyImageValue(),
      link: urlEmpty(),
    },
  },

  'featured-product-slider': {
    product: {
      image: emptyImageValue(),
      product: null,
      heading: languageInput(),
      description: languageInput(),
    },
  },

  'collection-tabs': {
    collection: {
      collection: null,
      image: emptyImageValue(),
      icon: emptyImageValue(),
      heading: languageInput(),
      heading_size: 'h3',
      text: languageInput(),
    },
  },

  'image-with-text-1': {
    item: {
      image: emptyImageValue(),
      mobile_image: emptyImageValue(),
      title: languageInput(),
      sub_title: languageInput(),
      text: languageInput(),
      button_label: languageInput(),
      button_link: urlEmpty(),
      button_style: 'f-button--primary',
      button_size: '',
      text_size: 'medium',
      layout: 'left',
      content_alignment: 'center',
      image_column_size: 'md:w-1/2',
      hover_effect: 'none',
      width: '',
      animations: 'none',
    },
  },

  'multiple-image-with-text': {
    image_with_text: {
      image: emptyImageValue(),
      title: languageInput(),
      sub_title: languageInput(),
      text: languageInput(),
      button_label: languageInput(),
      button_link: urlEmpty(),
      button_style: 'f-button--primary',
      button_size: '',
      text_size: 'medium',
      layout: 'left',
      content_alignment: 'center',
      image_column_size: 'md:w-1/2',
      hover_effect: 'none',
      width: '',
      animations: 'none',
    },
  },

  'banner-with-slider': {
    item_slide: {
      item_image: emptyImageValue(),
      heading: languageInput(),
      subheading: languageInput(),
      description: languageInput(),
      button_text: languageInput(),
      button_link: urlEmpty(),
      button_size: '',
      button_style: 'f-button--primary',
      color_scheme: null,
      content_position: 'center',
      content_text_color: 'light',
      text_alignment: 'center',
      text_size: 'medium',
    },
  },

  'product-tabs': {
    tab: {
      collection: null,
      title: languageInput(),
    },
  },

  'promotion-banner': {
    promotion: {
      heading: languageInput(),
      subheading: languageInput(),
      text_alignment: 'center',
    },
  },

  'image-comparison': {
    image: {
      image: emptyImageValue(),
      image_mobile: emptyImageValue(),
      heading: languageInput(),
    },
  },

  'scrolling-promotion': {
    image: { image: emptyImageValue(), image_link: urlEmpty(), image_height: '' },
    announcement: { text: languageInput(), text_link: urlEmpty(), text_size: '', custom_svg: '', icon_size: '' },
  },

  press: {
    news: { image: emptyImageValue(), image_width: '', title: languageInput() },
  },

  'collection-image-showcase': {
    collection: {
      collection: null,
      image_1: emptyImageValue(), image_2: emptyImageValue(), image_3: emptyImageValue(),
      title: languageInput(),
    },
  },
};

/**
 * 获取指定 section + block 类型的默认 settings 对象（深拷贝）
 */
function getBlockDefaults(sectionType, blockType) {
  const section = BLOCK_DEFAULTS[sectionType];
  if (!section) return null;
  const block = section[blockType];
  if (!block) return null;
  return JSON.parse(JSON.stringify(block));
}

/**
 * 获取指定 section + block 类型的图片字段名列表
 */
function getBlockImageFields(sectionType, blockType) {
  const block = BLOCK_DEFAULTS[sectionType]?.[blockType];
  if (!block) return [];
  return Object.entries(block)
    .filter(([key, val]) => val && typeof val === 'object' && 'src' in val)
    .map(([key]) => key);
}

/**
 * 获取所有有 block 图片字段的 section 类型
 */
function getAllSectionsWithImageBlocks() {
  const result = {};
  for (const [stype, blocks] of Object.entries(BLOCK_DEFAULTS)) {
    for (const [btype, fields] of Object.entries(blocks)) {
      const imgFields = Object.entries(fields)
        .filter(([k, v]) => v && typeof v === 'object' && 'src' in v)
        .map(([k]) => k);
      if (imgFields.length > 0) {
        if (!result[stype]) result[stype] = {};
        result[stype][btype] = imgFields;
      }
    }
  }
  return result;
}

module.exports = { getBlockDefaults, getBlockImageFields, getAllSectionsWithImageBlocks };
