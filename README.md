# 阿云

## 网站管理

站点尚未发布时，页脚的管理后台链接只能打开 Pages CMS 登录页，不能直接改电脑里的文件。

1. 将 toolbox-site 里的源码作为单独的 GitHub 公开仓库。保留隐藏文件 .pages.yml 和 .github/workflows/pages.yml，排除 node_modules、dist 和 .astro。只有打算公开的文件才放进这个仓库。
2. 进入仓库 Settings → Pages，将 Source 设为 GitHub Actions。在 Actions → Publish 中选择 Run workflow，分支选 main。部署成功后在 Pages 查看地址。
3. 点击网站底部的「管理后台」，使用有仓库管理权限的 GitHub 账号登录 https://app.pagescms.org/ ，安装或授权 Pages CMS 访问这个网站仓库，选择 main 分支。
4. 在「工具库」中新建或编辑工具，上传脚本，填写分类、简介、版本和运行示例。网页版功能仅选择与脚本匹配的处理方式。留空则仅提供下载。全新逻辑需在 src/online.js 里实现，并在 .pages.yml 中加入选项。
5. 在「博客」中写标题和正文。保存到 main 后，GitHub Actions 自动构建发布。上线前可先改一篇文章测试。发布失败时在 Actions 查看日志。已下载的离线包不会自动更新。

## 本机使用

双击 dist/index.html 预览。修改后使用 Node 24 执行 npm ci 和 npm run build，或使用 npm run dev 开发。

将本目录单独作为网站仓库根目录，切勿推送外层工具目录。在 GitHub Pages 设置中选择 GitHub Actions。推送 main 分支后自动发布。使用 Pages CMS 登录并连接该仓库，配置在 .pages.yml。上传的文件会公开，请先检查内容。仅允许可信人员编辑。

tools 为工具描述，public/files 为下载文件，posts 为博客文章。搜索在本地匹配工具说明和文章正文。运行 npm run preview 后执行 node check.mjs 可在安装了 Edge 的 Windows 上检查界面。
