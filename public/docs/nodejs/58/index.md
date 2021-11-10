# npm查看和设置源

by 毛宇杰 @2021-10-28

## 1.源是什么
​		npm作为国外的node仓库安装工具，自然会受到防火墙的干扰，国内用户在安装相关的资源的时候，会出现安装失败，以及速度很慢的情况。为了解决npm安装的问题，国内出现了很多npm的镜像网址，我们可以换源来解决这些问题。

## 2.主要流程

### 2.1 npm查看源
​ 打开cmd，输入下列代码，即可**查看**本地npm源
```
npm config get registry //查看基本源 
```

![step3](index.assets/step1.png)

### 2.2 npm设置源

​ 打开cmd，输入下列代码，即可**设置**本地npm源
```
# (命令行)设置淘宝源 也可选择别的源
npm config set registry https://registry.npm.taobao.org
```

![step6](index.assets/step2.png)



