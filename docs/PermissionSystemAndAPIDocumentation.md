# 课程管理系统权限架构与API接口文档

## 一、整体权限判断逻辑

### 1.1 权限模型架构

本系统采用基于角色的访问控制(RBAC)模型，核心数据关系如下：

```
用户(users) ↔ 组成员(groupusers) ↔ 组(groups) ↔ 组角色(grouproles)
                                      ↘
                                       课程(categories type='guided')
```

### 1.2 角色定义

| 角色名称 | 英文标识 | 权限说明 | 数据库标识 |
|---------|---------|---------|-----------|
| 教师 | guider | 创建/管理课程，添加作业，批改作业 | `grouproles.name='guider', genre='admin'` |
| 学生 | guided | 查看课程，提交作业，查看成绩 | `grouproles.name='guided', genre='general'` |
| 助教 | audit | 协助批改作业，查看作业提交 | `grouproles.name='audit', genre='audit'` |

### 1.3 权限判断流程

#### 前端权限判断：
```javascript
// PermissionManager.getCapabilities() 返回能力集合
{
  canCreateGuidedCategory: roles.includes('guider'),  // 是否为教师
  canAuditArticle: roles.includes('audit'),          // 是否为助教
  isGuidedMember: roles.includes('guided'),          // 是否为学生
}
```

#### 后端权限判断：
```php
// 以教师课程列表为例
$user = Auth::user();
$courses = DB::table('categories as c')
    ->where('c.adminuid', $user->id)  // 教师是课程管理员
    ->where('c.type', 'guided')
    ->get();
```

### 1.4 多角色支持

用户可以同时拥有多个角色（如教师+学生），系统支持：
- **前端**：合并显示所有角色的数据，添加角色标识
- **后端**：根据具体操作上下文判断权限

## 二、核心API接口文档

### 2.1 教师接口

#### 2.1.1 获取教师课程列表
**接口**: `GET /teacher/courses`

**权限**: 教师角色 (`canCreateGuidedCategory`)

**功能**: 返回当前教师管理的所有课程

**请求参数**: 无

**响应格式**:
```json
{
  "type": "success",
  "data": {
    "courses": [
      {
        "id": 123,
        "courseName": "高等数学",
        "creatorName": "张老师",
        "startDate": "2024-09-01",
        "endDate": "2024-12-31",
        "status": "active",
        "description": "微积分基础课程",
        "studentCount": 45,
        "assignmentCount": 8
      }
    ]
  }
}
```

**实现逻辑**:
```php
// 查询教师管理的课程 (adminuid = current_user.id)
$courses = DB::table('categories')
    ->where('adminuid', $user->id)
    ->where('type', 'guided')
    ->whereNull('fid')  // 只查询顶级课程
    ->get();

// 统计学生数和作业数
foreach ($course in $courses) {
    $studentCount = DB::table('categories as c')
        ->join('groupusers as gu', 'c.groupid', '=', 'gu.groupid')
        ->where('c.id', $course->id)
        ->where('gr.name', 'guided')
        ->count();
}
```

#### 2.1.2 获取课程作业列表
**接口**: `GET /teacher/courses/{courseId}/assignments`

**权限**: 课程管理员 (`adminuid = current_user.id`)

**功能**: 返回指定课程的所有作业

**请求参数**:
- `courseId`: 课程ID

**响应格式**:
```json
{
  "type": "success",
  "data": {
    "assignments": [
      {
        "id": 456,
        "title": "第一章习题",
        "description": "完成1-20题",
        "deadline": "2024-10-15",
        "created_at": "2024-10-01",
        "submittedCount": 38,
        "totalStudents": 45,
        "status": "active"
      }
    ]
  }
}
```

#### 2.1.3 创建课程作业
**接口**: `POST /teacher/courses/{courseId}/assignments`

**权限**: 课程管理员

**功能**: 为指定课程创建新作业

**请求参数**:
- `courseId`: 课程ID (URL参数)
- `title`: 作业标题
- `description`: 作业描述
- `deadline`: 截止时间
- `attachments`: 附件文件 (可选)

**请求体**:
```json
{
  "title": "期中考试复习题",
  "description": "请完成以下复习题...",
  "deadline": "2024-11-15 23:59:59",
  "attachments": ["file1.pdf", "file2.docx"]
}
```

**响应格式**:
```json
{
  "type": "success",
  "msg": "作业创建成功",
  "data": {
    "assignment": {
      "id": 789,
      "title": "期中考试复习题",
      "courseId": 123,
      "created_at": "2024-10-22 10:00:00"
    }
  }
}
```

