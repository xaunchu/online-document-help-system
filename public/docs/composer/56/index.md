# Composer重新设置源地址

by 高月 @2021-10-28



## 1.全局换源

 打开命令行窗口（windows用户）或控制台（Linux、Mac 用户）并执行如下命令：

```shell
composer config -g repo.packagist composer https://mirrors.aliyun.com/composer/
```

 完成后执行如下命令查看全局配置：

```shell
composer config -l -g
```

 可见，全局配置中源地址已更改：

![结果](index.assets\1.png)

 Composer国内全量镜像大全：

```tex
阿里云 Composer 全量镜像
镜像地址：https://mirrors.aliyun.com/composer/

腾讯云 Composer 全量镜像
镜像地址：https://mirrors.cloud.tencent.com/composer/

华为 Composer 全量镜像
镜像地址：https://mirrors.huaweicloud.com/repository/php/

Packagist / Composer 中国全量镜像
镜像地址：https://packagist.phpcomposer.com

Composer / Packagist 中国全量镜像
镜像地址：https://php.cnpkg.org

Packagist / JP
镜像地址：https://packagist.jp

Packagist Mirror
镜像地址：https://packagist.mirrors.sjtug.sjtu.edu.cn/

Laravel China Composer 全量镜像
镜像地址：https://packagist.laravel-china.org
```

## 2.局部换源（仅修改当前文件）

 打开命令行窗口（windows用户）或控制台（Linux、Mac 用户），进入你的项目的根目录（也就是 `composer.json` 文件所在目录），执行如下命令：

```tex
composer config repo.packagist composer https://packagist.phpcomposer.com
```

上述命令将会在当前项目中的 `composer.json` 文件的末尾自动添加镜像的配置信息（你也可以自己手工添加）：

```tex
"repositories": {
    "packagist": {
        "type": "composer",
        "url": "https://packagist.phpcomposer.com"
    }
}
```

 以 laravel 项目的 `composer.json` 配置文件为例，执行上述命令后如下所示（注意最后几行）：

```tex
{
    "name": "laravel/laravel",
    "description": "The Laravel Framework.",
    "keywords": ["framework", "laravel"],
    "license": "MIT",
    "type": "project",
    "require": {
        "php": ">=5.5.9",
        "laravel/framework": "5.2.*"
    },
    "config": {
        "preferred-install": "dist"
    },
    "repositories": {
        "packagist": {
            "type": "composer",
            "url": "https://packagist.phpcomposer.com"
        }
    }
}
```



