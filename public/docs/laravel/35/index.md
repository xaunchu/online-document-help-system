# 处理Composer报错：“Unable to create temporary file.”和“git was not found.”

by 文舒锜 @2021-10-18



## 1. 前提准备

在处理报错之前，我默认大家都已经装好了PHP和Composer。我的PHP文件路径供是`D:/apps/xampp/php`，是由集成软件XAMPP提供的；同时，我修改了Composer的镜像源，以下为修改镜像源的代码，供大家参考。

```bash
composer config -g repo.packagist composer https://mirrors.aliyun.com/composer/
```

接下来我们来解决问题！

## 2. 解决“Unable to create temporary file.”

### 2.1 现象

在利用Composer下载Laravel的时候报错，信息如下：

```bash
[ErrorException]
  curl_setopt(): Unable to create temporary file.
```

### 2.2 原因

“无法创建临时文件”，其实就是创建临时文件的权限不够，或者放置临时文件的文件夹不存在。因此，只要创建该文件夹，并在PHP的配置文件中将临时文件目录正确指向该文件夹即可。

### 2.3 解决办法

**修改配置文件** 首先我们在PHP安装目录下找到`D:/apps/xampp/php/php.ini`（也就是`php.exe`所在的地方），通过<kbd>Ctrl</kbd>+<kbd>F</kbd>定位到`sys_temp_dir`，形如：`sys_temp_dir=[PATH]`。其中，`[PATH]`是临时文件目录所在路径。

这一行有可能被注释掉。如果没有，就补充一下，只需要保证该行配置存在。`[PATH]`可以是相对路径，也可以是绝对路径。

```bash
sys_temp_dir = "./tmp"
```

或

```bash
sys_temp_dir = "D:/apps/xampp/php/tmp"
```

然而，修改完PHP的配置文件后创建Laravel项目时，出现如下错误：

![image-20211017105810763](index.assets/image-20211017105810763.png)

原因是配置文件指向的目录`D:/apps/xampp/php/tmp`不存在，只要创建该文件夹即可。

到此处，`Unable to create temporary file.`错误就能解决了。

## 3. 解决“git was not found.”

### 3.1 现象

解决完上面的问题后再次创建Laravel项目（可参考#10文档）时，相关软件包开始下载，此处耗时会比较长，请耐心等待。

但是我还遇到了其他的问题（如下图所示）：

![image-20211017105849268](index.assets/image-20211017105849268.png)

可以看见有的包下载失败了，最后显示错误如下：

<img src="index.assets/image-20211017110019801.png" alt="image-20211017110019801" style="zoom: 50%;" />

### 3.2 原因

错误提示git在路径中未找到，因此忽略的源代码的下载。原因显示是电脑里没有安装git，或者git程序没有在搜索路径中。

### 3.3 解决方法

如果确认git未安装，则重新下载并安装即可（参考#23文档）；如果已经安装，则很可能git程序未加入搜索路径（这种可能性较小，一般安装git后会自动加入搜索路径）。下载git不是本文档的重点，请大家参考此博客`https://blog.csdn.net/qq_32786873/article/details/80570783`。

安装完git，并把原来创建的项目文件夹彻底删除后，重新创建Laravel项目：

```bash
composer create-project --prefer-dist laravel/laravel laravel
```

结果，如德芙巧克力一般丝滑，Laravel安装成功！![image-20211017110534428](index.assets/image-20211017110534428.png)
