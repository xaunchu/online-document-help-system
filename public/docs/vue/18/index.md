# Vue如何使用@mdi/font图标

by 金健 ＠2021-10-07



## 1. 在Vue文件中引入图标链接地址

在Vue文件的`<style>...</style>`中添加`mdi`的链接地址。

``` vue
<style>
@import "@mdi/font/css/materialdesignicons.min.css";
</style>
```

## 2. 在Vue文件中通过类名使用图标

在`<template>...</template>`中的元素，或者通过`<script>...</script>`中的Javascript代码，为元素指定类(class)，类名形如：

```html
<button class='mdi mdi-close-circle-outline'>清除</button>
```

就能出现形如下图所示图标。

<img src="index.assets/image-20211006090804362.png" alt="image-20211006090804362" style="zoom:50%;" />

