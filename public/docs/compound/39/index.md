# 利用phpmyadmin创建数据库

by 梅金玲 @2020-10-20



利用 `phpmyadmin` 创建数据库主要分为以下三个部分：

1. 开启`Apache` 和` MySQL` 服务

2. 访问 `phpmyadmin`页面

3. 创建数据库

## 1. 准备工作

使用phpmyadmin之前必须先安装和配置好Web服务器、MySQL和PHP，并启动Web服务器和MySQL数据库服务器。这3个软件可以单独安装，我们采用最简单的方法，安装XAMPP集成软件包，它包含了上述3个软件，且作了精心配置，使它们协同工作。安装和运行XAMPP不是本文研究重点，不作详细介绍。

## 2. 创建数据库

### 2.1 访问phpmyadmin网页

准备工作做好后，就可以在浏览器中访问phpmyadmin管理页面。我们的准备工作是利用XAMPP，浏览器中访问phpmyadmin的地址是`http://localhost/phpmyadmin/`；如果是自己安装的Apache和MySQL，也是自己安装的phpmyadmin，那么在地址栏应输入相应的地址。访问成功界面如下图所示：

<img src="index.assets/image-20211020134304308.png" alt="image-20211020134304308" style="zoom:80%;"/>

### 2.2 进入`数据库`标签页

进入数据库创建页面，在主页面中找到<kbd>数据库</kbd>，点击进入创建数据库页面：

<img src="index.assets/image-20211020141637671.png" alt="image-20211020141637671" style="zoom:80%;"/>

### 2.3 填写数据库名称

创建数据库页面如下图所示。需要填写的内容包括“数据库名”和“选择排序规则”，数据库名可以填写一个代表自己项目的英文名，比如我的项目为科研成果搜集系统，则我创建的数据库名为`resmgr`：

<img src="index.assets/image-20211020141716183.png" alt="image-20211020141716183" style="zoom:80%;"/>

### 2.4 选择排序规则

填写好数据库名称后，需要选择排序规则，较常用的有两种：一种是`utf8mb4_general_ci`，另一种是`utf8mb4_unicode_ci`。两种排序规则的区别是：

* `utf8mb4_general_ci`的校对速度更快，准确度较差；

* `utf8mb4_unicode_ci`的准确度更好，校对速度较慢。

这里我选择的排序规则为`utf8mb4_general_ci`（如下图所示）。

<img src="index.assets/image-20211020140718654.png" alt="image-20211020140718654" style="zoom:80%;"/>

### 2.5数据库创建成功

选择好排序规则后，点击<kbd>创建</kbd>按钮创建数据库，正常情况会提示创建数据库成功，显示页面如下。

<img src="index.assets/image-20211020141508335.png" alt="image-20211020141508335" style="zoom:80%;"/>

此时，在左侧导航栏也可以看到新增了一个为`resmgr`的数据库，表示你已经成功地创建了一个名为`resmgr`的数据库，现在你可以在数据库下新建数据表了。

<img src="index.assets/image-20211020141431575.png" alt="image-20211020141431575" style="zoom:80%;"/>
