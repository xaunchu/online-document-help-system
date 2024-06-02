import {
  // ajax as AjaxDHX,
  awaitRedraw as AwaitRedrawDHX,
  // DataCollection,
  Toolbar as ToolbarDHX,
  TreeCollection,
  // List as ListDHX,
  // Window as WindowDHX,
  Layout as LayoutDHX,
  Tabbar as TabbarDHX,
} from "dhx-suite-package";
// import { Helpers } from "../kinghelpers";

const LayoutNavbar = ({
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

  init(args = {}) {
    return this.layoutNavbar_init(args);
  },
  layoutNavbar_init(args) {
    this.layoutNavbar = this.layoutNavbar_create();
    this.layoutNavbar_event();
    this.layoutNavbar_reload(args);
    return this.layoutNavbar;
  },
  layoutNavbar_create() {
    const mylayout = new LayoutDHX(null, {
      cols: [
        {
          id: "toolbarLogo",
          width: 350,
        },
        {
          id: "tabbarNavs",
        },
        {
          id: "toolbarProfiles",
          width: 350,
        },
      ]
    });
    return mylayout;
  },
  layoutNavbar_event() { },
  layoutNavbar_reload(args) {
    this.layoutNavbar.getCell("toolbarLogo").attach(this.toolbarLogo_init());
    this.layoutNavbar.getCell("tabbarNavs").attach(this.tabbarNavs_init(args));
    this.layoutNavbar.getCell("toolbarProfiles").attach(this.toolbarProfiles_init());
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
    this.toolbarLogo = this.toolbarLogo_create();
    this.toolbarLogo_event();
    this.toolbarLogo_reload();
    return this.toolbarLogo;
  },
  toolbarLogo_create() {
    const mytoolbar = new ToolbarDHX(null, {
      data: this.datatoolbarLogo,
    });
    return mytoolbar;
  },
  toolbarLogo_event() { },
  toolbarLogo_reload() {
    const that = this;
    const mydata = [
      {
        type: "title",
        html: "<div style='font-size: 23px;font-weight: 500;'><a href='/'>在线文档帮助系统</a></div>",
        tooltip: "在线文档帮助系统",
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
    this.tabbarNavs = this.tabbarNavs_create();
    this.tabbarNavs_event();
    this.tabbarNavs_reload();
    return this.tabbarNavs;
  },
  tabbarNavs_create() {
    var mytabbar = new TabbarDHX(null, {
      mode: "top",
      noContent: true,
      tabAlign: "center",
      activeTab: "layoutAboutUs",
      views: [
        { id: "layoutDiscoveryManager", tab: "发现" },
        { id: "layoutCategoriesManager", tab: "类别" },
        { id: "layoutAuditManager", tab: "审核" },
        { id: "tabbarMineManager", tab: "我的" },
        { id: "layoutAboutUs", tab: "关于我们" },
      ],
    });
    return mytabbar;
  },
  tabbarNavs_event() { },
  tabbarNavs_reload() {
    // this.tabbarNavs.setActive("layoutDiscoveryManager");

  },
  tabbarNavs_destroy() { },
  // 3
  toolbarProfiles_init() {
    this.toolbarProfiles = this.toolbarProfiles_create();
    this.toolbarProfiles_event();
    this.toolbarProfiles_reload();
    return this.toolbarProfiles;
  },
  toolbarProfiles_create() {
    const mytoolbar = new ToolbarDHX(null, {
      data: this.datatoolbarProfiles,
    });
    return mytoolbar;

  },
  toolbarProfiles_event() { },
  toolbarProfiles_reload() {
    const that = this;
    const mydata = [
      {
        type: "spacer",
      },
      {
        type: "title",
        html: "<div style='font-size: 23px;font-weight: 500;'><a href='/'>在线文档帮助系统</a></div>",
        tooltip: "在线文档帮助系统",
      },
    ];
    this.datatoolbarProfiles.parse(mydata);
  },
  toolbarProfiles_destroy() {

  },
});

export {
  LayoutNavbar
}