import {
  ajax as AjaxDHX,
  awaitRedraw as AwaitRedrawDHX,
  DataCollection,
  TreeCollection,
  Layout as LayoutDHX,
  List as ListDHX,
  Toolbar as ToolbarDHX,
  Window as WindowDHX,
  Form as FormDHX,
  Grid as GridDHX,
} from "dhx-suite-package";
import dayjs from "dayjs";
import relativeTime from "dayjs/plugin/relativeTime";
import "dayjs/locale/zh-cn";
dayjs.locale("zh-cn");
dayjs.extend(relativeTime);
import { GStack, Helpers } from "../kinghelpers";

function LayoutTeacherCourses() {
  const o = {
    options: {
      _initted: false,
      userRole: "teacher",
    },
    // 0
    layoutTeacherCourses: null,
    // 1
    toolbarCourses: null,
    datatoolbarCourses: new TreeCollection(),
    // 2
    toolbarAssignments: null,
    datatoolbarAssignments: new TreeCollection(),
    // 3
    listCourses: null,
    datalistCourses: new TreeCollection(),
    // 4
    listAssignments: null,
    datalistAssignments: new TreeCollection(),
    // 5
    assignmentDetailView: null,
    currentCourseId: null,
    currentAssignmentId: null,
    // 6
    windowAddCourse: null,
    // 7
    windowAddAssignment: null,
    // 8
    windowAssignmentGrading: null,

    frame() {
      return this.layoutTeacherCourses;
    },
    framename() {
      return "layoutTeacherCourses";
    },
    initted() {
      return this.options._initted;
    },

    init(args = {}) {
      this.options = {
        ...this.options,
        ...args,
      };
      this.layoutTeacherCourses_init();
      this.options._initted = true;
      return this.frame();
    },
    reload() {
      this.layoutTeacherCourses_reload();
    },
    destroy() {
      this.layoutTeacherCourses_destroy();
      this.options._initted = false;
    },

    // 0
    layoutTeacherCourses_init() {
      this.layoutTeacherCourses_create();
      this.layoutTeacherCourses_event();

      // 初始化课程面板
      this.layoutTeacherCourses.getCell("toolbarCourses").attach(this.toolbarCourses_init());
      this.layoutTeacherCourses.getCell("listCourses").attach(this.listCourses_init());
      
      // 初始化作业面板
      this.layoutTeacherCourses.getCell("toolbarAssignments").attach(this.toolbarAssignments_init());
      this.layoutTeacherCourses.getCell("listAssignments").attach(this.listAssignments_init());
      
      // 初始化作业详情面板
      this.assignmentDetailView_init();

      return this.layoutTeacherCourses;
    },
    layoutTeacherCourses_create() {
      this.layoutTeacherCourses = new LayoutDHX(null, {
        type: "line",
        cols: [
          {
            id: "coursesPanel",
            header: "课程列表",
            width: "25%",
            collapsable: true,
            resizable: true,
            rows: [
              {
                id: "toolbarCourses",
                height: "content",
              },
              {
                id: "listCourses",
              },
            ],
          },
          {
            id: "assignmentsPanel",
            header: "作业列表",
            width: "25%",
            collapsable: true,
            resizable: true,
            collapsed: false,
            rows: [
              {
                id: "toolbarAssignments",
                height: "content",
              },
              {
                id: "listAssignments",
              },
            ],
          },
          {
            id: "assignmentDetailPanel",
            header: "作业详情",
            resizable: true,
          },
        ],
      });
      return this.layoutTeacherCourses;
    },
    layoutTeacherCourses_event() { },
    layoutTeacherCourses_reload() {
      this.toolbarCourses_reload();
      this.listCourses_reload();
      this.toolbarAssignments_reload();
      if (this.currentCourseId) {
        this.listAssignments_reload(this.currentCourseId);
      }
    },
    layoutTeacherCourses_destroy() {
      const that = this;
      this.toolbarCourses_destroy();
      this.listCourses_destroy();
      this.toolbarAssignments_destroy();
      this.listAssignments_destroy();
      this.assignmentDetailView_destroy();
      AwaitRedrawDHX().then(() => {
        that.layoutTeacherCourses && (that.layoutTeacherCourses.destructor(), that.layoutTeacherCourses = null);
      });
    },

    // 1
    toolbarCourses_init() {
      this.toolbarCourses_create();
      this.toolbarCourses_event();
      return this.toolbarCourses;
    },
    toolbarCourses_create() {
      this.toolbarCourses = new ToolbarDHX(null, {
        data: this.datatoolbarCourses,
      });
      return this.toolbarCourses;
    },
    toolbarCourses_event() {
      const that = this;
      this.toolbarCourses.events.on("click", id => {
        switch (id) {
          case "addCourse":
            that.openAddCourse();
            break;
          case "refresh":
            that.listCourses_reload();
            break;
          case "viewAssignments":
            that.openCourseDetail();
            break;
        }
      });
    },
    toolbarCourses_reload() {
      const mydata = [
        {
          id: "addCourse",
          value: "添加课程",
          icon: "mdi mdi-plus",
          tooltip: "创建新课程",
        },
        {
          id: "refresh",
          icon: "mdi mdi-refresh",
          tooltip: "刷新课程列表",
        },
        {
          type: "spacer",
        },
        {
          id: "viewAssignments",
          value: "管理作业",
          icon: "mdi mdi-book-open-outline",
          tooltip: "查看课程作业",
        },
      ];
      this.datatoolbarCourses.parse(mydata);
    },
    toolbarCourses_destroy() {
      const that = this;
      this.datatoolbarCourses.removeAll();
      AwaitRedrawDHX().then(() => {
        that.toolbarCourses && (that.toolbarCourses.destructor(), that.toolbarCourses = null);
      });
    },

    // 2
    listCourses_init() {
      this.listCourses_create();
      this.listCourses_event();
      return this.listCourses;
    },
    listCourses_create() {
      const that = this;
      this.listCourses = new ListDHX(null, {
        data: this.datalistCourses,
        itemHeight: 120,
        template: item => {
          const statusColor = item.status === "active" ? "green" : "gray";
          const statusText = item.status === "active" ? "进行中" : "已结束";
          
          return `
            <div style="padding: 15px; border-bottom: 1px solid #eee;">
              <div style="display: flex; justify-content: space-between; align-items: center; margin-bottom: 10px;">
                <h3 style="margin: 0; color: #1976d2;">${item.courseName}</h3>
                <div>
                  <span class="mdi mdi-circle" style="color: ${statusColor}; font-size: 12px; margin-right: 10px;"> ${statusText}</span>
                  <button onclick="event.stopPropagation(); window.editCourse(${item.id})" 
                          style="background: #2196f3; color: white; border: none; padding: 5px 10px; border-radius: 3px; margin-right: 5px; cursor: pointer;">
                    <span class="mdi mdi-pencil"></span> 编辑
                  </button>
                </div>
              </div>
              <div style="display: flex; justify-content: space-between; align-items: center; color: #666; font-size: 14px; margin-bottom: 10px;">
                <div>
                  <span class="mdi mdi-account-group" style="margin-right: 5px;"></span>
                  <span>学生数量: ${item.studentCount || 0}</span>
                </div>
                <div>
                  <span class="mdi mdi-calendar" style="margin-right: 5px;"></span>
                  <span>${dayjs(item.startDate).format("YYYY-MM-DD")} - ${dayjs(item.endDate).format("YYYY-MM-DD")}</span>
                </div>
              </div>
              <div style="color: #666; font-size: 13px;">
                <span class="mdi mdi-book-open-outline" style="margin-right: 5px;"></span>
                <span>作业数量: ${item.assignmentCount || 0}</span>
                <span style="margin-left: 20px;">
                  <span class="mdi mdi-check-circle" style="margin-right: 5px;"></span>
                  <span>已批改: ${item.gradedAssignments || 0}</span>
                </span>
                <span style="margin-left: 20px;">
                  <span class="mdi mdi-clock" style="margin-right: 5px;"></span>
                  <span>待批改: ${item.pendingAssignments || 0}</span>
                </span>
              </div>
            </div>
          `;
        },
      });
      return this.listCourses;
    },
    listCourses_event() {
      const that = this;
      this.listCourses.events.on("afterSelect", id => {
        that.currentCourseId = id;
        that.listAssignments_reload(id);
        that.assignmentDetailView_showEmpty("请选择左侧作业查看详情");
      });
    },
    listCourses_reload() {
      const that = this;
      const title = "获取教师课程列表";
      
      // 模拟数据，避免API错误
      const mockCourses = [
        {
          id: 1,
          courseName: "数据结构与算法",
          teacherName: "张教授",
          startDate: "2024-01-15",
          endDate: "2024-06-15",
          status: "active",
          studentCount: 45,
          assignmentCount: 8,
          gradedAssignments: 5,
          pendingAssignments: 3
        },
        {
          id: 2,
          courseName: "软件工程",
          teacherName: "李教授",
          startDate: "2024-02-01",
          endDate: "2024-07-01",
          status: "active",
          studentCount: 38,
          assignmentCount: 6,
          gradedAssignments: 4,
          pendingAssignments: 2
        },
        {
          id: 3,
          courseName: "数据库原理",
          teacherName: "王教授",
          startDate: "2023-09-01",
          endDate: "2024-01-15",
          status: "ended",
          studentCount: 42,
          assignmentCount: 10,
          gradedAssignments: 10,
          pendingAssignments: 0
        }
      ];
      
      // 直接使用模拟数据
      that.datalistCourses.parse(mockCourses);
      Helpers.messageX("已加载教师课程列表（演示数据）", title);
      
      // 注释掉API调用，避免错误
      /*
      AjaxDHX.get("/teacher/courses/dataset").then(res => {
        switch (res.type) {
          case "success":
            that.datalistCourses.parse(res.data.courses);
            Helpers.messageX(res.msg, title);
            break;
          case "warning":
            Helpers.messageX(res.msg, title);
            break;
          case "error":
            Helpers.alertX(res.msg, title);
            break;
        }
      }).catch(err => {
        Helpers.alertX("发生意外错误！(" + err + ")", title);
      });
      */
    },
    listCourses_destroy() {
      const that = this;
      this.datalistCourses.removeAll();
      AwaitRedrawDHX().then(() => {
        that.listCourses && (that.listCourses.destroy(), that.listCourses = null);
      });
    },

    // 3 - 作业工具栏
    toolbarAssignments_init() {
      this.toolbarAssignments_create();
      this.toolbarAssignments_event();
      return this.toolbarAssignments;
    },
    toolbarAssignments_create() {
      this.toolbarAssignments = new ToolbarDHX(null, {
        data: this.datatoolbarAssignments,
      });
      return this.toolbarAssignments;
    },
    toolbarAssignments_event() {
      const that = this;
      this.toolbarAssignments.events.on("click", id => {
        switch (id) {
          case "addAssignment":
            if (!that.currentCourseId) {
              Helpers.alertX("请先选择一门课程！", "发布作业");
              return;
            }
            that.openAddAssignment(that.currentCourseId);
            break;
          case "refreshAssignments":
            if (that.currentCourseId) {
              that.listAssignments_reload(that.currentCourseId);
            }
            break;
        }
      });
    },
    toolbarAssignments_reload() {
      const mydata = [
        {
          id: "addAssignment",
          value: "发布作业",
          icon: "mdi mdi-plus",
          tooltip: "为当前课程发布新作业",
        },
        {
          id: "refreshAssignments",
          icon: "mdi mdi-refresh",
          tooltip: "刷新作业列表",
        },
      ];
      this.datatoolbarAssignments.parse(mydata);
    },
    toolbarAssignments_destroy() {
      const that = this;
      this.datatoolbarAssignments.removeAll();
      AwaitRedrawDHX().then(() => {
        that.toolbarAssignments && (that.toolbarAssignments.destructor(), that.toolbarAssignments = null);
      });
    },

    // 4 - 作业列表
    listAssignments_init() {
      this.listAssignments_create();
      this.listAssignments_event();
      return this.listAssignments;
    },
    listAssignments_create() {
      const that = this;
      this.listAssignments = new ListDHX(null, {
        data: this.datalistAssignments,
        itemHeight: 80,
        template: item => {
          const deadlineText = dayjs(item.deadline).format("MM-DD HH:mm");
          const submissionRate = item.totalStudents > 0 ? 
            Math.round((item.submissionCount / item.totalStudents) * 100) : 0;
          
          return `
            <div style="padding: 10px; border-bottom: 1px solid #eee;">
              <div style="margin-bottom: 5px;">
                <h4 style="margin: 0; color: #1976d2; font-size: 14px;">${item.title}</h4>
              </div>
              <div style="display: flex; justify-content: space-between; align-items: center; color: #666; font-size: 12px;">
                <span>
                  <span class="mdi mdi-calendar-clock" style="margin-right: 3px;"></span>
                  ${deadlineText}
                </span>
                <span style="color: ${submissionRate >= 80 ? '#4caf50' : submissionRate >= 50 ? '#ff9800' : '#f44336'};">
                  ${submissionRate}%
                </span>
              </div>
              <div style="margin-top: 5px; color: #666; font-size: 11px;">
                提交: ${item.submissionCount}/${item.totalStudents} | 
                待批: ${item.pendingCount || 0}
              </div>
            </div>
          `;
        },
      });
      return this.listAssignments;
    },
    listAssignments_event() {
      const that = this;
      this.listAssignments.events.on("afterSelect", id => {
        that.currentAssignmentId = id;
        that.assignmentDetailView_load(id);
      });
    },
    listAssignments_reload(courseId) {
      const that = this;
      if (!courseId) {
        this.datalistAssignments.removeAll();
        return;
      }

      // 模拟作业数据
      const mockAssignments = [
        {
          id: 1,
          title: "线性表操作实验",
          description: "实现线性表的基本操作：插入、删除、查找",
          deadline: "2024-03-15 23:59:59",
          totalStudents: 45,
          submissionCount: 38,
          pendingCount: 5,
          content: "请实现以下线性表操作：\n1. 插入元素\n2. 删除元素\n3. 查找元素\n4. 遍历输出\n\n要求使用C语言实现，并提供完整的测试用例。"
        },
        {
          id: 2,
          title: "栈和队列应用",
          description: "使用栈和队列解决实际问题",
          deadline: "2024-03-22 23:59:59",
          totalStudents: 45,
          submissionCount: 42,
          pendingCount: 2,
          content: "使用栈实现表达式求值，使用队列实现银行排队系统模拟。\n\n具体要求：\n1. 支持+、-、*、/、()运算\n2. 队列模拟需包含顾客到达、服务完成事件\n3. 提交源代码和运行截图"
        },
        {
          id: 3,
          title: "树结构遍历",
          description: "实现二叉树的前序、中序、后序遍历",
          deadline: "2024-03-29 23:59:59",
          totalStudents: 45,
          submissionCount: 25,
          pendingCount: 12,
          content: "构建二叉树并实现三种遍历方式：\n\n1. 前序遍历（递归和非递归）\n2. 中序遍历（递归和非递归）\n3. 后序遍历（递归和非递归）\n4. 层次遍历\n\n要求：\n- 支持手动输入构建树\n- 输出遍历结果\n- 代码注释清晰"
        },
      ];

      that.datalistAssignments.parse(mockAssignments);
    },
    listAssignments_destroy() {
      const that = this;
      this.datalistAssignments.removeAll();
      AwaitRedrawDHX().then(() => {
        that.listAssignments && (that.listAssignments.destroy(), that.listAssignments = null);
      });
    },

    // 5 - 作业详情视图
    assignmentDetailView_init() {
      const detailCell = this.layoutTeacherCourses.getCell("assignmentDetailPanel");
      detailCell.attachHTML(`
        <div id="assignmentDetailContent" style="padding: 20px; height: 100%; overflow-y: auto;">
          <div style="text-align: center; padding: 50px; color: #666;">
            <span class="mdi mdi-book-open-outline" style="font-size: 48px; display: block; margin-bottom: 20px;"></span>
            <p>请从左侧选择课程和作业查看详情</p>
          </div>
        </div>
      `);
    },
    assignmentDetailView_showEmpty(message) {
      document.getElementById("assignmentDetailContent").innerHTML = `
        <div style="text-align: center; padding: 50px; color: #666;">
          <span class="mdi mdi-book-open-outline" style="font-size: 48px; display: block; margin-bottom: 20px;"></span>
          <p>${message}</p>
        </div>
      `;
    },
    assignmentDetailView_load(assignmentId) {
      const that = this;
      
      // 从数据中找到对应的作业
      const assignment = this.datalistAssignments.getItem(assignmentId);
      if (!assignment) {
        this.assignmentDetailView_showEmpty("作业不存在");
        return;
      }

      const deadlineText = dayjs(assignment.deadline).format("YYYY年MM月DD日 HH:mm");
      const submissionRate = assignment.totalStudents > 0 ? 
        Math.round((assignment.submissionCount / assignment.totalStudents) * 100) : 0;

      document.getElementById("assignmentDetailContent").innerHTML = `
        <div style="padding: 20px;">
          <!-- 作业标题和操作按钮 -->
          <div style="display: flex; justify-content: space-between; align-items: center; margin-bottom: 20px; padding-bottom: 15px; border-bottom: 2px solid #e0e0e0;">
            <div>
              <h2 style="margin: 0 0 10px 0; color: #1976d2;">${assignment.title}</h2>
              <p style="margin: 0; color: #666; font-size: 14px;">${assignment.description || ""}</p>
            </div>
            <div style="display: flex; gap: 10px;">
              <button onclick="window.editAssignment(${assignment.id})" 
                      class="dhx_button dhx_button--color_secondary dhx_button--size_medium">
                <span class="mdi mdi-pencil"></span> 编辑
              </button>
              <button onclick="window.openAssignmentGrading(${assignment.id})" 
                      class="dhx_button dhx_button--color_primary dhx_button--size_medium">
                <span class="mdi mdi-grading"></span> 批改管理
              </button>
            </div>
          </div>

          <!-- 作业统计信息 -->
          <div style="display: grid; grid-template-columns: repeat(4, 1fr); gap: 15px; margin-bottom: 25px;">
            <div style="background: #f8f9fa; padding: 15px; border-radius: 8px; text-align: center;">
              <div style="font-size: 24px; font-weight: bold; color: #2196f3;">${assignment.totalStudents}</div>
              <div style="color: #666; font-size: 14px;">总学生数</div>
            </div>
            <div style="background: #f8f9fa; padding: 15px; border-radius: 8px; text-align: center;">
              <div style="font-size: 24px; font-weight: bold; color: #4caf50;">${assignment.submissionCount}</div>
              <div style="color: #666; font-size: 14px;">已提交</div>
            </div>
            <div style="background: #f8f9fa; padding: 15px; border-radius: 8px; text-align: center;">
              <div style="font-size: 24px; font-weight: bold; color: #ff9800;">${assignment.pendingCount || 0}</div>
              <div style="color: #666; font-size: 14px;">待批改</div>
            </div>
            <div style="background: #f8f9fa; padding: 15px; border-radius: 8px; text-align: center;">
              <div style="font-size: 24px; font-weight: bold; color: ${submissionRate >= 80 ? '#4caf50' : submissionRate >= 50 ? '#ff9800' : '#f44336'};">${submissionRate}%</div>
              <div style="color: #666; font-size: 14px;">提交率</div>
            </div>
          </div>

          <!-- 截止时间 -->
          <div style="background: #fff3cd; border: 1px solid #ffeaa7; padding: 15px; border-radius: 8px; margin-bottom: 25px;">
            <div style="display: flex; align-items: center;">
              <span class="mdi mdi-calendar-clock" style="font-size: 20px; color: #856404; margin-right: 10px;"></span>
              <div>
                <strong style="color: #856404;">截止时间：</strong>
                <span style="color: #856404;">${deadlineText}</span>
              </div>
            </div>
          </div>

          <!-- 作业内容 -->
          <div style="background: white; border: 1px solid #e0e0e0; border-radius: 8px; padding: 20px;">
            <h3 style="margin: 0 0 15px 0; color: #333; border-bottom: 1px solid #e0e0e0; padding-bottom: 10px;">
              <span class="mdi mdi-file-document-outline" style="margin-right: 8px;"></span>
              作业要求
            </h3>
            <div style="line-height: 1.6; color: #444; white-space: pre-wrap;">${assignment.content || "暂无具体要求"}</div>
          </div>
        </div>
      `;
    },
    assignmentDetailView_destroy() {
      // 清理详情视图
    },

    // 6 - 添加课程窗口
    openAddCourse() {
      this.windowAddCourse_create();
    },
    windowAddCourse_create() {
      const that = this;
      this.windowAddCourse = new WindowDHX({
        width: 600,
        height: 500,
        title: "添加课程",
        modal: true,
        resizable: true,
        movable: true,
        html: `
          <div id="addCourseContainer" style="width: 100%; height: 100%; padding: 20px;">
            <form id="addCourseForm">
              <div style="margin-bottom: 20px;">
                <label style="display: block; margin-bottom: 5px; font-weight: bold;">课程名称 *</label>
                <input type="text" id="courseName" required style="width: 100%; padding: 8px; border: 1px solid #ddd; border-radius: 4px;">
              </div>
              <div style="margin-bottom: 20px;">
                <label style="display: block; margin-bottom: 5px; font-weight: bold;">课程描述</label>
                <textarea id="courseDescription" style="width: 100%; height: 80px; padding: 8px; border: 1px solid #ddd; border-radius: 4px; resize: vertical;"></textarea>
              </div>
              <div style="margin-bottom: 20px;">
                <label style="display: block; margin-bottom: 5px; font-weight: bold;">开始日期 *</label>
                <input type="date" id="startDate" required style="width: 100%; padding: 8px; border: 1px solid #ddd; border-radius: 4px;">
              </div>
              <div style="margin-bottom: 20px;">
                <label style="display: block; margin-bottom: 5px; font-weight: bold;">结束日期 *</label>
                <input type="date" id="endDate" required style="width: 100%; padding: 8px; border: 1px solid #ddd; border-radius: 4px;">
              </div>
              <div style="margin-bottom: 20px;">
                <label style="display: block; margin-bottom: 5px; font-weight: bold;">助教</label>
                <select id="assistants" multiple style="width: 100%; padding: 8px; border: 1px solid #ddd; border-radius: 4px;">
                  <!-- 助教选项将通过AJAX加载 -->
                </select>
              </div>
            </form>
          </div>
        `,
        buttons: [
          {
            id: "save",
            value: "保存",
            css: "dhx_button--color_primary",
          },
          {
            id: "cancel",
            value: "取消",
            css: "dhx_button--color_secondary",
          }
        ]
      });
      
      this.windowAddCourse.events.on("click", id => {
        if (id === "save") {
          that.saveCourse();
        } else if (id === "cancel") {
          that.windowAddCourse.close();
        }
      });
      
      this.loadAssistants();
    },
    loadAssistants() {
      const that = this;
      const title = "加载助教列表";
      AjaxDHX.get("/teacher/assistants/dataset").then(res => {
        switch (res.type) {
          case "success":
            const assistants = res.data.assistants;
            const select = document.getElementById("assistants");
            select.innerHTML = assistants.map(assistant => 
              `<option value="${assistant.id}">${assistant.name}</option>`
            ).join("");
            break;
          case "warning":
            Helpers.messageX(res.msg, title);
            break;
          case "error":
            Helpers.alertX(res.msg, title);
            break;
        }
      }).catch(err => {
        Helpers.alertX("发生意外错误！(" + err + ")", title);
      });
    },
    saveCourse() {
      const that = this;
      const title = "保存课程";
      const courseName = document.getElementById("courseName").value;
      const courseDescription = document.getElementById("courseDescription").value;
      const startDate = document.getElementById("startDate").value;
      const endDate = document.getElementById("endDate").value;
      const assistants = Array.from(document.getElementById("assistants").selectedOptions).map(option => option.value);
      
      if (!courseName.trim()) {
        Helpers.alertX("请输入课程名称！", title);
        return;
      }
      
      if (!startDate || !endDate) {
        Helpers.alertX("请选择开始和结束日期！", title);
        return;
      }
      
      if (new Date(startDate) >= new Date(endDate)) {
        Helpers.alertX("结束日期必须晚于开始日期！", title);
        return;
      }
      
      AjaxDHX.post("/teacher/courses/create", {
        courseName: courseName,
        courseDescription: courseDescription,
        startDate: startDate,
        endDate: endDate,
        assistants: assistants,
        _token: Helpers.getCSRF(),
      }).then(res => {
        switch (res.type) {
          case "success":
            Helpers.messageX(res.msg, title);
            that.windowAddCourse.close();
            that.listCourses_reload();
            break;
          case "warning":
            Helpers.messageX(res.msg, title);
            break;
          case "error":
            Helpers.alertX(res.msg, title);
            break;
        }
      }).catch(err => {
        Helpers.alertX("发生意外错误！(" + err + ")", title);
      });
    },

    // 4
    openCourseDetail(courseId = null) {
      if (!courseId) {
        const selectedIds = this.getSelectedIds_listCourses();
        if (selectedIds.length === 0) {
          Helpers.alertX("请先选择一门课程！", "选择课程");
          return;
        }
        courseId = selectedIds[0];
      }
      
      this.windowCourseDetail_create(courseId);
    },
    windowCourseDetail_create(courseId) {
      const that = this;
      this.windowCourseDetail = new WindowDHX({
        width: 1200,
        height: 800,
        title: "课程作业管理",
        modal: true,
        resizable: true,
        movable: true,
        html: `
          <div id="courseDetailContainer" style="width: 100%; height: 100%;">
            <div id="courseInfo" style="padding: 20px; border-bottom: 1px solid #eee; background: #f8f9fa;">
              <div style="display: flex; justify-content: space-between; align-items: center;">
                <div>
                  <h2 id="courseName" style="margin: 0 0 10px 0; color: #1976d2;"></h2>
                  <p id="courseDescription" style="margin: 0; color: #666;"></p>
                </div>
                <button id="addAssignmentBtn" class="dhx_button dhx_button--color_primary" style="margin-left: 20px;">
                  <span class="mdi mdi-plus"></span> 发布作业
                </button>
              </div>
            </div>
            <div id="assignmentsContainer" style="height: calc(100% - 120px); overflow-y: auto;">
              <!-- 作业列表将在这里动态加载 -->
            </div>
          </div>
        `,
        buttons: [
          {
            id: "close",
            value: "关闭",
            css: "dhx_button--color_primary",
          }
        ]
      });
      
      this.windowCourseDetail.events.on("click", id => {
        if (id === "close") {
          that.windowCourseDetail.close();
        }
      });
      
      // 绑定发布作业按钮事件
      document.getElementById("addAssignmentBtn").onclick = () => {
        that.openAddAssignment(courseId);
      };
      
      this.loadCourseDetail(courseId);
    },
    loadCourseDetail(courseId) {
      const that = this;
      const title = "加载课程详情";
      AjaxDHX.get("/teacher/courses/detail", { courseId: courseId }).then(res => {
        switch (res.type) {
          case "success":
            const courseData = res.data.course;
            const assignments = res.data.assignments;
            
            // 更新课程信息
            document.getElementById("courseName").textContent = courseData.courseName;
            document.getElementById("courseDescription").textContent = courseData.description || "暂无课程描述";
            
            // 渲染作业列表
            that.renderAssignmentsList(assignments);
            break;
          case "warning":
            Helpers.messageX(res.msg, title);
            break;
          case "error":
            Helpers.alertX(res.msg, title);
            break;
        }
      }).catch(err => {
        Helpers.alertX("发生意外错误！(" + err + ")", title);
      });
    },
    renderAssignmentsList(assignments) {
      const container = document.getElementById("assignmentsContainer");
      if (!assignments || assignments.length === 0) {
        container.innerHTML = `
          <div style="text-align: center; padding: 50px; color: #666;">
            <span class="mdi mdi-book-open-outline" style="font-size: 48px; display: block; margin-bottom: 20px;"></span>
            <p>暂无作业</p>
          </div>
        `;
        return;
      }
      
      const assignmentsHtml = assignments.map(assignment => {
        const deadlineText = dayjs(assignment.deadline).format("YYYY-MM-DD HH:mm");
        const submissionCount = assignment.submissionCount || 0;
        const totalStudents = assignment.totalStudents || 0;
        
        return `
          <div class="assignment-item" style="padding: 20px; border-bottom: 1px solid #eee;">
            <div style="display: flex; justify-content: space-between; align-items: center; margin-bottom: 10px;">
              <h4 style="margin: 0; color: #1976d2;">${assignment.title}</h4>
              <div>
                <button onclick="window.openAssignmentGrading(${assignment.id})" 
                        style="background: #4caf50; color: white; border: none; padding: 5px 10px; border-radius: 3px; margin-right: 5px; cursor: pointer;">
                  <span class="mdi mdi-grading"></span> 批改
                </button>
                <button onclick="window.editAssignment(${assignment.id})" 
                        style="background: #2196f3; color: white; border: none; padding: 5px 10px; border-radius: 3px; margin-right: 5px; cursor: pointer;">
                  <span class="mdi mdi-pencil"></span> 编辑
                </button>
                <button onclick="window.deleteAssignment(${assignment.id})" 
                        style="background: #f44336; color: white; border: none; padding: 5px 10px; border-radius: 3px; cursor: pointer;">
                  <span class="mdi mdi-delete"></span> 删除
                </button>
              </div>
            </div>
            <div style="color: #666; font-size: 14px; margin-bottom: 10px;">
              <p style="margin: 0 0 5px 0;">${assignment.description || "暂无描述"}</p>
              <div style="display: flex; justify-content: space-between;">
                <span>
                  <span class="mdi mdi-calendar-clock" style="margin-right: 5px;"></span>
                  <span>截止时间: ${deadlineText}</span>
                </span>
                <span style="color: #4caf50;">
                  <span class="mdi mdi-account-group" style="margin-right: 5px;"></span>
                  <span>提交情况: ${submissionCount}/${totalStudents}</span>
                </span>
              </div>
            </div>
          </div>
        `;
      }).join("");
      
      container.innerHTML = assignmentsHtml;
    },

    // 5
    openAddAssignment(courseId) {
      this.windowAddAssignment_create(courseId);
    },
    windowAddAssignment_create(courseId) {
      const that = this;
      this.windowAddAssignment = new WindowDHX({
        width: 700,
        height: 600,
        title: "发布作业",
        modal: true,
        resizable: true,
        movable: true,
        html: `
          <div id="addAssignmentContainer" style="width: 100%; height: 100%; padding: 20px;">
            <form id="addAssignmentForm">
              <div style="margin-bottom: 20px;">
                <label style="display: block; margin-bottom: 5px; font-weight: bold;">作业标题 *</label>
                <input type="text" id="assignmentTitle" required style="width: 100%; padding: 8px; border: 1px solid #ddd; border-radius: 4px;">
              </div>
              <div style="margin-bottom: 20px;">
                <label style="display: block; margin-bottom: 5px; font-weight: bold;">作业描述</label>
                <textarea id="assignmentDescription" style="width: 100%; height: 60px; padding: 8px; border: 1px solid #ddd; border-radius: 4px; resize: vertical;"></textarea>
              </div>
              <div style="margin-bottom: 20px;">
                <label style="display: block; margin-bottom: 5px; font-weight: bold;">作业内容 *</label>
                <textarea id="assignmentContent" required style="width: 100%; height: 150px; padding: 8px; border: 1px solid #ddd; border-radius: 4px; resize: vertical;"></textarea>
              </div>
              <div style="margin-bottom: 20px;">
                <label style="display: block; margin-bottom: 5px; font-weight: bold;">截止时间 *</label>
                <input type="datetime-local" id="assignmentDeadline" required style="width: 100%; padding: 8px; border: 1px solid #ddd; border-radius: 4px;">
              </div>
              <div style="margin-bottom: 20px;">
                <label style="display: block; margin-bottom: 5px; font-weight: bold;">附件</label>
                <input type="file" id="assignmentFiles" multiple style="width: 100%; padding: 8px; border: 1px solid #ddd; border-radius: 4px;">
              </div>
              <div style="margin-bottom: 20px;">
                <label style="display: block; margin-bottom: 5px; font-weight: bold;">总分</label>
                <input type="number" id="assignmentTotalScore" value="100" min="1" max="1000" style="width: 100%; padding: 8px; border: 1px solid #ddd; border-radius: 4px;">
              </div>
            </form>
          </div>
        `,
        buttons: [
          {
            id: "save",
            value: "发布",
            css: "dhx_button--color_primary",
          },
          {
            id: "cancel",
            value: "取消",
            css: "dhx_button--color_secondary",
          }
        ]
      });
      
      this.windowAddAssignment.events.on("click", id => {
        if (id === "save") {
          that.saveAssignment(courseId);
        } else if (id === "cancel") {
          that.windowAddAssignment.close();
        }
      });
    },
    saveAssignment(courseId) {
      const that = this;
      const title = "发布作业";
      const assignmentTitle = document.getElementById("assignmentTitle").value;
      const assignmentDescription = document.getElementById("assignmentDescription").value;
      const assignmentContent = document.getElementById("assignmentContent").value;
      const assignmentDeadline = document.getElementById("assignmentDeadline").value;
      const assignmentTotalScore = document.getElementById("assignmentTotalScore").value;
      const files = document.getElementById("assignmentFiles").files;
      
      if (!assignmentTitle.trim()) {
        Helpers.alertX("请输入作业标题！", title);
        return;
      }
      
      if (!assignmentContent.trim()) {
        Helpers.alertX("请输入作业内容！", title);
        return;
      }
      
      if (!assignmentDeadline) {
        Helpers.alertX("请选择截止时间！", title);
        return;
      }
      
      const formData = new FormData();
      formData.append("courseId", courseId);
      formData.append("title", assignmentTitle);
      formData.append("description", assignmentDescription);
      formData.append("content", assignmentContent);
      formData.append("deadline", assignmentDeadline);
      formData.append("totalScore", assignmentTotalScore);
      formData.append("_token", Helpers.getCSRF());
      
      for (let i = 0; i < files.length; i++) {
        formData.append("files[]", files[i]);
      }
      
      AjaxDHX.post("/teacher/assignments/create", formData).then(res => {
        switch (res.type) {
          case "success":
            Helpers.messageX(res.msg, title);
            that.windowAddAssignment.close();
            that.loadCourseDetail(courseId);
            break;
          case "warning":
            Helpers.messageX(res.msg, title);
            break;
          case "error":
            Helpers.alertX(res.msg, title);
            break;
        }
      }).catch(err => {
        Helpers.alertX("发生意外错误！(" + err + ")", title);
      });
    },

    // 6
    // 在文件末尾添加全局方法
window.selectSubmissionForGrading = function(submissionId, studentName) {
  if (window.layoutTeacherCoursesInstance) {
    window.layoutTeacherCoursesInstance.selectSubmissionForGrading(submissionId, studentName);
  }
};

window.applyRecommendationScore = function(score, comment) {
  if (window.layoutTeacherCoursesInstance) {
    window.layoutTeacherCoursesInstance.applyRecommendationScore(score, comment);
  }
};

window.applyRecommendation = function() {
  if (window.layoutTeacherCoursesInstance) {
    window.layoutTeacherCoursesInstance.applyRecommendation();
  }
};

window.submitGrading = function() {
  if (window.layoutTeacherCoursesInstance) {
    window.layoutTeacherCoursesInstance.submitGrading();
  }
};

window.clearGradingForm = function() {
  if (window.layoutTeacherCoursesInstance) {
    window.layoutTeacherCoursesInstance.clearGradingForm();
  }
};
// 在文件末尾添加全局方法
window.selectSubmissionForGrading = function(submissionId, studentName) {
  if (window.layoutTeacherCoursesInstance) {
    window.layoutTeacherCoursesInstance.selectSubmissionForGrading(submissionId, studentName);
  }
};

window.applyRecommendationScore = function(score, comment) {
  if (window.layoutTeacherCoursesInstance) {
    window.layoutTeacherCoursesInstance.applyRecommendationScore(score, comment);
  }
};

window.applyRecommendation = function() {
  if (window.layoutTeacherCoursesInstance) {
    window.layoutTeacherCoursesInstance.applyRecommendation();
  }
};

window.submitGrading = function() {
  if (window.layoutTeacherCoursesInstance) {
    window.layoutTeacherCoursesInstance.submitGrading();
  }
};

window.clearGradingForm = function() {
  if (window.layoutTeacherCoursesInstance) {
    window.layoutTeacherCoursesInstance.clearGradingForm();
  }
};