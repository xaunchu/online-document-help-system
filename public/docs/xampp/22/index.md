# 如何利用XAMPP自带程序处理Apache和MySQL服务（Win10）

by 童逸文 @2021-10-05



由于我们使用控制台进行的启动和停止，是手工对"服务器"的启动和停止，而不是对“服务”的启动和停止，所以当电脑重启后，这些服务器并不会自动启动，依然是停止状态，仍需要手工启动它们。而当我们安装了Apache和MySQL的服务后，即使电脑重启，即使不登录用户，服务也会在后台运行。

## 1. 安装卸载Apache服务

安装卸载Apache服务需要打开到`.\xampp\apache`目录（如下图）：

<img src="index.assets/image-20211005222538449.png" alt="image-20211005222538449" style="zoom: 50%;" />

* 安装服务的脚本文件是`apache_installservice.bat`

* 卸载服务的脚本文件是`apache_uninstallservice.bat`

  **注意：** 要以管理员身份运行。

### 1.1 安装Apache服务的脚本

xampp提供的安装Apache服务的脚本是`.\xampp\apache\apache_installservice.bat`，主要内容如下图所示，安装服务命令为`bin\httpd -k install`，如图第12行所示。

<img src="index.assets/image-20211006113041851.png" alt="image-20211006113041851" style="zoom:50%;" />

### 1.2 卸载Apache服务的脚本

xampp提供的卸载Apache服务的脚本是`.\xampp\apache\apache_uninstallservice.bat`，主要内容如下图所示，卸载服务命令为`bin\httpd -k uninstall`，如图第15行所示。

<img src="index.assets/image-20211006113144631.png" alt="image-20211006113144631" style="zoom:50%;" />

### 1.3 安装Apache服务

点击运行安装服务的脚本文件`apache_installservice.bat`后，如图所示即为运行安装成功：

<img src="index.assets/image-20211006102718696.png" alt="image-20211006102718696" style="zoom:50%;" />

### 1.4 卸载Apache服务

点击运行卸载服务的脚本文件`apache_uninstallservice.bat`后，如图所示即为运行卸载成功：

<img src="index.assets/image-20211006102646849.png" alt="image-20211006102646849" style="zoom:50%;" />

## 2. 安装卸载MySQL服务

安装卸载MySQL服务需要打开到`.\xampp\mysql`目录（如下图）：

<img src="index.assets/image-20211005223047373.png" alt="image-20211005223047373" style="zoom:50%;" />

- 安装服务的脚本文件是`mysql_installservice.bat`

- 卸载服务的脚本文件是`mysql_uninstallservice.bat`

​    **注意：** 要以管理员身份运行。

### 2.1 安装MySQL服务的脚本

xampp提供的安装MySQL服务的脚本是`.\xampp\mysql\mysql_installservice.bat`，主要内容如下图所示，安装服务命令为`bin\mysqld --install mysql --defaults-file="%cd%\bin\my.ini"`，如图第31行所示。

<img src="index.assets/image-20211006113636249.png" alt="image-20211006113636249" style="zoom:50%;" />

### 2.2 卸载MySQL服务的脚本

xampp提供的卸载MySQL服务的脚本是`.\xampp\mysql\mysql_uninstallservice.bat`，主要内容如下图所示，卸载服务命令为`bin\mysqld.exe --remove mysql`，如图第14行所示。

<img src="index.assets/image-20211006113746678.png" alt="image-20211006113746678" style="zoom:50%;" />

### 2.3 安装MySQL服务

点击运行安装服务的脚本文件`mysql_installservice.bat`后，如图所示即为运行安装成功：

<img src="index.assets/image-20211006103035605.png" alt="image-20211006103035605" style="zoom:50%;" />

### 2.4 卸载MySQL服务

点击运行卸载服务的脚本文件`mysql_uninstallservice.bat`后，如图所示即为运行卸载成功：

<img src="index.assets/image-20211006103106234.png" alt="image-20211006103106234" style="zoom:50%;" />

## 3. 启动停止Apache服务器

启动停止Apache服务需要打开到`.\xampp`目录（如下图）:

<img src="index.assets/image-20211005224133679.png" alt="image-20211005224133679" style="zoom: 50%;" />

- 启动Apache服务器是`apache_start.bat`

- 停止Apache服务器是`apache_stop.bat`

​    **注意：** 要以管理员身份运行。

### 3.1 启动Apache服务器的脚本

xampp提供的启动Apache服务器的脚本是`.\xampp\apache_start.bat`，主要内容如下图所示。

<img src="index.assets/image-20211006120942008.png" alt="image-20211006120942008" style="zoom:50%;" />

### 3.2 停止Apache服务器的脚本

xampp提供的停止Apache服务器的脚本是`.\xampp\apache_stop.bat`，主要内容如下图所示。

<img src="index.assets/image-20211006121041441.png" alt="image-20211006121041441" style="zoom:50%;" />

## 4. 启动停止MySQL服务器

启动停止MySQL服务依然是打开到`.\xampp`目录（如下图）:

<img src="index.assets/image-20211005224133679.png" alt="image-20211005224133679" style="zoom: 50%;" />

- 启动MySQL服务器是`mysql_start.bat`

- 停止MySQL服务器是`mysql_stop.bat`

​    **注意：** 要以管理员身份运行。

### 4.1 启动MySQL服务器的脚本

xampp提供的启动MySQL服务器的脚本是`.\xampp\mysql_start.bat`，主要内容如下图所示。

<img src="index.assets/image-20211006121225953.png" alt="image-20211006121225953" style="zoom:50%;" />

### 4.2 停止MySQL服务器的脚本

xampp提供的停止MySQL服务器的脚本是`.\xampp\mysql_stop.bat`，主要内容如下图所示。

<img src="index.assets/image-20211006121239653.png" alt="image-20211006121239653" style="zoom:50%;" />