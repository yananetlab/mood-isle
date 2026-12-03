<div align="center">

<img src="./isle.svg" width="76" alt="心屿图标">

# 心屿Mood Isle

让每一种心情，都有落脚的地方。

用颜色收藏当下，用身体感受听见自己。

[在线体验](https://yananetlab.github.io/mood-isle/) · [设计说明](./docs/requirements.md)

</div>

## 可以做什么

- 7种情绪，一次选择，轻轻记下。
- 今日混色色卡，预览新心情融入后的颜色。
- 可点击的人体图，8个部位自由标记。
- 7天情绪风景，查看每天的情绪与记录。
- 事件标签、简短备注、最近记录与单条删除。
- 演示与个人记录分开管理，个人记录保存在当前浏览器。
- 手机、平板和电脑响应式布局，支持键盘操作与减少动效偏好。

## 直接打开

双击`index.html`即可使用，无需安装依赖、登录或配置数据库。

需要本地HTTP预览时，安装Node.js18及以上版本，在项目目录执行：

```sh
node dev-server.cjs
```

打开终端显示的`http://127.0.0.1:4173`。

## 发布到GitHub Pages

在仓库的**Settings → Pages → Build and deployment**中，选择**Deploy from a branch**，分支选择`main`，目录选择`/ (root)`，保存即可。

发布后访问：<https://yananetlab.github.io/mood-isle/>。

项目没有构建步骤。所有资源均为相对路径，支持仓库子路径部署。

## 数据说明

首次打开默认进入演示模式。切换到“我的记录”后，数据通过`localStorage`保存在当前浏览器，刷新后仍可查看。演示操作不会覆盖个人记录。

个人记录不上传服务器，不跨设备同步，也不承诺加密。清除网站数据、切换浏览器或使用隐私模式可能导致记录无法保留。浏览器禁止存储时，会显示提示并以临时模式继续使用。

## 项目结构

```text
index.html         页面结构与人体SVG
styles.css         主视觉、动效与响应式布局
core.js            日期、情绪混色、统计与数据校验
app.js             页面交互与本地保存
isle.svg           品牌图标
dev-server.cjs     可选的本地预览服务
tests/             核心逻辑测试
docs/requirements.md  当前设计说明
```

运行现有核心逻辑测试：

```sh
node --test tests/core.test.cjs
```

原生HTML、CSS、JavaScript实现，无运行时第三方依赖。
