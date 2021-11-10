# Composer管理的PHP包的安装和升级

by 赛米 @2021-10-19



Composer是PHP用来管理依赖关系的工具，我们可以在自己的项目中声明所依赖的外部工具库，Composer会帮我们安装这些依赖的库文件。本篇文章将介绍如何安装或升级Composer管理的PHP包。

## 1. 实现原理

用Composer引入第三方依赖时，首先会访问`packgist.com`验证是否存在此工具，如果不存在会提示用户，若存在则访问GitHub或SVN去下载相关依赖，最后再安装依赖。

<img src="index.assets/image-20211019125023738-16346190255261.png" alt="image-20211019125023738" style="zoom:50%;" />

## 2. 安装依赖

在之前，我们已经掌握了创建laravel项目的方法，我创建该项目的路径为`D:\project\myprj`，项目名则为`myprj`。在创建好的项目根目录下，也就是说在`myprj`目录下，有`composer.json`和`composer.lock`两个文件（如下图所示）。

![image-20211019173609111](index.assets/image-20211019173609111-16346361724143.png)

其中，`composer.json`文件的作用主要是用来声明包之间的相互关系和其他的一些元素标签。我们打开该文件后搜索`require`关键字定位（如下图所示）。

<img src="index.assets/image-20211019175006570-16346370078099.png" alt="image-20211019175006570" style="zoom:67%;" />

`require`关键字会告诉composer哪些包是项目所依赖的，其后面指定的是包的版本。

接下来打开`composer.lock`文件，该文件的作用是阻止我们的项目自动获取最新版本的依赖，如果需要更新，我们得手动操作。在该文件中，我们同样可以找到`require`关键字（如下图所示），其作用与上面讲到的类似。`composer.lock` 文件里保存着对每一个代码依赖的版本记录，提交到版本控制器中，并配合`composer install` 命令使用。

<img src="index.assets/image-20211019181645077-163463860630312.png" alt="image-20211019181645077" style="zoom:67%;" />

在创建好的项目的路径`D:\project\myprj`下，有`vendor`文件夹，该文件夹里存放的是下载的依赖包。这个包下面的内容很可能比较庞大，而且是第三方的软件包，用户不会去修改，项目需要时随时去官方重新下载即可，因此一般不受版本控制软件跟踪。所以，使用版本软件进行版本同步完后，`vendor`目录中的软件包可能不完整，甚至是空的，需要进行安装。

在项目路径下执行如下命令可实现安装。

```
composer install
```

Composer将会根据我们的`composer.lock`文件进行依赖的安装与更新，如果该文件不存在或者是空文件，composer会根据`composer.json`文件来下载依赖包到`vendor`文件夹中，同时会更新`composer.lock`文件。

## 3. 更新依赖

在上面提到过`composer.lock`文件的作用，也就是阻止我们的项目自动获取最新版本的依赖，如果我们需要升级，需要用到下面的操作。

在项目路径下执行命令：

```
composer update
```

会根据`composer.json`文件里的内容更新所有的依赖到最高版本。

在项目路径下执行命令：

```
composer update xxx
```

该命令会根据`composer.json`文件里的内容更新`xxx`包到最高版本（这里的xxx指某个包名）。