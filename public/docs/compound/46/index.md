# FileZilla通过SSH上传/下载远程文件

By 吴宜虹 @2021-10-19



## 1. 新建新站点

### 1.1 打开站点管理器

点击File Zilla上方的菜单<kbd>文件</kbd>，并选择<kbd>站点管理器</kbd>（如下图），这样就能打开站点管理器了。

<img src="index.assets/img1.png" style="zoom:80%;" />

### 1.2 添加新站点

站点管理器可以预置FTP或SFTP站点，预先设置好服务器地址、用户名和密码等信息，以便快速访问。站点列表最初是空的，因此要添加新站点。点击<kbd>新站点</kbd>，填写相关信息即可添加新站点。这里我们选择协议为`SFTP-SSH File Transfer Protocol`，主机填写远程服务器的域名或IP地址，我这里以`49.52.4.126`为例，端口号为`22`。

<img src="index.assets/img2.png" style="zoom:80%;" />

填写完信息后，点击<kbd>确定</kbd>按钮完成站点的添加。如果预置的站点有多个，也可以给添加的站点重命名成期望的名字。

## 2. 打开站点

### 2.1 打开站点管理器

要使用预置的站点信息连接站点，先按照上述方法打开站点管理器，点击<kbd>文件</kbd>找到<kbd>站点管理器</kbd>即可（如下图）。

<img src="index.assets/img1.png" style="zoom:80%;" />

### 2.2 连接站点

由于我们刚才新建了新站点，所以我们只需要点击<kbd>连接</kbd>即可连接站点。

<img src="index.assets/img3.png" style="zoom:80%;" />

### 2.3 连接成功

如图，日志栏中有`状态：读取目录列表...`、`状态：Listing directory /home/brrmgr`、`状态列出"/home/brrmgr"的目录成功`，并且左侧栏显示了本地机目录文件，右侧栏显示了远程机目录文件，我们可知连接站点成功。 

​	     <img src="index.assets/img4.png" style="zoom:70%; " />        	   

## 3. 上传文件到服务器

### 3.1 选择本地源文件

这里我们需要先从本地机中找到想要上传的源文件，如图所示：

<img src="index.assets/img5.png" style="zoom:70%;" />

### 3.2 选择服务器端目标文件夹

接着我们需要选择服务器端目标文件夹，这里我选择的是`public`文件夹，同学们也可以选择别的文件夹上传。如图所示：

<img src="index.assets/img6.png" style="zoom:70%;" />

### 3.3 上传文件

这时我们只需要选择本地源文件并右键，点击<kbd>上传</kbd>，就能实现通过SSH上传文件。除了鼠标右键点<kbd>上传</kbd>外，我们也可以用鼠标拖动的方式进行上传。

<img src="index.assets/img7.png" style="zoom:70%;" />

如图，我们可以在远程机目录文件夹下看到我们所上传的文件，可知文件上传成功：

<img src="index.assets/img8.png" style="zoom:70%;" />

## 4. 从服务器下载文件

### 4.1 选择服务器端源文件

这里我们需要先从远程机中找到想要下载的源文件，这里我选择的是`index.php`文件，同学们也可以选择别的文件下载。如图所示：

<img src="index.assets/img9.png" style="zoom:70%;" />

### 4.2选择本地目标文件夹

接着我们需要选择本地机目标文件夹，这里我选择的是`Desktop`文件夹，同学们也可以选择别的文件夹下载。如图所示：

<img src="index.assets/img10.png" style="zoom:70%;" />

### 4.3 下载文件

选择要下载的文件（以`index.php`文件为例），右键点击<kbd>下载</kbd>即可。我们也可以通过拖动文件的方式实现下载。

<img src="index.assets/img11.png" style="zoom:70%;" />

如图，我们在本地机文件目录下可以看到我们下载的文件，可知下载成功：

<img src="index.assets/img12.png" style="zoom:70%;" />