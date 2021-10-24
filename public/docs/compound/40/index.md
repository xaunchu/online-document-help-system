# 利用phpmyadmin新增用户并设置密码和数据库本地访问权限

by 梅金玲 @2021-10-20



利用`phpmyadmin`新增用户设置密码和设置权限主要分为以下四个部分：

1. 新增用户
2. 给新增用户按数据库指定权限
3. 测试新增用户能否成功访问数据库

## 1. 新增用户

建立好数据库后，我们需要新增用户，首先进入`phpmyadmin`主页，若已经建立好数据库还处于建立新建数据表页面，可以点击左侧的房子标签进入主页（如下图所示）：

<img src="index.assets/image-20211021141235732.png" alt="image-20211021141235732" style="zoom: 40%;" />

### 1.1 进入账户标签页

 在`phpmyadmin` 主页面，我们可以看到此时页面上侧有一行工具栏，工具栏中有一项名为<kbd>账户</kbd>的标签页，如下图所示，点击<kbd>账户</kbd>进入账户标签页：

<img src="index.assets/image-20211021150736246.png" alt="image-20211021150736246" style="zoom: 50%;" />

### 1.2 进入新建用户界面

进入账户标签页以后，可以看到页面中<kbd>新建</kbd>下方有一个<kbd>新增用户账户</kbd>的链接，点击该链接即可进入新建用户界面：

<img src="index.assets/image-20211021141656025.png" alt="image-20211021141656025" style="zoom:50%;" />

### 1.3 新增用户并设置密码

新增用户界面中需要填写的内容包括用户名、主机名和密码。

- 用户名可以与数据库名一致，比如我填写的用户名为`resmgr`；

- 主机名在下拉列表中选择`本地`；
- 密码和用户名一样，设为`resmgr`。

<img src="index.assets/image-20211021142348194.png" alt="image-20211021142348194" style="zoom:50%;" />

### 1.4 添加用户成功

填写好用户名、主机名和密码后，鼠标滑到页面的最下面，点击左下角的<kbd>执行</kbd>按钮新增用户（如下图所示）。

<img src="index.assets/image-20211021142656977.png" alt="image-20211021142656977" style="zoom:60%;" />

执行完成后，会提示成功添加了新用户（如下图所示）。

<img src="index.assets/image-20211021142747041.png" alt="image-20211021142747041" style="zoom:60%;" />

## 2. 按数据库指定权限

新增用户成功后，在页面上方有一个<kbd>数据库</kbd>按钮，点击该按钮进入按数据库指定权限页面（如下图所示）。

<img src="index.assets/image-20211021142831012.png" alt="image-20211021142831012" style="zoom:50%;" />

在列表中列举的数据库中选择我们创建的数据库，比如我的数据库是`resmgr`（如下图所示）。鼠标单击`resmgr`选中该数据库，点击<kbd>执行</kbd>按钮，进入按数据库指定权限页面。

<img src="index.assets/image-20211021143521740.png" alt="image-20211021143521740" style="zoom:50%;" />

点击<kbd>执行</kbd>按钮后，按数据库指定权限页面。勾选`全选`，给用户所有的权限，然后点击<kbd>执行</kbd>（如下图所示）。

<img src="index.assets/image-20211021143833476.png" alt="image-20211021143833476" style="zoom:50%;" />

点击<kbd>执行</kbd>后，提示更新了用户`resmgr`的权限（如下图所示）。

<img src="index.assets/image-20211021144159330.png" alt="image-20211021144159330" style="zoom:50%;" />

再次点击<kbd>账户</kbd>按钮，可以看到用户列表中新增了`resmgr`，且授予该用户所有的权限：

<img src="index.assets/image-20211021144544965.png" alt="image-20211021144544965" style="zoom:50%;" />

## 3. 测试

新增用户设置密码并授予该用户本地访问权限之后我们需要测试新增的用户能否成功访问数据库，这里我们使用`Navicat for MySQL`连接我们新建的数据库。

### 3.1 新建连接

打开`Navicat for MySQL`，在上方栏中找到`连接`选项，点击`连接`并选择`MariaDB`（如下图所示）。

<img src="index.assets/image-20211021145248816.png" alt="image-20211021145248816" style="zoom: 67%;"/>

出现的新建连接界面，需要我们输入连接名、主机名或IP地址、端口、用户名和密码：

- 连接名一般为`用户名@localhost`，比如我的连接名为`resmgr@localhost`；
- 主机名或IP地址为`localhost`；
- 端口默认为3306；
- 用户名是我们刚刚新增用户的名字，比如我的用户名为`resmgr`；
- 密码是我们刚刚新增用户时填写的密码，比如我的密码为`resmgr`。

如下图所示：

<img src="index.assets/image-20211021145912349.png" alt="image-20211021145912349" style="zoom:70%;"/>

### 3.2 连接测试

在新建连接界面，填写好所有信息后，点击左下角的<kbd>连接测试</kbd>按钮，提示`连接成功`，点击<kbd>确定</kbd>。

<img src="index.assets/image-20211021150131438.png" alt="image-20211021150131438" style="zoom:70%;"/>

连接建立成功后，在界面左侧可以看到新建的连接`resmgr@localhost`。双击该连接，可以看到名为`resmgr`的数据库，表示我们新增的用户能够成功访问数据库。

<img src="index.assets/image-20211021150617690.png" alt="image-20211021150617690" style="zoom:67%;" />

至此，我们新增了用户`resmgr`，设置了密码和数据库本地访问权限，且连接测试成功！

