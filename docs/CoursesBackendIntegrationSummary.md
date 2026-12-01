## 项目变更与后端实现总结 — 课程/作业整合（学生/教师/助教）

日期：2025-10-18

本文件汇总了将原先分散的学生/教师/助教三套课程界面整合为单一前端组件，并用真实数据库/后端接口替换 mock 数据的工作内容、技术分析、已完成与待完成项，包含 API 合约、重要实现细节、测试方法与下一步建议。

## 一、目标回顾

- 将三套功能相同但界面重复的前端代码（Student/Teacher/Assistant）合并为一个基于权限展示不同功能的 `LayoutCourses` 组件。
- 不再使用前端 mock 数据，而是让前端通过 RESTful 风格 API 与后端交互，后端直接从数据库查询真实数据并返回。
- 保持现有权限/组织模型（`groups`, `groupusers`, `grouproles`、`categories` 表表示“课程”）并以此做访问控制。

## 二、技术与架构要点

- 后端框架：Laravel（项目已有 ModuleController 基类，便于统一响应：`respond_success` / `respond_warning`）。
- 数据模型要点：
  - `categories` 表：`type='guided'` 表示课程（project 中已有用法）。
  - `articles` 表：`type='homework'` 表示作业。作业与课程通过 `catarticles` 关联表连接。
  - 权限/角色：`groups`、`groupusers`、`grouproles`（`genre` 字段可能为 `guided`/`guider`/`audit` 等）。
  - 成绩/提交：`artaudits` 表用于记录提交/评分状态。
- 前端：Vue.js + DHTMLX Suite，使用单例 `permissionManager` 获取当前用户能力（capabilities），前端 UI 根据能力展示工具栏按钮。

## 三、已完成的变更（代码级）

- 前端：
  - 编辑 `resources/js/Courses/LayoutCourses.js`
    - 移除大部分 mock 数据 fallback（现在强制从后端加载课程与作业列表）。
    - 动态工具栏基于 `permissionManager.getCapabilities()` 展示不同功能按钮（新增课程/提交作业/批改作业等）。
    - 修正 getApiPath() 默认行为，默认基路径为 `/student`，并根据能力切换到 `/teacher` 或 `/assistant`。

- 路由：在 `routes/web.php` 中新增以下路由组（指向新控制器）：
  - 学生（student）:
    - GET `/student/courses` -> `Student\Courses\DatasetController::action`
    - GET `/student/courses/{courseId}/assignments` -> `Student\Assignments\DatasetController::action`
    - POST `/student/assignments/{assignmentId}/submit` -> `Student\Assignments\SubmitController::action` (占位/待实现)
  - 教师（teacher）:
    - GET `/teacher/courses` -> `Teacher\Courses\DatasetController::action`
    - GET `/teacher/courses/{courseId}/assignments` -> `Teacher\Assignments\DatasetController::action`
    - POST `/teacher/courses/{courseId}/assignments` -> `Teacher\Assignments\CreateController::action` (占位/待实现)
  - 助教（assistant）:
    - GET `/assistant/courses` -> `Assistant\Courses\DatasetController::action`
    - GET `/assistant/courses/{courseId}/assignments` -> `Assistant\Assignments\DatasetController::action`
    - POST `/assistant/assignments/{assignmentId}/grade` -> `Assistant\Assignments\GradeController::action` (占位/待实现)

- 后端控制器（已创建/修改）：
  - `app/Http/Controllers/Student/Courses/DatasetController.php`（已实现）：列出学生可见课程（通过 `groups`/`groupusers`/`grouproles` 关联筛选），并聚合作业统计。
  - `app/Http/Controllers/Student/Assignments/DatasetController.php`（已实现）：列出某课程下的作业，并通过 `artaudits` LEFT JOIN 计算提交/批改状态（not_submitted/submitted/graded）。
  - `app/Http/Controllers/Teacher/Courses/DatasetController.php`（已实现）：列出教师管理的课程（`adminuid = current_user`），包含学生数与作业数统计。
  - `app/Http/Controllers/Assistant/Courses/DatasetController.php`（已实现）：列出演示中的助教课程与待批改数量统计（通过 `grouproles.genre='audit'` 判断）。
  - `app/Http/Controllers/Teacher/Assignments/DatasetController.php`（已创建）：列出教师课程下作业（按创建时间降序）。
  - `app/Http/Controllers/Assistant/Assignments/DatasetController.php`（已创建）：列出助教需处理/待批改的作业及待批次数量。

> 变更文件示例（路径 => 目的）：
> - `resources/js/Courses/LayoutCourses.js` — 统一前端组件，移除 mock，调用后端 API
> - `routes/web.php` — 新增 RESTful 路由组（student/teacher/assistant）
> - `app/Http/Controllers/.../DatasetController.php` — 新增多个 DatasetController 实现数据查询

## 四、API 合约（建议、现状）

注意：项目使用 `ModuleController::respond_success/respond_warning` 规范响应，前端预期接收形如：

成功示例：
{
  "type": "success",
  "data": { ... }
}

失败/警告示例：
{
  "type": "warning",
  "msg": "权限不足"
}

主要端点（已加入路由）：

- GET /student/courses
  - 描述：返回当前学生可访问的课程列表
  - 返回数据样例：
    {
      type: 'success',
      data: { courses: [{ id, courseName, teacherName, assignmentCount, status }, ...] }
    }

- GET /student/courses/{courseId}/assignments
  - 描述：返回课程下的作业列表，含提交状态
  - 返回数据样例：
    {
      type: 'success',
      data: { assignments: [{ id, title, deadline, status, score? }, ...] }
    }

- GET /teacher/courses
  - 描述：教师管理的课程（adminuid = current user）
  - 返回包含学生数、作业数统计

