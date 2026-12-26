// 原站数据源；案例通过 case.siteId 关联
import type { Site } from './types'

export const sites: Site[] = [
  {
    id: 'gamehub',
    name: '盖世游戏',
    host: 'gamehub.xiaoji.com',
    url: 'https://gamehub.xiaoji.com/zh-cn/',
    intro: '游戏兼容性查询平台的首页交互，含机型弹层、游戏卡入场与数字滚动。',
  },
]

export function findSite(id: string) {
  return sites.find((s) => s.id === id)
}
