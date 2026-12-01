import {
  ajax as AjaxDHX,
  awaitRedraw as AwaitRedrawDHX,
  Window as WindowDHX,
} from "dhx-suite-package";
import { Helpers } from "../kinghelpers";

function WindowGradeSubmission() {
  const o = {
    options: {
      _initted: false,
    },
    windowGradeSubmission: null,

    init(args = {}) {
      this.options = {
        ...this.options,
        ...args,
      };
      this.windowGradeSubmission_create();
      this.options._initted = true;
      return this.windowGradeSubmission;
    },
    destroy() {
      this.windowGradeSubmission_destroy();
      this.options._initted = false;
    },

    windowGradeSubmission_create() {
      const that = this;
      this.windowGradeSubmission = new WindowDHX({
        width: 600,
        height: 500,
        title: "批改作业",
        modal: true,
        resizable: true,
        movable: true,
        html: `
          <div id="gradeSubmissionContainer" style="width: 100%; height: 100%; padding: 20px;">
            <div id="submissionInfo" style="margin-bottom: 20px; padding: 15px; background: #f8f9fa; border-radius: 5px;">
              <h4 id="studentName" style="margin: 0 0 10px 0; color: #1976d2;"></h4>
              <div id="submissionTime" style="color: #666; font-size: 14px; margin-bottom: 10px;"></div>
              <div id="submissionContent" style="margin-bottom: 10px;">
                <strong>提交内容:</strong>
                <div id="textAnswer" style="margin-top: 5px; padding: 10px; background: white; border: 1px solid #ddd; border-radius: 3px; min-height: 60px;"></div>
              </div>
              <div id="submissionFiles" style="margin-top: 10px;">
                <strong>附件:</strong>
                <div id="filesList" style="margin-top: 5px;"></div>
              </div>
            </div>
            
            <form id="gradeForm">
              <div style="margin-bottom: 20px;">
                <label style="display: block; margin-bottom: 5px; font-weight: bold;">分数 *</label>
                <input type="number" id="score" min="0" max="100" step="0.1" required 
                       style="width: 100%; padding: 8px; border: 1px solid #ddd; border-radius: 4px;">
              </div>
              <div style="margin-bottom: 20px;">
                <label style="display: block; margin-bottom: 5px; font-weight: bold;">评语</label>
                <textarea id="comment" placeholder="请输入批改评语..." 
                         style="width: 100%; height: 100px; padding: 8px; border: 1px solid #ddd; border-radius: 4px; resize: vertical;"></textarea>
              </div>
              <div style="margin-bottom: 20px;">
                <label style="display: block; margin-bottom: 5px; font-weight: bold;">批改附件</label>
                <input type="file" id="gradingFiles" multiple 
                       style="width: 100%; padding: 8px; border: 1px solid #ddd; border-radius: 4px;">
                <div style="margin-top: 5px; color: #666; font-size: 12px;">
                  可以上传批改后的文件，如批注后的PDF等
                </div>
              </div>
            </form>
          </div>
        `,
        buttons: [
          {
            id: "save",
            value: "保存批改",
            css: "dhx_button--color_primary",
          },
          {
            id: "cancel",
            value: "取消",
            css: "dhx_button--color_secondary",
          }
        ]
      });
      
      this.windowGradeSubmission.events.on("click", id => {
        if (id === "save") {
          that.saveGrading();
        } else if (id === "cancel") {
          that.windowGradeSubmission.close();
        }
      });
      
      return this.windowGradeSubmission;
    },
    
    loadSubmission(submissionId) {
      const that = this;
      const title = "加载提交详情";
      AjaxDHX.get("/grading/submissions/detail", { submissionId: submissionId }).then(res => {
        switch (res.type) {
          case "success":
            const submission = res.data.submission;
            const existingGrading = res.data.grading;
            
            // 更新学生信息
            document.getElementById("studentName").textContent = submission.studentName;
            document.getElementById("submissionTime").innerHTML = `
              <span class="mdi mdi-clock" style="margin-right: 5px;"></span>
              <span>提交时间: ${submission.submitTime}</span>
            `;
            
            // 更新提交内容
            document.getElementById("textAnswer").textContent = submission.textAnswer || "无文字答案";
            
            // 更新附件列表
            const filesList = document.getElementById("filesList");
            if (submission.files && submission.files.length > 0) {
              filesList.innerHTML = submission.files.map(file => 
                `<div style="margin: 5px 0; padding: 5px; background: #e3f2fd; border-radius: 3px;">
                  <span class="mdi mdi-file" style="margin-right: 5px;"></span>
                  <a href="${file.url}" target="_blank">${file.name}</a>
                </div>`
              ).join("");
            } else {
              filesList.innerHTML = '<div style="color: #666; font-style: italic;">无附件</div>';
            }
            
            // 如果有已存在的批改记录，填充表单
            if (existingGrading) {
              document.getElementById("score").value = existingGrading.score || "";
              document.getElementById("comment").value = existingGrading.comment || "";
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
    
    saveGrading() {
      const that = this;
      const title = "保存批改";
      const score = document.getElementById("score").value;
      const comment = document.getElementById("comment").value;
      const files = document.getElementById("gradingFiles").files;
      
      if (!score || score < 0 || score > 100) {
        Helpers.alertX("请输入有效的分数（0-100）！", title);
        return;
      }
      
      const formData = new FormData();
      formData.append("submissionId", that.options.submissionId);
      formData.append("score", score);
      formData.append("comment", comment);
      formData.append("_token", Helpers.getCSRF());
      
      for (let i = 0; i < files.length; i++) {
        formData.append("files[]", files[i]);
      }
      
      AjaxDHX.post("/grading/submissions/save", formData).then(res => {
        switch (res.type) {
          case "success":
            Helpers.messageX(res.msg, title);
            that.windowGradeSubmission.close();
            if (that.options.onSuccess) {
              that.options.onSuccess();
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
    
    windowGradeSubmission_destroy() {
      const that = this;
      AwaitRedrawDHX().then(() => {
        that.windowGradeSubmission && (that.windowGradeSubmission.destructor(), that.windowGradeSubmission = null);
      });
    },
  };
  return o;
}

export { WindowGradeSubmission };
