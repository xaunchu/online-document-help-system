# Composer下载和安装(Win10)

​	by 吴臻愿 @2021-10-06

​	

​	Composer是PHP的包管理、包依赖关系管理工具，有了它，我们就很轻松一个命令就可以把他人优秀的代码用到我们的项目中来，而且很容易管理依赖关系，更新删除等操作也很轻易的实现。本篇文章致力于Composer基于Win10的下载以及安装。

## 1. 官网下载exe文件

进入  https://getcomposer.org/download/ ，点击并下载 [Composer-Setup.exe](https://getcomposer.org/Composer-Setup.exe) 。如下图所示：

<img src="index.assets/1633487878722.png" style="zoom:50%">

## 2. 运行并安装exe文件

下载完成后，点击`Composer-Setup.exe`文件运行。进入下图页面，请选择 <kbd>Install for all users</kbd>。

<img src="index.assets/1633492751569.png" style="zoom: 67%;" >

进入下图界面，点击<kbd>Next</kbd>即可，不用勾选，如下图。

<img src="index.assets/1633491587814.png" style="zoom:60%">

注意，中间会让你选择`php.exe`。选择你下载的集成环境目录下`php.exe`。

<img src="index.assets/1633488734104.png" style="zoom:65%" >

进入下图页面后点击<kbd>Next</kbd>即可。

<img src="index.assets/1633492268445.png" style="zoom:65%" >

最后是安装完成界面，点击<kbd>Finish</kbd>按钮完成安装（如下图）。

<img src="index.assets/1633492528899.png" style="zoom:70%">

## 3. 测试是否安装成功

打开cmd命令行提示符 ，输入`composer`。如下图，出现了`Composer`图案以及版本号，表明安装成功了。

<img src="index.assets/1633488808035.png" alt="1633488808035" style="zoom:50%;" />

