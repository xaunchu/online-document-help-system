# 新安装的Laravel项目，运行时出现`laravel.log`无法打开的问题

by 金健 @2021-10-02




默认安装完Laravel后第一次运行，出现形如下面的错误：

```bash
The stream or file "./prjXXX/storage/logs/laravel.log" could not be opened in append mode: Failed to open stream: Permission denied
```

*原因* 是执行服务的用户/用户组是`daemon/daemon`，而默认创建的目录`storage/logs`的权限是`drwxrwxr-x`，即，`daemon`用户无权在该`logs`目录下创建日志文件`laravel.log`。

*解决方法* 可以将执行服务的用户改为当前目录的用户，也可以将用户`daemon`加入到当前用户的用户组，最简单的方法是给`logs`目录增加任何用户的写权限：

```bash
chmod 777 logs
```

使`storage/logs`的权限是`drwxrwxrwx`。

