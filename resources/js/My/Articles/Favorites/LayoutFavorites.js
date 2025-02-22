import {
  ajax as AjaxDHX,
  awaitRedraw as AwaitRedrawDHX,
  DataCollection,
  Grid as GridDHX,
  Layout as LayoutDHX,
  List as ListDHX,
  Popup as PopupDHX,
  Sidebar as SidebarDHX,
  Toolbar as ToolbarDHX,
  Tree as TreeDHX,
  TreeCollection,
  Window as WindowDHX,
  tooltip,
} from "dhx-suite-package";
import dayjs from "dayjs";
import relativeTime from "dayjs/plugin/relativeTime";
import "dayjs/locale/zh-cn";
dayjs.locale("zh-cn");
dayjs.extend(relativeTime);
import { Helpers } from "../../../kinghelpers";

function LayoutFavorites() {
  const o = ({
    options: {
      _initted: false,
      articleid: null,
    },
    // 0
    layoutFavorites: null,
    // 1.Row1
    toolbarFavorites: null,
    datatoolbarFavorites: new TreeCollection(),
    // 2.Row2
    gridFavorites: null,
    datagridFavorites: new DataCollection(),

    frame() {
      return this.layoutFavorites;
    },
    framename() {
      return "layoutFavorites";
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
      // this.oLayoutNavbar = LayoutNavbar();
      this.layoutFavorites_init();
      //// 以下为容器堆栈初始化，如果当前模块有容器的话启用
      // this.options.oGStack = new GStack(this, this.layoutTop.getCell("layoutMain"));
      this.options._initted = true;

      return this.frame();
    },
    reload() {
      this.layoutFavorites_reload();
    },
    destroy() {
      this.layoutFavorites_destroy();
      this.options._initted = false;
    },

    updateArticleid(articleid) {
      this.options.articleid = articleid;
      this.gridFavorites_reload(true);
    },
    // 0
    layoutFavorites_init() {
      this.layoutFavorites_create();
      this.layoutFavorites_event();

      this.layoutFavorites.getCell("toolbarFavorites").attach(this.toolbarFavorites_init());
      this.layoutFavorites.getCell("gridFavorites").attach(this.gridFavorites_init());

      return this.layoutFavorites;
    },
    layoutFavorites_create() {
      this.layoutFavorites = new LayoutDHX(null, {
        type: "line",
        rows: [
          {
            id: "toolbarFavorites",
            height: "content",
          },
          {
            id: "gridFavorites",
          },
        ],
      });
      return this.layoutFavorites;
    },
    layoutFavorites_event() {
      const that = this;
    },
    layoutFavorites_reload() {
      this.toolbarFavorites_reload();
      this.gridFavorites_reload(true);
    },
    layoutFavorites_destroy() {
      const that = this;
      this.toolbarFavorites_destroy(), this.gridFavorites_destroy();
      AwaitRedrawDHX().then(() => {
        that.layoutFavorites && (that.layoutFavorites.destructor(), that.layoutFavorites = null);
      });
    },
    // 1
    toolbarFavorites_init() {
      this.toolbarFavorites_create();
      this.toolbarFavorites_event();

      return this.toolbarFavorites;
    },
    toolbarFavorites_create() {
      this.toolbarFavorites = new ToolbarDHX(null, {
        data: this.datatoolbarFavorites,
      });
      return this.toolbarFavorites;
    },
    toolbarFavorites_event() {
      const that = this;
      this.toolbarFavorites.events.on("click", id => {
        switch (id) {
          case "refresh":
            that.toolbarFavorites.setState({ keywords: "" });
            that.gridFavorites_reload(true);
            break;
        }
      });
      this.toolbarFavorites.events.on("inputChange", id => {
        switch (id) {
          case "keywords":
            that.gridFavorites_reload();
            break;
        }
      });
    },
    toolbarFavorites_reload() {
      const mydata = [
        {
          type: "text",
          value: "收藏人员：",
        },
        {
          id: "keywords",
          type: "input",
          placeholder: "请输入关键字",
          width: 160,
          tooltip:
            "可输入文集标题的部分关键字，可同时包含多个关键字，以空格分隔。",
          icon: "mdi mdi-magnify",
        },
        {
          id: "refresh",
          tooltip: "刷新",
          icon: "mdi mdi-rotate-right",
        },
        {
          type: "spacer",
        },
        {
          id: "close",
          type: "navItem",
          icon: "mdi mdi-close",
        }
      ];
      this.datatoolbarFavorites.parse(mydata);
    },
    toolbarFavorites_destroy() {
      const that = this;
      this.datatoolbarFavorites.removeAll();
      AwaitRedrawDHX().then(() => {
        that.toolbarFavorites && (that.toolbarFavorites.destructor(), that.toolbarFavorites = null);
      });
    },
    getKeywords_toolbarFavorites() {
      return Helpers.getInputValue_toolbar(this.toolbarFavorites, "keywords");
    },

    // 2
    gridFavorites_init() {
      this.gridFavorites_create();
      this.gridFavorites_event();

      return this.gridFavorites;
    },
    gridFavorites_create() {
      const that = this;
      this.gridFavorites = new GridDHX(null, {
        data: this.datagridFavorites,
        selection: "row",
        keyNavigation: true,
        multiselection: true,
        columns: [
          {
            id: "cntr",
            header: [{ text: "#", align: "center" }],
            align: "center",
            sortable: false,
            width: 80,
            template: (x, row) => {
              return that.datagridFavorites.getLength() - that.datagridFavorites.getIndex(row.id);
            },
          },
          {
            id: "realname",
            header: [{ text: "人员", align: "center" }],
            align: "center",
            sortable: true,
            autoWidth: true,
          },
          {
            id: "createtime",
            header: [{ text: "时间", align: "center" }],
            align: "center",
            sortable: true,
            template: createtime => {
              return dayjs.unix(createtime).fromNow();
            },
            tooltipTemplate: createtime => {
              return dayjs.unix(createtime).format("YYYY-MM-DD HH:mm:ss");
            },
          },
        ],
      });
      return this.gridFavorites;
    },
    gridFavorites_event() {
      const that = this;
    },
    gridFavorites_reload(sel = false) {
      const that = this;
      const title = "获取我的文章的收藏列表";
      AjaxDHX.get("/my/articles/favorites/dataset", {
        articleid: this.options.articleid,
        keywords: this.getKeywords_toolbarFavorites(),
      }).then(res => {
        that.datagridFavorites.removeAll();
        switch (res.type) {
          case "success":
            that.datagridFavorites.parse(res.data.favorites);
            if (sel) that.selectDefaultRows_gridFavorites();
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
    gridFavorites_destroy() {
      const that = this;
      this.datagridFavorites.removeAll();
      AwaitRedrawDHX().then(() => {
        that.gridFavorites && (that.gridFavorites.destructor(), that.gridFavorites = null);
      });
    },
    selectDefaultRows_gridFavorites() {
      Helpers.selectDefaultRows_grid(this.gridFavorites);
    },
  });
  return o;
}

export {
  LayoutFavorites
}
