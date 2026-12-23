---
name: component-naming
description: sketch 项目 app/components 全目录的命名与目录粒度规范——目录小写 / SFC 文件名 PascalCase、单文件平铺 / 多文件或需分类才建目录、Nuxt 自动导入名推导。新增组件、重命名组件、纠结建不建文件夹、组件名对不上时使用。适用于整个 components，`common/` 只是典型样本。
---

# 组件命名与目录粒度

适用范围：**整个 `app/components/`**（`app/`、`common/`、`gamehub/`、`demos/` 及未来任何分类）。`common/` 因为同时有单文件与多文件组件，是这套规则最典型的样本，但规则不专为它而定。

本文件只管**怎么命名、什么时候建文件夹、组件名怎么推**。**放哪个分类**（`app/common/<站点 slug>/demos/` 的职责边界）见 `component-layout`。

## 一、依据（Nuxt 4 官方 + Vue 风格指南）

| 出处 | 约定 |
|---|---|
| [Nuxt 4 · app/components](https://nuxt.com/docs/4.x/directory-structure/app/components) | 组件名 = 自身路径目录 + 文件名，**重复段去重**；`base/foo/Button.vue` → `<BaseFooButton />`。官方建议**文件名与组件名一致** |
| Nuxt 同上 · 目录示例 | 官方示例里的目录一律**小写 / kebab-case**：`base/`、`foo/`、`(foo)/`、`special-components/`、`event/`、`account/`；Nuxt 内置目录（`components/`、`pages/`、`layouts/`）同样全小写。**目录大小写不进组件名**——Nuxt 会 pascalize 路径段 |
| Nuxt 同上 · Grouping Directory | 想只分组、不让目录名进组件名，用**括号目录** `(foo)`：`base/(foo)/Button.vue` → `<BaseButton />`（跳过括号段） |
| Nuxt 同上 · pathPrefix | 默认按路径加前缀；本项目**不配 `pathPrefix: false`**，前缀就是分类标识 |
| [Vue 风格指南 · SFC 文件名大小写](https://vuejs.org/style-guide/rules-strongly-recommended) | **SFC 文件名**要么全 PascalCase、要么全 kebab-case，不可混用；PascalCase 与 JS/模板引用一致、利于编辑器补全。注意这条**只管文件名，不管文件夹** |

结论：**文件夹（目录）一律小写 / kebab-case**（跟 Nuxt 官方示例与内置目录一致）；**SFC 文件名 PascalCase**（跟现有 `CaseCard.vue` / `CodeRain.vue` 一致）。两者不矛盾——大小写规则作用于**不同对象**。

## 二、大小写：目录小写，SFC 文件名 PascalCase

| 对象 | 规则 | 示例 |
|---|---|---|
| 目录名（分类 + 多文件组件目录） | **小写 / kebab-case**，多词用连字符 | `app/`、`common/`、`bubble/`、`gamehub/` |
| 单文件组件（SFC 文件名） | **PascalCase** | `CodeBlock.vue`、`CaseCard.vue` |
| 多文件组件入口 | 固定 `index.vue`（小写，Nuxt 约定） | `bubble/index.vue` |
| 附带的 css / 图片 / 逻辑文件 | 小写 / kebab-case，与目录名一致 | `bubble/bubble.css` |

**判断口诀**：文件夹全小写，单个 `.vue` 文件首字母大写。目录大小写改动后 Nuxt 会自动 pascalize 路径段，组件名不变（`bubble/index.vue` 与 `Bubble/index.vue` 都叫 `<CommonBubble />`），所以统一小写零风险。

> 曾踩过的坑：把 Vue 的「SFC 文件名 PascalCase」误套到文件夹上，把 `bubble/` 改成 `Bubble/`——虽然功能正常，但偏离 Nuxt 官方惯例、且与项目其他全小写目录不一致。已改回。

## 三、什么时候平铺、什么时候建目录

| 情况 | 做法 | 本项目例子 |
|---|---|---|
| **单文件**（只有一个 `.vue`） | 直接平铺 `<分类>/<Name>.vue`，**不建文件夹** | `app/GitHubMark.vue`、`demos/CodeRain.vue` |
| **多个组件共享公共前缀** | 先按前缀建小写分组目录，文件名只写组件差异部分 | `app/case/Card.vue` → `<AppCaseCard />` |
| **单个组件需要附属资源或维护文档** | 在前缀组内再建该组件目录，主 SFC 用 `index.vue`，资源与内部说明放同目录 | `app/case/shell/index.vue` + `index.md` |
| **通用多文件组件** | 建 `<分类>/<name>/`，入口 `index.vue`，附属文件与其同目录 | `common/bubble/index.vue` + `bubble.css` |
| **组件组需要再细分** | 增加小写目录层级；目录名会进入自动导入名 | `gamehub/ui/Xxx.vue` → `<GamehubUiXxx />` |
| 想分组但**不想改组件名** | 子目录用括号 `(name)`，Nuxt 跳过该段 | `demos/(shared)/Xxx.vue` → `<DemosXxx />` |

判定顺序：先按公共前缀分组；组件本身不需要资源或维护文档就直接平铺在组里，需要时才为该组件再建目录。无公共前缀的单文件组件直接平铺。

同目录 `index.md` 可记录复杂组件的内部维护约定，不属于 Nuxt Content 页面。**不要主动为组件新建维护文档**；用户明确要求或确认后才创建。文档已存在时，随对应组件实现的变更同步维护其准确性，无需另行确认。

> Vue 指南不推荐「按父组件名嵌套子目录装多个小组件」（`TodoList/Item/Button.vue` 这类），会造成大量同名文件、加深层级。本项目同理：只有**真的带附带资源**或**明确需要分组**才建目录，不要为了"整齐"给每个组件套壳。

## 四、Nuxt 自动导入名推导

不配 `components.dirs`、不配 `pathPrefix: false`，Nuxt 默认规则：

| 文件 | 组件名 | 推导 |
|---|---|---|
| `app/case/Card.vue` | `<AppCaseCard />` | 分类 + 公共前缀目录 + 组件名 |
| `app/case/shell/index.vue` | `<AppCaseShell />` | 分类 + 公共前缀目录 + 组件目录 |
| `app/case/Study.vue` | `<AppCaseStudy />` | 分类 + 公共前缀目录 + 组件名 |
| `app/site/Nav.vue` | `<AppSiteNav />` | 分类 + 公共前缀目录 + 组件名 |
| `app/site/Tile.vue` | `<AppSiteTile />` | 分类 + 公共前缀目录 + 组件名 |
| `app/GitHubMark.vue` | `<AppGitHubMark />` | 分类 + 文件名 |
| `app/code/BlockWindow.vue` | `<AppCodeBlockWindow />` | 分类 + 公共前缀目录 + 组件名 |
| `common/bubble/index.vue` | `<CommonBubble />` | 分类 + 目录名（`index.vue` 用目录名，Nuxt 自动 pascalize） |
| `gamehub/CompatPanel.vue` | `<GamehubCompatPanel />` | 分类 + 文件名 |
| `demos/CssBackground.vue` | `<DemosCssBackground />` | 分类 + 文件名 |

- 重复段去重：`gamehub/GamehubPanel.vue` → `<GamehubPanel />`（不会变 `GamehubGamehubPanel`）。
- 声明在 `.nuxt/components.d.ts`（含 `Lazy*` 版本），改名/移动后查它确认。
- 显式 import 写全路径；此时局部名不带前缀。
- 动态组件用 `resolveComponent('CommonBubble')` 或 `import { CommonBubble } from '#components'`，名字必须是字面量字符串。

## 五、当前组件清单（整改后）

```
app/components/
├── app/                     # 站点自身 UI 与结构件
│   ├── case/
│   │   ├── Card.vue
│   │   ├── shell/
│   │   │   ├── index.vue
│   │   │   └── index.md
│   │   └── Study.vue
│   ├── code/
│   │   └── BlockWindow.vue
│   ├── site/
│   │   ├── Nav.vue
│   │   └── Tile.vue
│   ├── GitHubMark.vue
├── common/                  # 通用可复用 / 展示型
│   └── bubble/              # 多文件，独占目录（目录名小写）
│       ├── index.vue
│       └── bubble.css
├── gamehub/                 # 复刻案例组
│   ├── CompatPanel.vue
│   ├── HeroPanel.vue
│   ├── ReviewsPanel.vue
│   └── ScrollStage.vue
└── demos/                   # 自有 demo 案例组
    ├── CodeRain.vue
    ├── CssBackground.vue
    └── PicsumWall.vue
```

**不要往 `app/components/` 根目录直接放 `.vue`**：根目录平铺会丢掉分类信息、也拿不到前缀。

## 六、加 / 改组件流程

1. 按 `component-layout` 判定放哪个分类目录。
2. 单文件 → 平铺 `<Name>.vue`（PascalCase）；带附带资源 → 建 `<name>/` 小写目录放 `index.vue` + 同名小写附带文件。
3. 模板里用带前缀的自动导入名（`<CommonXxx />`）；改完查 `.nuxt/components.d.ts` 确认。
4. 多文件组件的 css 在 `index.vue` 里 `import './<name>.css'`（小写），改名时同步改 import 路径。
5. 展示型组件补 `components.js` 与 `/components/<slug>.vue`（见 `component-layout`）；案例主体补 `sites.js` / `demos.js` 与封面（见 `cover-capture`）。
6. 更新本清单与 `component-layout` / `SKILL.md` 的现状表。

## 七、踩坑

| 现象 | 原因 | 正确做法 |
|---|---|---|
| 目录大小写混用（`bubble/` 与 `Bubble/` 都出现过） | 把 Vue 的 SFC PascalCase 规则误套到文件夹 | 目录一律小写 / kebab-case；`Bubble/` → `bubble/`，Nuxt 组件名不变 |
| 单文件组件套了 `Xxx/index.vue` | 误以为"组件都该有目录" | 只有一个 `.vue` 就平铺成 `Xxx.vue` |
| 改名后组件解析不到 / 空白 | 自动导入名按新路径变了 | 查 `.nuxt/components.d.ts`，模板改用新名 |
| css 改名后样式丢失 | `index.vue` 的 import 还是旧路径 | 同步改 `import './<name>.css'` |
| Windows 上 `mv Bubble bubble` 无效果 | NTFS 大小写不敏感 | 经临时名中转：`mv Bubble _tmp && mv _tmp bubble` |
| 想去掉前缀配 `pathPrefix: false` | 抹掉分类区分，违背本规范 | 接受前缀，前缀就是分类标识 |
| 分组却改了组件名 | 用普通子目录会进前缀 | 只想分组就用括号目录 `(name)` |

## 八、验收

```bash
find app/components -type f | sort                          # 清单应与第五节一致：目录小写、SFC 文件名 PascalCase
grep -E 'CommonBubble|AppCodeBlock' .nuxt/components.d.ts # 确认自动导入名
curl -s -o /dev/null -w "%{http_code}\n" http://localhost:3000/components/bubble
curl -s -o /dev/null -w "%{http_code}\n" http://localhost:3000/demos/css-background
```

组件名应保持不变、相关页均 `200`、Bubble 样式正常加载。
