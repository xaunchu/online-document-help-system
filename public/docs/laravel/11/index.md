# 新建的Vue文件提示无法解析

by 金健 @2021-10-02




默认安装完Laravel后建了一个简单的Vue文件开始运行，`npm run watch`时提示形如以下错误：

```bash
**ERROR** in **./resources/js/app.js** **3:0-22**

**Module** **not found****:** **Error****: Can't resolve 'vue' in './prjXXXX/resources/js'**

**ERROR** in **./resources/js/components/XXXX.vue** **1:0**
```

*原因* 是未安装`vue`和`vue-loader`。在命令行下执行以下代码安装：

```bash
npm i vue
npm i vue-loader
```

然后在项目的根目录下修改`webpack.mix.js`文件：

```javascript
mix.js('resources/js/app.js', 'public/js')
  .postCss('resources/css/app.css', 'public/css', [
      //
  ])
  .vue(); // 该行是新增加的，其余不变。
```

最后，在命令行安装`vue-template-compiler`：

```bash
npm install vue-template-compiler --save-dev --legacy-peer-deps
```

通过以上步骤，问题就能解决。

