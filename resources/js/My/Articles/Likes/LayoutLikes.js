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

function LayoutLikes() {
  const o = ({
    options: {
      _initted: false,
      articleid: null,
    },
    // 0
    layoutLikes: null,
    // 1.Row1
    toolbarLikes: null,
    datatoolbarLikes: new TreeCollection(),
    // 2.Row2
    gridLikes: null,
    datagridLikes: new DataCollection(),

    frame() {
      return this.layoutLikes;
    },
    framename() {
      return "layoutLikes";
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
      this.layoutLikes_init();
      //// 以下为容器堆栈初始化，如果当前模块有容器的话启用
      // this.options.oGStack = new GStack(this, this.layoutTop.getCell("layoutMain"));
      this.options._initted = true;

      return this.frame();
    },
    reload() {
      this.layoutLikes_reload();
    },
    destroy() {
      this.layoutLikes_destroy();
      this.options._initted = false;
    },

    updateArticleid(articleid) {
      this.options.articleid = articleid;
      this.gridLikes_reload(true);
    },
    // 0
    layoutLikes_init() {
      this.layoutLikes_create();
      this.layoutLikes_event();

      this.layoutLikes.getCell("toolbarLikes").attach(this.toolbarLikes_init());
      this.layoutLikes.getCell("gridLikes").attach(this.gridLikes_init());

      return this.layoutLikes;
    },
    layoutLikes_create() {
      this.layoutLikes = new LayoutDHX(null, {
        type: "line",
        rows: [
          {
            id: "toolbarLikes",
            height: "content",
          },
          {
            id: "gridLikes",
          },
        ],
      });
      return this.layoutLikes;
    },
    layoutLikes_event() {
      const that = this;
    },
    layoutLikes_reload() {
      this.toolbarLikes_reload();
      this.gridLikes_reload(true);
    },
    layoutLikes_destroy() {
      const that = this;
      this.toolbarLikes_destroy(), this.gridLikes_destroy();
      AwaitRedrawDHX().then(() => {
        that.layoutLikes && (that.layoutLikes.destructor(), that.layoutLikes = null);
      });
    },
    // 1
    toolbarLikes_init() {
      this.toolbarLikes_create();
      this.toolbarLikes_event();

      return this.toolbarLikes;
    },
    toolbarLikes_create() {
      this.toolbarLikes = new ToolbarDHX(null, {
        data: this.datatoolbarLikes,
      });
      return this.toolbarLikes;
    },
    toolbarLikes_event() {
      const that = this;
      this.toolbarLikes.events.on("click", id => {
        switch (id) {
          case "refresh":
            that.toolbarLikes.setState({ keywords: "" });
            that.gridLikes_reload(true);
            break;
        }
      });
      this.toolbarLikes.events.on("inputChange", id => {
        switch (id) {
          case "keywords":
            that.gridLikes_reload();
            break;
        }
      });
    },
    toolbarLikes_reload() {
      const mydata = [
        {
          type: "text",
          value: "点赞人员：",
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
      this.datatoolbarLikes.parse(mydata);
    },
    toolbarLikes_destroy() {
      const that = this;
      this.datatoolbarLikes.removeAll();
      AwaitRedrawDHX().then(() => {
        that.toolbarLikes && (that.toolbarLikes.destructor(), that.toolbarLikes = null);
      });
    },
    getKeywords_toolbarLikes() {
      return Helpers.getInputValue_toolbar(this.toolbarLikes, "keywords");
    },

    // 2
    gridLikes_init() {
      this.gridLikes_create();
      this.gridLikes_event();

      return this.gridLikes;
    },
    gridLikes_create() {
      const that = this;
      this.gridLikes = new GridDHX(null, {
        data: this.datagridLikes,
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
              return that.datagridLikes.getLength() - that.datagridLikes.getIndex(row.id);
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
      return this.gridLikes;
    },
    gridLikes_event() {
      const that = this;
    },
    gridLikes_reload(sel = false) {
      const that = this;
      const title = "获取我的文章的点赞列表";
      AjaxDHX.get("/my/articles/likes/dataset", {
        articleid: this.options.articleid,
        keywords: this.getKeywords_toolbarLikes(),
      }).then(res => {
        that.datagridLikes.removeAll();
        switch (res.type) {
          case "success":
            that.datagridLikes.parse(res.data.likes);
            if (sel) that.selectDefaultRows_gridLikes();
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
    gridLikes_destroy() {
      const that = this;
      this.datagridLikes.removeAll();
      AwaitRedrawDHX().then(() => {
        that.gridLikes && (that.gridLikes.destructor(), that.gridLikes = null);
      });
    },
    selectDefaultRows_gridLikes() {
      Helpers.selectDefaultRows_grid(this.gridLikes);
    },
  });
  return o;
}

export {
  LayoutLikes
}
