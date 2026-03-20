# Claude IME Enter Guard

适用于 [Userscripts](https://apps.apple.com/app/userscripts/id1463298887)（Safari）/ Tampermonkey / Greasemonkey 的用户脚本，解决在 [Claude.ai](https://claude.ai) 使用输入法时按 Enter 确认候选字意外提交消息的问题。

[![Greasy Fork](https://img.shields.io/badge/Greasy%20Fork-%E5%AE%89%E8%A3%85-brightgreen)](https://greasyfork.org/en/scripts/570363-claude-ime-guard-safari) [![GitHub](https://img.shields.io/badge/GitHub-源码-blue)](https://github.com/taozhe6/claude-ime-enter-guard)

**[English →](README.md)**

---

## 问题背景

使用中文、日文或韩文输入法（IME）时，按 **Enter** 确认候选词会意外**直接发送消息**给 Claude，哪怕你还没写完。

根本原因是 Claude.ai（基于 React 构建）在某些情况下无法正确检测输入法合成状态——尤其是在 macOS Safari 上。

## 工作原理

脚本在捕获阶段拦截键盘和输入事件，**优先于** React 的事件处理器执行：

| 机制 | 作用 |
|------|------|
| `compositionstart / end` | 追踪 IME 合成状态 |
| `keydown` 捕获 | 在 IME 合成期间或刚结束后阻止普通 Enter |
| `beforeinput` 捕获 | 合成期间阻止 `insertCompositionText` 事件 |
| `click / submit` 捕获 | 阻止同一事件轮次触发的发送按钮点击（150–350 ms 保护窗口） |
| `KeyboardEvent.isComposing` 补丁 | 修复 Safari 中 `isComposing` 提前重置为 `false` 的问题，使 React 自身的处理器也能感知正确状态 |

**正常的 Enter**（非输入法场景）不受任何影响，仍可正常发送消息。

## 安装

### Safari（macOS）— Userscripts 应用

1. 从 Mac App Store 安装 **[Userscripts](https://apps.apple.com/app/userscripts/id1463298887)**，并在 Safari → 设置 → 扩展中启用。
2. 打开 Userscripts 编辑器，新建脚本，粘贴 [`claude-ime-enter-guard.user.js`](claude-ime-enter-guard.user.js) 的内容。

### Chrome / Edge / Firefox — Tampermonkey

1. 安装 [Tampermonkey](https://www.tampermonkey.net/)。
2. 点击：**[一键安装脚本](https://github.com/taozhe6/claude-ime-enter-guard/raw/main/claude-ime-enter-guard.user.js)**

## 兼容性

| 浏览器 | 平台 | 状态 |
|--------|------|------|
| Safari | macOS | ✅ 主要目标平台 |
| Chrome / Edge | macOS / Windows | ✅ |
| Firefox | macOS / Windows | ✅ |

## 许可证

MIT
