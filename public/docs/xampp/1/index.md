# XAMPP的启动、重启和停止命令

by 金健 @2021-10-03


xampp程序在CentOS操作系统默认的路径是`/opt/lampp/xampp`，也可以使用别名`/opt/lampp/lampp`，两者等价。以下统一使用`xampp`命令，并假设当前路径是`/opt/lampp`。

#### 查看状态（包括Apache、MySQL和ProFTPD）
```bash
xampp status			# 事实证明，对MySQL的状态可能错误
./bin/mysqladmin ping # 可准确查看MySQL的运行状态
```

#### 启动
```bash
xampp start					# 启动 Apache、MySQL和ProFTPD
xampp startapache		# 启动 Apache
xampp startmysql		# 启动 MySQL
xampp startftp			# 启动 ProFTPD
```

#### 重新启动
```bash
xampp restart					# 重启 Apache、MySQL和ProFTPD
xampp restartapache		# 重启 Apache
xampp restartmysql		# 重启 MySQL
xampp restartftp			# 重启 ProFTPD
```

#### 重新加载
```bash
xampp reload					# 重新加载 Apache、MySQL和ProFTPD的配置文件
xampp reloadapache		# 重新加载 Apache配置文件
xampp reloadmysql			# 重新加载 MySQL配置文件
xampp reloadftp				# 重新加载 ProFTPD配置文件
```

#### 停止
```bash
xampp stop						# 停止 Apache、MySQL和ProFTPD。对MySQL的操作可能失败。
xampp stopapache			# 停止 Apache
xampp stopmysql				# 停止 MySQL。事实证明，该命令可能不成功。
./bin/mysqladmin shutdown  # 该命令可确保MySQL关闭
xampp stopftp					# 停止 ProFTPD
```