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
} from "dhx-suite-package";
import dayjs from "dayjs";
import relativeTime from "dayjs/plugin/relativeTime";
import "dayjs/locale/zh-cn";
dayjs.locale("zh-cn");
dayjs.extend(relativeTime);
import { GStack, Helpers } from "../kinghelpers";

function LayoutStudentCourses() {
  const o = {
    options: {
      _initted: false,
      userRole: "student",
    },
    // 0
    layoutStudentCourses: null,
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
    windowAssignmentSubmission: null,

    frame() {
      return this.layoutStudentCourses;
    },
    framename() {
      return "layoutStudentCourses";
    },
    initted() {
      return this.options._initted;
    },

    init(args = {}) {
      this.options = {
        ...this.options,
        ...args,
      };
      this.layoutStudentCourses_init();
      this.options._initted = true;
      return this.frame();
    },
    reload() {
      this.layoutStudentCourses_reload();
    },
    destroy() {
      this.layoutStudentCourses_destroy();
      this.options._initted = false;
    },

    // 0
    layoutStudentCourses_init() {
      this.layoutStudentCourses_create();
      this.layoutStudentCourses_event();

      // 初始化课程面板
      this.layoutStudentCourses.getCell("toolbarCourses").attach(this.toolbarCourses_init());
      this.layoutStudentCourses.getCell("listCourses").attach(this.listCourses_init());
      
      // 初始化作业面板
      this.layoutStudentCourses.getCell("toolbarAssignments").attach(this.toolbarAssignments_init());
      this.layoutStudentCourses.getCell("listAssignments").attach(this.listAssignments_init());
      
      // 初始化作业详情面板
      this.assignmentDetailView_init();

      return this.layoutStudentCourses;
    },
    layoutStudentCourses_create() {
      this.layoutStudentCourses = new LayoutDHX(null, {
        type: "line",
        cols: [
          {
            id: "coursesPanel",
            header: "我的课程",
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
            header: "作业详情与提交",
            resizable: true,
          },
        ],
      });
      return this.layoutStudentCourses;
    },
    layoutStudentCourses_event() { },
    layoutStudentCourses_reload() {
      this.toolbarCourses_reload();
      this.listCourses_reload();
      this.toolbarAssignments_reload();
      if (this.currentCourseId) {
        this.listAssignments_reload(this.currentCourseId);
      }
    },
    layoutStudentCourses_destroy() {
      const that = this;
      this.toolbarCourses_destroy();
      this.listCourses_destroy();
      this.toolbarAssignments_destroy();
      this.listAssignments_destroy();
      this.assignmentDetailView_destroy();
      AwaitRedrawDHX().then(() => {
        that.layoutStudentCourses && (that.layoutStudentCourses.destructor(), that.layoutStudentCourses = null);
      });
    },

    // 1 - 课程工具栏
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
          case "refresh":
            that.listCourses_reload();
            break;
        }
      });
    },
    toolbarCourses_reload() {
      const mydata = [
        {
          id: "refresh",
          icon: "mdi mdi-refresh",
          tooltip: "刷新课程列表",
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

    // 2 - 课程列表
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
                <span class="mdi mdi-circle" style="color: ${statusColor}; font-size: 12px;"> ${statusText}</span>
              </div>
              <div style="display: flex; justify-content: space-between; align-items: center; color: #666; font-size: 14px; margin-bottom: 10px;">
                <div>
                  <span class="mdi mdi-account" style="margin-right: 5px;"></span>
                  <span>${item.teacherName}</span>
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
                  <span>已完成: ${item.completedAssignments || 0}</span>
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
      const title = "获取学生课程列表";
      
      // 模拟数据
      const mockCourses = [
        {
          id: 1,
          courseName: "数据结构与算法",
          teacherName: "张教授",
          startDate: "2024-01-15",
          endDate: "2024-06-15",
          status: "active",
          assignmentCount: 8,
          completedAssignments: 5
        },
        {
          id: 2,
          courseName: "软件工程",
          teacherName: "李教授",
          startDate: "2024-02-01",
          endDate: "2024-07-01",
          status: "active",
          assignmentCount: 6,
          completedAssignments: 4
        },
        {
          id: 3,
          courseName: "数据库原理",
          teacherName: "王教授",
          startDate: "2023-09-01",
          endDate: "2024-01-15",
          status: "ended",
          assignmentCount: 10,
          completedAssignments: 10
        }
      ];
      
      that.datalistCourses.parse(mockCourses);
      Helpers.messageX("已加载学生课程列表（演示数据）", title);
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
          const statusColor = that.getAssignmentStatusColor(item.status);
          const statusText = that.getAssignmentStatusText(item.status);
          const isOverdue = dayjs().isAfter(dayjs(item.deadline)) && 
                           item.status !== "submitted" && 
                           item.status !== "graded";
          
          return `
            <div style="padding: 10px; border-bottom: 1px solid #eee; ${isOverdue ? 'background-color: #ffebee;' : ''}">
              <div style="margin-bottom: 5px;">
                <h4 style="margin: 0; color: #1976d2; font-size: 14px;">${item.title}</h4>
              </div>
              <div style="display: flex; justify-content: space-between; align-items: center; color: #666; font-size: 12px;">
                <span>
                  <span class="mdi mdi-calendar-clock" style="margin-right: 3px;"></span>
                  ${deadlineText}
                </span>
                <span class="mdi mdi-circle" style="color: ${statusColor}; font-size: 10px;"> ${statusText}</span>
              </div>
              ${item.score !== null ? `
                <div style="margin-top: 5px; color: #4caf50; font-size: 11px; font-weight: bold;">
                  <span class="mdi mdi-star" style="margin-right: 3px;"></span>
                  得分: ${item.score}
                </div>
              ` : ''}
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
          status: "graded",
          score: 85,
          content: "请实现以下线性表操作：\n1. 插入元素\n2. 删除元素\n3. 查找元素\n4. 遍历输出\n\n要求使用C语言实现，并提供完整的测试用例。",
          teacherComment: "完成得很好，代码结构清晰，测试用例全面。"
        },
        {
          id: 2,
          title: "栈和队列应用",
          description: "使用栈和队列解决实际问题",
          deadline: "2024-03-22 23:59:59",
          status: "submitted",
          score: null,
          content: "使用栈实现表达式求值，使用队列实现银行排队系统模拟。\n\n具体要求：\n1. 支持+、-、*、/、()运算\n2. 队列模拟需包含顾客到达、服务完成事件\n3. 提交源代码和运行截图"
        },
        {
          id: 3,
          title: "树结构遍历",
          description: "实现二叉树的前序、中序、后序遍历",
          deadline: "2024-03-29 23:59:59",
          status: "not_submitted",
          score: null,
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

    // 5 - 作业详情视图（提交作业区域）
    assignmentDetailView_init() {
      const detailCell = this.layoutStudentCourses.getCell("assignmentDetailPanel");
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
      const statusColor = this.getAssignmentStatusColor(assignment.status);
      const statusText = this.getAssignmentStatusText(assignment.status);
      const isOverdue = dayjs().isAfter(dayjs(assignment.deadline)) && 
                       assignment.status !== "submitted" && 
                       assignment.status !== "graded";

      document.getElementById("assignmentDetailContent").innerHTML = `
        <div style="padding: 20px;">
          <!-- 作业标题和状态 -->
          <div style="display: flex; justify-content: space-between; align-items: center; margin-bottom: 20px; padding-bottom: 15px; border-bottom: 2px solid #e0e0e0;">
            <div>
              <h2 style="margin: 0 0 10px 0; color: #1976d2;">${assignment.title}</h2>
              <p style="margin: 0; color: #666; font-size: 14px;">${assignment.description || ""}</p>
            </div>
            <div style="display: flex; align-items: center; gap: 15px;">
              <span class="mdi mdi-circle" style="color: ${statusColor}; font-size: 14px;"> ${statusText}</span>
              ${assignment.status === "not_submitted" ? `
                <button onclick="window.openAssignmentSubmission(${assignment.id})" 
                        class="dhx_button dhx_button--color_primary dhx_button--size_medium">
                  <span class="mdi mdi-send"></span> 提交作业
                </button>
              ` : ''}
            </div>
          </div>

          <!-- 截止时间提醒 -->
          <div style="background: ${isOverdue ? '#ffebee' : '#fff3cd'}; border: 1px solid ${isOverdue ? '#ffcdd2' : '#ffeaa7'}; padding: 15px; border-radius: 8px; margin-bottom: 25px;">
            <div style="display: flex; align-items: center;">
              <span class="mdi mdi-calendar-clock" style="font-size: 20px; color: ${isOverdue ? '#d32f2f' : '#856404'}; margin-right: 10px;"></span>
              <div>
                <strong style="color: ${isOverdue ? '#d32f2f' : '#856404'};">截止时间：</strong>
                <span style="color: ${isOverdue ? '#d32f2f' : '#856404'};">${deadlineText}</span>
                ${isOverdue ? '<span style="color: #d32f2f; margin-left: 10px;">（已过期）</span>' : ''}
              </div>
            </div>
          </div>

          <!-- 作业内容 -->
          <div style="background: white; border: 1px solid #e0e0e0; border-radius: 8px; padding: 20px; margin-bottom: 25px;">
            <h3 style="margin: 0 0 15px 0; color: #333; border-bottom: 1px solid #e0e0e0; padding-bottom: 10px;">
              <span class="mdi mdi-file-document-outline" style="margin-right: 8px;"></span>
              作业要求
            </h3>
            <div style="line-height: 1.6; color: #444; white-space: pre-wrap;">${assignment.content || "暂无具体要求"}</div>
          </div>

          <!-- 提交状态和反馈 -->
          ${assignment.status !== "not_submitted" ? `
            <div style="background: white; border: 1px solid #e0e0e0; border-radius: 8px; padding: 20px;">
              <h3 style="margin: 0 0 15px 0; color: #333; border-bottom: 1px solid #e0e0e0; padding-bottom: 10px;">
                <span class="mdi mdi-information" style="margin-right: 8px;"></span>
                提交状态
              </h3>
              
              ${assignment.status === "submitted" ? `
                <div style="background: #e3f2fd; border: 1px solid #bbdefb; padding: 15px; border-radius: 5px; margin-bottom: 15px;">
                  <div style="display: flex; align-items: center; color: #1976d2;">
                    <span class="mdi mdi-check-circle" style="font-size: 20px; margin-right: 10px;"></span>
                    <div>
                      <strong>作业已提交</strong>
                      <p style="margin: 5px 0 0 0; font-size: 14px;">等待教师批改中...</p>
                    </div>
                  </div>
                </div>
              ` : ''}
              
              ${assignment.status === "graded" ? `
                <div style="background: #e8f5e8; border: 1px solid #c8e6c9; padding: 15px; border-radius: 5px; margin-bottom: 15px;">
                  <div style="display: flex; align-items: center; color: #2e7d32;">
                    <span class="mdi mdi-star" style="font-size: 20px; margin-right: 10px;"></span>
                    <div>
                      <strong>作业已批改</strong>
                      <p style="margin: 5px 0 0 0; font-size: 14px;">得分: <span style="font-weight: bold; font-size: 16px;">${assignment.score}</span></p>
                    </div>
                  </div>
                </div>
                
                ${assignment.teacherComment ? `
                  <div style="margin-top: 15px;">
                    <h4 style="margin: 0 0 10px 0; color: #333;">教师评语</h4>
                    <div style="background: #f8f9fa; border: 1px solid #e9ecef; padding: 15px; border-radius: 5px; line-height: 1.5;">
                      ${assignment.teacherComment}
                    </div>
                  </div>
                ` : ''}
              ` : ''}
              
              <div style="margin-top: 15px;">
                <button onclick="window.openAssignmentSubmission(${assignment.id})" 
                        class="dhx_button dhx_button--color_secondary dhx_button--size_medium">
                  <span class="mdi mdi-eye"></span> 查看提交内容
                </button>
              </div>
            </div>
          ` : ''}
        </div>
      `;
    },
    assignmentDetailView_destroy() {
      // 清理详情视图
    },

    // 6 - 提交作业窗口
    openAssignmentSubmission(assignmentId) {
      this.windowAssignmentSubmission_create(assignmentId);
    },
    windowAssignmentSubmission_create(assignmentId) {
      const that = this;
      this.windowAssignmentSubmission = new WindowDHX({
        width: 800,
        height: 600,
        title: "提交作业",
        modal: true,
        resizable: true,
        movable: true,
        html: `
          <div id="submissionContainer" style="width: 100%; height: 100%; padding: 20px;">
            <div id="assignmentInfo" style="margin-bottom: 20px; padding: 15px; background: #f8f9fa; border-radius: 8px;">
              <h3 id="submissionAssignmentTitle" style="margin: 0 0 10px 0; color: #1976d2;"></h3>
              <p id="submissionAssignmentDescription" style="margin: 0; color: #666;"></p>
            </div>
            
            <form id="assignmentSubmissionForm">
              <div style="margin-bottom: 20px;">
                <label style="display: block; margin-bottom: 5px; font-weight: bold;">作业答案 *</label>
                <textarea id="assignmentAnswer" placeholder="请输入您的答案..." 
                         style="width: 100%; height: 200px; padding: 12px; border: 1px solid #ddd; border-radius: 4px; resize: vertical;"></textarea>
              </div>
              
              <div style="margin-bottom: 20px;">
                <label style="display: block; margin-bottom: 5px; font-weight: bold;">附件上传</label>
                <div style="border: 2px dashed #ddd; padding: 20px; text-align: center; border-radius: 4px;">
                  <input type="file" id="assignmentFiles" multiple 
                         style="width: 100%; padding: 10px;">
                  <p style="margin: 10px 0 0 0; color: #666; font-size: 14px;">
                    支持多个文件上传，单个文件不超过50MB
                  </p>
                </div>
                <div id="fileList" style="margin-top: 10px;"></div>
              </div>
              
              <div style="margin-bottom: 20px;">
                <label style="display: block; margin-bottom: 5px; font-weight: bold;">备注</label>
                <textarea id="assignmentNote" placeholder="如有特殊说明请在此填写..." 
                         style="width: 100%; height: 60px; padding: 8px; border: 1px solid #ddd; border-radius: 4px; resize: vertical;"></textarea>
              </div>
            </form>
          </div>
        `,
        buttons: [
          {
            id: "submit",
            value: "提交作业",
            css: "dhx_button--color_primary",
          },
          {
            id: "saveDraft",
            value: "保存草稿",
            css: "dhx_button--color_secondary",
          },
          {
            id: "cancel",
            value: "取消",
            css: "dhx_button--color_secondary",
          }
        ]
      });
      
      this.windowAssignmentSubmission.events.on("click", id => {
        if (id === "submit") {
          that.submitAssignment(assignmentId);
        } else if (id === "saveDraft") {
          that.saveDraft(assignmentId);
        } else if (id === "cancel") {
          that.windowAssignmentSubmission.close();
        }
      });
      
      this.loadAssignmentForSubmission(assignmentId);
    },
    loadAssignmentForSubmission(assignmentId) {
      const that = this;
      const assignment = this.datalistAssignments.getItem(assignmentId);
      
      if (assignment) {
        document.getElementById("submissionAssignmentTitle").textContent = assignment.title;
        document.getElementById("submissionAssignmentDescription").textContent = assignment.description || "暂无描述";
        
        // 如果是已提交的作业，加载已提交的内容
        if (assignment.status !== "not_submitted") {
          // 这里可以加载已提交的答案和文件
          document.getElementById("assignmentAnswer").value = "这是您之前提交的答案内容...";
        }
      }
    },
    submitAssignment(assignmentId) {
      const that = this;
      const title = "提交作业";
      const textAnswer = document.getElementById("assignmentAnswer").value;
      const note = document.getElementById("assignmentNote").value;
      const files = document.getElementById("assignmentFiles").files;

      if (!textAnswer.trim() && files.length === 0) {
        Helpers.alertX("请输入答案或上传文件！", title);
        return;
      }

      const formData = new FormData();
      formData.append("assignmentId", assignmentId);
      formData.append("textAnswer", textAnswer);
      formData.append("note", note);
      formData.append("_token", Helpers.getCSRF());

      for (let i = 0; i < files.length; i++) {
        formData.append("files[]", files[i]);
      }

      AjaxDHX.post("/student/assignments/submit", formData).then(res => {
        switch (res.type) {
          case "success":
            Helpers.messageX(res.msg, title);
            that.windowAssignmentSubmission.close();
            // 刷新作业列表和详情
            if (that.currentCourseId) {
              that.listAssignments_reload(that.currentCourseId);
            }
            if (that.currentAssignmentId) {
              that.assignmentDetailView_load(that.currentAssignmentId);
            }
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
    saveDraft(assignmentId) {
      const that = this;
      const title = "保存草稿";
      const textAnswer = document.getElementById("assignmentAnswer").value;
      const note = document.getElementById("assignmentNote").value;

      AjaxDHX.post("/student/assignments/save-draft", {
        assignmentId: assignmentId,
        textAnswer: textAnswer,
        note: note,
        _token: Helpers.getCSRF(),
      }).then(res => {
        switch (res.type) {
          case "success":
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
    },

    // 工具方法
    getAssignmentStatusColor(status) {
      switch (status) {
        case "not_submitted": return "#ff9800";
        case "submitted": return "#2196f3";
        case "graded": return "#4caf50";
        case "overdue": return "#f44336";
        default: return "#9e9e9e";
      }
    },
    getAssignmentStatusText(status) {
      switch (status) {
        case "not_submitted": return "未提交";
        case "submitted": return "已提交";
        case "graded": return "已批改";
        case "overdue": return "已逾期";
        default: return "未知";
      }
    },

    getSelectedIds_listCourses() {
      return Helpers.getSelectedIds_list(this.listCourses);
    },
  };
  return o;
}

export { LayoutStudentCourses };