#  XAMPP配置更改文档主目录的位置(Win10)

by 赛米 @2021-10-08



## 1. 文档主目录

如果我们安装好XAMPP后直接启动服务，那么被服务的是xampp的默认路径下的文件。假设XAMPP安装在`D:setup\xampp`，那么默认的文档主目录位于`D:setup\xampp\htdocs`。如果Web服务器的监听端口设置的是80的话，当访问`http://localhost:8081`或`http://127.0.0.1:8081`时，Web服务器提供的服务文件位于`D:setup\xampp\htdocs`。访问效果如下图所示，下图的访问逻辑实际上是先访问了`D:setup\xampp\htdocs\index.php`文件，然后该文件又自动将地址重定向到了`D:setup\xampp\htdocs\dashboard\index.php`，所以地址栏显示的地址是`http://localhost:8081/dashboard/`。

![image-20211009122515157](index.assets/image-20211009122515157.png)

 为了方便我们日后管理项目或者其他原因，我们往往需要修改主文档的默认位置。

## 2.修改配置Apache文件

主文档目录是XAMPP中的Web服务器Apache提供的，因此，要修改Apache的文档主目录，就需要修改Apache的配置文件。假设我们需要将文档主目录改到`D:\project`。

### 2.1 配置文件位置

Windows下若XAMPP安装于`D:\xampp`，那么Apache的配置文件位于`D:\xampp\apache\conf\httpd.conf`（如下图所示）。

![image-20211008165002135](index.assets/image-20211008165002135.png)

### 2.2 修改默认路径

打开Apache的配置文件`httpd.conf`文件后，搜索关键字`DocumentRoot`快速定位到对应位置（如下图所示）。图中第252行`DocumentRoot`部分定义了主文档目录位置，第253-279行定义了该目录的访问权限。

![image-20211009123002465](index.assets/image-20211009123002465.png)

我们要将主文档目录设置在`D:\project`，那么只要将它取代原来的`D:/SETUP/XMAPP/htdocs`即可。

![image-20211009123759442](index.assets/image-20211009123759442.png)

### 2.3 重启服务并访问

修改过Apache配置文件后，需要重启Apache服务器才能生效。利用XAMPP控制台，点击Apache对应的<kbd>Stop</kbd>停止服务器，再点<kbd>Start</kbd>启动服务器就生效了（如下图所示）。

![image-20211009123951826](index.assets/image-20211009123951826.png)

这时Apache的主文档目录已经在`D:\project`了。在该目录下建新文件`demo.php`，内容如下：

```php
<?php
  echo "hello world!";
```

​	然后在浏览器地址栏输入`http://localhost:8081/demo.php` 或 `127.0.0.1:8081/demo.php`就可以访问到我们自己的文件了（如下图所示）。

![image-20211009124329298](index.assets/image-20211009124329298.png)

