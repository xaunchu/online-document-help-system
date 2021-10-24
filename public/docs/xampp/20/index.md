# XAMPP的下载和安装 (Win10)
by 文舒锜 @2021-10-05



## 1. 下载

在 [官网 https://www.apachefriends.org](https://www.apachefriends.org/index.html) 下载相应版本。官网主页如下：

![image-20211005130106879](index.assets/image-20211005130106879.png)

我们演示的是Win10操作系统下的安装，因此下载`XAMPP for Windows`，保存到任意位置备用。下载后的文件是`xampp-windows-x64-8.0.11-0-VS16-installer.exe`。

## 2. 安装

双击下载的安装包就可以开始安装（安装包文件如下图所示）。

<img src="index.assets/image-20211005120921683.png" alt="image-20211005120921683" style="zoom:67%;" />

### 反病毒软件提示

弹出提示有反病毒软件在运行，问是否继续。

<img src="index.assets/image-20211005121025167.png" alt="image-20211005121025167" style="zoom:50%;" />

当然要继续，点击<kbd>yes</kbd>继续。

### 用户帐户控制系统提示

弹出警告框，提示有用户帐户控制系统(UAC)在运行，意思是有些目录（比如，`C:\Program Files`受权限控制的限制，可能无法访问，所以尽量安装到非系统目录中。

<img src="index.assets/image-20211005092129465.png" alt="image-20211005092129465" style="zoom:50%;" />

点击<kbd>OK</kbd>继续。

### 正式开始安装界面

终于进入了安装正题。

<img src="index.assets/image-20211005121152546.png" alt="image-20211005121152546" style="zoom:50%;" />

点击<kbd>Next</kbd>继续。

### 选择安装的组件

XAMPP中自带了好几个组件，有Web服务器（Apache最适合PHP，Tomcat最适合Java）、数据库服务器 (MySQL)、文件服务器 (FileZilla) 和邮件服务器 (Mercury) 等。搞不清楚的话就全选，影响也不大。

<img src="index.assets/image-20211005121228762.png" alt="image-20211005121228762" style="zoom:50%;" />

我就偷懒全选了，点击<kbd>Next</kbd>继续。

### 选择安装路径

安装路径尽量选非系统目录，按照惯例，目录层次尽量不要太深，尽量不要有中文字符，尽量不要有空格。

<img src="index.assets/image-20211005121343252.png" alt="image-20211005121343252" style="zoom: 50%;" />

我选择了`C:\xampp`，点击<kbd>Next</kbd>继续。

### 语言选择

XAMPP安装好后有一个控制面板，这里弹出的是控制面板的语言。

<img src="index.assets/image-20211005121515175.png" alt="image-20211005121515175" style="zoom:50%;" />

因为这些英文也不是很难懂，所以选择默认的`English`，点击<kbd>Next</kbd>继续。

### 广告

弹出的这个页面，询问是否看看其他组件。

<img src="index.assets/image-20211005121540174.png" alt="image-20211005121540174" style="zoom:50%;" />

打勾处可以取消，不是必选项。打勾则会打开网页跳转到bitnami页面，取决于个人是否需要。点击<kbd>Next</kbd>继续。

### 真的开始安装

<img src="index.assets/image-20211005121737832.png" alt="image-20211005121737832" style="zoom:50%;" />

点击<kbd>Next</kbd>就真的开始安装了，唯有等待。

### 安装完成

最后弹出界面，提示安装完成。其中，有一个复选框，询问是否启动控制面板。

<img src="index.assets/image-20211005122032755.png" alt="image-20211005122032755" style="zoom:50%;" />

如果马上要对安装的服务器进行控制，那么可以选上。如果安装完后准备关机睡觉，那就不必选了。最后点击<kbd>Finish</kbd>完成安装。大功告成！
