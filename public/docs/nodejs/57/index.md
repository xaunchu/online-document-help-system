# npm查看全局配置

by 毛宇杰 @2021-10-28

## 1.主要流程

### 1.1 第一种
​		打开cmd，输入下列代码，即可查看本地npm***基本***配置
```
npm config list //查看基本配置 
```

### 1.2 第二种
​		打开cmd，输入下列代码，即可查看本地npm***所有***配置
```
npm config list -l //查看所有配置 
```

​		显示相关信息，如下图
![step3](index.assets/step3.png)

​		其中比较重要的信息有：
- user-agent：查看版本信息
- prefix：查看全局安装时的路径
- node bin location：查看nodejs安装路径