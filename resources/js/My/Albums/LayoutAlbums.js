import {
  ajax as AjaxDHX,
  awaitRedraw as AwaitRedrawDHX,
  DataCollection,
  Grid as GridDHX,
  Layout as LayoutDHX,
  Form as FormDHX,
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
    // 4 
    sidebarAlbums: null,
    datasidebarAlbums: new TreeCollection(),
    // 5 
    favouriteArticles: null,
    datafavouriteArticles: new DataCollection(),

    windowInsertAlbum: null,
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
                full: false,
                height: "100%",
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
                id: "favourite",
                header: "收藏文章列表",
                height: "100%",
                collapsable: true,
                width: 400,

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
          icon: "mdi mdi-menu",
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
          case "insert0":
            that.tryUpsertAlbum(true); // 添加根文集
            break;
          case "insert":
            that.tryUpsertAlbum(); // 添加子文集
            break;
          case "refresh":
            that.setOption("categoryid", null);
            that.treeAlbums_reload(false);
            that.popupCategories_reload();
            const routeElem = document.querySelector('[data-dhx-id="route"]');
            if (routeElem) {
              routeElem.textContent = "";
            }
            break;
          case "edit":
            that.tryModifyAlbum();
            break;
          case "add":
            that.addArticle();
            break;
          case "delete":
            that.deleteArticle();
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
          id: "insert0",
          icon: "mdi mdi-folder-plus",
          tooltip: "添加根文集",
          value: "添加根文集",
          twoState: true,
          active: true,
        },
        {
          "type": "separator"
        },
        {
          id: "insert",
          icon: "mdi mdi-plus",
          tooltip: "添加子文集",
          value: "添加子文集",
        },
        {
          "type": "separator"
        },
        {
          id: "edit",
          value: "编辑文集",
          icon: "dxi dxi-pencil",
          twoState: true,
        },
        {
          type: "spacer",
        },
        {
          id: "delete",
          icon: "mdi mdi-delete",
          tooltip: "删除文章",
          value: "删除文章",
          twoState: true,
        },
        {
          "type": "separator"
        },
        {
          id: "add",
          icon: "mdi mdi-plus",
          tooltip: "添加文章",
          value: "添加文章",
          twoState: true,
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
      this.treeAlbums = new GridDHX(null, {
        selection: "row",
        type: "tree",
        dragMode: "target",
        dragMode: "both",
        dropBehaviour: "sibling",
        columns: [
          {
            id: "value",
            header: [{ text: "文集标题" }],
            gravity: 2.5,
            htmlEnable: true,
          },
          {
            id: "realname",
            header: [{ text: "作者" }],
            icon: "dxi dxi-pencil",
            htmlEnable: true,
            template: item => {
              if (item)
                return `<i class="mdi mdi-account"style="color:#666"></i> ${item}`;
            }
          },
          {
            id: "modifytime",
            header: [{ text: "修改时间" }],
            gravity: 1.2,
            htmlEnable: true,
            template: item => {
              if (item) {
                return `<div style="display:flex;align-items:center;gap:6px">
              <i class="mdi mdi-clock-edit" style="color:#666"></i>
              <span>${item ? dayjs.unix(item).format("YYYY-MM-DD HH:mm") : ""}</span>
            </div>`;
              }
            }
          },

          {
            id: "abcd",
            header: [{ text: "文章数据" }],
            htmlEnable: true,
            template: (item, row) => {
              if (item, row) {
                const likes = row.likes ?? 0;
                const favorites = row.favorites ?? 0;
                const clicks = row.clicks ?? 0;
                return `<i class="mdi mdi-button-pointer gray"></i> ${clicks}   <i class = "mdi mdi-thumb-up gray"></i> ${likes}  <i class="mdi mdi-heart gray"></i> ${favorites}`;
              }
              console.log("12345");
              console.log(item, row);
            }
          }
        ],
        autoWidth: true,
        dragItem: "both",
        collapsed: false,
      });
      setTimeout(() => {
        const container = that.treeAlbums.getContainer();
        if (container) {
          container.style.boxShadow = "0 4px 12px rgba(0,0,0,0.15)";
          container.style.borderRadius = "4px";
          container.style.padding = "15px";
        }
      }, 0);
      return this.treeAlbums;
    },


    treeAlbums_event() {
      const that = this;
      this.treeAlbums.events.on("afterSelect", id => {
        console.log(id);
        this.options.categoryid = id;
      });
    },
    treeAlbums_reload(sel = false) {
      const that = this;
      const title = "获取文集列表";
      let params = {};
      if (sel) {
        params.selected_id = sel;
      }
      this.treeAlbums.data.removeAll();
      AjaxDHX.get("/my/albums/catalbums/dataset", params).then(res => {
        switch (res.type) {
          case "success":
            that.treeAlbums.data.parse(res.data.categories);
            if (sel) this.selectDefaultItems_treegridAlbums();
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

    selectDefaultItems_treegridAlbums() {
      Helpers.selectDefaultRows_grid(this.treeAlbums);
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
    getSelectedIds_treealbumsItems() {
      return Helpers.getSelectedIds_grid(this.treeAlbums);
    },
    selectRows_treeAlbums(rowids) {
      Helpers.selectRows_grid(this.treeAlbums, rowids);
    },

    // 6 
    tryUpsertAlbum(istop = false) {
      const that = this;
      const title = "检测是否有权添加文集";
      let categoryid;

      if (istop) {
        // 添加根文集时，不依赖选中项，传入 0 表示根级
        categoryid = 0;
      }
      else {
        // 添加子文集时，从选中的目标中获取ID
        const selectedItem = this.getOption("categoryid");
        if (!selectedItem) {
          Helpers.alertX("未选中目标文集！", title);
          return;
        }
        if (selectedItem.type === "article") {
          categoryid = parseInt(String(selectedItem.parent).replace("cat_", ""), 10);
        } else if (selectedItem.type === "album") {
          categoryid = parseInt(String(selectedItem.id).replace("cat_", ""), 10);
        } else {
          Helpers.alertX("未知的目标类型！", title);
          return;
        }
      }
      console.log(categoryid);
      // 调用后端验证接口，仅传入一个参数 categoryid
      AjaxDHX.get("/my/albums/insert/can", { categoryid: categoryid })
        .then(res => {
          switch (res.type) {
            case "success":
              that.windowInsertAlbum_init(categoryid, istop).show();
              AwaitRedrawDHX().then(() => {
                that.windowInsertAlbum_reload(categoryid, istop);
              });
              Helpers.messageX(res.msg, title);
              break;
            case "warning":
              Helpers.messageX(res.msg, title);
              break;
            case "error":
              Helpers.alertX(res.msg, title);
              break;
          }
        })
        .catch(err => {
          Helpers.alertX("发生意外错误！(" + err + ")", title);
        });
    },

    windowInsertAlbum_init(categoryid, istop) {
      this.windowInsertAlbum_create();
      this.windowInsertAlbum_event(categoryid, istop);
      this.windowInsertAlbum.attach(this.formInsertAlbum_init(categoryid, istop));
      return this.windowInsertAlbum;
    },

    windowInsertAlbum_create() {
      this.windowInsertAlbum = new WindowDHX({
        title: "添加文集",
        modal: true,
        closable: true,
        movable: true,
        width: 500,
        height: 350,
        header: true,
        footer: true,
      });
      return this.windowInsertAlbum;
    },
    windowInsertAlbum_event(categoryid, istop) {
      const that = this;
      this.windowInsertAlbum.header.events.on("click", id => {
        switch (id) {
          case "fullscreen":
            if (that.windowInsertAlbum.isFullScreen()) {
              that.windowInsertAlbum.unsetFullScreen();
              that.windowInsertAlbum.header.data.update("fullscreen", {
                icon: "mdi mdi-fullscreen",
              });
            } else {
              that.windowInsertAlbum.setFullScreen();
              that.windowInsertAlbum.header.data.update("fullscreen", {
                icon: "mdi mdi-fullscreen-exit",
              });
            }
            break;
        }
      });
      this.windowInsertAlbum.footer.events.on("click", id => {
        switch (id) {
          case "ok":
            that.InsertAlbum(categoryid);
            break;
          case "cancel":
            that.windowInsertAlbum.hide();
            that.windowInsertAlbum_destroy();
            break;
        }
      });

    },
    windowInsertAlbum_reload(categoryid) {
      this.windowInsertAlbum.header.data.add({
        id: "fullscreen",
        icon: "mdi mdi-fullscreen",
      }, 2);
      const footerdata = [
        {
          type: "spacer",
        },
        {
          id: "cancel",
          icon: "mdi mdi-close",
          value: "取消",
        },
        {
          id: "ok",
          type: "button",
          icon: "mdi mdi-check",
          value: "确认",
          color: "primary",
        },
      ];
      this.windowInsertAlbum.footer.data.parse(footerdata);
      this.formInsertAlbum_reload(categoryid);
    },
    windowInsertAlbum_destroy() {
      const that = this;
      this.formInsertAlbum_destroy();
      AwaitRedrawDHX().then(() => {
        that.windowInsertAlbum && (that.windowInsertAlbum.destructor(), that.windowInsertAlbum = null);
      });
    },
    formInsertAlbum_init(categoryid, istop) {
      this.formInsertAlbum_create();
      this.formInsertAlbum_event(categoryid, istop);

      return this.formInsertAlbum;
    },
    formInsertAlbum_create(categoryid, istop) {
      let rows = [];
      // 如果不是添加根文集（istop 为 false），显示父文集提示
      if (!istop) {
        rows.push({
          type: "text",
          name: "categoryname",
          label: "父文集：",
          labelPosition: "left",
          labelWidth: "110px",
        });
      }
      rows.push({
        type: "input",
        id: "name",
        label: "文集名称",
        labelWidth: "110px",
        icon: "dxi-magnify",
        placeholder: "请输入文集名称",
        required: true,
        errorMessage: "此项必填！",
        labelPosition: "left",
      });
      rows.push({
        type: "input",
        name: "remark",
        labelPosition: "left",
        labelWidth: "110px",
        label: "备注",
      });

      this.formInsertAlbum = new FormDHX(null, {
        css: "dhx_widget--bordered dhx_widget--bg_white",
        rows: rows,
      });
      return this.formInsertAlbum;
    },

    formInsertAlbum_event(categoryid) {
      const that = this;
      this.formInsertAlbum.events.on("keydown", ev => {
        switch (ev.key) {
          case "Enter":
            that.formInsertAlbum.blur();
            AwaitRedrawDHX().then(() => {
              that.InsertAlbum(categoryid);
            });
            break;
        }
      });
    },
    formInsertAlbum_reload(categoryid) {
      const that = this;
      const title = "加载添加文集表单";
      AjaxDHX.get("/my/albums/insert/form", { categoryid: categoryid })
        .then(res => {
          switch (res.type) {
            case "success":
              that.formInsertAlbum.getItem("categoryname").setValue(res.data.name);
              that.formInsertAlbum.getItem("name").focus();
              Helpers.messageX(res.msg, title);
              break;
            case "warning":
              Helpers.messageX(res.msg, title);
              break;
            case "error":
              Helpers.alertX(res.msg);
              break;
          }
        })
        .catch(err => {
          Helpers.alertX("发生意外错误！(" + err + ")", title);
        });
    },
    formInsertAlbum_destroy() {
      const that = this;
      AwaitRedrawDHX().then(() => {
        that.formInsertAlbum && (that.formInsertAlbum.destructor(), that.formInsertAlbum = null);
      });
    },
    InsertAlbum(categoryid) {
      const that = this;
      let istop;
      if (categoryid == 0) istop = true;
      else istop = false;
      const title = "添加文集操作";
      AjaxDHX.post("/my/albums/insert/action", {
        categoryid: categoryid,
        istop: istop,
        name: this.formInsertAlbum.getItem("name").getValue(),
        remark: this.formInsertAlbum.getItem("remark").getValue(),
        _token: Helpers.getCSRF(),
      }).then(res => {
        switch (res.type) {
          case "success":
            // 自动刷新 treeAlbums：如果添加子文集，保持父节点不变；如果添加根文集，则刷新整个树
            let selParam = false;
            if (categoryid !== 0) {
              // 转换为字符串格式，与树中数据一致
              selParam = "cat_" + categoryid;
            }
            that.treeAlbums_reload(selParam);
            that.selectRows_treeAlbums([res.data.category.id]);
            that.windowInsertAlbum.hide();
            that.windowInsertAlbum_destroy();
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
    tryModifyAlbum() {
      const that = this;
      const title = "修改文集";
      const selectedItem = this.getOption("categoryid");
      if (!selectedItem) {
        Helpers.alertX("请先选中一个文集！", title);
        return;
      }

      if (selectedItem.type !== "album") {
        Helpers.alertX("请选择文集进行修改，文章不允许修改！", title);
        return;
      }
      const categoryid = parseInt(String(selectedItem.id).replace("cat_", ""), 10);
      that.windowModifyAlbum_init(categoryid).show();
    },

    windowModifyAlbum_init(categoryid) {
      this.windowModifyAlbum_create();
      this.windowModifyAlbum_event(categoryid);
      this.windowModifyAlbum.attach(this.formModifyAlbum_init(categoryid));
      this.windowModifyAlbum_reload(categoryid);

      this.formModifyAlbum_reload(categoryid);
      return this.windowModifyAlbum;
    },

    windowModifyAlbum_create() {
      this.windowModifyAlbum = new WindowDHX({
        title: "修改文集",
        modal: true,
        closable: true,
        movable: true,
        width: 400,
        height: 300,
        header: true,
        footer: true,
      });
      return this.windowModifyAlbum;
    },

    windowModifyAlbum_event(categoryid) {
      const that = this;
      this.windowModifyAlbum.header.events.on("click", id => {
        if (id === "fullscreen") {
          if (that.windowModifyAlbum.isFullScreen()) {
            that.windowModifyAlbum.unsetFullScreen();
            that.windowModifyAlbum.header.data.update("fullscreen", { icon: "mdi mdi-fullscreen" });
          } else {
            that.windowModifyAlbum.setFullScreen();
            that.windowModifyAlbum.header.data.update("fullscreen", { icon: "mdi mdi-fullscreen-exit" });
          }
        }
      });
      this.windowModifyAlbum.footer.events.on("click", id => {
        switch (id) {
          case "modify":
            that.modifyAlbum(categoryid);
            break;
          case "delete":
            that.deleteAlbum(categoryid);
            break;
          case "cancel":
            that.windowModifyAlbum.hide();
            that.windowModifyAlbum_destroy();
            break;
        }
      });
    },

    windowModifyAlbum_reload(categoryid) {
      this.windowModifyAlbum.header.data.add({
        id: "fullscreen",
        icon: "mdi mdi-fullscreen",
      }, 2);
      const dataFooter = [
        {
          type: "spacer",
        },
        {
          id: "cancel",
          icon: "mdi mdi-close",
          value: "取消",
        },
        {
          id: "modify",
          type: "button",
          icon: "mdi mdi-check",
          value: "修改",
          color: "primary",
        },
        {
          type: "spacer",
        },
        {
          id: "delete",
          icon: "mdi mdi-delete",
          value: "删除",
        },
      ];
      this.windowModifyAlbum.footer.data.parse(dataFooter);

      this.formModifyAlbum_reload(categoryid);
    },

    windowModifyAlbum_destroy() {
      const that = this;
      this.formModifyAlbum_destroy();
      AwaitRedrawDHX().then(() => {
        that.windowModifyAlbum && (that.windowModifyAlbum.destructor(), that.windowModifyAlbum = null);
      });
    },

    formModifyAlbum_init(categoryid) {
      this.formModifyAlbum_create();
      this.formModifyAlbum_event(categoryid);
      return this.formModifyAlbum;
    },

    formModifyAlbum_create() {
      this.formModifyAlbum = new FormDHX(null, {
        css: "dhx_widget--bordered dhx_widget--bg_white",
        rows: [
          {
            type: "text",
            name: "categoryname",
            label: "当前文集：",
            labelPosition: "left",
            labelWidth: "110px",

          },
          {
            type: "input",
            id: "name",
            label: "文集名称",
            icon: "dxi-magnify",
            placeholder: "请输入新的文集名称",
            required: true,
            errorMessage: "此项必填！",
            labelPosition: "left",
            labelWidth: "110px",
          },
        ],
      });
      return this.formModifyAlbum;
    },

    formModifyAlbum_event(categoryid) {
      const that = this;
      this.formModifyAlbum.events.on("keydown", ev => {
        if (ev.key === "Enter") {
          that.modifyAlbum(categoryid);
        }
      });
    },

    formModifyAlbum_reload(categoryid) {
      const that = this;
      const title = "加载修改文集表单";
      AjaxDHX.get("/my/albums/modify/form", { categoryid: categoryid })
        .then(res => {
          switch (res.type) {
            case "success":
              that.formModifyAlbum.getItem("categoryname").setValue(res.data.name);
              that.formModifyAlbum.getItem("name").setValue(res.data.name);
              that.formModifyAlbum.getItem("name").focus();
              Helpers.messageX(res.msg, title);
              break;
            case "warning":
              Helpers.messageX(res.msg, title);
              break;
            case "error":
              Helpers.alertX(res.msg, title);
              break;
          }
        })
        .catch(err => {
          Helpers.alertX("发生意外错误！(" + err + ")", title);
        });
    },

    formModifyAlbum_destroy() {
      const that = this;
      AwaitRedrawDHX().then(() => {
        that.formModifyAlbum && (that.formModifyAlbum.destructor(), that.formModifyAlbum = null);
      });
    },

    modifyAlbum(categoryid) {
      const that = this;
      const title = "修改文集操作";
      AjaxDHX.post("/my/albums/modify/action", {
        categoryid: categoryid,
        name: this.formModifyAlbum.getItem("name").getValue(),
        _token: Helpers.getCSRF(),
      }).then(res => {
        switch (res.type) {
          case "success":
            // 更新 treeAlbums 中对应节点的名称
            // 假定返回的数据中，category.id 为 "cat_x" 格式
            const updated = res.data.category;
            that.treeAlbums.data.update(updated.id, { value: updated.name });
            that.windowModifyAlbum.hide();
            that.windowModifyAlbum_destroy();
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
    deleteAlbum(categoryid) {
      const that = this;
      const title = "删除文集操作";
      if (!confirm("确认删除此文集及其下的所有文章关联吗？")) {
        return;
      }
      AjaxDHX.delete("/my/albums/delete/action", {
        categoryid: categoryid,
        _token: Helpers.getCSRF(),
      }).then(res => {
        switch (res.type) {
          case "success":
            that.setOption("categoryid", null);
            that.treeAlbums_reload(false);
            that.popupCategories_reload();
            that.windowModifyAlbum.hide();
            that.windowModifyAlbum_destroy();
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
    addArticle() {
      const that = this;
      const selectedArticleIds = Helpers.getSelectedIds_list(this.favouriteArticles);
      if (!selectedArticleIds.length) {
        Helpers.alertX("请先选中一篇文章！", "添加文章");
        return;
      }
      const selectedCategory = this.getOption("categoryid");
      if (!selectedCategory || selectedCategory.type !== "album") {
        Helpers.alertX("请先选中文集！", "添加文章");
        return;
      }
      const articleId = selectedArticleIds[0];
      const categoryId = parseInt(String(selectedCategory.id).replace("cat_", ""), 10);

      AjaxDHX.get("/my/albums/catarticles/insert/can", {
        categoryid: categoryId,
        articleid: articleId
      }).then(res => {
        if (res.type === "success") {
          AjaxDHX.get("/my/albums/catarticles/insert/form", {
            categoryid: categoryId,
            articleid: articleId
          }).then(formRes => {
            if (formRes.type === "success") {
              AjaxDHX.post("/my/albums/catarticles/insert/action", {
                categoryid: categoryId,
                articleid: articleId,
                _token: Helpers.getCSRF(),
              }).then(actionRes => {
                if (actionRes.type === "success") {
                  Helpers.messageX(actionRes.msg, "添加文章");
                  that.treeAlbums_reload("cat_" + categoryId);
                  that.favouriteArticles_reload();
                } else {
                  Helpers.alertX(actionRes.msg, "添加文章");
                }
              }).catch(err => {
                Helpers.alertX("发生意外错误！(" + err + ")", "添加文章");
              });
            } else {
              Helpers.alertX(formRes.msg, "获取表单失败");
            }
          });
        } else {
          Helpers.alertX(res.msg, "权限检测失败");
        }
      }).catch(err => {
        Helpers.alertX("发生意外错误！(" + err + ")", "添加文章");
      });
    },

    deleteArticle() {
      const that = this;
      // 从左侧 treeAlbums 获取选中的项（必须是文章项）
      const selectedIds = Helpers.getSelectedIds_grid(this.treeAlbums);
      if (!selectedIds.length) {
        Helpers.alertX("请先选中一篇文章！", "删除文章");
        return;
      }
      const selectedId = selectedIds[0];
      // 确保选中的项是文章（id 以 "art_" 开头）
      if (!selectedId.startsWith("art_")) {
        Helpers.alertX("请选择文章进行删除！", "删除文章");
        return;
      }
      // 解析 id 格式 "art_{articleId}_{categoryId}"
      const parts = selectedId.split('_');
      const articleId = parseInt(parts[1], 10);
      const categoryId = parseInt(parts[2], 10);

      if (!confirm("确认删除该文章与文集的关联吗？")) return;

      AjaxDHX.post("/my/albums/catarticles/delete/action", {
        categoryid: categoryId,
        articleid: articleId,
        _token: Helpers.getCSRF(),
      }).then(res => {
        if (res.type === "success") {
          Helpers.messageX(res.msg, "删除文章");
          that.treeAlbums_reload("cat_" + categoryId);
          that.favouriteArticles_reload();
        } else {
          Helpers.alertX(res.msg, "删除文章");
        }
      }).catch(err => {
        Helpers.alertX("发生意外错误！(" + err + ")", "删除文章");
      });
    }
  });

  return o;
}

export { LayoutAlbums }; 