**实现逻辑**:
```php
// 权限检查：确保是课程管理员
$course = DB::table('categories')
    ->where('id', $courseId)
    ->where('adminuid', $user->id)
    ->first();
if (!$course) {
    return $this->respond_warning(403, '您不是该课程的管理员')();
}

// 创建作业记录 (在categories表中，fid指向课程)
$assignmentId = DB::table('categories')->insertGetId([
    'name' => $request->title,
    'fid' => $courseId,
    'type' => 'guided',
    'adminuid' => $user->id,
    'createtime' => time(),
    'isenable' => 'y'
]);

// 如果有附件，关联到articles表
if ($request->has('attachments')) {
    // 处理附件上传和关联逻辑
}
```

#### 2.1.4 批改学生作业
**接口**: `POST /teacher/assignments/{assignmentId}/grade`

**权限**: 课程管理员或助教

**功能**: 为学生作业评分

**请求参数**:
- `assignmentId`: 作业ID
- `studentId`: 学生用户ID
- `score`: 分数 (0-100)
- `comment`: 评语 (可选)

**请求体**:
```json
{
  "studentId": 26743,
  "score": 85,
  "comment": "基础知识掌握良好，但计算过程需更详细"
}
```

**响应格式**:
```json
{
  "type": "success",
  "msg": "作业批改完成",
  "data": {
    "grade": {
      "assignmentId": 456,
      "studentId": 26743,
      "score": 85,
      "comment": "基础知识掌握良好，但计算过程需更详细",
      "graded_at": "2024-10-22 14:30:00",
      "graded_by": 15750
    }
  }
}
```

### 2.2 学生接口

#### 2.2.1 获取学生课程列表
**接口**: `GET /student/courses`

**权限**: 学生角色 (`isGuidedMember`)

**功能**: 返回学生参与的所有课程

**响应格式**:
```json
{
  "type": "success",
  "data": {
    "courses": [
      {
        "id": 123,
        "courseName": "高等数学",
        "teacherName": "张老师",
        "startDate": "2024-09-01",
        "endDate": "2024-12-31",
        "status": "active",
        "description": "微积分基础课程",
        "assignmentCount": 8,
        "submittedCount": 6,
        "pendingCount": 2
      }
    ]
  }
}
```

**实现逻辑**:
```php
// 通过组成员关系查询学生课程
$courses = DB::table('categories as c')
    ->join('groupusers as gu', 'c.groupid', '=', 'gu.groupid')
    ->join('groups as g', 'gu.groupid', '=', 'g.id')
    ->join('grouproles as gr', 'g.roleid', '=', 'gr.id')
    ->where('gu.uid', $user->id)
    ->where('c.type', 'guided')
    ->whereNull('c.fid')
    ->where('gr.name', 'guided')
    ->get();
```

#### 2.2.2 获取课程作业列表
**接口**: `GET /student/courses/{courseId}/assignments`

**权限**: 课程成员

**功能**: 返回课程作业及提交状态

**响应格式**:
```json
{
  "type": "success",
  "data": {
    "assignments": [
      {
        "id": 456,
        "title": "第一章习题",
        "description": "完成1-20题",
        "deadline": "2024-10-15",
        "status": "submitted",  // not_submitted/submitted/graded
        "submitted_at": "2024-10-10 20:00:00",
        "score": 85,
        "comment": "很好"
      }
    ]
  }
}
```

#### 2.2.3 提交作业
**接口**: `POST /student/assignments/{assignmentId}/submit`

**权限**: 课程成员，作业未截止

**功能**: 提交作业文件或内容

**请求参数**:
- `assignmentId`: 作业ID
- `content`: 作业内容 (文本)
- `attachments`: 附件文件

**请求体**:
```json
{
  "content": "我的答案是...",
  "attachments": ["answer.pdf", "calculation.xlsx"]
}
```

**响应格式**:
```json
{
  "type": "success",
  "msg": "作业提交成功",
  "data": {
    "submission": {
      "assignmentId": 456,
      "studentId": 26743,
      "submitted_at": "2024-10-22 16:00:00",
      "status": "submitted"
    }
  }
}
```

