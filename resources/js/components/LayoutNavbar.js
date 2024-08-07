import {
  ajax as AjaxDHX,
  awaitRedraw as AwaitRedrawDHX,
  // DataCollection,
  Toolbar as ToolbarDHX,
  TreeCollection,
  // List as ListDHX,
  // Window as WindowDHX,
  Layout as LayoutDHX,
  Tabbar as TabbarDHX,
} from "dhx-suite-package";
import { GStack, Helpers } from "../kinghelpers";

/**
 * 导航栏
 * 
 * 导航栏由3部分组成，分别是Logo区域、导航区域、个人信息区域。
 * Logo区域：显示项目Logo信息
 * 导航区域显示导航Tabbar标签，有：
 *    * 主页(dashboard)
 *    * 自然人(rawusers)
 *    * 管理(admin)
 *    * 我的(my)
 *    * 关于(aboutus)
 *  这些标签不一定全部显示。
 * 个人信息区域：显示登录状态，以及个人信息。
 * 
 * 接受的参数有：
 * {
 *  src:welcome|home,
 *  // welcome：表示当前用户尚未登录，Tab bar标签只显示“主页”和“关于”。
 *  // home:表示当前用户已登录。Tabbar除了显示“主页”和“关于”外，其他标签根据用户的权限来显示。
 * 
 *  activetab:取值为Tabbar标签的id，默认为“dashboard”
 * }
 * @returns 
 */
function LayoutNavbar() {
  const o = ({
    options: {
      _initted: false,
      src: "welcome",
      activetab: "dashboard",
    },
    // 0
    layoutNavbar: null,
    // 1
    toolbarLogo: null,
    datatoolbarLogo: new TreeCollection(),
    // 2
    tabbarNavs: null,
    // 3
    toolbarProfiles: null,
    datatoolbarProfiles: new TreeCollection(),

    frame() {
      return this.layoutNavbar;
    },
    framename() {
      return "layoutNavbar";
    },
    initted() {
      return this.options._initted;
    },

    init(args = {}) {
      this.options = {
        ...this.options,
        ...args,
      };
      this.layoutNavbar_init();
      this.options._initted = true;
      return this.frame();
    },
    reload() {
      this.layoutNavbar_reload();
    },
    destroy() {
      this.layoutNavbar_destroy();
      this.options._initted = false;
    },
    //
    layoutNavbar_init() {
      this.layoutNavbar_create();
      this.layoutNavbar_event();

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
            id: "toolbarProfiles",
            width: "content",
          },
        ]
      });
      this.layoutNavbar.getCell("toolbarLogo").attach(this.toolbarLogo_init());
      this.layoutNavbar.getCell("tabbarNavs").attach(this.tabbarNavs_init());
      this.layoutNavbar.getCell("toolbarProfiles").attach(this.toolbarProfiles_init());
      return this.layoutNavbar;
    },
    layoutNavbar_event() { },
    layoutNavbar_reload() {
      this.toolbarLogo_reload();
      this.tabbarNavs_reload();
      this.toolbarProfiles_reload();
    },
    layoutNavbar_destroy() {
      const that = this;
      this.toolbarLogo_destroy();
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
      this.toolbarLogo = new ToolbarDHX(null, {
        data: this.datatoolbarLogo,
      });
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
      })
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
      this.datatoolbarLogo.parse(mydata);
    },
    toolbarLogo_destroy() {
      this.datatoolbarLogo.removeAll();
      this.toolbarLogo && (this.toolbarLogo.destructor(), this.toolbarLogo = null);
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
        activeTab: "layoutDashboard",
        views: [
          { id: "layoutDashboard", tab: "主页" },
          { id: "layoutCategories", tab: "类别" },
          { id: "layoutAudits", tab: "审核" },
          { id: "layoutCourses", tab: "课程" },
          { id: "layoutMy", tab: "我的" },
          { id: "layoutAboutus", tab: "关于" },
        ],
      });
      return this.tabbarNavs;
    },
    tabbarNavs_event() { },
    tabbarNavs_reload() {
      const that = this;
      switch (this.options.src) {
        case "viewarticle":
          this.tabbarNavs.removeTab("layoutDashboard");
          this.tabbarNavs.removeTab("layoutCategories");
          this.tabbarNavs.removeTab("layoutAudits");
          this.tabbarNavs.removeTab("layoutCourses");
          this.tabbarNavs.removeTab("layoutMy");
          this.tabbarNavs.removeTab("layoutAboutus");
          break;
        case "welcome":
          this.tabbarNavs.removeTab("layoutCategories");
          this.tabbarNavs.removeTab("layoutAudits");
          this.tabbarNavs.removeTab("layoutCourses");
          this.tabbarNavs.removeTab("layoutMy");
          break;
        case "home":
          break;
      }
    },
    tabbarNavs_destroy() { },
    // 3
    toolbarProfiles_init() {
      this.toolbarProfiles_create();
      this.toolbarProfiles_event();
      return this.toolbarProfiles;
    },
    toolbarProfiles_create() {
      this.toolbarProfiles = new ToolbarDHX(null, {
        data: this.datatoolbarProfiles,
      });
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
        }
      });
    },
    toolbarProfiles_reload() {
      const that = this;
      const title = "加载个人信息工具栏";
      const mydata = [
        {
          type: "spacer",
        },
        {
          id: "orgid",
          value: "",
          tooltip: "所在单位",
        },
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
            { value: "切换身份" },
            { value: "注销", id: "logout" },
          ],
        },
      ];
      this.datatoolbarProfiles.parse(mydata);
      AjaxDHX.get("/profile/action").then(res => {
        switch (res.type) {
          case "success":
            that.datatoolbarProfiles.update('realname', {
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

    },
  });
  return o;
}


export {
  LayoutNavbar
}