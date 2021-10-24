# Laravel环境下第一个Vue页面的工作流程

by 张泓潋 @2021-10-10



## 1. 访问逻辑

用户访问网站目录时，输入的网址会根据路由文件 `./routes/web.php` 解析路径，然后根据路径读取视图文件`./resources/views/a.blade.php`，该blade文件又引用了JS文件`./resources/js/b.js`，该JS文件中包含了vue组件的声明`./resources/js/components/hello.vue`。总体工作流程如下图所示：

```mermaid
graph TD;
route(路由: routes/web.php)-->view(视图:resources/views/a.blade.php)
view-->js(JS: resources/js/b.js)
js-->vue(VUE: resources/js/components/hello.vue)
```



### 1.1 路由

用户访问网站目录时，会根据路由文件`./route/web.php` 解析路径，内容如下图所示：

```php
<?php

use Illuminate\Support\Facades\Route;

Route::get('/', function () {
    return view('a');
});
```

其中 ，

* 第5行中的`/`表示访问文档根目录。例如：`http://localhost/`或`http://127.0.0.1:8000/`等，取决于Web服务器的配置情况，但地址部分的最后是根目录；
* 第6行中的`view（'a')` 表示访问视图文件`./resources/views/a.blade.php`。

### 1.2 视图

视图文件位于`./resources/views/a.blade.php` （如下图），第13行引入了JS文件`b.js`。

```php
<!doctype html>
<html lang="{{ b()->getLocale() }}">
    <head>
        <meta charset="utf-8">
        <meta http-equiv="X-UA-Compatible" content="IE=edge">
        <meta name="viewport" content="width=device-width, initial-scale=1">
        <title>Laravel</title>
    </head>
    <body>
        <div id="b">
            <hello></hello>
        </div>
        <script src="{{ asset('js/b.js') }}"></script>
    </body>
</html>
```

### 1.3 JS

为了使用vue组件，我们需要在`resources/js/b.js`中声明，代码示例如下：

```javascript
require("./bootstrap");

import Vue from 'vue'
import hello from './components/Hello.vue'

console.log(Vue.component)

//声明组件hello，将其定义在hello标签下，之后便可以作为自定义元素 <hello></hello>使用
Vue.component("hello", hello);

const app = new Vue({
    el: "#b"    //将vue实例挂载到id为'b'的dom元素上
});
```

 ### 1.4 VUE组件

创建`resources/js/components/hello.vue` 文件，写一个简单的vue组件，效果就是在页面中显示“hello world”，这里的components文件夹需要自己创建。代码示例如下：

```vue
<style scoped>
</style>

<template>
    <div class="flex-center position-ref full-height">
        <p>hello world</p>
    </div>
</template>

<script>
    export default {}
</script>

```

## 2. 编译

### 2.1 编译命令及可能出现的问题

我们在命令行中使用如下命令进行编译：

```
npm run dev
```

或

```
npm run watch
```

我在编译的时候遇到了错误，如下图所示：

<img src="index.assets/11.PNG" alt="11" style="zoom: 80%;" />

这是因为在项目主目录下的webpack.mix.js文件（所有资源编译的入口）中没有.vue后缀，所以无法解析。

添加后缀，如下图所示：

<img src="index.assets/image-20211010094328002.png" alt="image-20211010094328002" style="zoom: 80%;" />

更改后再次进行编译，遇到了这个问题，提示不能解析sass-loader，如下图所示：

![12](index.assets/12.PNG)

所以我们需要在项目中用如下命令将其引入：

```
npm install sass-loader -D
```

```
npm install node-sass -D
```

这样我们的项目就可以编译成功了。

## 3. 编译成功

如果出现如下界面，项目编译成功。

<img src="index.assets/image-20211010095220681.png" alt="image-20211010095220681" style="zoom:50%;" />



## 4. 最终页面效果

开启服务后，就可以在浏览器中看到我们最终的页面，如下图：

![image-20211010095345479](index.assets/image-20211010095345479.png)