**实现逻辑**:
```php
// 检查权限：学生是否在此课程中
$assignment = DB::table('categories as a')
    ->join('categories as c', 'a.fid', '=', 'c.id')
    ->join('groupusers as gu', 'c.groupid', '=', 'gu.groupid')
    ->where('a.id', $assignmentId)
    ->where('gu.uid', $user->id)
    ->first();

if (!$assignment) {
    return $this->respond_warning(403, '您没有权限提交此作业')();
}

// 检查是否已提交
$existing = DB::table('artaudits')
    ->where('articleid', $assignmentId)
    ->where('userid', $user->id)
    ->first();

if ($existing) {
    return $this->respond_warning(409, '您已经提交过此作业')();
}

// 创建提交记录
DB::table('artaudits')->insert([
    'articleid' => $assignmentId,
    'userid' => $user->id,
    'status' => 'submitted',
    'content' => $request->content,
    'submit_time' => time()
]);
```

### 2.3 助教接口

#### 2.3.1 获取助教课程列表
**接口**: `GET /assistant/courses`

**权限**: 助教角色 (`canAuditArticle`)

**功能**: 返回助教参与的所有课程

#### 2.3.2 批改作业
**接口**: `POST /assistant/assignments/{assignmentId}/grade`

**权限**: 助教角色，作业所属课程的助教

**功能**: 批改学生作业（与教师接口类似，但权限更受限）

## 三、数据模型说明

### 3.1 核心表结构

#### categories (课程/作业表)
```sql
CREATE TABLE categories (
    id INT PRIMARY KEY,
    name VARCHAR(255),           -- 课程/作业名称
    fid INT,                     -- 父级ID (作业指向课程)
    type VARCHAR(50),            -- 'guided'表示课程相关
    adminuid INT,                -- 管理员用户ID (教师)
    groupid INT,                 -- 关联的组ID
    createtime INT,              -- 创建时间戳
    modifytime INT,              -- 修改时间戳
    isenable CHAR(1),            -- 'y'/'n' 启用状态
    remark TEXT                  -- 描述信息
);
```

#### articles (文章内容表)
```sql
CREATE TABLE articles (
    id INT PRIMARY KEY,
    title VARCHAR(255),
    content TEXT,                -- 作业内容/答案
    type VARCHAR(50),            -- 'homework'表示作业
    userid INT,                  -- 创建者ID
    createtime INT
);
```

#### artaudits (作业提交/批改表)
```sql
CREATE TABLE artaudits (
    id INT PRIMARY KEY,
    articleid INT,               -- 作业ID
    userid INT,                  -- 学生ID
    auditorid INT,               -- 批改者ID (教师/助教)
    status VARCHAR(50),          -- submitted/graded
    score INT,                   -- 分数
    comment TEXT,                -- 评语
    submit_time INT,             -- 提交时间
    audit_time INT               -- 批改时间
);
```

#### groups/groupusers/grouproles (权限表)
```sql
-- 组定义用户集合
CREATE TABLE groups (id, name, roleid, ...);
-- 用户-组关系
CREATE TABLE groupusers (groupid, uid, ...);
-- 角色定义
CREATE TABLE grouproles (id, name, genre, ...);
-- name: guider(教师)/guided(学生)/audit(助教)
-- genre: admin(管理员)/general(普通)/audit(审核)
```

## 四、前端集成说明

### 4.1 权限驱动的UI展示

```javascript
// LayoutCourses.js - 动态工具栏
getToolbarConfig() {
  const caps = permissionManager.getCapabilities();
  const config = [];
  
  if (caps.canCreateGuidedCategory) {
    config.push({ id: 'addCourse', text: '添加课程' });
  }
  
  if (caps.isGuidedMember) {
    config.push({ id: 'submitAssignment', text: '提交作业' });
  }
  
  return config;
}
```

### 4.2 多角色数据合并

```javascript
// 支持用户同时拥有教师+学生角色
listCourses_reload() {
  const urls = this.getApiPath('listCourses'); // 返回 ['/teacher/courses', '/student/courses']
  
  // 并发调用所有API
  Promise.all(urls.map(url => AjaxDHX.get(url)))
    .then(results => {
      // 合并数据，添加角色标识
      const allCourses = [];
      results.forEach((res, index) => {
        if (res.data?.courses) {
          res.data.courses.forEach(course => {
            course.userRole = this.getRoleFromUrl(urls[index]);
            allCourses.push(course);
          });
        }
      });
      // 更新UI
    });
}
```

这个架构确保了权限的安全性、多角色的灵活性以及前后端的清晰分离。</content>
<parameter name="filePath">e:\Repos\projects\prjDocs\docs\PermissionSystemAndAPIDocumentation.md