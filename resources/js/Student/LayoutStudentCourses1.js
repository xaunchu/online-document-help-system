import {
  ajax as AjaxDHX,
  awaitRedraw as AwaitRedrawDHX,
  DataCollection,
  Layout as LayoutDHX,
  List as ListDHX,
  Toolbar as ToolbarDHX,
  TreeCollection,
  Window as WindowDHX,
} from "dhx-suite-package";
import dayjs from "dayjs";
import relativeTime from "dayjs/plugin/relativeTime";
import "dayjs/locale/zh-cn";
dayjs.locale("zh-cn");
dayjs.extend(relativeTime);
import { GStack, Helpers } from "../kinghelpers";
import { DemoMode } from "../config/DemoMode";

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
    listCourses: null,
    datalistCourses: new DataCollection(),
    // 3
    windowCourseDetail: null,
    // 4
    windowAssignmentDetail: null,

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
      console.log("LayoutStudentCourses init() called with args:", args);
      this.options = {
        ...this.options,
        ...args,
      };
      // this.layoutStudentCourses_init();
      // this.options._initted = true;
      // return this.frame();
      try {
        this.layoutStudentCourses_init();
        this.options._initted = true;
        console.log("LayoutStudentCourses initialized successfully");
        console.log("Frame object:", this.frame());
        return this.frame();
      } catch (error) {
        console.error("Error initializing LayoutStudentCourses:", error);
        return null;
      }
    },
    reload() {
      // this.layoutStudentCourses_reload();
      console.log("LayoutStudentCourses reload() called");
      console.log("layoutStudentCourses exists:", !!this.layoutStudentCourses);
      if (this.layoutStudentCourses) {
        this.layoutStudentCourses_reload();
      } else {
        console.error("layoutStudentCourses is null, reinitializing...");
        this.init();
      }
    },
    destroy() {
      this.layoutStudentCourses_destroy();
      this.options._initted = false;
    },

    // 0
    layoutStudentCourses_init() {
      this.layoutStudentCourses_create();
      this.layoutStudentCourses_event();

      this.layoutStudentCourses.getCell("toolbarCourses").attach(this.toolbarCourses_init());
      this.layoutStudentCourses.getCell("listCourses").attach(this.listCourses_init());

      return this.layoutStudentCourses;
    },
    layoutStudentCourses_create() {
      console.log("Creating LayoutStudentCourses layout...");
      this.layoutStudentCourses = new LayoutDHX(null, {
        type: "line",
        rows: [
          {
            id: "toolbarCourses",
            header: "我的课程",
            height: "content",
          },
          {
            id: "listCourses",
          },
        ],
      });
      console.log("Layout created:", !!this.layoutStudentCourses);
      return this.layoutStudentCourses;
    },
    layoutStudentCourses_event() { },
    layoutStudentCourses_reload() {
      this.toolbarCourses_reload();
      this.listCourses_reload();
    },
    layoutStudentCourses_destroy() {
      const that = this;
      this.toolbarCourses_destroy();
      this.listCourses_destroy();
      AwaitRedrawDHX().then(() => {
        that.layoutStudentCourses && (that.layoutStudentCourses.destructor(), that.layoutStudentCourses = null);
      });
    },

    // 1
    toolbarCourses_init() {
      this.toolbarCourses_create();
      this.toolbarCourses_event();
      // 不需要再次调用 reload，因为在 create 中已经调用了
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
          case "viewAssignments":
            that.openCourseDetail();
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
        {
          type: "spacer",
        },
        {
          id: "viewAssignments",
          value: "查看作业",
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
      this.listCourses_reload(); // 确保有数据显示
      return this.listCourses;
    },
    listCourses_create() {
      const that = this;
      this.listCourses = new ListDHX(null, {
        data: this.datalistCourses,
        itemHeight: 100,
        template: item => {
          const statusColor = item.status === "active" ? "green" : "gray";
          const statusText = item.status === "active" ? "进行中" : "已结束";

          return `
            <div style="padding: 15px; border-bottom: 1px solid #eee;">
              <div style="display: flex; justify-content: space-between; align-items: center; margin-bottom: 10px;">
                <h3 style="margin: 0; color: #1976d2;">${item.courseName}</h3>
                <span class="mdi mdi-circle" style="color: ${statusColor}; font-size: 12px;"> ${statusText}</span>
              </div>
              <div style="display: flex; justify-content: space-between; align-items: center; color: #666; font-size: 14px;">
                <div>
                  <span class="mdi mdi-account" style="margin-right: 5px;"></span>
                  <span>${item.teacherName}</span>
                </div>
                <div>
                  <span class="mdi mdi-calendar" style="margin-right: 5px;"></span>
                  <span>${dayjs(item.startDate).format("YYYY-MM-DD")} - ${dayjs(item.endDate).format("YYYY-MM-DD")}</span>
                </div>
              </div>
              <div style="margin-top: 10px; color: #666; font-size: 13px;">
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
        that.openCourseDetail(id);
      });
    },
    listCourses_reload() {
      const that = this;
      const title = "获取学生课程列表";

      // 检查是否使用演示模式
      // if (DemoMode.shouldUseDemoMode()) {
      //   const mockCourses = DemoMode.getMockData("studentCourses");
      //   that.datalistCourses.parse(mockCourses);
      //   Helpers.messageX(DemoMode.showDemoModeMessage("学生课程列表"), title);
      //   return;
      // }

      // // 真实API调用
      // AjaxDHX.get("/student/courses/dataset").then(res => {
      //   switch (res.type) {
      //     case "success":
      //       that.datalistCourses.parse(res.data.courses);
      //       Helpers.messageX(res.msg, title);
      //       break;
      //     case "warning":
      //       Helpers.messageX(res.msg, title);
      //       break;
      //     case "error":
      //       Helpers.alertX(res.msg, title);
      //       break;
      //   }
      // }).catch(err => {
      //   Helpers.alertX("发生意外错误！(" + err + ")", title);
      // });

      console.log("Loading student courses list...");

      // 强制使用演示模式来避免API问题
      console.log("Using demo mode for student courses");
      const mockCourses = [
        {
          id: 1,
          courseName: "数据结构与算法",
          teacherName: "张教授",
          startDate: "2024-02-01",
          endDate: "2024-06-30",
          status: "active",
          assignmentCount: 5,
          completedAssignments: 3
        },
        {
          id: 2,
          courseName: "计算机网络",
          teacherName: "李教授",
          startDate: "2024-02-01",
          endDate: "2024-06-30",
          status: "active",
          assignmentCount: 4,
          completedAssignments: 2
        },
        {
          id: 3,
          courseName: "操作系统",
          teacherName: "王教授",
          startDate: "2023-09-01",
          endDate: "2024-01-15",
          status: "finished",
          assignmentCount: 6,
          completedAssignments: 6
        }
      ];

      that.datalistCourses.parse(mockCourses);
      console.log("Student courses data loaded:", mockCourses.length, "courses");
      Helpers.messageX("学生课程列表已加载（演示数据）", title);
    },
    listCourses_destroy() {
      const that = this;
      this.datalistCourses.removeAll();
      AwaitRedrawDHX().then(() => {
        that.listCourses && (that.listCourses.destroy(), that.listCourses = null);
      });
    },

    // 3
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
        width: 1000,
        height: 700,
        title: "课程作业详情",
        modal: true,
        resizable: true,
        movable: true,
        html: `
          <div id="courseDetailContainer" style="width: 100%; height: 100%;">
            <div id="courseInfo" style="padding: 20px; border-bottom: 1px solid #eee; background: #f8f9fa;">
              <h2 id="courseName" style="margin: 0 0 10px 0; color: #1976d2;"></h2>
              <p id="courseDescription" style="margin: 0; color: #666;"></p>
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

      this.loadCourseDetail(courseId);
    },
    loadCourseDetail(courseId) {
      const that = this;
      const title = "加载课程详情";

      // 模拟数据
      const mockCourseData = {
        course: {
          courseName: "数据结构与算法",
          description: "本课程主要介绍数据结构的基本概念、算法设计与分析方法。"
        },
        assignments: [
          { id: 1, title: "线性表操作实验", description: "实现线性表的基本操作", deadline: "2024-03-15 23:59:59", status: "not_submitted", score: null },
          { id: 2, title: "栈和队列应用", description: "使用栈和队列解决实际问题", deadline: "2024-03-22 23:59:59", status: "submitted", score: 85 },
          { id: 3, title: "树结构遍历", description: "实现二叉树的遍历", deadline: "2024-03-29 23:59:59", status: "graded", score: 92 }
        ]
      };

      // 更新课程信息
      const courseNameEl = document.getElementById("courseName");
      const courseDescEl = document.getElementById("courseDescription");
      if (courseNameEl) courseNameEl.textContent = mockCourseData.course.courseName;
      if (courseDescEl) courseDescEl.textContent = mockCourseData.course.description;

      // 渲染作业列表
      that.renderAssignmentsList(mockCourseData.assignments);

      // 关键：延迟绑定事件，确保 DOM 已渲染
      setTimeout(() => {
        const container = document.getElementById("assignmentsContainer");
        if (container) {
          // 使用事件委托
          container.addEventListener("click", function (e) {
            const item = e.target.closest(".assignment-item");
            if (item) {
              const id = item.dataset.assignmentId;
              if (id) {
                that.openAssignmentDetail(id);
              }
            }
          });
        }
      }, 0); // 或使用 requestAnimationFrame 更可靠

      Helpers.messageX("已加载课程详情（演示数据）", title);
    },
    renderAssignmentsList(assignments) {
      const container = document.getElementById("assignmentsContainer");
      if (!container) {
        console.error("assignmentsContainer not found!");
        return;
      }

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
        const statusColor = this.getAssignmentStatusColor(assignment.status);
        const statusText = this.getAssignmentStatusText(assignment.status);
        const deadlineText = dayjs(assignment.deadline).format("YYYY-MM-DD HH:mm");
        const isOverdue = dayjs().isAfter(dayjs(assignment.deadline)) &&
          assignment.status !== "submitted" &&
          assignment.status !== "graded";

        return `
          <div class="assignment-item" 
               data-assignment-id="${assignment.id}"
               style="padding: 20px; border-bottom: 1px solid #eee; cursor: pointer; ${isOverdue ? 'background-color: #ffebee;' : ''}">
            <div style="display: flex; justify-content: space-between; align-items: center; margin-bottom: 10px;">
              <h4 style="margin: 0; color: #1976d2;">${assignment.title}</h4>
              <span class="mdi mdi-circle" style="color: ${statusColor}; font-size: 12px;"> ${statusText}</span>
            </div>
            <div style="color: #666; font-size: 14px; margin-bottom: 10px;">
              <p style="margin: 0 0 5px 0;">${assignment.description || "暂无描述"}</p>
              <div style="display: flex; justify-content: space-between;">
                <span>
                  <span class="mdi mdi-calendar-clock" style="margin-right: 5px;"></span>
                  <span style="${isOverdue ? 'color: #d32f2f; font-weight: bold;' : ''}">截止时间: ${deadlineText}</span>
                </span>
                ${assignment.score !== null ? `
                  <span style="color: #4caf50; font-weight: bold;">
                    <span class="mdi mdi-star" style="margin-right: 5px;"></span>
                    得分: ${assignment.score}
                  </span>
                ` : ''}
              </div>
            </div>
          </div>
        `;
      }).join("");

      container.innerHTML = assignmentsHtml;
    },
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

    // 4
    openAssignmentDetail(assignmentId) {
      this.windowAssignmentDetail_create(assignmentId);
    },
    windowAssignmentDetail_create(assignmentId) {
      const that = this;
      this.windowAssignmentDetail = new WindowDHX({
        width: 800,
        height: 600,
        title: "作业详情",
        modal: true,
        resizable: true,
        movable: true,
        html: `
          <div id="assignmentDetailContainer" style="width: 100%; height: 100%; padding: 20px;">
            <div id="assignmentInfo" style="margin-bottom: 20px;">
              <h3 id="assignmentTitle" style="margin: 0 0 10px 0; color: #1976d2;"></h3>
              <p id="assignmentDescription" style="margin: 0 0 10px 0; color: #666;"></p>
              <div id="assignmentMeta" style="color: #666; font-size: 14px;"></div>
            </div>
            <div id="assignmentContent" style="margin-bottom: 20px;">
              <h4>作业内容</h4>
              <div id="assignmentText" style="border: 1px solid #ddd; padding: 15px; background: #f9f9f9; min-height: 100px;"></div>
            </div>
            <div id="submissionSection" style="margin-bottom: 20px;">
              <h4>提交作业</h4>
              <div style="border: 1px solid #ddd; padding: 15px; background: #f9f9f9;">
                <textarea id="assignmentAnswer" placeholder="请输入您的答案..." style="width: 100%; height: 100px; border: none; resize: vertical;"></textarea>
                <div style="margin-top: 10px;">
                  <input type="file" id="assignmentFile" multiple style="margin-right: 10px;">
                  <button id="submitAssignment" class="dhx_button dhx_button--color_primary">提交作业</button>
                </div>
              </div>
            </div>
            <div id="feedbackSection" style="display: none;">
              <h4>批改反馈</h4>
              <div id="feedbackContent" style="border: 1px solid #ddd; padding: 15px; background: #f9f9f9;"></div>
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

      this.windowAssignmentDetail.events.on("click", id => {
        if (id === "close") {
          that.windowAssignmentDetail.close();
        }
      });

      this.loadAssignmentDetail(assignmentId);
    },
    loadAssignmentDetail(assignmentId) {
      const that = this;
      const title = "加载作业详情";
      AjaxDHX.get("/student/assignments/detail", { assignmentId: assignmentId }).then(res => {
        switch (res.type) {
          case "success":
            const assignment = res.data.assignment;
            const submission = res.data.submission;
            const feedback = res.data.feedback;

            // 更新作业信息
            document.getElementById("assignmentTitle").textContent = assignment.title;
            document.getElementById("assignmentDescription").textContent = assignment.description || "暂无描述";
            document.getElementById("assignmentMeta").innerHTML = `
              <span class="mdi mdi-calendar-clock" style="margin-right: 5px;"></span>
              <span>截止时间: ${dayjs(assignment.deadline).format("YYYY-MM-DD HH:mm")}</span>
              <span style="margin-left: 20px;">
                <span class="mdi mdi-account" style="margin-right: 5px;"></span>
                <span>任课教师: ${assignment.teacherName}</span>
              </span>
            `;

            // 更新作业内容
            document.getElementById("assignmentText").innerHTML = assignment.content || "暂无作业内容";

            // 如果有提交记录，显示提交内容
            if (submission) {
              document.getElementById("assignmentAnswer").value = submission.textAnswer || "";
              if (submission.files && submission.files.length > 0) {
                // 显示已上传的文件
                const fileList = submission.files.map(file =>
                  `<div style="margin: 5px 0; padding: 5px; background: #e3f2fd; border-radius: 3px;">
                    <span class="mdi mdi-file" style="margin-right: 5px;"></span>
                    <a href="${file.url}" target="_blank">${file.name}</a>
                  </div>`
                ).join("");
                document.getElementById("assignmentAnswer").parentElement.insertAdjacentHTML("afterend", fileList);
              }
            }

            // 如果有反馈，显示反馈内容
            if (feedback) {
              document.getElementById("feedbackSection").style.display = "block";
              document.getElementById("feedbackContent").innerHTML = `
                <div style="margin-bottom: 10px;">
                  <strong>分数: </strong>
                  <span style="color: #4caf50; font-weight: bold;">${feedback.score}</span>
                </div>
                <div>
                  <strong>评语: </strong>
                  <p style="margin: 5px 0;">${feedback.comment || "暂无评语"}</p>
                </div>
              `;
            }

            // 绑定提交按钮事件
            document.getElementById("submitAssignment").onclick = () => {
              that.submitAssignment(assignmentId);
            };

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
    submitAssignment(assignmentId) {
      const that = this;
      const title = "提交作业";
      const textAnswer = document.getElementById("assignmentAnswer").value;
      const files = document.getElementById("assignmentFile").files;

      if (!textAnswer.trim() && files.length === 0) {
        Helpers.alertX("请输入答案或上传文件！", title);
        return;
      }

      const formData = new FormData();
      formData.append("assignmentId", assignmentId);
      formData.append("textAnswer", textAnswer);
      formData.append("_token", Helpers.getCSRF());

      for (let i = 0; i < files.length; i++) {
        formData.append("files[]", files[i]);
      }

      AjaxDHX.post("/student/assignments/submit", formData).then(res => {
        switch (res.type) {
          case "success":
            Helpers.messageX(res.msg, title);
            that.windowAssignmentDetail.close();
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

    getSelectedIds_listCourses() {
      return Helpers.getSelectedIds_list(this.listCourses);
    },
  };
  return o;
}

export { LayoutStudentCourses };
