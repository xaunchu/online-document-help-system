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
  device: "desktop",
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
    if (args.device != "undefined") this.device = args.device;
    this.layoutNavbar_init(args);
    return this.layoutNavbar;

  },
  reload(args = {}) {
    this.layoutNavbar_reload(args);
  },
  layoutNavbar_init(args = {}) {
    this.layoutNavbar_create();
    this.layoutNavbar_event();
    return this.layoutNavbar;
  },
  layoutNavbar_create(args = {}) {
    this.layoutNavbar = new LayoutDHX(null, {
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
    this.layoutNavbar.getCell("toolbarLogo").attach(this.toolbarLogo_init());
    this.layoutNavbar.getCell("tabbarNavs").attach(this.tabbarNavs_init(args));
    this.layoutNavbar.getCell("toolbarProfiles").attach(this.toolbarProfiles_init());
    return this.layoutNavbar;
  },
  layoutNavbar_event() { },
  layoutNavbar_reload(args) {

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
    this.toolbarLogo_reload();
    return this.toolbarLogo;
  },
  toolbarLogo_create() {
    this.toolbarLogo = new ToolbarDHX(null, {
      data: this.datatoolbarLogo,
    });
    return this.toolbarLogo;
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
    this.tabbarNavs_create();
    this.tabbarNavs_event();
    return this.tabbarNavs;
  },
  tabbarNavs_create() {
    this.tabbarNavs = new TabbarDHX(null, {
      mode: this.device == "phone" ? "bottom" : "top",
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
    return this.tabbarNavs;
  },
  tabbarNavs_event() { },
  tabbarNavs_reload() {
    // this.tabbarNavs.setActive("layoutDiscoveryManager");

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