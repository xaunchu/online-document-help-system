import {
  Layout as LayoutDHX,
  TreeCollection,
  Sidebar as SidebarDHX,
} from "dhx-suite-package";
import { Helpers, GStack } from "../kinghelpers";
import { LayoutStatistics } from "./Statistics/LayoutStatistics"; // 1
import { LayoutMemos } from "./Memos/LayoutMemos"; // 2
import { LayoutArticles } from "./Articles/LayoutArticles"; // 3
import { LayoutAlbums } from "./Albums/LayoutAlbums";       // 4
import { LayoutCategories } from "./Categories/LayoutCategories"; // 5

function LayoutMy() {
  const o = ({
    options: {
      _initted: false,
      oGStack: null,
      articleid: null,
      orgid: 0,
      activetab: localStorage.getItem("activetab_My") ?? "LayoutArticles",
    },
    // 0
    layoutMy: null,
    // 1
    sidebarMy: null,
    // 2
    oLayoutStatistics: null,  // 1
    oLayoutMemos: null,       // 2
    oLayoutArticles: null,    // 3
    oLayoutAlbums: null,      // 4
    oLayoutCategories: null,  // 5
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
        this.oLayoutStatistics = LayoutStatistics(); // 1
        this.oLayoutMemos = LayoutMemos();          // 2
        this.oLayoutArticles = LayoutArticles();    // 3
        this.oLayoutAlbums = LayoutAlbums();        // 4
        this.oLayoutCategories = LayoutCategories();// 5
        this.layoutMy_init();
        this.setOption("oGStack", new GStack(this, this.layoutMy.getCell("cellContainer")));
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
      // this.layoutMy.getCell("layoutContainer").attach(this.oLayoutArticles.init());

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
            id: "cellContainer",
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
    },
    layoutMy_destroy() {
      const that = this;
      this.sidebarMy_destroy(),
        this.oLayoutStatistics.destroy(),
        this.oLayoutMemos.destroy(),
        this.oLayoutArticles.destroy(),
        this.oLayoutAlbums.destroy(),
        this.oLayoutCategories.destroy();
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
        switch (id) {
          case "toggle":
            that.sidebarMy.toggle();
            that.sidebarMy.data.getItem("toggle").icon = that.sidebarMy.isCollapsed()
              ? "mdi mdi-forwardburger"
              : "mdi mdi-backburger";
            break;
          case "LayoutStatistics":
          case "LayoutMemos":
          case "LayoutArticles":
          case "LayoutAlbums":
          case "LayoutCategories":
            that.setOption("activetab", id);
            localStorage.setItem("activetab_My", id);
            that.cellContainer_reload();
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
      this.cellContainer_reload(true);
    },
    sidebarMy_destroy() {
      const that = this;
      this.sidebarMy.data.removeAll();
      AwaitRedrawDHX().then(() => {
        that.sidebarMy && (that.sidebarMy.destructor(), that.sidebarMy = null);
      });
    },
    // 2
    cellContainer_reload(refreshall = false) {
      if (this.getOption("orgid") === null || this.getOption("activetab") == null) {
        // 部门列表 和 tabbar数据准备有先后，只有当两者均准备好才进行数据刷新
        return;
      }
      const that = this;
      if (refreshall) {
        // 对所有initted()的模块进行刷新
        if (this.oLayoutStatistics.initted()) {
          this.oLayoutStatistics.setOption("orgid", this.getOption("orgid"));
          this.oLayoutStatistics.reload();
        } else if (this.getOption("activetab") == "LayoutStatistics") {
          this.getOption("oGStack").justload(this.oLayoutStatistics, { orgid: that.getOption("orgid") });
        }

        if (this.oLayoutMemos.initted()) {
          this.oLayoutMemos.setOption("orgid", that.getOption("orgid"));
          this.oLayoutMemos.reload();
        } else if (this.getOption("activetab") == "LayoutMemos") {
          this.getOption("oGStack").justload(this.oLayoutMemos, { orgid: that.getOption("orgid") });
        }

        if (this.oLayoutArticles.initted()) {
          this.oLayoutArticles.setOption("orgid", that.getOption("orgid"));
          this.oLayoutArticles.reload();
        } else if (this.getOption("activetab") == "LayoutArticles") {
          this.getOption("oGStack").justload(this.oLayoutArticles, { orgid: that.getOption("orgid") });
        }

        if (this.oLayoutAlbums.initted()) {
          this.oLayoutAlbums.setOption("orgid", that.getOption("orgid"));
          this.oLayoutAlbums.reload();
        } else if (this.getOption("activetab") == "LayoutAlbums") {
          this.getOption("oGStack").justload(this.oLayoutAlbums, { orgid: that.getOption("orgid") });
        }

        if (this.oLayoutCategories.initted()) {
          this.oLayoutCategories.setOption("orgid", that.getOption("orgid"));
          this.oLayoutCategories.reload();
        } else if (this.getOption("activetab") == "LayoutCategories") {
          this.getOption("oGStack").justload(this.oLayoutCategories, { orgid: that.getOption("orgid") });
        }

        return;
      }
      // refreshall=false，只需加载用户选择的tab即可
      switch (this.getOption("activetab")) {
        case "LayoutStatistics":
          this.getOption("oGStack").justload(this.oLayoutStatistics, { orgid: that.getOption("orgid") });
          break;
        case "LayoutMemos":
          this.getOption("oGStack").justload(this.oLayoutMemos, { orgid: that.getOption("orgid") });
          break;
        case "LayoutArticles":
          this.getOption("oGStack").justload(this.oLayoutArticles, { orgid: that.getOption("orgid") });
          break;
        case "LayoutAlbums":
          this.getOption("oGStack").justload(this.oLayoutAlbums, { orgid: that.getOption("orgid") });
          break;
        case "LayoutCategories":
          this.getOption("oGStack").justload(this.oLayoutCategories, { orgid: that.getOption("orgid") });
          break;
      }
      return;
    },
  });
  return o;
}
export { LayoutMy }
