import {
  ajax as AjaxDHX,
  awaitRedraw as AwaitRedrawDHX,
  DataCollection,
  Grid as GridDHX,
  Layout as LayoutDHX,
  Popup as PopupDHX,
  Sidebar as SidebarDHX,
  Toolbar as ToolbarDHX,
  Tree as TreeDHX,
  TreeCollection,
  Window as WindowDHX,
} from "dhx-suite-package";
import dayjs from "dayjs";
import relativeTime from "dayjs/plugin/relativeTime";
import "dayjs/locale/zh-cn";
dayjs.locale("zh-cn");
dayjs.extend(relativeTime);
import Vditor from 'vditor';
import VditorPreview from "vditor/dist/method.min";
import "vditor/dist/index.css";
import { Helpers } from "../kinghelpers";


function LayoutArticles() {
  const o = ({
    options: {
      _initted: false,
      orgid: null,
    },
    // 0
    layoutArticles: null,
    // 1.Col1Row1
    toolbarArticles: null,
    datatoolbarArticles: new TreeCollection(),
    // 2.Col1Row2
    gridArticles: null,
    datagridArticles: new DataCollection(),
    // 3.Col2
    vditorArticle: null,
    // 4.Col3
    sidebarArticle: null,
    datasidebarArticle: new TreeCollection(),

    // a.UpsertArticle
    windowUpsertArticle: null,
    vditorUpsertArticle: null,

    popupArticleKeywords: null,
    layoutArticleKeywords: null,

    popupArticleSubmit: null,
    layoutArticleSubmit: null,
    toolbarArticleSubmit: null,

    gridArticleCategories: null,
    datagridArticleCategories: null,
    toolbarArticleKeywords: null,
    gridArticleKeywords: null,
    datagridArticleKeywords: new DataCollection(),
    datagridArticleCategories: new DataCollection(),

    treeMyCategories: null,
    datatreeMyCategories: new TreeCollection(),
    treePublicCategories: null,
    datatreePublicCategories: new TreeCollection(),

    frame() {
      return this.layoutArticles;
    },
    framename() {
      return "layoutArticles";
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
      this.layoutArticles_init();
      //// 以下为容器堆栈初始化，如果当前模块有容器的话启用
      // this.options.oGStack = new GStack(this, this.layoutTop.getCell("layoutMain"));
      this.options._initted = true;

      return this.frame();
    },
    reload() {
      this.layoutArticles_reload();
    },
    destroy() {
      this.layoutArticles_destroy();
      this.options._initted = false;
    },

    // 0
    layoutArticles_init() {
      this.layoutArticles_create();
      this.layoutArticles_event();

      this.layoutArticles.getCell("toolbarArticles").attach(this.toolbarArticles_init());
      this.layoutArticles.getCell("gridArticles").attach(this.gridArticles_init());
      this.vditorArticle_init();
      this.layoutArticles.getCell("sidebarArticle").attach(this.sidebarArticle_init());
      return this.layoutArticles;
    },
    layoutArticles_create() {
      this.layoutArticles = new LayoutDHX(null, {
        type: "none",
        cols: [
          {
            header: "文章列表",
            resizable: true,
            collapsable: true,
            width: 512,
            full: false,
            type: "none",
            id: "colArticles",
            rows: [
              {
                id: "toolbarArticles",
                height: "content",
              },
              {
                id: "gridArticles",
              },
            ]
          },
          {
            id: "vditorArticle",
            resizable: true,
            padding: 10,
          },
          {
            id: "sidebarArticle",
            width: "content",
          },
        ]
      });
      return this.layoutArticles;
    },
    layoutArticles_event() {
      const that = this;
      this.layoutArticles.events.on("afterExpand", id => {
        if (id == "colArticles") {
          that.layoutArticles.getCell(id).config.full = false;
        }
      });
      this.layoutArticles.events.on("afterCollapse", id => {
        if (id == "colArticles") {
          that.layoutArticles.getCell(id).config.full = true;
        }
      });
    },
    layoutArticles_reload() {
      this.toolbarArticles_reload();
      this.gridArticles_reload(true);
      this.sidebarArticle_reload();
    },
    layoutArticles_destroy() {
      const that = this;
      this.toolbarArticles_destroy(), this.gridArticles_destroy(), this.vditorArticle_destroy(), this.sidebarArticle_destroy();
      AwaitRedrawDHX().then(() => {
        that.layoutArticles && (that.layoutArticles.destructor(), that.layoutArticles = null);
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
        switch (id) {
          case "insert":
            that.tryUpsertArticle(true);
            break;
          case "modify":
            that.tryUpsertArticle(false);
            break;
          case "delete":
            if (articleids.length != 0) {
              ConfirmDHX({
                header: "确认删除?",
                text: "一旦删除不可恢复，确定要删除或取消收藏这些文章吗？",
                buttons: ["取消", "确认"],
              }).then(function (id) {
                if (id) {
                  that.articlesDelete(articleids);
                  console.log("已确认删除id为" + articleids + "的文章")
                }
              })
            }
            break;
          case "publish":
            that.tryPublishArticles();
            break;
          case "unpublish":
            that.tryUnpublishArticles();
            break;
          case "refresh":
            that.toolbarArticles.setState({ keywords: "" });
            that.gridArticles_reload(true);
            break;
          case "collapse":
            that.layoutArticles.getCell("colArticles").toggle();
            break;
        }
      });
      this.toolbarArticles.events.on("input", id => {
        switch (id) {
          case "keywords":
            that.gridArticles_reload();
            break;
        }
      });
    },
    toolbarArticles_reload() {
      const mydata = [
        {
          id: "insert",
          icon: "mdi mdi-plus",
          tooltip: "添加",
        },
        {
          id: "modify",
          tooltip: "修改",
          icon: "mdi mdi-pencil",
        },
        {
          id: "delete",
          icon: "mdi mdi-delete red",
          tooltip: "删除",
        },
        {
          id: "publish",
          tooltip: "提交审核并发布",
          icon: "mdi mdi-publish blue"
        },
        {
          id: "unpublish",
          tooltip: "撤销",
          icon: "mdi mdi-publish-off red"
        },
        {
          type: "spacer",
        },
        {
          id: "keywords",
          type: "input",
          placeholder: "请输入关键字",
          width: 120,
          tooltip:
            "可输入文集标题的部分关键字，可同时包含多个关键字，以空格分隔。",
          icon: "mdi mdi-magnify",
        },
        {
          id: "refresh",
          tooltip: "刷新",
          icon: "mdi mdi-rotate-right"
        },
        {
          id: "collapse",
          type: "navItem",
          icon: "mdi mdi-chevron-left",
        }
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
    // 2
    gridArticles_init() {
      this.gridArticles_create();
      this.gridArticles_event();

      return this.gridArticles;
    },
    gridArticles_create() {
      const that = this;
      this.gridArticles = new GridDHX(null, {
        selection: "row",
        keyNavigation: true,
        multiselection: true,
        data: this.datagridArticles,
        autoHeight: true,
        rowHeight: "auto",
        headerTooltip: true,
        columns: [
          {
            id: "cntr",
            width: 40,
            header: [{ text: "#", align: "center" }],
            align: "center",
            sortable: false,
            template: function (text, row, col) {
              return that.datagridArticles.getIndex(row.id) + 1;
            },
          },
          {
            id: "title",
            autoWidth: true,
            header: [{ text: "标题", align: "left" }],
            align: "left",
            htmlEnable: true,
            template: (title, row) => {
              return (
                row.isMine
                  ? `<span class="mdi mdi-account blue" title="我的"></span>`
                  : `<span class="mdi mdi-account gray"></span>`
              ) + (
                  row.isAlbum
                    ? `<span class="mdi mdi-book-multiple blue" title="我的"></span>`
                    : `<span class="mdi mdi-book gray"></span>`)
                + title
            },
          },
          {
            id: "status",
            width: 40,
            header: [{
              text: "<span class='mdi mdi-list-status'></span>",
              tooltip: true,
              tooltipTemplate: () => {
                return "状态";
              },
              align: "center"
            }],
            align: "left",
            htmlEnable: true,
            template: function (text, row, col) {
              switch (row.status) {
                case 'confirmed':
                  return '<span class="mdi mdi-check"></span>';
                case 'applied':
                  return '<span class="mdi mdi-shield-search"></span>';
                case 'rejected':
                  return '<span class="mdi mdi-close"></span>';
                case 'reedited':
                  return '<span class="mdi mdi-eye-refresh"></span>';
              }
            },
            tooltipTemplate: function (value, row, col) {
              switch (row.status) {
                case "confirmed":
                  return "通过";
                case "applied":
                  return "正在审核";
                case "rejected":
                  return "不通过";
                case "reedited":
                  return "再编辑";
              }
            }
          },
          {
            width: 80,
            id: "modifytime",
            sortable: false,
            htmlEnable: true,
            header: [{
              text: `<span class="mdi mdi-calendar-clock"></span>`,
              align: "center",
              tooltip: true,
              tooltipTemplate: () => {
                return "最后修改时间";
              },
            }],
            align: "center",
            template: function (text, row, col) {
              return dayjs.unix(text).fromNow();
            },
          },
        ],
      });
      return this.gridArticles;
    },
    gridArticles_event() {
      const that = this;
      this.gridArticles.events.on("AfterSelect", (row, col, e) => {
        that.vditorArticle_reload(row.id);
      });
    },
    gridArticles_reload(sel = false) {
      const that = this;
      const title = "获取我的文章列表";
      AjaxDHX.get("/my/articles/dataset", {
        keywords: this.getKeywords_toolbarArticles(),
      }).then(res => {
        that.datagridArticles.removeAll();
        switch (res.type) {
          case "success":
            that.datagridArticles.parse(res.data.articles);
            if (sel) that.selectDefaultRows_gridArticles();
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
    gridArticles_destroy() {
      const that = this;
      this.datagridArticles.removeAll();
      AwaitRedrawDHX().then(() => {
        that.gridArticles && (that.gridArticles.destructor(), that.gridArticles = null);
      });
    },
    getSelectedIds_gridArticles() {
      return Helpers.getSelectedIds_grid(this.gridArticles);
    },
    selectDefaultRows_gridArticles() {
      Helpers.selectDefaultRows_grid(this.gridArticles, this.datagridArticles);
    },
    selectRows_gridArticles(articleids) {
      Helpers.selectRows_grid(this.gridArticles, articleids);
    },
    // 3.vditorArticle
    vditorArticle_init() {
      this.vditorArticle_create();
      this.vditorArticle_event();
    },
    vditorArticle_create() {
      this.layoutArticles.getCell("vditorArticle").attachHTML(`<div id="vditorArticle"></div>`);
    },
    vditorArticle_event() { },
    vditorArticle_reload(articleid) {
      const that = this;
      const title = "加载文章内容";
      AjaxDHX.get("/my/articles/thearticle", {
        articleid: articleid,
      }).then(res => {
        switch (res.type) {
          case "success":
            const vditorArticle = document.getElementById("vditorArticle");
            var icon_click = "mdi mdi-button-pointer " + (res.data.clicked ? "green" : "gray");
            var icon_favorite = "mdi mdi-heart " + (res.data.favorited ? "green" : "gray");
            var icon_like = "mdi mdi-thumb-up " + (res.data.liked ? "green" : "gray");
            var icon_comment = "mdi mdi-comment " + (res.data.commented ? "green" : "gray");
            VditorPreview.preview(vditorArticle, `# <font color=blue>${res.data.title}</font>\n` +
              `<span class="mdi mdi-account gray"> ${res.data.adminrealname}</span> &nbsp;&nbsp;&nbsp;&nbsp;` +
              `<span class="mdi mdi-clock gray"> ${dayjs.unix(res.data.modifytime).format("YYYY-MM-DD HH:mm:ss")}</span> &nbsp;&nbsp;&nbsp;&nbsp;` +
              `<span class="${icon_click}"> ${res.data.clicks}</span> &nbsp;&nbsp;&nbsp;&nbsp;` +
              `<span class="${icon_comment}"> ${res.data.comments}</span> &nbsp;&nbsp;&nbsp;&nbsp;` +
              `<span class="${icon_favorite}"> ${res.data.favorites}</span> &nbsp;&nbsp;&nbsp;&nbsp;` +
              `<span class="${icon_like}"> ${res.data.likes}</span> &nbsp;&nbsp;&nbsp;&nbsp;` +
              `<hr>\n` + res.data.content, {
              theme: {
                current: "light",
              },
              hljs: {
                style: "github",
                enable: true,
                lineNumber: true,
              }
            });
            that.datasidebarArticle.update("click", {
              count: res.data.clicks,
              icon: icon_click,
              clicked: res.data.clicked,
            });
            that.datasidebarArticle.update("favorite", {
              count: res.data.favorites,
              icon: icon_favorite,
              favorited: res.data.favorited,
              articleid: articleid,
            });
            that.datasidebarArticle.update("like", {
              count: res.data.likes,
              icon: icon_like,
              liked: res.data.liked,
              articleid: articleid,
            });
            that.datasidebarArticle.update("comment", {
              count: res.data.comments,
              icon: icon_comment,
              commented: res.data.commented,
              articleid: articleid,
            });
            that.sidebarArticle.paint();
            break;
        }
      }).catch(err => {
        Helpers.alertX("发生意外错误！(" + err + ")", title);
      });

    },
    vditorArticle_destroy() { },
    // 4
    sidebarArticle_init() {
      this.sidebarArticle_create();
      this.sidebarArticle_event();

      return this.sidebarArticle;
    },
    sidebarArticle_create() {
      const that = this;
      this.sidebarArticle = new SidebarDHX(null, {
        collapsed: true,
        data: this.datasidebarArticle,
      });
      return this.sidebarArticle;
    },
    sidebarArticle_event() {
      const that = this;
      this.sidebarArticle.events.on("click", id => {
        switch (id) {
          case "articleLike":
            that.sidebarArticle.data.getItem(id).icon =
              (that.sidebarArticle.data.getItem(id).icon == "mdi mdi-thumb-up") ?
                "mdi mdi-thumb-up1" : "mdi mdi-thumb-up"
            that.sidebarArticle.data.getItem(id).value =
              (that.sidebarArticle.data.getItem(id).value == "点赞") ?
                "取消点赞" : "点赞"
            that.sidebarArticle.paint();
            AjaxDHX.post("/articleLike", { articleid: that.gridArticles.selection.getCell().row.id, _token: Helpers.getCSRF() })
              .then(function (res) {
                if (res.data == 1) {
                  that.sidebarArticle.data.getItem(id).icon = "mdi mdi-thumb-up1"
                  that.sidebarArticle.paint();
                } else {
                  that.sidebarArticle.data.getItem(id).icon = "mdi mdi-thumb-up"
                  that.sidebarArticle.paint();
                }
              })
            break;
          case "articleFavorite":
            that.sidebarArticle.data.getItem(id).icon =
              (that.sidebarArticle.data.getItem(id).icon == "mdi mdi-heart")
                ? "mdi mdi-heart"
                : "mdi mdi-heart-outline";
            that.sidebarArticle.data.getItem(id).value =
              (that.sidebarArticle.data.getItem(id).value == "收藏") ?
                "取消收藏" : "收藏"
            that.sidebarArticle.paint();
            AjaxDHX.post("/articleFavorite", { articleid: that.gridArticles.selection.getCell().row.id, _token: Helpers.getCSRF() })
              .then(function (res) {
                if (res.data == 1) {
                  that.sidebarArticle.data.getItem(id).icon = "iconfont icon-shoucang1"
                  that.sidebarArticle.paint();
                  that.gridArticles_reload();
                } else {
                  that.sidebarArticle.data.getItem(id).icon = "iconfont icon-shoucang"
                  that.sidebarArticle.paint();
                  that.gridArticles_reload();
                }
              })
            break;
          case "articleShare":
            break;
          case "articleKeywords":
            var articleid = that.sidebarArticle.data.getItem("articleid").value;
            that.layoutArticleKeywords_reload()
            that.popupArticleKeywords.show(document.querySelector("[data-dhx-id=articleKeywords]"), {
              centering: true,
              auto: true,
              mode: "left",
              indent: 0
            });
            that.popupArticleKeywords.hide()
            break;
          case "articleComment":
            break;
          case "articleModify":
            break;
          case "articleDownload":
            break;
        }
      });
    },
    sidebarArticle_reload() {
      const mydata = [
        {
          id: "articleid",
          value: "",
        },
        {
          id: "articleLike",
          value: "点赞",
          icon: "mdi mdi-thumb-up",
        },
        {
          id: "articleFavorite",
          value: "收藏",
          icon: "mdi mdi-heart",
        },
        {
          id: "articleShare",
          value: "分享",
          icon: "mdi mdi-share-variant",
        },
        {
          id: "articleComment",
          value: "评论",
          icon: "mdi mdi-comment-text-multiple",
        },
        {
          id: "articleKeywords",
          value: "关键字",
          icon: "dxi dxi-link-variant",
        },
        {
          id: "articleModify",
          value: "修改",
          icon: "mdi mdi-pencil",
        },
        {
          type: "spacer"
        },
        {
          id: "articleDownload",
          value: "下载",
          icon: "mdi mdi-download",
        },
      ];
      this.datasidebarArticle.parse(mydata);
    },
    sidebarArticle_destroy() {
      const that = this;
      this.datasidebarArticle.removeAll();
      AwaitRedrawDHX().then(() => {
        that.sidebarArticle && (that.sidebarArticle.destructor(), that.sidebarArticle = null);
      });
    },

    // a. UpsertArticle
    tryUpsertArticle(isinsert = true) {
      const that = this;
      const title = "检测是否有权添加或修改文章";
      if (isinsert) {
        this.windowUpsertArticle_init().show();
        AwaitRedrawDHX().then(() => {
          that.windowUpsertArticle_reload();
        });
        return;
      }

      const articleids = this.getSelectedIds_gridArticles();
      if (articleids.length == 0) {
        Helpers.alertX("请选中要修改的文章！", title);
        return;
      } else if (articleids.length != 1) {
        Helpers.alertX("请选中1个要修改的文章，不要多选或少选！", title);
        return;
      }
      AjaxDHX.get("/my/articles/upsert/can", {
        articleid: articleids[0],
      }).then(res => {
        switch (res.type) {
          case "success":
            that.windowUpsertArticle_init(articleids[0]).show();
            AwaitRedrawDHX().then(() => {
              that.windowUpsertArticle_reload(articleids[0]);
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
      }).catch(err => {
        Helpers.alertX("发生意外错误！(" + err + ")", title);
      });
    },
    windowUpsertArticle_init(articleid = 0) {
      this.windowUpsertArticle_create(articleid);
      this.windowUpsertArticle_event();

      return this.windowUpsertArticle;
    },
    windowUpsertArticle_create(articleid = 0) {
      this.windowUpsertArticle = new WindowDHX({
        // title: "添加/修改文章",
        modal: true,
        closable: false,
        header: true,
        html: `<div id="vditorUpsertArticle"></div>`,
        header: true,
        footer: true,
      });
      this.windowUpsertArticle.header.data.add({
        id: "articleid",
        value: articleid,
        hidden: true,
      });
      this.windowUpsertArticle.header.data.add({
        id: "mediaurl",
        value: "",
        hidden: true,
      });
      this.windowUpsertArticle.header.data.add({
        type: "spacer",
      });
      this.windowUpsertArticle.header.data.add({
        id: "articletitle",
        type: "input",
        label: "文章标题：",
        width: 800,
      });
      this.windowUpsertArticle.header.data.add({
        type: "spacer",
      });
      this.windowUpsertArticle.footer.data.add({
        type: "spacer",
      });
      this.windowUpsertArticle.footer.data.add({
        id: "save",
        type: "button",
        value: "仅保存",
      });
      this.windowUpsertArticle.footer.data.add({
        type: "spacer",
      });
      this.windowUpsertArticle.footer.data.add({
        id: "ok",
        type: "button",
        value: "保存并关闭",
      });
      this.windowUpsertArticle.footer.data.add({
        type: "spacer",
      });
      this.windowUpsertArticle.footer.data.add({
        id: "cancel",
        type: "button",
        color: "danger",
        value: "取消并关闭",
      });
      this.windowUpsertArticle.footer.data.add({
        type: "spacer",
      });
      this.windowUpsertArticle.setFullScreen();
      return this.windowUpsertArticle;
    },
    windowUpsertArticle_event() {
      const that = this;
      this.windowUpsertArticle.footer.events.on("click", id => {
        switch (id) {
          case "save":
            that.UpsertArticle(false);
            break;
          case "ok":
            that.UpsertArticle(true);
            break;
          case "cancel":
            that.windowUpsertArticle.hide();
            that.windowUpsertArticle_destroy();
            break;
        }
      });

    },
    windowUpsertArticle_reload(articleid = 0) {
      this.vditorUpsertArticle_init();
      this.vditorUpsertArticle_reload(articleid);
    },
    windowUpsertArticle_destroy() {
      const that = this;
      this.vditorUpsertArticle_destroy();
      AwaitRedrawDHX().then(() => {
        that.windowUpsertArticle && (that.windowUpsertArticle.destructor(), that.windowUpsertArticle = null);
      });
    },
    getArticleid_windowUpsertArticle() {
      return this.windowUpsertArticle.header.data.getItem("articleid").value;
    },
    getMediaurl_windowUpsertArticle() {
      return this.windowUpsertArticle.header.data.getItem("mediaurl").value;
    },
    vditorUpsertArticle_init() {
      this.vditorUpsertArticle_create();
      this.vditorUpsertArticle_event();

      return this.vditorUpsertArticle;
    },
    vditorUpsertArticle_create() {
      const that = this;
      this.vditorUpsertArticle = new Vditor('vditorUpsertArticle', {
        height: "100%",
        mode: "sv",
        toolbar: [
          "emoji",
          "headings",
          "bold",
          "italic",
          "strike",
          "link",
          "|",
          "list",
          "ordered-list",
          "check",
          // "outdent",
          // "indent",
          "|",
          "quote",
          "line",
          "code",
          "inline-code",
          // "insert-before",
          // "insert-after",
          "|",
          "upload",
          // "record",
          "table",
          "|",
          "undo",
          "redo",
          "|",
          "fullscreen",
          // "edit-mode",
        ],
        toolbarConfig: {
          pin: true,
        },
        cache: {
          enable: false,
        },
        preview: {
          actions: [],
          transform(html) {
            return html.replace(/\{MEDIALABEL\}/g, that.getMediaurl_windowUpsertArticle());
          },
          hljs: {
            lineNumber: true,
          },
        },
        image: {
          isPreview: false,
        },
        upload: {
          accept: "image/*,.mp3, .wav, .rar, .jpeg",
          token: Helpers.getCSRF(),
          url: "/my/articles/uploads",
          // linkToImgUrl: "/api/upload/fetch",
          extraData: {
            articleid: this.getArticleid_windowUpsertArticle(),
            _token: Helpers.getCSRF(),
          },
          filename(name) {
            return name.replace(/[^(a-zA-Z0-9\u4e00-\u9fa5\.)]/g, "")
              .replace(/[\?\\/:|<>\*\[\]\(\)\$%\{\}@~]/g, "")
              .replace("/\\s/g", "");
          },
        },
      });
      return this.vditorUpsertArticle;
    },
    vditorUpsertArticle_event() { },
    vditorUpsertArticle_reload(articleid = 0) {
      const that = this;
      const title = "获取我可编辑的文章";
      if (articleid == 0) {
        Helpers.messageX("请开始编辑文章！", title);
        this.windowUpsertArticle.header.setFocus("articletitle");
        return;
      }
      AjaxDHX.get("/my/articles/upsert/form", {
        articleid: articleid,
      }).then(res => {
        switch (res.type) {
          case "success":
            that.vditorUpsertArticle.setValue(res.data.article.content);
            that.windowUpsertArticle.header.data.update("articletitle", {
              value: res.data.article.title,
            });
            that.windowUpsertArticle.header.data.update("mediaurl", {
              value: res.data.article.mediaurl,
            });
            that.windowUpsertArticle.header.setFocus("articletitle");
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
    vditorUpsertArticle_destroy() {
      const that = this;
      AwaitRedrawDHX().then(() => {
        that.vditorUpsertArticle && (that.vditorUpsertArticle.destroy(), that.vditorUpsertArticle = null);
      });
    },
    UpsertArticle(closewindow = true) {
      const that = this;
      const title = "添加或修改文章";
      const articleid = this.getArticleid_windowUpsertArticle();
      const articletitle = this.windowUpsertArticle.header.data.getItem("articletitle").value;
      const content = this.vditorUpsertArticle.getValue();
      if (title.length == 0) {
        Helpers.alertX("文章标题不能空！", title);
        return;
      }
      AjaxDHX.post(
        "/my/articles/upsert/action", {
        articleid: articleid,
        title: articletitle,
        content: content,
        _token: Helpers.getCSRF(),
      }).then(res => {
        switch (res.type) {
          case "success":
            if (articleid == 0) {
              that.windowUpsertArticle.header.data.update("articleid", {
                value: res.data.article.id,
              });
              that.datagridArticles.add(res.data.article, 0);
              that.selectRows_gridArticles([res.data.article.id]);
            } else {
              that.datagridArticles.update(res.data.article.id, res.data.article);
              that.vditorArticle_reload(res.data.article.id);
            }
            if (closewindow) {
              that.windowUpsertArticle.hide();
              that.windowUpsertArticle_destroy();
            }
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
    // 2.x PublishArticles
    tryPublishArticles() {
      let that = this;
      let title = "尝试提交文章";
      let articleids = this.getSelectedIds_gridArticles();
      if (articleids.length == 0) {
        Helpers.alertX("请选中要提交的文章！", title);
        return;
      }
      this.PublishArticles(articleids);
    },
    PublishArticles(articleids) {
      let that = this;
      let title = "提交发表文章";
      AjaxDHX.put("/MineManager/MineArticles/PublishArticles/action", {
        articleids: articleids,
        _token: Helpers.getCSRF(),
      }).then(function (res) {
        switch (res.type) {
          case "success":
            articleids.forEach(articleid => {
              that.datagridArticles.update(articleid, {
                status: "applied",
              });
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
      }).catch(e => {
        Helpers.alertX("发生意外错误！", title);
      });
    },
    // 2.x Unpublish
    tryUnpublishArticles() {
      let that = this;
      let title = "尝试撤销文章";
      let articleids = this.getSelectedIds_gridArticles();
      if (articleids.length == 0) {
        Helpers.alertX("请选中要撤销的文章！", title);
        return;
      }
      this.UnpublishArticles(articleids);
    },
    UnpublishArticles(articleids) {
      let that = this;
      let title = "撤销发表文章";
      AjaxDHX.put("/MineManager/MineArticles/UnpublishArticles/action", {
        articleids: articleids,
        _token: Helpers.getCSRF(),
      }).then(function (res) {
        switch (res.type) {
          case "success":
            articleids.forEach(articleid => {
              that.datagridArticles.update(articleid, {
                status: "reediting",
              });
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
      }).catch(e => {
        Helpers.alertX("发生意外错误！", title);
      });
    },

    popupArticleKeywords_create() {
      var mypopup = new PopupDHX({
        css: "dhx_widget--bordered",
      })
      return mypopup;
    },
    popupArticleKeywords_event() {

    },
    popupArticleKeywords_reload() {

    },

    popupArticleSubmit_create() {
      var mypopup = new PopupDHX({
        css: "dhx_widget--bordered",
      })
      return mypopup;
    },
    popupArticleSubmit_event() {

    },
    popupArticleSubmit_reload() {

    },

    layoutArticleSubmit_create() {
      var mylayout = new LayoutDHX(null, {
        width: 400,
        height: 600,
        type: "line",
        rows: [
          {
            //id: "gridArticleCategories",
            cols: [
              {
                id: "treeMyCategories",
                header: "我的类别",
              },
              {
                id: "treePublicCategories",
                header: "公共类别",
              }
            ]
          },
          {
            id: "toolbarArticleSubmit",
            height: 'auto',
          }
        ]
      })
      return mylayout;
    },
    layoutArticleSubmit_event() {

    },
    layoutArticleSubmit_reload() {
      this.toolbarArticleSubmit = this.toolbarArticleSubmit_create()
      this.toolbarArticleSubmit_event()
      this.toolbarArticleSubmit_reload()
      this.layoutArticleSubmit.getCell('toolbarArticleSubmit').attach(this.toolbarArticleSubmit)
      // this.gridArticleCategories = this.gridArticleCategories_create()
      // this.gridArticleCategories_event()
      // this.gridArticleCategories_reload()
      // this.layoutArticleSubmit.getCell('gridArticleCategories').attach(this.gridArticleCategories)
      this.treeMyCategories = this.treeMyCategories_create();
      this.treeMyCategories_event();
      this.treeMyCategories_reload();
      this.treePublicCategories = this.treePublicCategories_create();
      this.treePublicCategories_event();
      this.treePublicCategories_reload();
      this.layoutArticleSubmit.getCell('treeMyCategories').attach(this.treeMyCategories);
      this.layoutArticleSubmit.getCell('treePublicCategories').attach(this.treePublicCategories);
    },
    layoutArticleKeywords_create() {
      var mylayout = new LayoutDHX(null, {
        width: 200,
        height: 300,
        type: "line",
        rows: [
          {
            id: "toolbarArticleKeywords",
            height: 'content',
          },
          {
            id: "gridArticleKeywords"
          },
        ]
      })
      return mylayout;
    },
    layoutArticleKeywords_event() {

    },
    layoutArticleKeywords_reload() {
      this.toolbarArticleKeywords = this.toolbarArticleKeywords_create()
      this.toolbarArticleKeywords_event()
      this.toolbarArticleKeywords_reload()
      this.layoutArticleKeywords.getCell('toolbarArticleKeywords').attach(this.toolbarArticleKeywords)
      this.gridArticleKeywords = this.gridArticleKeywords_create()
      this.gridArticleKeywords_event()
      this.gridArticleKeywords_reload()
      this.layoutArticleKeywords.getCell('gridArticleKeywords').attach(this.gridArticleKeywords)
    },
    toolbarArticleKeywords_create() {
      var mytoolbar = new ToolbarDHX(null, {
        css: "dhx_widget--bg_white",
        navigationType: "pointer",
        data: [
          {
            id: "new",
            icon: "dxi dxi-plus",
            value: "添加",
            count: 0,
            size: 'small'
          },
          {
            type: 'spacer'
          },
          {
            id: "delete",
            value: "删除",
            icon: "dxi dxi-delete",
            size: 'small'
          },
        ],
      });
      return mytoolbar;
    },
    toolbarArticleKeywords_event() {

    },
    toolbarArticleKeywords_reload() {

    },
    toolbarArticleSubmit_create() {
      var mytoolbar = new ToolbarDHX(null, {
        css: "dhx_widget--bg_white",
        navigationType: "pointer",
        data: [
          {
            id: "yes",
            value: "确认",
            count: 0,
            size: 'small'
          },
          {
            type: 'spacer'
          },
          {
            id: "cancel",
            value: "取消",
            size: 'small'
          },
        ],
      });
      return mytoolbar;
    },
    toolbarArticleSubmit_event() {
      var that = this;
      var myevents = this.toolbarArticleSubmit.events;
      myevents.on("click", function (id) {
        switch (id) {
          case 'yes':
            var articleids = that.getSelectedIds(that.gridArticles);
            var publicCategoryies = that.treeMyCategories.selection.getId();
            var myCategories = that.treePublicCategories.selection.getId();

            var categories = new Array()

            if (publicCategoryies != null)
              categories.push(publicCategoryies)
            if (myCategories != null)
              categories.push(myCategories)

            that.articlesSubmit(articleids, categories);
            break;
          case 'cancel':
            that.popupArticleSubmit.hide();
            break;
        }
      })
    },
    toolbarArticleSubmit_reload() {

    },
    gridArticleKeywords_create() {
      var that = this;
      var mygrid = new GridDHX(null, {
        selection: "row",
        keyNavigation: true,
        multiselection: true,
        data: this.datagridArticleKeywords,
        columns: [
          {
            id: "name",
            header: [{ text: "关键字", align: "center" }],
            align: "left",
            sortable: false,
            autoWidth: true,
          },
        ],
      });
      mygrid.scrollView.config.enable = true;
      mygrid.scrollView.config.autoHide = false;
      return mygrid;
    },
    gridArticleKeywords_event() {

    },
    gridArticleKeywords_reload() {
      var that = this;
      var articleid = this.sidebarArticle.data.getItem("articleid").value;
      AjaxDHX.get("/GridArticleKeywords/action", { articleid: articleid })
        .then(function (res) {
          switch (res.type) {
            case "success":
              Helpers.messageX(res.msg);
              that.datagridArticleKeywords.parse(res.data)
              console.log(that.datagridArticleKeywords)
              break;
            case "warning":
              break;
            case "error":
              break;
          }
        })
    },
    gridArticleCategories_create() {
      var that = this;
      var mygrid = new GridDHX(null, {
        selection: "row",
        keyNavigation: true,
        multiselection: true,
        data: this.datagridArticleCategories,
        columns: [
          {
            id: "name",
            header: [{ text: "类别", align: "center" }],
            align: "left",
            sortable: false,
            autoWidth: true,
          },
        ],
      });
      mygrid.scrollView.config.enable = true;
      mygrid.scrollView.config.autoHide = false;
      return mygrid;
    },
    gridArticleCategories_event() {

    },
    gridArticleCategories_reload() {
      var that = this;
      AjaxDHX.get("/MineManager/ArticleSubmit/GetCategories")
        .then(function (res) {
          switch (res.type) {
            case "success":
              Helpers.messageX(res.msg);
              that.datagridArticleCategories.parse(res.data)
              //console.log(that.datagridArticleKeywords)
              break;
            case "warning":
              break;
            case "error":
              break;
          }
        })
    },
    treeMyCategories_create() {
      var mytree = new TreeDHX(null, {
        icon: {
          folder: "dxi dxi-view-grid",
          openFolder: "dxi dxi-view-sequential",
          file: "dxi dxi-view-grid"
        },
        template: function (item, isFolder) {
          return item.name;
        },
        data: this.datatreeMyCategories,
      });
      return mytree;
    },
    treeMyCategories_event() {
      var that = this;
      var mytree = this.treeMyCategories;
      var myevents = mytree.selection.events;
      myevents.on("itemClick", function (categoryid) {
        mytree.toggle(categoryid);
      });
    },
    treeMyCategories_reload() {
      var that = this;
      AjaxDHX.get("/MineManager/MyCategories/action")
        .then(function (res) {
          switch (res.msgid) {
            case "success": // 正常获取数据
              Helpers.messageX(res.msg);
              that.datatreeMyCategories.parse(res.data);
              // 如果要选中的节点存在，则选中；否则，选中第1个节点。
              var sel = that.treeMyCategories.selection.getId(); // 原来选中的节点
              that.treeMyCategories.selection.remove(); // 清除原来的选中
              if (sel) {
                // 否则，选中原来的值
                that.treeMyCategories.selection.add(sel);
              } else {
                // 原来没有选中，则自动选中第1个节点
                let categoryid = that.datatreeMyCategories.getId(0);
                that.treeMyCategories.selection.add(categoryid);
              }
              break;
            case "warning": // 获取空数据
              Helpers.alertX(res.msg);
              break;
            case "error": // 获取空数据
              Helpers.alertX(res.msg);
              break;
          }
        })
        .catch(function (err) {
          console.log(err);
        });
    },
    treePublicCategories_create() {
      var mytree = new TreeDHX(null, {
        icon: {
          folder: "dxi dxi-view-grid",
          openFolder: "dxi dxi-view-sequential",
          file: "dxi dxi-view-grid"
        },
        template: function (item, isFolder) {
          return item.name;
        },
        data: this.datatreePublicCategories,
      });
      return mytree;
    },
    treePublicCategories_event() {
      var that = this;
      var mytree = this.treePublicCategories;
      var myevents = mytree.selection.events;
      myevents.on("itemClick", function (categoryid) {
        mytree.toggle(categoryid);
      });
    },
    treePublicCategories_reload() {
      var that = this;
      AjaxDHX.get("/CategoriesManager/datatreeFullcategories")
        .then(function (res) {
          switch (res.type) {
            case "success": // 正常获取数据
              Helpers.messageX(res.msg);
              that.datatreePublicCategories.parse(res.data);
              // 如果要选中的节点存在，则选中；否则，选中第1个节点。
              var sel = that.treePublicCategories.selection.getId(); // 原来选中的节点
              that.treePublicCategories.selection.remove(); // 清除原来的选中
              if (sel) {
                // 否则，选中原来的值
                that.treePublicCategories.selection.add(sel);
              } else {
                // 原来没有选中，则自动选中第1个节点
                let categoryid = that.datatreePublicCategories.getId(0);
                that.treePublicCategories.selection.add(categoryid);
              }
              break;
            case "warning": // 获取空数据
              Helpers.alertX(res.msg);
              break;
            case "error": // 获取空数据
              Helpers.alertX(res.msg);
              break;
          }
        })
        .catch(function (err) {
          console.log(err);
        });
    },
    articlesDelete(articleids) {
      var that = this;
      AjaxDHX.delete("/MineManager/ArticlesDelete/action", {
        articleids: articleids,
        _token: Helpers.getCSRF(),
      }).then(function (res) {
        that.datagridArticles.remove(articleids)
        MessageDHX({
          text: res.msg,
          expire: 1000
        })
      })
    },
    articlesSubmit(articleids, categories) {
      var that = this;
      AjaxDHX.post("/MineManager/ArticleSubmit/action", {
        categories: categories,
        articleids: articleids,
        _token: Helpers.getCSRF()
      })
        .then(function (res) {
          MessageDHX({
            text: res.msg,
            expire: 1000
          })
          that.gridArticles_reload();
        })
    },
    getSelectedIds(object) {
      var ids = [];
      var cells = object.selection.getCells();
      for (var i = 0; i < cells.length; i++) {
        ids.push(cells[i].row.id);
      }
      return ids;
    },
  });
  return o;
}

export {
  LayoutArticles
}
