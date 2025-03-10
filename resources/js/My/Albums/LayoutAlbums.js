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
import Vditor from 'vditor';
import VditorPreview from "vditor/dist/method.min";
import "vditor/dist/index.css";
import { Helpers, GStack } from "../../kinghelpers";

// 定义文集界面的 Layout
function LayoutAlbums() {
  const o = ({
    options: {
      _initted: false,
      orgid: null,
    },
    layoutAlbums: null,
    // 1
    popupCategories: null,


    // 1 add new album
    toolbarAlbums: null,
    datatoolbarAlbums: new TreeCollection(),
    // 2 albums tree
    treeAlbums: null,
    datatreeAlbums: new TreeCollection(),
    // 3 view
    vditorAlbums: null,
    // 4
    sidebarAlbums: null,
    datasidebarAlbums: new TreeCollection(),

    windowUpsertAlbum: null,

    frame() {
      return this.layoutAlbums;
    },
    framename() {
      return "layoutAlbums";
    },
    initted() {
      return this.options._initted;
    },
    init(args = {}) {
      this.options = {
        ...this.options,
        ...args,
      };
      this.layoutAlbums_init();
      this.options._initted = true;
      return this.frame();
    },
    reload() {
      this.layoutAlbums_reload();
    },

    destroy() {
      this.layoutAlbums_destroy();
      this._initted = false;
    },

    layoutAlbums_init() {
      this.layoutAlbums_create();
      this.layoutAlbums_event();

      this.layoutAlbums.getCell("toolbarAlbums").attach(this.toolbarAlbums_init());
      this.layoutAlbums.getCell("treeAlbums").attach(this.treeAlbums_init());
      this.layoutAlbums.getCell("sidebarAlbums").attach(this.sidebarAlbums_init());
      return this.layoutAlbums;
    },

    layoutAlbums_create() {
      this.layoutAlbums = new LayoutDHX(null, {
        type: "line",
        rows: [
          {
            id: "popupcategories",
            html: "文集",
            height: "content",
          },
          {
            cols: [
              {
                // colAlbums:左边栏，包含添加文集的按钮和文集的列表
                id: "colAlbums",
                header: "文集列表",
                width: 500,
                full: false,
                resizable: true,
                collapsable: true,
                rows: [
                  {
                    id: "toolbarAlbums",
                    height: "content",
                  },
                  {
                    id: "treeAlbums",
                    width: "100%",
                  },
                ],
              },
              {
                id: "vditorAlbums",
                height: "100%",
                padding: 10,
                css: "dhx_layout_cell_vditorArticle", //问题1：文集和文章的展示
                html: `<div id="vditorAlbums" style="width:100%;height:100%;"></div>`,
              },
              {
                id: "sidebarAlbums",
                width: "content",
              },
            ]
          },
        ],
      });
      return this.layoutAlbums;
    },
    layoutAlbums_event() {
      const that = this;
      // 折叠 or 展开
      this.layoutAlbums.getCell("colAlbums").events.on("afterCollapse", (e) => {
        that.layoutAlbums.getCell("colAlbums").config.full = true;
      });
      this.layoutAlbums.getCell("colAlbums").events.on("afterExpand", (e) => {
        that.layoutAlbums.getCell("colAlbums").config.full = false;
      });
    },
    layoutAlbums_reload() {
      this.popupCategories_event();
      this.toolbarAlbums_reload();
      this.treeAlbums_reload();
      this.sidebarAlbums_reload();
    },
    layoutAlbums_destroy() {
      const that = this;
      AwaitRedrawDHX().then(() => {
        that.layoutAlbums && (this.layoutAlbums.destructor(), (that.layoutAlbums = null));
      });
    },
    // popup
    popupCategories_init() {
      this.popupCategories_create();
      this.popupCategories_event();
      return this.popupCategories;
    },

    // 创建 popup 并获取分类数据
    popupCategories_create() {
      //this.popupCategories = new 
    },
    popupCategories_event() {

    },

    // 1
    toolbarAlbums_init() {
      this.toolbarAlbums_create();
      this.toolbarAlbums_event();

      return this.toolbarAlbums;
    },
    toolbarAlbums_create() {
      this.toolbarAlbums = new ToolbarDHX(null, {
        data: this.datatoolbarAlbums,
      });
      return this.toolbarAlbums;
    },
    toolbarAlbums_event() {
      const that = this;
      this.toolbarAlbums.events.on("click", (id) => {
        switch (id) {
          case "insert":
            that.tryUpsertAlbum(true);
            break;
          case "collapse":
            that.layoutDashboard.getCell("colAlbums").toggle();
            break;
        }
      });
    },
    toolbarAlbums_reload() {
      const mydata = [
        {
          id: "insert",
          icon: "mdi mdi-plus",
          tooltip: "添加",
          value: "add Album",
        },
        {
          type: "spacer",
        },
        {
          id: "refresh",
          icon: "mdi mdi-refresh",
        },
        {
          id: "collapse",
          icon: "mdi mdi-chevron-left",
        },
      ];
      this.datatoolbarAlbums.parse(mydata);
    },
    toolbarAlbums_destroy() {
      const that = this;
      this.datatoolbarAlbums.removeAll();
      AwaitRedrawDHX().then(() => {
        that.toolbarAlbums && (that.toolbarAlbums.destructor(), that.toolbarAlbums = null);
      });
    },

    // 2
    treeAlbums_init() {
      this.treeAlbums_create();
      this.treeAlbums_event();
      return this.treeAlbums;
    },
    treeAlbums_create() {
      const that = this;
      this.treeAlbums = new TreeDHX(null, {
        data: this.datatreeAlbums,
      });
      return this.treeAlbums;
    },
    treeAlbums_event() {
      const that = this;
      this.treeAlbums.events.on("afterSelect", id => {
        console.log(id);
        that.vditorAlbums_reload(id);
      });
    },
    treeAlbums_reload(sel = false) {
      const that = this;
      const title = "获取文集列表";
      AjaxDHX.get("/my/albums/categories/dataset").then(res => {
        switch (res.type) {
          case "success":
            that.datatreeAlbums.parse(res.data.categories);
            if (sel) that.selectDefaultItems_treeAlbums();
            Helpers.messageX(res.msg, title);
            break;
          case "warning":
            Helpers.messageX(res.msg, title);
            break;
          case "error":
            Helpers.alertX(res.msg, title);
            break;
        }
        console.log(this.datatreeAlbums);
      })
    },
    selectDefaultItems_treeAlbums() {
      Helpers.selectDefaultNode_tree(this.treeAlbums);
    },

    // 3
    vditorAlbums_init() {
      this.vditorAlbums_create();
      this.vditorAlbums_event();
    },
    vditorAlbums_create() {
      this.layoutAlbums.getCell("vditorAlbums").attachHTML(`<div id = "vditorAlbums"></div>`);
    },
    vditorAlbums_event() {

    },
    vditorAlbums_reload(id) {
      const that = this;
      const title = "加载文集内容";
      const res = that.datatreeAlbums.getItem(id);
      console.log(res);
      VditorPreview.preview(this.vditorAlbums, `# <font color=blue>${res.value}</font>\n` +
        res.content, {
        theme: {
          current: "light",
        },
        hljs: {
          style: "github",
          enable: true,
          lineNumber: true,
        },
        cdn: "/vditor",
      }
      );
    },

    // 4
    sidebarAlbums_init() {
      this.sidebarAlbums_create();
      this.sidebarAlbums_event();
      return this.sidebarAlbums;
    },
    sidebarAlbums_create() {
      const that = this;
      this.sidebarAlbums = new SidebarDHX(null, {
        collapsed: true,
        data: this.datasidebarAlbums,
      });
      return this.sidebarAlbums;
    },
    sidebarAlbums_event() {
      const that = this;
      this.sidebarAlbums.events.on("click", (id) => {
        switch (id) {
          case "toggle":
            that.sidebarAlbums.toggle();
            that.datasidebarAlbums.updateItem(id, {
              icon: that.sidebarAlbums.config.collapsed ? "mdi mdi-chevron-left" : "mdi mdi-chevron-right",
            });
            break;
        }
      });
    },
    sidebarAlbums_reload() {
      const mydata = [
        {
          id: "toggle",
          icon: "mdi mdi-chevron-left",
          tooltip: "切换",
        },
      ];
      this.datasidebarAlbums.parse(mydata);
    },
    sidebarAlbums_destroy() {
      this.datasidebarAlbums.removeAll();
      AwaitRedrawDHX().then(() => {
        this.sidebarAlbums && (this.sidebarAlbums.destructor(), this.sidebarAlbums = null);
      });
    },

    // 5
    tryUpsertAlbum(isAdd = false) {
      const that = this;
      if (!isAdd) return;
      that.upsertAlbumModal();
    },
    upsertAlbumModal() {
      if (this.windowUpsertAlbum) return;

      this.windowUpsertAlbum = new WindowDHX({
        height: 180,
        width: 500,
        header: "添加文集",
        modal: true,
        position: "center",
      });

      this.windowUpsertAlbum.attachHTML(`<div>添加文集内容</div>`);
      this.windowUpsertAlbum.show();
    },
  });

  return o;
}

export { LayoutAlbums };
