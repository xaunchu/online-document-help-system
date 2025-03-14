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
    datapopupCategories: new TreeCollection(),

    popupshow: null,
    datapopupshow: new TreeCollection(),

    selectedPopupNodeId: null,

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
    // 5 
    favouriteArticles: null,
    datafavouriteArticles: new DataCollection(),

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

      this.layoutAlbums.getCell("popupcategories").attach(this.popupCategories_init());
      this.layoutAlbums.getCell("toolbarAlbums").attach(this.toolbarAlbums_init());
      this.layoutAlbums.getCell("treeAlbums").attach(this.treeAlbums_init());
      this.layoutAlbums.getCell("sidebarAlbums").attach(this.sidebarAlbums_init());
      this.layoutAlbums.getCell("favouriteArticles").attach(this.favouriteArticles_init());
      return this.layoutAlbums;
    },

    layoutAlbums_create() {
      this.layoutAlbums = new LayoutDHX(null, {
        type: "line",
        rows: [
          {
            id: "popupcategories",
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
                resizable: true,
                css: "dhx_layout_cell_vditorArticle", //问题1：文集和文章的展示 
                html: `<div id="vditorAlbums" style="width:100%;height:100%;"></div>`,
              },
              {
                id: "favourite",
                header: "收藏文章列表",
                height: "100%",
                collapsable: true,
                cols: [
                  {
                    id: "favouriteArticles",
                    height: "100%",
                  },
                  {
                    id: "colContainer",
                    width: 300,
                    hidden: true,
                  },
                  {
                    id: "sidebarAlbums",
                    weight: "content",
                  },
                ]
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
      this.popupCategories_reload();
      this.toolbarAlbums_reload();
      this.treeAlbums_reload();
      this.favouriteArticles_reload();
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

    popupCategories_create() {
      this.popupCategories = new ToolbarDHX(null, {
        data: this.datapopupCategories,
      });
      return this.popupCategories;
    },

    popupCategories_event() {
      const that = this;
      this.popupCategories.events.on("click", id => {
        if (id === "showpopup") {
          that.popupshow = new PopupDHX(document.body, {
            css: "dhx_widget--border-shadow"
          });

          AjaxDHX.get("/my/albums/categories/dataset").then(res => {
            switch (res.type) {
              case "success":
                that.datapopupshow.parse(res.data.categories);
                Helpers.messageX(res.msg, title);
                break;
              case "warning":
                Helpers.messageX(res.msg, title);
                break;
              case "error":
                Helpers.alertX(res.msg, title);
                break;
            }
          });

          const tree = new TreeDHX("", {
            folder: "fas fa-book",
            openFolder: "fas fa-book-open",
            file: "fas fa-file",
            data: that.datapopupshow
          });

          that.popupshow.attach(tree);

          // 延时设置样式，确保 popup 渲染完毕
          setTimeout(() => {
            const container = that.popupshow.getContainer();
            if (container) {
              container.style.boxShadow = "0 4px 12px rgba(0,0,0,0.15)";
              container.style.borderRadius = "4px";
              container.style.padding = "15px";
            }
          }, 0);

          const toolbarItems = document.querySelectorAll('.dhx_toolbar__item');
          const showButton = Array.from(toolbarItems).find(item => item.textContent.includes("选择分类树"));
          const config = {
            centering: false,
            mode: "bottom",
            indent: 0,
            align: "left"
          };
          that.popupshow.show(showButton, config);

          tree.events.on("afterSelect", id => {
            let node = that.datapopupshow.getItem(id);
            let path = node.value;
            while (node.parent) {
              const parent = that.datapopupshow.getItem(node.parent);
              if (!parent) break;
              path = parent.value + " > " + path;
              node = parent;
            }
            const titleSpan = document.querySelector('[data-dhx-id="route"]');
            titleSpan.textContent = path;
            that.selectedPopupNodeId = id;
            that.treeAlbums_reload(id);
            that.popupshow.hide();
          });
        }
      });
    },

    popupCategories_reload() {
      const data = [
        {
          id: "showpopup",
          type: "button",
          value: "选择分类树",
          icon: "dxi dxi-chart-vertical",
          tooltip: "点击选择分类树，选择后将显示当前分类所在的完整分支",
        },
        {
          id: "route",
          type: "title",
          value: "请选择要显示的内容",
        }
      ];
      this.datapopupCategories.parse(data);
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
            that.layoutAlbums.getCell("colAlbums").toggle();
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
        itemHeight: 70,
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
      let params = {};
      if (sel) {
        params.selected_id = sel;
      }
      AjaxDHX.get("/my/albums/categories/dataset", params).then(res => {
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
      });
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
            that.datasidebarAlbums.getItem("toggle").icon = that.sidebarAlbums.isCollapsed()
              ? "mdi mdi-backburger"
              : "mdi mdi-forwardburger";
            break;
        }
      });
    },
    sidebarAlbums_reload() {
      const data = [
        {
          id: "toggle",
          icon: "mdi mdi-chevron-left",
          tooltip: "切换",
        },
      ];
      this.datasidebarAlbums.parse(data);
    },
    sidebarAlbums_destroy() {
      this.datasidebarAlbums.removeAll();
      AwaitRedrawDHX().then(() => {
        this.sidebarAlbums && (this.sidebarAlbums.destructor(), this.sidebarAlbums = null);
      });
    },
    // 5 
    favouriteArticles_init() {
      this.favouriteArticles_create();
      this.favouriteArticles_event();
      return this.favouriteArticles;
    },
    favouriteArticles_create() {
      const that = this;
      this.favouriteArticles = new ListDHX(null, {
        data: this.datafavouriteArticles,
        itemHeight: 70,
        template: item => {
          var row1 = `<div style="display:flex;justify-content: space-between;"> 
                              <span class="mdi mdi-book-open-outline" style="text-align:left;color:blue;"><b> ${item.title}</b></span> 
                            </div>`;
          var row2 = `<div style="display:flex;justify-content: space-between;"> 
                              <span class="mdi mdi-clock-edit gray" style="text-align:left;font-size: 0.9em;">${dayjs.unix(item.modifytime).format("YYYY-MM-DD HH:mm:ss")}</span> 
                              <span class="mdi mdi-account gray" style="text-align:right;font-size: 0.9em;"><b> ${item.realname}</b></span> 
                            </div>`;
          return row1 + row2;
        },
      });
      return this.favouriteArticles;
    },
    favouriteArticles_event() {
      const that = this;
      this.favouriteArticles.events.on("afterSelect", id => {
      });
    },
    favouriteArticles_reload(sel = false) {
      const that = this;
      const title = "获取文章列表";
      AjaxDHX.get("/dashboard/articles/dataset", {
        sortby: 'latest',
        keywords: '',
      }).then(res => {
        switch (res.type) {
          case "success":
            that.datafavouriteArticles.parse(res.data.articles);
            if (sel) that.selectDefaultItems_favouriteArticles();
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
    favouriteArticles_destroy() {
      const that = this;
      this.datafavouriteArticles.removeAll();
      AwaitRedrawDHX().then(() => {
        that.favouriteArticles && (that.favouriteArticles.destructor(), that.favouriteArticles = null);
      });
    },
    selectDefaultItems_favouriteArticles() {
      Helpers.selectDefaultItems_list(this.favouriteArticles);
    },
    selectItem_favouriteArticles(articleid) {
      Helpers.selectItems_list(this.favouriteArticles, [articleid]);
    },
    getSelectedIds_favouriteArticles() {
      return Helpers.getSelectedIds_list(this.favouriteArticles);
    },

    // 6 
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