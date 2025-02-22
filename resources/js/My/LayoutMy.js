import {
  Layout as LayoutDHX,
  TreeCollection,
  Sidebar as SidebarDHX,
} from "dhx-suite-package";
import { Helpers, GStack } from "../kinghelpers";
import { LayoutArticles } from "./Articles/LayoutArticles";
import { LayoutAlbums } from './Albums/LayoutAlbums';
// import { LayoutMineCategories } from './LayoutMineCategories';

function LayoutMy() {
  const o = ({
    options: {
      _initted: false,
      oGStack: null,
      articleid: null,
      orgid: null,
      activetab: localStorage.getItem("activetab_My") ?? "LayoutArticles",
    },
    // 0
    layoutMy: null,
    // 1
    sidebarMy: null,
    // 2

    oLayoutArticles: null,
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
      return this.layoutMy;
    },
    framename() {
      return "layoutMy";
    },
    initted() {
      return this.getOption("_initted");
    },
    init(args = {}) {
      this.setOptions(args);

      if (!this.initted()) {
        this.oLayoutArticles = LayoutArticles();
        this.oLayoutAlbums = LayoutAlbums();
        this.layoutMy_init();
        this.setOption("oGStack", new GStack(this, this.layoutMy.getCell("layoutContainer")));
        this.setOption("_initted", true);
      }

      return this.frame();
    },
    reload() {
      this.layoutMy_reload();
    },
    destroy() {
      this.layoutMy_destroy();
      this.setOption("_initted", false);
    },

    // 0
    layoutMy_init() {
      const that = this;
      this.layoutMy_create();
      this.layoutMy_event();

      this.layoutMy.getCell("sidebarMy").attach(this.sidebarMy_init());
      this.layoutMy.getCell("layoutContainer").attach(this.oLayoutArticles.init());

      return this.layoutMy;
    },
    layoutMy_create() {
      this.layoutMy = new LayoutDHX(null, {
        cols: [
          {
            id: "sidebarMy",
            width: "content",
          },
          {
            id: "layoutContainer",
          },
        ],
      });
      return this.layoutMy;
    },
    layoutMy_event() {

    },
    layoutMy_reload() {
      const that = this;
      this.sidebarMy_reload();
      this.oLayoutArticles.reload();
      this.oLayoutAlbums.reload();
    },
    layoutMy_destroy() {
      const that = this;
      this.sidebarMy_destroy(), this.oLayoutArticles.destroy();
      AwaitRedrawDHX().then(() => {
        that.layoutMy && (that.layoutMy.destructor(), that.layoutMy = null);
      });
    },
    // 1
    sidebarMy_init() {
      this.sidebarMy_create();
      this.sidebarMy_event();

      return this.sidebarMy;
    },
    sidebarMy_create() {
      this.sidebarMy = new SidebarDHX(null, {
        collapsed: true,
      });
      return this.sidebarMy;
    },
    sidebarMy_event() {
      const that = this;
      this.sidebarMy.events.on("click", id => {
        console.log(`Sidebar item clicked: ${id}`);  // 调试输出
        switch (id) {
          case "toggle":
            that.sidebarMy.toggle();
            that.sidebarMy.data.getItem("toggle").icon = that.sidebarMy.isCollapsed()
              ? "mdi mdi-forwardburger"
              : "mdi mdi-backburger";
            break;
          case "articles":
            that.options.oGStack.justload(this.oLayoutArticles);
            break;
          case "albums":
            that.options.oGStack.justload(this.oLayoutAlbums);
            break;
        }
      });
    },
    sidebarMy_reload() {
      const that = this;
      const mydata = [
        {
          id: "toggle",
          icon: "mdi mdi-forwardburger",
        },
        {
          type: "separator",
        },
        {
          id: "LayoutStatistics",
          value: "统计",
          tooltip: "统计",
          icon: "mdi mdi-chart-bar",
          twoState: true,
          group: "activetab",
          active: this.getOption("activetab") == "LayoutStatistics",
        },
        {
          id: "LayoutMemos",
          value: "速记",
          tooltip: "速记",
          icon: "mdi mdi-sticker",
          twoState: true,
          group: "activetab",
          active: this.getOption("activetab") == "LayoutMemos",
        },
        {
          id: "LayoutArticles",
          value: "文章",
          tooltip: "文章",
          icon: "mdi mdi-book-open-outline",
          twoState: true,
          group: "activetab",
          active: this.getOption("activetab") == "LayoutArticles",
        },
        {
          id: "LayoutAlbums",
          value: "文集",
          tooltip: "文集",
          icon: "mdi mdi-album",
          twoState: true,
          group: "activetab",
          active: this.getOption("activetab") == "LayoutAlbums",
        },
        {
          id: "LayoutCategories",
          value: "类别",
          tooltip: "类别",
          icon: "mdi mdi-grid",
          twoState: true,
          group: "activetab",
          active: this.getOption("activetab") == "LayoutCategories",
        },
      ];
      this.sidebarMy.data.parse(mydata);
    },
    sidebarMy_destroy() {
      const that = this;
      this.sidebarMy.data.removeAll();
      AwaitRedrawDHX().then(() => {
        that.sidebarMy && (that.sidebarMy.destructor(), that.sidebarMy = null);
      });
    },
    // 2
  });
  return o;
}
export {
  LayoutMy
}
