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
      this.setOptions(args);

      if (!this.initted()) {
        this.layoutNavbar_init();
        this.setOption("_initted", true);
      }
      return this.frame();
    },
    reload() {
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
      const views = [
        { id: "LayoutDashboard", tab: "主页" },
        { id: "LayoutCategories", tab: "类别" },
        { id: "LayoutAudits", tab: "审核" },
        { id: "LayoutCourses", tab: "课程" },
        { id: "LayoutAlbums", tab: "文集" },
        { id: "LayoutMy", tab: "我的" },
        { id: "LayoutAboutus", tab: "关于" },
      ];
      if (this.getOption("src") == "home") {
        tabids_absent = [];
      } else {
        tabids_absent = [
          "LayoutCategories",
          "LayoutAudits",
          "LayoutCourses",
          "LayoutAlbums",
          "LayoutMy",
        ];
      }
      tabids = [];
      views.forEach(tab => {
        if (tabids_absent.includes(tab.id)) return;
        that.tabbarNavs.addTab(tab);
        tabids.push(tab.id);
      });
      this.setOption("tabids", tabids);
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
      const that = this;
      const title = "加载部门列表";
      AjaxDHX.get("/general/organizations/dataset").then(res => {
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
            that.comboboxOrganizations.setValue(that.getOption("orgid"));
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
            { value: "切换身份" },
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
      AjaxDHX.get("/profile/action").then(res => {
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
  };
  return o;
}

export { LayoutNavbar };
