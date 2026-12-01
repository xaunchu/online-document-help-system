import {
  ajax as AjaxDHX,
  awaitRedraw as AwaitRedrawDHX,
  Window as WindowDHX,
} from "dhx-suite-package";
import { Helpers } from "../kinghelpers";
import { DemoMode } from "../config/DemoMode";

function DemoModeToggle() {
  const o = {
    options: {
      _initted: false,
    },
    windowDemoModeToggle: null,

    init(args = {}) {
      this.options = {
        ...this.options,
        ...args,
      };
      this.windowDemoModeToggle_create();
      this.options._initted = true;
      return this.windowDemoModeToggle;
    },
    destroy() {
      this.windowDemoModeToggle_destroy();
      this.options._initted = false;
    },

    windowDemoModeToggle_create() {
      const that = this;
      const isDemoMode = DemoMode.shouldUseDemoMode();
      
      this.windowDemoModeToggle = new WindowDHX({
        width: 500,
        height: 400,
        title: "演示模式设置",
        modal: true,
        resizable: false,
        movable: true,
        html: `
          <div id="demoModeToggleContainer" style="width: 100%; height: 100%; padding: 20px;">
            <div style="margin-bottom: 20px;">
              <h3 style="margin: 0 0 10px 0; color: #1976d2;">演示模式设置</h3>
              <p style="margin: 0; color: #666; font-size: 14px;">演示模式允许您在没有后端API的情况下体验系统功能</p>
            </div>
            
            <div style="margin-bottom: 20px; padding: 15px; background: #f8f9fa; border-radius: 5px;">
              <div style="display: flex; align-items: center; margin-bottom: 10px;">
                <input type="radio" id="demoModeOn" name="demoMode" value="on" ${isDemoMode ? 'checked' : ''} 
                       style="margin-right: 10px;">
                <label for="demoModeOn" style="font-weight: bold; color: #4caf50;">启用演示模式</label>
              </div>
              <div style="margin-left: 25px; color: #666; font-size: 14px;">
                使用模拟数据展示系统功能，适合前端演示和测试
              </div>
            </div>
            
            <div style="margin-bottom: 20px; padding: 15px; background: #f8f9fa; border-radius: 5px;">
              <div style="display: flex; align-items: center; margin-bottom: 10px;">
                <input type="radio" id="demoModeOff" name="demoMode" value="off" ${!isDemoMode ? 'checked' : ''} 
                       style="margin-right: 10px;">
                <label for="demoModeOff" style="font-weight: bold; color: #2196f3;">使用真实API</label>
              </div>
              <div style="margin-left: 25px; color: #666; font-size: 14px;">
                连接真实的后端API，需要服务器支持
              </div>
            </div>
            
            <div style="margin-bottom: 20px; padding: 15px; background: #fff3cd; border: 1px solid #ffeaa7; border-radius: 5px;">
              <div style="display: flex; align-items: center; margin-bottom: 5px;">
                <span class="mdi mdi-information" style="color: #856404; margin-right: 8px;"></span>
                <strong style="color: #856404;">当前状态:</strong>
              </div>
              <div id="currentStatus" style="margin-left: 25px; color: #856404; font-size: 14px;">
                ${isDemoMode ? '演示模式已启用' : '使用真实API模式'}
              </div>
            </div>
            
            <div style="margin-bottom: 20px; padding: 15px; background: #e3f2fd; border-radius: 5px;">
              <h4 style="margin: 0 0 10px 0; color: #1976d2;">演示模式功能</h4>
              <ul style="margin: 0; padding-left: 20px; color: #666; font-size: 14px;">
                <li>显示模拟的课程和作业数据</li>
                <li>支持角色切换功能</li>
                <li>展示完整的用户界面</li>
                <li>避免API调用错误</li>
              </ul>
            </div>
          </div>
        `,
        buttons: [
          {
            id: "apply",
            value: "应用设置",
            css: "dhx_button--color_primary",
          },
          {
            id: "cancel",
            value: "取消",
            css: "dhx_button--color_secondary",
          }
        ]
      });
      
      this.windowDemoModeToggle.events.on("click", id => {
        if (id === "apply") {
          that.applyDemoModeSettings();
        } else if (id === "cancel") {
          that.windowDemoModeToggle.close();
        }
      });
      
      return this.windowDemoModeToggle;
    },
    
    applyDemoModeSettings() {
      const that = this;
      const demoModeRadio = document.getElementById("demoModeOn");
      const realApiRadio = document.getElementById("demoModeOff");
      
      if (demoModeRadio.checked) {
        DemoMode.enable();
        Helpers.messageX("已启用演示模式，页面将使用模拟数据", "演示模式设置");
      } else if (realApiRadio.checked) {
        DemoMode.disable();
        Helpers.messageX("已切换到真实API模式，请确保后端服务正常运行", "演示模式设置");
      }
      
      that.windowDemoModeToggle.close();
      
      // 延迟刷新页面，让用户看到提示信息
      setTimeout(() => {
        window.location.reload();
      }, 1000);
    },
    
    windowDemoModeToggle_destroy() {
      const that = this;
      AwaitRedrawDHX().then(() => {
        that.windowDemoModeToggle && (that.windowDemoModeToggle.destructor(), that.windowDemoModeToggle = null);
      });
    },
  };
  return o;
}

export { DemoModeToggle };
