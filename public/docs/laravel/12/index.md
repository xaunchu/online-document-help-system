# 新安装的Laravel项目，运行时出现`sessions/XXXXXXXX`和`views/XXXXXXX`无法打开的问题

by 金健 @2021-10-02




默认安装完Laravel后第一次运行，出现形如下面的错误：

```bash
ErrorException
file_put_contents(./prjXXXX/storage/framework/sessions/XXXXXXXXXXX): Failed to open stream: Permission denied

file_put_contents(./prjXXXX/storage/framework/views/XXXXXXXXXXX.php): Failed to open stream: Permission denied
```

*原因* 是系统要创建会话(session)文件和视图文件(view)，执行服务的用户/用户组是`daemon/daemon`，而默认创建的目录`storage/framework/sessions`和`storage/framework/views`的权限是`drwxrwxr-x`，即，`daemon`用户无权在该`sessions`和`views`目录下创建会话文件和视图文件。

*解决方法* 最简单的是给`sessions`和`views`目录增加任何用户的写权限：

```bash
chmod 777 sessions views
```

使它们的权限是`drwxrwxrwx`。

