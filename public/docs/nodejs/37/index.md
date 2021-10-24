# npm管理的JavaScript包的安装和升级

by 赛米 @2021-10-19



npm是JavaScript的包管理工具，并且也是Nodejs的默认包管理工具，我们已经安装过Nodejs，其中也自带了npm。本篇文章将介绍如何通过npm安装和升级JavaScript包。

## 1. 安装JavaScript包

进入到我们的项目路径下，打开终端，输入以下命令：

```bash
npm install xxx
```

其中，`xxx`为包名。执行完上面的命令后，该软件包最新的可用版本会被下载并放入 `node_modules` 文件夹中，并且还会将相应的条目添加到当前文件夹中存在的 `package.json` 和 `package-lock.json` 文件中。

## 2. 升级JavaScript包

进入到我们的项目路径下，打开终端，输入以下命令：

```bash
npm update
```

可更新所有依赖。

输入以下命令：

```
npm update xxx
```

可更新单个依赖。

依赖更新后，`package.json`和`package-lock.json`文件也都会被更新。