- GET /teacher/courses/{courseId}/assignments
  - 描述：教师查看自己课程的作业列表

- GET /assistant/courses
- GET /assistant/courses/{courseId}/assignments

- POST /student/assignments/{assignmentId}/submit
  - 描述：学生提交作业（待实现），可能包含文件上传或文本字段
  - 成功返回：{ type: 'success', data: { submitId, status: 'submitted' } }

- POST /assistant/assignments/{assignmentId}/grade
  - 描述：助教对提交进行评分/批改（待实现）

认证/权限：
- 这些路由应在 `authcheck` 或等效中间件下运行（项目原先许多路由使用 `authcheck`），测试时需要保持会话或传递有效认证凭据。

## 五、实现要点与边界情况（工程思考）

- 权限判断：
  - 对于学生：必须通过 `groups->groupusers->grouproles` 关联来确认是否属于课程（`genre='guided'`）
  - 对于教师：以 `categories.adminuid` 判定
  - 对于助教：通过 `grouproles.genre='audit'` 在课程对应组中判定
- 作业状态：
  - 使用 `artaudits` 表的记录来判断某用户的提交与评分状态。为避免混淆，建议明确 `artaudits` 字段定义（例如 `passed`、`graderuid`、`submitted_at` 等）。
- 性能：
  - 列表查询需要做 join 和聚合（COUNT），在数据量大时建议添加适当索引（例如 `catarticles.categoryid`, `articles.type`, `groups.categoryid`, `groupusers.uid` 等）。
  - 对于作业列表与学生/助教视图，建议分页与 limit 参数以避免一次性加载大量条目。
- 安全：
  - 对于上传（提交作业）确保文件类型/大小校验，避免任意文件写入。
  - 批改接口应验证调用者实际上为该课程的助教或教师。

## 六、测试与验证步骤（在本地进行）

前提：Laravel 服务器运行（例如在 `http://localhost` 或其它配置的主机端口），并且使用有效登录会话。下面示例使用 PowerShell 的 `Invoke-RestMethod`（也可使用 curl）。

- 用浏览器登录后访问页面：
  - 在登录状态下打开应用首页（`home.vue` 所在页），新前端组件会调用 `/student/courses`（或根据 capability 调用 `/teacher` 或 `/assistant`），若返回正确数据，则界面会渲染课程列表。

- 使用 PowerShell 验证接口（假设已登录并导出 session 到 `$session`）：

```powershell
# 示例：以会话 cookie 测试（先通过浏览器或脚本获取 cookie 并加入 WebSession）
$session = New-Object Microsoft.PowerShell.Commands.WebRequestSession
# 把 laravel_session cookie 写入 $session.Cookies
Invoke-RestMethod -Uri 'http://localhost/student/courses' -Method GET -WebSession $session
```

- 直接用 curl（若使用 Cookie）：

```powershell
curl -b "laravel_session=你的会话值" "http://localhost/student/courses"
```

- 常见错误与排查：
  - 404：确认 `routes/web.php` 中已注册上述路由，并且 web server 指向正确的 Laravel public 目录。
  - 401/403：说明认证或权限问题，检查 `authcheck` 中间件与 session/csrf 是否正常。
  - 返回数据为空：检查数据库中 `categories.type='guided'` 是否存在课程，检查 `groupusers` 关联。

## 七、已完成 / 未完成（高优先级待办）

已完成：
- 统一前端组件 `LayoutCourses` 并移除大部分 mock 数据。
- 新增 RESTful 路由组并创建多个 DatasetController（学生/教师/助教的 courses/assignments 列表）。

待完成（建议优先顺序）：
1. 完成学生提交接口：`Student\Assignments\SubmitController`（包括文件保存、`artaudits` 创建/更新逻辑、输入校验）。
2. 完成助教/教师的批改接口：`Assistant\Assignments\GradeController`（保存分数、注释，更新 `artaudits`）。
3. 在 `LayoutCourses.js` 中完善提交/批改动作的前端实现（窗体、文件上传、进度提示）。
4. 添加分页/过滤参数支持到 DatasetController，避免大数据量时的集中加载。
5. 添加单元/集成测试（Laravel Feature Tests）覆盖关键路径：课程列表、作业列表、提交与批改。
6. 添加索引与必要的 DB 迁移以优化查询。

## 八、质量门（建议）

- 构建：请在本地运行 `php artisan serve` 或使用您的 webserver 配置并确认页面可访问。
- Lint/类型检查：对 PHP 使用 `php -l` 简单语法检查；对 JS 使用现有项目的 lint 脚本（若存在）。
- 测试：建议为关键接口撰写 Laravel Feature tests：
  - 学生可访问的课程列表
  - 教师对自身课程的作业列表
  - 助教查看待批改作业
  - 提交与批改的生命周期测试

## 九、下一步我可以帮助的内容（可选）

- 完整实现并测试：
  - `Student\Assignments\SubmitController`（支持表单/文件）
  - `Assistant\Assignments\GradeController` & `Teacher\Assignments\CreateController`
- 为上述接口添加 Laravel Feature tests 并运行确保绿色。
- 在前端 `LayoutCourses.js` 中加入提交/批改的具体 AJAX 调用与 UX（进度、错误处理、成功回调刷新）。
- 性能优化建议：为大表添加索引并加入分页。

## 十、结语

已完成的工作把前端与后端的契约梳理清楚，替换 mock 数据为真实查询，并搭建了能够支撑学生/教师/助教三类角色的 RESTful 路由与基础控制器。接下来优先实现提交与批改动作，并补充测试与分页，会更完整且更可靠。

如需我现在继续实现提交/批改控制器并添加对应前端 UX，我可以立即开始并在完成后运行简单的测试用例反馈结果。
