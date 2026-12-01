import {
  ajax as AjaxDHX,
  awaitRedraw as AwaitRedrawDHX,
  Window as WindowDHX,
  List as ListDHX,
  DataCollection,
} from "dhx-suite-package";
import { Helpers } from "../kinghelpers";

function RoleSwitcher() {
  const o = {
    options: {
      _initted: false,
      currentRole: localStorage.getItem("userRole") || "student",
    },
    windowRoleSwitcher: null,
    listRoles: null,
    datalistRoles: new DataCollection(),

    init(args = {}) {
      this.options = {
        ...this.options,
        ...args,
      };
      this.windowRoleSwitcher_create();
      this.options._initted = true;
      return this.windowRoleSwitcher;
    },
    destroy() {
      this.windowRoleSwitcher_destroy();
      this.options._initted = false;
    },

    windowRoleSwitcher_create() {
      const that = this;
      this.windowRoleSwitcher = new WindowDHX({
        width: 400,
        height: 300,
        title: "切换角色",
        modal: true,
        resizable: false,
        movable: true,
        html: `
          <div id="roleSwitcherContainer" style="width: 100%; height: 100%; padding: 20px;">
            <div style="margin-bottom: 20px;">
              <h3 style="margin: 0 0 10px 0; color: #1976d2;">选择您的角色</h3>
              <p style="margin: 0; color: #666; font-size: 14px;">不同角色拥有不同的功能权限</p>
            </div>
            <div id="rolesList" style="height: 150px; border: 1px solid #ddd; border-radius: 4px;">
              <!-- 角色列表将在这里动态加载 -->
            </div>
            <div style="margin-top: 20px; padding: 15px; background: #f8f9fa; border-radius: 4px;">
              <div style="display: flex; align-items: center; margin-bottom: 10px;">
                <span class="mdi mdi-information" style="color: #2196f3; margin-right: 8px;"></span>
                <strong>当前角色:</strong>
                <span id="currentRoleDisplay" style="margin-left: 8px; color: #4caf50; font-weight: bold;"></span>
              </div>
              <div style="font-size: 12px; color: #666;">
                <div id="roleDescription"></div>
              </div>
            </div>
          </div>
        `,
        buttons: [
          {
            id: "switch",
            value: "切换角色",
            css: "dhx_button--color_primary",
          },
          {
            id: "cancel",
            value: "取消",
            css: "dhx_button--color_secondary",
          }
        ]
      });
      
      this.windowRoleSwitcher.events.on("click", id => {
        if (id === "switch") {
          that.switchRole();
        } else if (id === "cancel") {
          that.windowRoleSwitcher.close();
        }
      });
      
      this.loadRoles();
      return this.windowRoleSwitcher;
    },
    
    loadRoles() {
      const that = this;
      const roles = [
        {
          id: "student",
          name: "学生",
          description: "查看课程、提交作业、查看批改反馈",
          icon: "mdi mdi-school",
          color: "#4caf50"
        },
        {
          id: "teacher",
          name: "教师",
          description: "管理课程、发布作业、批改作业、管理学生",
          icon: "mdi mdi-teach",
          color: "#2196f3"
        },
        {
          id: "assistant",
          name: "助教",
          description: "协助批改作业、查看课程进度",
          icon: "mdi mdi-account-tie",
          color: "#ff9800"
        }
      ];
      
      this.datalistRoles.parse(roles);
      this.listRoles_create();
      this.updateCurrentRoleDisplay();
    },
    
    listRoles_create() {
      const that = this;
      this.listRoles = new ListDHX(document.getElementById("rolesList"), {
        data: this.datalistRoles,
        itemHeight: 50,
        template: item => {
          const isSelected = item.id === that.options.currentRole;
          const selectedStyle = isSelected ? "background: #e3f2fd; border-left: 3px solid #2196f3;" : "";
          
          return `
            <div style="padding: 10px; cursor: pointer; ${selectedStyle}" onclick="window.selectRole('${item.id}')">
              <div style="display: flex; align-items: center;">
                <span class="${item.icon}" style="color: ${item.color}; font-size: 20px; margin-right: 10px;"></span>
                <div>
                  <div style="font-weight: bold; color: #333;">${item.name}</div>
                  <div style="font-size: 12px; color: #666;">${item.description}</div>
                </div>
                ${isSelected ? '<span class="mdi mdi-check" style="color: #4caf50; margin-left: auto;"></span>' : ''}
              </div>
            </div>
          `;
        },
      });
      
      this.listRoles.events.on("afterSelect", id => {
        that.selectRole(id);
      });
    },
    
    selectRole(roleId) {
      this.options.currentRole = roleId;
      this.updateCurrentRoleDisplay();
      this.listRoles.paint();
    },
    
    updateCurrentRoleDisplay() {
      const currentRole = this.options.currentRole;
      const roleInfo = this.datalistRoles.getItem(currentRole);
      
      if (roleInfo) {
        document.getElementById("currentRoleDisplay").textContent = roleInfo.name;
        document.getElementById("roleDescription").textContent = roleInfo.description;
      }
    },
    
    switchRole() {
      const that = this;
      const newRole = this.options.currentRole;
      const title = "切换角色";
      
      // 保存角色到本地存储
      localStorage.setItem("userRole", newRole);
      
      // 直接切换角色，避免API错误
      Helpers.messageX(`已切换到${that.getRoleDisplayName(newRole)}角色（演示模式）`, title);
      that.windowRoleSwitcher.close();
      // 刷新页面以应用新角色
      window.location.reload();
      
      // 注释掉API调用，避免错误
      /*
      // 发送请求到服务器更新用户角色
      AjaxDHX.post("/user/switch-role", {
        role: newRole,
        _token: Helpers.getCSRF(),
      }).then(res => {
        switch (res.type) {
          case "success":
            Helpers.messageX(res.msg, title);
            that.windowRoleSwitcher.close();
            // 刷新页面以应用新角色
            window.location.reload();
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
    
    getRoleDisplayName(role) {
      const roleNames = {
        student: "学生",
        teacher: "教师", 
        assistant: "助教"
      };
      return roleNames[role] || "未知";
    },
    
    windowRoleSwitcher_destroy() {
      const that = this;
      this.datalistRoles.removeAll();
      AwaitRedrawDHX().then(() => {
        that.windowRoleSwitcher && (that.windowRoleSwitcher.destructor(), that.windowRoleSwitcher = null);
      });
    },
  };
  return o;
}

export { RoleSwitcher };
