import {
  ajax as AjaxDHX,
  awaitRedraw as AwaitRedrawDHX,
  DataCollection,
  Layout as LayoutDHX,
  List as ListDHX,
  Tabbar as TabbarDHX,
  Toolbar as ToolbarDHX,
  TreeCollection,
  Window as WindowDHX,
} from "dhx-suite-package";
import dayjs from "dayjs";
import relativeTime from "dayjs/plugin/relativeTime";
import "dayjs/locale/zh-cn";
dayjs.locale("zh-cn");
dayjs.extend(relativeTime);

import { GStack, Helpers } from "../kinghelpers";
//import { LayoutClientsystems } from "./LayoutClientsystems";

function LayoutDashboard() {
  const o = ({
    options: { _initted: false },
    oLayoutClientsystems: null,
    // 0
    layoutDashboard: null,
    // 1
    toolbarArticles: null,
    datatoolbarArticles: new TreeCollection(),
    // 2
    listArticles: null,
    datalistArticles: new DataCollection(),
    // 3
    viditorArticle: null,
    // 4
    sidebarArticle: null,
    datasidebarArticle: new TreeCollection(),

    frame() {
      return this.layoutDashboard;
    },
    framename() {
      return "layoutDashboard";
    },
    initted() {
      return this.options._initted;
    },
    init(args = {}) {
      this.options = {
        ...this.options,
        ...args,
      };
      //  this.oLayoutClientsystems = LayoutClientsystems();
      this.layoutDashboard_init();
      this.options._initted = true;
      return this.frame();
    },
    reload() {
      this.layoutDashboard_reload();
    },
    destroy() {
      this.layoutDashboard_destroy();
      this.options._initted = false;
    },
    //
    layoutDashboard_init() {
      this.layoutDashboard_create();
      this.layoutDashboard_event();

      this.layoutDashboard.getCell("toolbarArticles").attach(this.toolbarArticles_init());
      this.layoutDashboard.getCell("listArticles").attach(this.listArticles_init());

      return this.layoutDashboard;
    },
    layoutDashboard_create() {
      this.layoutDashboard = new LayoutDHX(null, {
        type: "line",
        cols: [
          {
            id: "colArticles",
            header: "文章列表",
            width: 500,
            resizable: true,
            collapsable: true,
            rows: [
              {
                id: "toolbarArticles",
                height: "content",
              },
              {
                id: "listArticles",
              },
            ]
          },
          {
            id: "viditorArticle",
          },
          {
            id: "sidebarArticle",
          },
        ]
      });
      return this.frame();
    },
    layoutDashboard_event() { },
    layoutDashboard_reload() {
      this.toolbarArticles_reload();
      this.listArticles_reload(true);
    },
    layoutDashboard_destroy() {
      const that = this;
      AwaitRedrawDHX().then(() => {
        that.layoutDashboard && (that.layoutDashboard.destructor(), that.layoutDashboard = null);
      });
    },
    // 1
    toolbarArticles_init() {
      this.toolbarArticles_create();
      this.toolbarArticles_event();

      return this.toolbarArticles;
    },
    toolbarArticles_create() {
      this.toolbarArticles = new ToolbarDHX(null, {
        data: this.datatoolbarArticles,
      });
      return this.toolbarArticles;
    },
    toolbarArticles_event() {
      const that = this;
      this.toolbarArticles.events.on("click", id => {
        that.listArticles_reload(true);
      });
      this.toolbarArticles.events.on("inputChange", id => {
        if (id == "keywords") {
          that.listArticles_reload();
        }
      });
    },
    toolbarArticles_reload() {
      const mydata = [
        {
          id: "latest",
          icon: "mdi mdi-clock",
          tooltip: "最新",
          group: "sortby",
          twoState: true,
          active: true
        },
        {
          id: "clicks",
          icon: "mdi mdi-button-pointer",
          tooltip: "点击最多",
          group: "sortby",
          twoState: true,
          active: false
        },
        {
          id: "comments",
          icon: "mdi mdi-comment",
          tooltip: "评论最多",
          group: "sortby",
          twoState: true,
          active: false
        },
        {
          id: "favorites",
          icon: "mdi mdi-heart",
          tooltip: "收藏最多",
          group: "sortby",
          twoState: true,
          active: false
        },
        {
          id: "likes",
          icon: "mdi mdi-thumb-up",
          tooltip: "点赞最多",
          group: "sortby",
          twoState: true,
          active: false
        },
        {
          type: "spacer",
        },
        {
          id: "keywords",
          type: "input",
          width: 150,
          placeholder: "标题关键字",
        },
        {
          id: "refresh",
          icon: "mdi mdi-refresh",
        },
        {
          id: "collpase",
          icon: "mdi mdi-chevron-left",
        },
      ];
      this.datatoolbarArticles.parse(mydata);
    },
    toolbarArticles_destroy() {
      const that = this;
      this.datatoolbarArticles.removeAll();
      AwaitRedrawDHX().then(() => {
        that.toolbarArticles && (that.toolbarArticles.destructor(), that.toolbarArticles = null);
      });
    },
    getKeywords_toolbarArticles() {
      return Helpers.getInputValue_toolbar(this.toolbarArticles, "keywords");
    },
    getActiveSortby_toolbarArticles() {
      var sortby;
      this.datatoolbarArticles.forEach(elem => {
        if (elem.group == "sortby" && elem.active) {
          sortby = elem.id;
          return false;
        }
      });
      return sortby;
    },
    // 2
    listArticles_init() {
      this.listArticles_create();
      this.listArticles_event();

      return this.listArticles;
    },
    listArticles_create() {
      const that = this;
      this.listArticles = new ListDHX(null, {
        data: this.datalistArticles,
        itemHeight: 60,
        template: item => {
          const sortby = that.getActiveSortby_toolbarArticles();
          var subject;
          switch (sortby) {
            case "clicks":
              subject = `<span class="mdi mdi-button-pointer" style="text-align:right;"> ${item.clicks ?? 0}</span>`;
              break;
            case "comments":
              subject = `<span class="mdi mdi-comment" style="text-align:right;"> ${item.comments ?? 0}</span>`;
              break;
            case "favorites":
              subject = `<span class="mdi mdi-heart" style="text-align:right;"> ${item.favorites ?? 0}</span>`;
              break;
            case "likes":
              subject = `<span class="mdi mdi-thumb-up" style="text-align:right;"> ${item.likes ?? 0}</span>`;
              break;
            default:
              subject = `<span class="mdi mdi-clock" style="text-align:right;"> ${dayjs.unix(item.modifytime).toNow()}</span>`;
          }
          var row1 = `<div style="display:flex;justify-content: space-between;">
                    <span class="mdi mdi-book-open-outline" style="text-align:left;color:blue;"><b> ${item.title}</b></span>
                    ${subject}
                  </div>`;
          var row2 = `<div style="display:flex;justify-content: space-between;">
                    <span style="text-align:left;color: rgba(0, 0, 0, 0.5);font-size: 0.9em;text-indent: 1em;">${dayjs.unix(item.modifytime).format("YYYY-MM-DD HH:mm:ss")}</span>
                    <span style="text-align:right;color: rgba(0, 0, 0, 0.5);font-size: 0.9em;"><b> ${item.realname}</b></span>
                  </div>`;
          return row1 + row2;
        },
      });
      return this.listArticles;
    },
    listArticles_event() { },
    listArticles_reload(sel = false) {
      const that = this;
      const title = "获取文章列表";
      this.getActiveSortby_toolbarArticles();
      AjaxDHX.get("/dashboard/articles/dataset", {
        sortby: this.getActiveSortby_toolbarArticles(),
        keywords: this.getKeywords_toolbarArticles(),
      }).then(res => {
        switch (res.type) {
          case "success":
            that.datalistArticles.parse(res.data.articles);
            if (sel) that.selectDefaultItems_listArticles();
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
    listArticles_destroy() {
      const that = this;
      this.datalistArticles.removeAll();
      AwaitRedrawDHX().then(() => {
        that.listArticles && (that.listArticles.destructor(), that.listArticles = null);
      });
    },
    selectDefaultItems_listArticles() {
      Helpers.selectDefaultItems_list(this.listArticles);
    },
    // 3
    // 4
    // 5
  });
  return o;
}
export {
  LayoutDashboard
}