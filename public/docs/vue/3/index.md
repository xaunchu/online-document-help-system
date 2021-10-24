# Vue如何使用iconfont图标

by 金健 @2021-10-06



iconfont 是国内功能很强大且图标内容很丰富的矢量图标库，提供矢量图标下载、在线存储、格式转换等功能。阿里巴巴体验团队倾力打造，设计和前端开发的便捷工具。官方网址是 https://www.iconfont.cn/，其主页显示如下。

<img src="index.assets/image-20211003155822567.png" alt="iconfont主页截图@2021-10-03" style="zoom: 20%;" />

要在Vue的模板中使用iconfont图标，可使用在线链接类的方式进行。

## 1. 在iconfont网站创建图标项目

首先在iconfont网站创建一个帐号（本文忽略），然后在操作页面上参考下图：

<img src="index.assets/image-20211006080203474.png" alt="image-20211006080203474" style="zoom:35%;" />

* 第1步 选择菜单栏中的<kbd>资源管理</kbd>；
* 第2步 在弹出菜单中选择<kbd>我的项目</kbd>；
* 第3步 在右侧点击增加文件夹图标，弹出添加项目的窗口（如下图所示）。

<img src="index.assets/image-20211006081439099.png" alt="image-20211006081439099" style="zoom:40%;" />

这里要注意的：

* `项目名称`，是给自己看的，根据实际项目名称来命名。如果你有多个项目，那就命名成不同的名字加以区分。

* `FontClass/Symbol前缀`，在使用图标时会用到，默认是`icon-`，可以改成其他。如果是`icon-`，那么将来引用图标时，类名前都会有`icon-`。例如，图标名是`shouji`（表示手机），那么引用该图标的类名是`icon-shouji`。

* `Font Family`，字体大类，在使用图标时也会用到，默认是`iconfont`。在真正使用图标时，需要增加2个类，一个是字体大类，另一个是图标类。例如，前面说的`shouji`图标，使用时使用的类应该是`iconfont icon-shouji`。

* 其他都默认即可，最后点击<kbd>新建</kbd>按钮创建项目。此时，就能出现一个新的空项目`myproject`（如下图所示）。

  <img src="index.assets/image-20211006082531186.png" alt="image-20211006082531186" style="zoom:40%;" />



## 2. 选择图标加入图标项目

### 2.1 搜索图标

项目创建好后，就开始收集图标。假如根据关键字搜索`大学`，可以找到很多图标（如下图）。

<img src="index.assets/image-20211006082851532.png" alt="image-20211006082851532" style="zoom:30%;" />

### 2.2 添加购物车

搜索到具体图标以后，将鼠标放在图标上方，会出现3个选项，分别是购物车、收藏和下载。选择“购物车”添加入库。

<img src="index.assets/image-20211006083349292.png" alt="image-20211006083349292" style="zoom:40%;" />

选择多个图标后，购物车上会显示其中的图标数量（如下图所示）。

<img src="index.assets/image-20211006083613138.png" alt="image-20211006083613138" style="zoom:30%;" />

### 2.3 添加到项目

将图标添加到购物车并不意味着完成了，因为还未结帐（b.t.w，免费的，虽然提到“购物车”和“结帐”等敏感字眼）。下一步点击购物车，会在屏幕右方出现“结账”框。

<img src="index.assets/image-20211006084042576.png" alt="image-20211006084042576" style="zoom:40%;" />

* `添加至项目`，将图标保存到项目中，一般用于今后还需要添删改已有图标的长期项目（推荐）；
* `下载素材`，即下载图标；
* `下载代码`，将所选图标一次性下载，并提供使用的类。

我们通常使用第1种`添加至项目`。点击后，会让你选择添加到哪个项目，我们选择刚创建的`myproject`，然后<kbd>确定</kbd>（如下图所示）：

<img src="index.assets/image-20211006084512743.png" alt="image-20211006084512743" style="zoom:40%;" />

## 3. 生成图标项目链接地址

将图标添加到项目后，就可以看到`myproject`中包含2个图标。选择其中的<kbd>Font class</kbd>，并可以看到`暂无代码，点此生成`的链接（如下图）：

<img src="index.assets/image-20211006084618691.png" alt="image-20211006084618691" style="zoom:30%;" />

点击上图中的第2项，即可生成代码（形如下图）。今后如果对该项目的图标进行了添删改，则需要重新生成代码，每次重新生成后，该链接都会变化。

<img src="index.assets/image-20211006085526102.png" alt="image-20211006085526102" style="zoom:40%;" />

这样，在iconfont网站上的操作就完成了。唯一还要注意的，是每个图标的类名。比如，上面的两个“大学”图标，其类名分别是`icon-daxue`和`icon-university-full`。这些名称将在Vue项目中使用。

## 4. 在Vue文件中引入图标项目的链接地址

Vue文件包含3部分，即`<template>...</template>`、`<script>...</script>`和`<style>...</style>`。图标项目的链接地址放在`<style>...</style>`中（如下图所示）。其中的地址，就是前面生成的链接。
``` vue
<style>
@import "//at.alicdn.com/t/font_2849921_r6fd5cvohwq.css";
</style>
```
## 5. 在Vue文件中通过类名使用图标

在`<template>...</template>`中的元素，或者通过`<script>...</script>`中的Javascript代码，为元素指定类(class)，类名形如：

```html
<button class='iconfont icon-daxue'>按钮</button>
```

就能出现形如下图中`清除`左侧的图标。

<img src="index.assets/image-20211006090804362.png" alt="image-20211006090804362" style="zoom:50%;" />

