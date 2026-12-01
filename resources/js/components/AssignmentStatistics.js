import {
  ajax as AjaxDHX,
  awaitRedraw as AwaitRedrawDHX,
  Layout as LayoutDHX,
  Grid as GridDHX,
  DataCollection,
} from "dhx-suite-package";
import dayjs from "dayjs";
import relativeTime from "dayjs/plugin/relativeTime";
import "dayjs/locale/zh-cn";
dayjs.locale("zh-cn");
dayjs.extend(relativeTime);
import { Helpers } from "../kinghelpers";

function AssignmentStatistics() {
  const o = {
    options: {
      _initted: false,
      courseId: null,
      assignmentId: null,
    },
    layoutStatistics: null,
    gridStatistics: null,
    datagridStatistics: new DataCollection(),

    init(args = {}) {
      this.options = {
        ...this.options,
        ...args,
      };
      this.layoutStatistics_init();
      this.options._initted = true;
      return this.layoutStatistics;
    },
    destroy() {
      this.layoutStatistics_destroy();
      this.options._initted = false;
    },

    layoutStatistics_init() {
      this.layoutStatistics_create();
      this.layoutStatistics_event();
      this.layoutStatistics.getCell("gridStatistics").attach(this.gridStatistics_init());
      return this.layoutStatistics;
    },
    
    layoutStatistics_create() {
      this.layoutStatistics = new LayoutDHX(null, {
        type: "line",
        rows: [
          {
            id: "gridStatistics",
            header: "作业统计",
          },
        ],
      });
      return this.layoutStatistics;
    },
    
    layoutStatistics_event() { },
    
    layoutStatistics_destroy() {
      const that = this;
      this.gridStatistics_destroy();
      AwaitRedrawDHX().then(() => {
        that.layoutStatistics && (that.layoutStatistics.destructor(), that.layoutStatistics = null);
      });
    },

    gridStatistics_init() {
      this.gridStatistics_create();
      this.gridStatistics_event();
      return this.gridStatistics;
    },
    
    gridStatistics_create() {
      this.gridStatistics = new GridDHX(null, {
        data: this.datagridStatistics,
        columns: [
          { id: "studentName", header: "学生姓名", width: 120 },
          { id: "studentId", header: "学号", width: 100 },
          { id: "submitTime", header: "提交时间", width: 150, type: "date" },
          { id: "score", header: "得分", width: 80, type: "number" },
          { id: "status", header: "状态", width: 100 },
          { id: "gradedBy", header: "批改人", width: 120 },
          { id: "gradeTime", header: "批改时间", width: 150, type: "date" },
          { id: "actions", header: "操作", width: 100, align: "center" },
        ],
        autoWidth: true,
        autoHeight: true,
        resizable: true,
        sortable: true,
        editable: false,
      });
      return this.gridStatistics;
    },
    
    gridStatistics_event() {
      const that = this;
      this.gridStatistics.events.on("click", (id, e) => {
        if (e.target.classList.contains("view-submission")) {
          that.viewSubmission(id);
        } else if (e.target.classList.contains("grade-submission")) {
          that.gradeSubmission(id);
        }
      });
    },
    
    gridStatistics_reload() {
      const that = this;
      const title = "加载作业统计";
      const params = {};
      
      if (this.options.courseId) {
        params.courseId = this.options.courseId;
      }
      if (this.options.assignmentId) {
        params.assignmentId = this.options.assignmentId;
      }
      
      AjaxDHX.get("/statistics/assignments", params).then(res => {
        switch (res.type) {
          case "success":
            const statistics = res.data.statistics.map(stat => ({
              ...stat,
              submitTime: stat.submitTime ? dayjs(stat.submitTime).format("YYYY-MM-DD HH:mm") : "未提交",
              gradeTime: stat.gradeTime ? dayjs(stat.gradeTime).format("YYYY-MM-DD HH:mm") : "未批改",
              status: that.getStatusText(stat.status),
              actions: `
                <button class="view-submission" style="background: #2196f3; color: white; border: none; padding: 3px 8px; border-radius: 3px; margin-right: 5px; cursor: pointer;">
                  查看
                </button>
                ${stat.status === "submitted" || stat.status === "graded" ? `
                  <button class="grade-submission" style="background: #4caf50; color: white; border: none; padding: 3px 8px; border-radius: 3px; cursor: pointer;">
                    批改
                  </button>
                ` : ""}
              `
            }));
            
            that.datagridStatistics.parse(statistics);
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
    
    gridStatistics_destroy() {
      const that = this;
      this.datagridStatistics.removeAll();
      AwaitRedrawDHX().then(() => {
        that.gridStatistics && (that.gridStatistics.destructor(), that.gridStatistics = null);
      });
    },
    
    getStatusText(status) {
      const statusMap = {
        "not_submitted": "未提交",
        "submitted": "已提交", 
        "graded": "已批改",
        "overdue": "已逾期"
      };
      return statusMap[status] || "未知";
    },
    
    viewSubmission(submissionId) {
      // 打开查看提交详情的窗口
      const title = "查看提交详情";
      AjaxDHX.get("/submissions/detail", { submissionId: submissionId }).then(res => {
        switch (res.type) {
          case "success":
            this.showSubmissionDetail(res.data.submission);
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
    
    gradeSubmission(submissionId) {
      // 打开批改作业的窗口
      if (window.openGradeSubmission) {
        window.openGradeSubmission(submissionId);
      } else {
        Helpers.alertX("批改功能暂不可用", "批改作业");
      }
    },
    
    showSubmissionDetail(submission) {
      const detailHtml = `
        <div style="padding: 20px;">
          <h3 style="margin: 0 0 15px 0; color: #1976d2;">${submission.studentName} 的作业提交</h3>
          <div style="margin-bottom: 15px;">
            <strong>提交时间:</strong> ${dayjs(submission.submitTime).format("YYYY-MM-DD HH:mm:ss")}
          </div>
          <div style="margin-bottom: 15px;">
            <strong>文字答案:</strong>
            <div style="margin-top: 5px; padding: 10px; background: #f9f9f9; border: 1px solid #ddd; border-radius: 4px;">
              ${submission.textAnswer || "无文字答案"}
            </div>
          </div>
          ${submission.files && submission.files.length > 0 ? `
            <div style="margin-bottom: 15px;">
              <strong>附件:</strong>
              <div style="margin-top: 5px;">
                ${submission.files.map(file => `
                  <div style="margin: 5px 0; padding: 5px; background: #e3f2fd; border-radius: 3px;">
                    <a href="${file.url}" target="_blank" style="color: #1976d2; text-decoration: none;">
                      <span class="mdi mdi-file" style="margin-right: 5px;"></span>
                      ${file.name}
                    </a>
                  </div>
                `).join("")}
              </div>
            </div>
          ` : ""}
          ${submission.score !== null ? `
            <div style="margin-bottom: 15px;">
              <strong>得分:</strong> 
              <span style="color: #4caf50; font-weight: bold; font-size: 18px;">${submission.score}</span>
            </div>
          ` : ""}
          ${submission.comment ? `
            <div style="margin-bottom: 15px;">
              <strong>评语:</strong>
              <div style="margin-top: 5px; padding: 10px; background: #f9f9f9; border: 1px solid #ddd; border-radius: 4px;">
                ${submission.comment}
              </div>
            </div>
          ` : ""}
        </div>
      `;
      
      Helpers.alertX(detailHtml, "提交详情");
    },
    
    // 获取作业统计摘要
    getAssignmentSummary() {
      const that = this;
      const title = "获取作业统计摘要";
      
      AjaxDHX.get("/statistics/assignments/summary", {
        courseId: this.options.courseId,
        assignmentId: this.options.assignmentId
      }).then(res => {
        switch (res.type) {
          case "success":
            const summary = res.data.summary;
            that.displaySummary(summary);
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
    
    displaySummary(summary) {
      const summaryHtml = `
        <div style="display: flex; justify-content: space-around; padding: 20px; background: #f8f9fa; border-radius: 8px; margin-bottom: 20px;">
          <div style="text-align: center;">
            <div style="font-size: 24px; font-weight: bold; color: #2196f3;">${summary.totalStudents}</div>
            <div style="color: #666;">总学生数</div>
          </div>
          <div style="text-align: center;">
            <div style="font-size: 24px; font-weight: bold; color: #4caf50;">${summary.submittedCount}</div>
            <div style="color: #666;">已提交</div>
          </div>
          <div style="text-align: center;">
            <div style="font-size: 24px; font-weight: bold; color: #ff9800;">${summary.pendingCount}</div>
            <div style="color: #666;">待批改</div>
          </div>
          <div style="text-align: center;">
            <div style="font-size: 24px; font-weight: bold; color: #f44336;">${summary.overdueCount}</div>
            <div style="color: #666;">已逾期</div>
          </div>
        </div>
      `;
      
      // 将摘要插入到统计表格上方
      const container = this.layoutStatistics.getCell("gridStatistics").getContainer();
      const summaryElement = document.createElement("div");
      summaryElement.innerHTML = summaryHtml;
      container.insertBefore(summaryElement, container.firstChild);
    }
  };
  return o;
}

export { AssignmentStatistics };
