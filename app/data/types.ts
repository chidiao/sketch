// 全站统一数据模型

export type Category = 'case' | 'demo' | 'component' | 'project'

/** 卡片柔光双色，固定两项 */
export type Hue = readonly [string, string]

/** 封面三态：图片路径/URL | 渐变文字 | 空字符串（柔光占位） */
export type Cover = string

/** 原站信息；案例通过 siteId 关联，一对多 */
export interface Site {
  id: string
  name: string
  url: string
  host?: string
  intro?: string
}

/** 通用案例条目：案例、随笔、组件、项目共用同一类型 */
export interface CaseItem {
  id: string
  category: Category
  label: string
  short: string
  to: string
  cover?: Cover
  hue?: Hue
  desc?: string
  tags?: string[]
  /** 原站 id，仅复刻案例的子案例填写 */
  siteId?: string
  /** 站点页列表标题；省略时回退到 label */
  title?: string
  /** 官网外链卡 */
  external?: boolean
}

/** 首页卡片视图模型，由 toCard 从 CaseItem 派生 */
export interface HomeCardItem extends CaseItem {
  key: string
  no: number
}

export interface HomeGroup {
  id: string
  no: string
  label: string
  en: string
  items: HomeCardItem[]
}
