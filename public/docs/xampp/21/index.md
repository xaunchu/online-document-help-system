# 如何利用XAMPP控制台启停Apache和MySQL(win10)

 

by 张劲杰 @2021-10-04



##### XAMPP的控制台界面

成功安装并启动XAMPP后，初始界面如下图：

![01](./index.assets/01.jpg)

##### 启动Apache服务器

点击Apache的<kbd>Start</kbd>启动按钮，启动Apache服务器。启动成功后，Apache模块底色为绿色，并出现其PID（进程号）和Port（端口号）；原来的<kbd>Start</kbd>按钮也变成了<kbd>Stop</kbd>停止按钮（如下图）：

![02Apache-Start](./index.assets/02Apache-Start.jpg)

##### 启动MySQL服务器

点击MySQL的<kbd>Start</kbd>启动按钮，启动MySQL服务器。启动成功后，MySQL模块底色为绿色，并出现其PID（进程号）和Port（端口号）；原来的<kbd>Start</kbd>按钮也变成了<kbd>Stop</kbd>停止按钮（如下图）：

![03MySQL-Start](./index.assets/03MySQL-Start.jpg)



##### 停止Apache服务器

点击Apache的<kbd>Stop</kbd>按钮，停止Apache服务器。停止成功后，恢复最初状态，Apache模块底色由绿转灰，进程号和端口号消失，<kbd>Start</kbd>恢复成<kbd>Start</kbd>（如下图）：

![04Apache-Stop](./index.assets/04Apache-Stop.jpg)

##### 停止MySQL服务器

点击MySQL的<kbd>Stop</kbd>按钮，停止MySQL服务器。停止成功后，恢复最初状态，MySQL模块底色由绿转灰，进程号和端口号消失，<kbd>Start</kbd>恢复成<kbd>Start</kbd>（如下图）：

![05MySQL-Stop](./index.assets/05MySQL-Stop.jpg)

至此，利用XAMPP控制台完成了Apache和MySQL服务器的启停。

##### 注意

上述启动和停止，是手工对"服务器"的启动和停止，而不是对“服务”的启动和停止。即，如果不是对“服务”的启动，一旦电脑重新启动，这些服务器并不会自动启动，依然是停止状态，仍需要手工启动它们。