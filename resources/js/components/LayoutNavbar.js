import {
  ajax as AjaxDHX,
  awaitRedraw as AwaitRedrawDHX,
  Combobox as ComboboxDHX,
  // DataCollection,
  Layout as LayoutDHX,
  // List as ListDHX,
  Tabbar as TabbarDHX,
  Toolbar as ToolbarDHX,
  TreeCollection,
  // Window as WindowDHX,
} from "dhx-suite-package";
import { GStack, Helpers } from "../kinghelpers";
import { permissionManager } from "../utils/PermissionManager";

function LayoutNavbar() {
  const o = {
    options: {
      _initted: false,
      src: "welcome",
      activetab: "dashboard",
      tabids: [],
      orgid: localStorage.getItem("orgid") ?? 0,
    },
    // 0
    layoutNavbar: null,
    // 1
    toolbarLogo: null,
    // 2
    tabbarNavs: null,
    // 3
    comboboxOrganizations: null,
    // 4
    toolbarProfiles: null,
    setOption(key, val) {
      this.options[key] = val;
    },
    setOptions(args = {}) {
      for (let key in args) {
        this.setOption(key, args[key]);
      }
    },
    getOption(key) {
      if (key in this.options) return this.options[key];
      return null;
    },
    frame() {
      return this.layoutNavbar;
    },
    framename() {
      return "layoutNavbar";
    },
    initted() {
      return this.getOption("_initted");
    },

    init(args = {}) {
      console.log('🔄 LayoutNavbar init called with args:', args);
      this.setOptions(args);

      if (!this.initted()) {
        console.log('🔄 LayoutNavbar initializing...');
        this.layoutNavbar_init();
        this.setOption("_initted", true);
      }
      return this.frame();
    },
    reload() {
      console.log('🔄 LayoutNavbar reload called');
      this.layoutNavbar_reload();
    },
    destroy() {
      this.layoutNavbar_destroy();
      this.setOption("_initted", false);
    },
    //
    layoutNavbar_init() {
      this.layoutNavbar_create();
      this.layoutNavbar_event();

      this.layoutNavbar.getCell("toolbarLogo").attach(this.toolbarLogo_init());
      this.layoutNavbar.getCell("tabbarNavs").attach(this.tabbarNavs_init());
      this.getOption("src") == "welcome" || this.layoutNavbar.getCell("comboboxOrganizations").attach(this.comboboxOrganizations_init());
      this.layoutNavbar.getCell("toolbarProfiles").attach(this.toolbarProfiles_init());

      return this.layoutNavbar;
    },
    layoutNavbar_create() {
      this.layoutNavbar = new LayoutDHX(null, {
        cols: [
          {
            id: "toolbarLogo",
            width: "content",
          },
          {
            id: "tabbarNavs",
          },
          {
            id: "comboboxOrganizations",
            width: 300,
            padding: 12,
          },
          {
            id: "toolbarProfiles",
            width: "content",
          },
        ],
      });
      return this.layoutNavbar;
    },
    layoutNavbar_event() { },
    layoutNavbar_reload() {
      this.toolbarLogo_reload();
      this.tabbarNavs_reload();
      this.getOption("src") == "welcome" || this.comboboxOrganizations_reload();
      this.toolbarProfiles_reload();
    },
    layoutNavbar_destroy() {
      const that = this;
      this.toolbarLogo_destroy(), this.tabbarNavs_destroy(), this.toolbarProfiles_destroy();
      AwaitRedrawDHX().then(() => {
        that.layoutNavbar && (that.layoutNavbar.destructor(), that.layoutNavbar = null);
      });
    },
    // 1
    toolbarLogo_init() {
      this.toolbarLogo_create();
      this.toolbarLogo_event();
      return this.toolbarLogo;
    },
    toolbarLogo_create() {
      this.toolbarLogo = new ToolbarDHX(null);
      return this.toolbarLogo;
    },
    toolbarLogo_event() {
      this.toolbarLogo.events.on("click", id => {
        switch (id) {
          case "imageHome":
          case "textHome":
            window.location = "/check";
            break;
        }
      });
    },
    toolbarLogo_reload() {
      const that = this;
      const mydata = [
        {
          id: "imageHome",
          type: "imageButton",
          src: "/imgs/thumbnail_docs.jpg",
        },
        {
          id: "textHome",
          value: "共享文档系统",
          tooltip: "前往主页",
        },
        {
          type: "spacer",
        },
      ];
      this.toolbarLogo.data.parse(mydata);
    },
    toolbarLogo_destroy() {
      const that = this;
      this.toolbarLogo.data.removeAll();
      AwaitRedrawDHX().then(() => {
        that.toolbarLogo && (that.toolbarLogo.destructor(), that.toolbarLogo = null);
      });
    },
    // 2
    tabbarNavs_init() {
      this.tabbarNavs_create();
      this.tabbarNavs_event();
      return this.tabbarNavs;
    },
    tabbarNavs_create() {
      this.tabbarNavs = new TabbarDHX(null, {
        noContent: true,
        tabAlign: "center",
        activeTab: this.getOption("activetab"),
      });
      return this.tabbarNavs;
    },
    tabbarNavs_event() {
      const that = this;
      this.tabbarNavs.events.on("change", activetab => {
        that.setOption("activetab", activetab);
      });
    },
    tabbarNavs_reload() {
      const that = this;
      var tabids_absent, tabids;
      
      // 所有可能的视图定义
      const views = [
        { id: "LayoutDashboard", tab: "主页" },
        { id: "LayoutCategories", tab: "类别" },
        { id: "LayoutAudits", tab: "审核" },
        { id: "LayoutCourses", tab: "课程" },
        // { id: "LayoutStudentCourses", tab: "学生作业" },
        // { id: "LayoutTeacherCourses", tab: "教师管理" },
        // { id: "LayoutAssistantCourses", tab: "助教批改" },
        { id: "LayoutAlbums", tab: "文集" },
        { id: "LayoutMy", tab: "我的" },
        { id: "LayoutAboutus", tab: "关于" },
      ];
      
      // 尝试使用权限系统（如果已加载）
      let allowedViews = views;
      try {
        if (permissionManager && permissionManager.loaded) {
          const recommendedViews = permissionManager.getRecommendedViews();
          allowedViews = views.filter(view => recommendedViews.includes(view.id));
          console.log('🔄 tabbarNavs_reload: 使用权限过滤，推荐视图:', recommendedViews, '允许视图:', allowedViews.map(v => v.id));
        } else {
          console.log('🔄 tabbarNavs_reload: 权限未加载，使用降级逻辑');
          // 降级处理：使用原来的逻辑
          if (this.getOption("src") == "home") {
            tabids_absent = [];
          } else {
            tabids_absent = [
              "LayoutCategories",
              "LayoutAudits",
              "LayoutCourses",
              // "LayoutStudentCourses",
              // "LayoutTeacherCourses",
              // "LayoutAssistantCourses",
              "LayoutAlbums",
              "LayoutMy",
            ];
          }
          allowedViews = views.filter(view => !tabids_absent.includes(view.id));
        }
      } catch (err) {
        console.warn("权限系统未就绪，使用默认视图", err);
        // 降级处理：使用原来的逻辑
        if (this.getOption("src") == "home") {
          tabids_absent = [];
        } else {
          tabids_absent = [
            "LayoutCategories",
            "LayoutAudits",
            "LayoutCourses",
            // "LayoutStudentCourses",
            // "LayoutTeacherCourses",
            // "LayoutAssistantCourses",
            "LayoutAlbums",
            "LayoutMy",
          ];
        }
        allowedViews = views.filter(view => !tabids_absent.includes(view.id));
      }
      
      // 清空并重新添加标签
      tabids = [];
      allowedViews.forEach(view => {
        that.tabbarNavs.addTab(view);
        tabids.push(view.id);
      });
      
      this.setOption("tabids", tabids);
      
      // 确保当前激活的标签在允许列表中
      if (!this.getOption("tabids").includes(this.getOption("activetab"))) {
        this.setOption("activetab", "LayoutDashboard");
      }
    },
    tabbarNavs_destroy() {
      const that = this;
      AwaitRedrawDHX().then(() => {
        that.tabbarNavs && (that.tabbarNavs.destructor(), that.tabbarNavs = null);
      });
    },
    // 3
    comboboxOrganizations_init() {
      this.comboboxOrganizations_create();
      this.comboboxOrganizations_event();
      return this.comboboxOrganizations;
    },
    comboboxOrganizations_create() {
      this.comboboxOrganizations = new ComboboxDHX(null, {
        readOnly: true,
      });
      return this.comboboxOrganizations;
    },
    comboboxOrganizations_event() {
      const that = this;
      this.comboboxOrganizations.events.on("change", orgid => {
        that.setOption("orgid", orgid);
        localStorage.setItem("orgid", orgid);
      });
    },
    comboboxOrganizations_reload() {
      console.log('🔄 comboboxOrganizations_reload called');
      const that = this;
      const title = "加载部门列表";
      console.log('🔄 Making API call to /general/organizations/dataset');
      AjaxDHX.get("/general/organizations/dataset").then(res => {
        console.log('🔄 Organizations API response:', res);
        switch (res.type) {
          case "success":
            var organizations = res.data.organizations.map(organization => {
              return {
                id: organization.id,
                value: `${organization.orgname}<${organization.tagname}`,
              };
            });
            organizations.unshift({
              id: 0,
              value: "无部门",
            });
            that.comboboxOrganizations.data.parse(organizations);
            that.comboboxOrganizations.paint();
            
            // 如果当前 orgid 是默认值 0，且有可用组织，则自动选择第一个真实组织
            let selectedOrgid = that.getOption("orgid");
            if (selectedOrgid == 0 && organizations.length > 1) {
              // 跳过"无部门"，选择第一个真实组织
              selectedOrgid = organizations[1].id;
              that.setOption("orgid", selectedOrgid);
              localStorage.setItem("orgid", selectedOrgid);
              console.log('🔄 自动选择组织:', selectedOrgid);
            }
            
            that.comboboxOrganizations.setValue(selectedOrgid);
            Helpers.messageX(res.msg, title);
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
        console.error('❌ Organizations API error:', err);
        Helpers.alertX("发生意外错误！(" + err + ")", title);
      });
    },
    comboboxOrganizations_destroy() {
      const that = this;
      this.comboboxOrganizations.data.removeAll();
      AwaitRedrawDHX().then(() => {
        that.comboboxOrganizations && (that.comboboxOrganizations.destructor(), that.comboboxOrganizations = null);
      });
    },
    // 4
    toolbarProfiles_init() {
      this.toolbarProfiles_create();
      this.toolbarProfiles_event();
      return this.toolbarProfiles;
    },
    toolbarProfiles_create() {
      this.toolbarProfiles = new ToolbarDHX(null);
      return this.toolbarProfiles;
    },
    toolbarProfiles_event() {
      const that = this;
      this.toolbarProfiles.events.on("click", id => {
        switch (id) {
          case "login":
            window.location = "/home";
            break;
          case "logout":
            window.location = "/logout";
            break;
          case "hao":
            window.location = "/hao";
            break;
        }
      });
    },
    toolbarProfiles_reload() {
      const that = this;
      const title = "加载个人信息工具栏";
      const mydata = [
        {
          id: "login",
          value: "登录",
        },
        {
          id: "realname",
          value: "",
          icon: "dxi dxi-view-sequential",
          items: [
            { value: "设置" },
            { value: "注销", id: "logout" },
            { value: "应用系统导航", id: "hao" },
          ],
          hidden: this.getOption("src") == "welcome",
        },
      ];
      this.toolbarProfiles.data.parse(mydata);
      if (this.getOption("src") == "welcome") return;
      this.toolbarProfilesUserinfo_reload();
    },
    toolbarProfiles_destroy() {
      const that = this;
      this.toolbarProfiles.data.removeAll();
      AwaitRedrawDHX().then(() => {
        that.toolbarProfiles && (that.toolbarProfiles.destructor(), that.toolbarProfiles = null);
      });
    },
    toolbarProfilesUserinfo_reload() {
      const that = this;
      const title = "加载用户信息";
      
      // // 检查是否有模拟用户信息
      // const mockUser = this.getMockUser();
      // if (mockUser && mockUser.realname && typeof mockUser.realname === 'string') {
      //   // 使用模拟用户信息
      //   try {
      //     that.toolbarProfiles.show("realname");
      //     that.toolbarProfiles.data.update("realname", {
      //       value: mockUser.realname,
      //     });
      //     that.toolbarProfiles.hide("login");
      //     Helpers.messageX(`模拟登录成功：${mockUser.realname} (${mockUser.role})`, title);
      //     console.log("toolbarProfilesUserinfo_reload 成功加载模拟用户");
      //   } catch (error) {
      //     console.error("toolbarProfilesUserinfo_reload 更新失败:", error);
      //   }
      //   return;
      // }

      // 原有的API调用逻辑（在真实环境中使用）
      AjaxDHX.get("/profile/action").then(res => {
        // 🔍 输出完整响应到控制台
        console.log('=== Profile API Response ===');
        console.log('响应类型:', res.type);
        console.log('完整数据:', res.data);
        if (res.data?.debug) {
          console.log('🐛 调试信息:', res.data.debug);
        }
        console.log('===========================');
        
        switch (res.type) {
          case "success":
            that.toolbarProfiles.data.update("realname", {
              value: res.data.realname,
            });
            that.toolbarProfiles.hide("login");
            Helpers.messageX(res.msg, title);
            break;
          case "warning":
            that.toolbarProfiles.hide("realname");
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
    toolbarProfiles_destroy() {
      const that = this;
      this.toolbarProfiles.data.removeAll();
      AwaitRedrawDHX().then(() => {
        that.toolbarProfiles && (that.toolbarProfiles.destructor(), that.toolbarProfiles = null);
      });
    },
    
    // 5
    openRoleSwitcher() {
      if (!this.roleSwitcher) {
        this.roleSwitcher = RoleSwitcher();
      }
      this.roleSwitcher.init();
    },
    
    // 6
    openDemoModeToggle() {
      if (!this.demoModeToggle) {
        this.demoModeToggle = DemoModeToggle();
      }
      this.demoModeToggle.init();
    },

    // 7 - 模拟用户管理方法
    simulateLogin() {
      console.log("simulateLogin - localStorage.userRole:", localStorage.getItem("userRole"));
      console.log("simulateLogin - localStorage.mockUser:", localStorage.getItem("mockUser"));
      
      const currentRole = localStorage.getItem("userRole") || "student";
      console.log("simulateLogin - 当前角色:", currentRole);
      
      const mockUsers = {
        student: {
          id: 1001,
          realname: "张三同学",
          role: "student",
          roleText: "学生",
          email: "zhangsan@student.edu.cn"
        },
        teacher: {
          id: 2001,
          realname: "李老师",
          role: "teacher", 
          roleText: "教师",
          email: "liteacher@school.edu.cn"
        },
        assistant: {
          id: 3001,
          realname: "王助教",
          role: "assistant",
          roleText: "助教", 
          email: "wangassistant@school.edu.cn"
        }
      };
      
      const mockUser = mockUsers[currentRole];
      console.log("simulateLogin - 生成的用户数据:", mockUser);
      
      localStorage.setItem("mockUser", JSON.stringify(mockUser));
      localStorage.setItem("userRole", currentRole);
      
      return mockUser;
    },

    getMockUser() {
      try {
        const mockUserStr = localStorage.getItem("mockUser");
        if (!mockUserStr) {
          console.log("localStorage中没有mockUser数据");
          return null;
        }
        const mockUser = JSON.parse(mockUserStr);
        console.log("getMockUser 解析成功:", mockUser);
        return mockUser;
      } catch (error) {
        console.error("getMockUser 解析失败:", error);
        return null;
      }
    },

    switchToRole(newRole) {
      console.log("LayoutNavbar switchToRole 被调用:", newRole);
      localStorage.setItem("userRole", newRole);
      this.simulateLogin();
      
      // 更新导航栏显示
      const mockUser = this.getMockUser();
      console.log("mockUser:", mockUser);
      
      if (mockUser && mockUser.realname && typeof mockUser.realname === 'string') {
        try {
          this.toolbarProfiles.show("realname");
          this.toolbarProfiles.data.update("realname", {
            value: mockUser.realname,
          });
          console.log("工具栏更新成功");
        } catch (error) {
          console.error("工具栏更新失败:", error);
        }
        
        // 重新加载导航栏标签以显示角色对应的页面
        console.log("重新加载导航栏标签...");
        this.tabbarNavs_reload();
        
        // 显示切换成功消息
        Helpers.messageX(`已切换到${mockUser.roleText}身份：${mockUser.realname}`, "角色切换");
      } else {
        console.error("mockUser 数据无效:", mockUser);
        Helpers.messageX(`角色切换到${newRole}（数据错误）`, "角色切换");
      }
      
      // 延迟刷新页面以应用新角色，让用户看到切换成功的消息
      setTimeout(() => {
        console.log("角色切换完成，刷新页面...");
        window.location.reload();
      },600);
    },
  };
  return o;
}

// // 将LayoutNavbar暴露到全局，供RoleSwitcher使用
// if (typeof window !== 'undefined') {
//   window.LayoutNavbar = null; // 初始化为null，将在组件实例化时设置
// }

export { LayoutNavbar };
