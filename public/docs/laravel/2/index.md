# Laravel的第1个程序如何工作

by 梅金玲 @2020-10-05



## 1. 访问效果

假设在当前电脑上配置了服务器环境，并使用8000作为Web服务的端口号，全新安装了Laravel环境，那么在浏览器中访问 `http://127.0.0.1:8000`，显示 welcome 欢迎界面如下：

![image-20211005124954783](index.assets/image-20211005124954783.png)

## 2. 访问历程

上面的欢迎界面到底怎么来的呢？大体上要经历3个环节：

```flow
index=>start: 主索引文件 public/index.php
route=>operation: 路由文件 routes/web.php
view=>end: 视图文件 resources/views/welcome.blade.php
index->route->view
```

### 2.1 主索引文件 public/index.php

`./public`目录是网站的文档根目录，当访问`http://127.0.0.1/`时，访问的就是主索引文件`./public/index.php`文件。Laravel所有的访问，都来源于该文件。其所在位置如下图所示。

<img src="index.assets/image-20211005135200780.png" alt="image-20211005135200780" style="width: 1000px; zoom: 15%;"/>

主索引文件`index.php`的内容如下图，看起来很复杂，不过庆幸的是该文件平时一般都不用去修改。

<img src="index.assets/image-20211005135714120.png" alt="image-20211005135714120" style="zoom:80%;" />

### 2.2 路由文件 routes/web.php

用户访问网站的目录时，输入的网址会通过主索引文件`index.php`根据路由文件`routes/web.php`解析路径，并找到真正的访问路径。路由文件的位置如下图所示：

<img src="index.assets/image-20211005141326641-16334145898952.png" alt="image-20211005141326641" style="width: 1000px; zoom: 18%;"/>

在该路由文件中，可以找到定义URL `/`的函数，意思是一旦访问网站根目录，就执行后面的函数。下例中，函数中访问的是`view('welcome')`，意思是访问视图文件`welcome`。视图文件所在位置，见下一小节。

```php
<?php
use Illuminate\Support\Facades\Route;
Route::get('/', function () {
  return view('welcome');
});
```

### 2.3 视图文件 resources/views/welcome.blade.php

当调用视图文件时，Laravel框架会自动到`./resources/views/`目录中去查找。视图文件在Laravel中也称为blade文件，因为所有的视图文件都是以`.blade.php`结尾的。上一节中使用的`welcome`视图，实际上是以`welcome.blade.php`的形式存在的。`welcome`视图文件所在位置如下图所示：

<img src="index.assets/image-20211005135330163.png" alt="image-20211005135330163" style="width: 1000px; zoom: 18%;"/>

`welcome.blade.php`文件的内容形如下图，我们不需要关心文件的详细内容，只需要对照最初的访问效果。

![image-20211005141600835](index.assets/image-20211005141600835.png)

你会发现，最初访问`http://127.0.0.1:8000`时在浏览器看到的内容，和该视图文件基本吻合。

## 3. 小结

从上面的访问历程，我们可以发现，在Laravel中访问网页，最先关心的应该是路由文件。通过路由文件中定义的路径，来找到视图或者控制器（控制器在本文中未介绍），从而再去溯源，详细分析其程序逻辑。
