import {
  Layout as LayoutDHX,
  TreeCollection,
  Sidebar as SidebarDHX,
} from "dhx-suite-package";
import { Helpers, GStack } from "../kinghelpers";
import { LayoutVditor } from "../components/LayoutVditor";
// import { TabbarMineStatistics } from './TabbarMineStatistics';
// import { LayoutMineMemos } from './LayoutMineMemos';
import { LayoutArticles } from "./LayoutArticles";
// import { LayoutMineAlbums } from './LayoutMineAlbums';
// import { LayoutMineHomework } from './LayoutMineHomework';
// import { LayoutMineCategories } from './LayoutMineCategories';

function LayoutMy() {
  const o = ({
    options: {
      _initted: false,
      orgid: null,
    },
    // 0
    layoutMy: null,
    // 1
    sidebarMy: null,
    datasidebarMy: new TreeCollection(),
    // 2

    oLayoutArticles: null,
    oLayoutVditor: null,

    frame() {
      return this.layoutMy;
    },
    framename() {
      return "layoutMy";
    },
    initted() {
      return this.options._initted;
    },
    init(args = {}) {
      this.options = {
        ...this.options,
        ...args,
      };
      //// 以下为引用模块初始化
      this.oLayoutArticles = LayoutArticles();
      this.layoutMy_init();
      //// 以下为容器堆栈初始化，如果当前模块有容器的话启用
      this.options.oGStack = new GStack(this, this.layoutMy.getCell("layoutContainer"));
      this.options._initted = true;

      return this.frame();
    },
    reload() {
      this.layoutMy_reload();
    },
    destroy() {
      this.layoutMy_destroy();
      this.options._initted = false;
    },

    // 0
    layoutMy_init() {
      const that = this;
      this.layoutMy_create();
      this.layoutMy_event();

      this.layoutMy.getCell("sidebarMy").attach(this.sidebarMy_init());
      this.layoutMy.getCell("layoutContainer").attach(this.oLayoutArticles.init());

      // this.oLayoutVditor.toolbarVditor.events.on("click", id => {
      //   const title = "工具栏按钮点击";
      //   switch (id) {
      //     case "save":  // 保存，不关闭
      //       Helpers.alertX(that.oLayoutVditor.getValue(), title);
      //       break;
      //     case "cancel": // 取消
      //       break;
      //     case "ok": // 保存并关闭
      //       break;
      //   }
      // });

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
    },
    layoutMy_destroy() {
      const that = this;
      this.sidebarMy_destroy(), this.oLayoutArticles.destroy(), this.oLayoutVditor && this.oLayoutVditor.initted() ? this.oLayoutVditor.destroy() : "";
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
        data: this.datasidebarMy,
      });
      return this.sidebarMy;
    },
    sidebarMy_event() {
      const that = this;
      this.sidebarMy.events.on("click", id => {
        switch (id) {
          case "toggle":
            that.sidebarMy.toggle();
            that.datasidebarMy.getItem("toggle").icon = that.sidebarMy.isCollapsed()
              ? "mdi mdi-forwardburger"
              : "mdi mdi-backburger";
            break;
          case "articles":
            that.options.oGStack.justload(this.oLayoutArticles);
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
          id: "statistics",
          value: "统计",
          tooltip: "统计",
          icon: "mdi mdi-chart-bar",
        },
        {
          id: "memos",
          value: "速记",
          tooltip: "速记",
          icon: "mdi mdi-sticker",
        },
        {
          id: "articles",
          value: "文章",
          tooltip: "文章",
          icon: "mdi mdi-book-open-outline",
        },
        {
          id: "albums",
          value: "文集",
          tooltip: "文集",
          icon: "mdi mdi-album",
        },
        {
          id: "categories",
          value: "类别",
          tooltip: "类别",
          icon: "mdi mdi-grid",
        },
      ];
      this.datasidebarMy.parse(mydata);
    },
    sidebarMy_destroy() {
      const that = this;
      this.datasidebarMy.removeAll();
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
