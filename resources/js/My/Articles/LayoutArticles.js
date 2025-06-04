import {
  ajax as AjaxDHX,
  awaitRedraw as AwaitRedrawDHX,
  confirm as ConfirmDHX,
  tooltip,
  DataCollection,
  DataView as DataViewDHX,
  Form as FormDHX,
  Grid as GridDHX,
  Layout as LayoutDHX,
  List as ListDHX,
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
import $ from "jquery";
import { Helpers, GStack } from "../../kinghelpers";
import { LayoutAudits } from "./Audits/LayoutAudits";
import { LayoutLikes } from "./Likes/LayoutLikes";
import { LayoutFavorites } from "./Favorites/LayoutFavorites";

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
    listArticles: null,
    datalistArticles: new DataCollection(),
    // 3.Col2
    vditorViewarticle: null,
    // 3.a UpsertArticle
    windowUpsertArticle: null,
    // 4.Col3
    oLayoutAudits: null,
    oLayoutLikes: null,
    oLayoutFavorites: null,
    // 5.Col4
    sidebarArticle: null,
    datasidebarArticle: new TreeCollection(),
    // 6.
    layoutUpsertArticle: null,
    // 6.1
    vditorUpsertarticle: null,
    // 6.2 Col2Row1:
    toolbarAttachments: null,
    // 6.3
    listAttachments: null,
    // 6.A UploadAttachments

    // 6.b ModifyAttachment
    windowModifyAttachment: null,
    formModifyAttachment: null,
    // 6.B ModifyAttachments
    // 6.D DeleteAttachments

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
      this.oLayoutAudits = new LayoutAudits();
      this.oLayoutLikes = new LayoutLikes();
      this.oLayoutFavorites = new LayoutFavorites();
      this.layoutArticles_init();
      //// 以下为容器堆栈初始化，如果当前模块有容器的话启用
      this.options.oGStack = new GStack(this, this.layoutArticles.getCell("container"));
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
      this.layoutArticles.getCell("listArticles").attach(this.listArticles_init());
      this.vditorViewarticle_init();
      this.layoutArticles.getCell("sidebarArticle").attach(this.sidebarArticle_init());
      return this.layoutArticles;
    },
    layoutArticles_create() {
      this.layoutArticles = new LayoutDHX(null, {
        type: "line",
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
                id: "listArticles",
              },
            ]
          },
          {
            id: "vditorViewarticle",
            resizable: false,
            padding: 10,
          },
          {
            id: "container",
            width: 400,
            hidden: true,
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
      this.listArticles_reload(true);
      this.sidebarArticle_reload();
    },
    layoutArticles_destroy() {
      const that = this;
      this.toolbarArticles_destroy(), this.listArticles_destroy(), this.vditorViewarticle_destroy(), this.sidebarArticle_destroy();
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
          case "editing":
          case "applied":
          case "confirmed":
          case "reediting":
          case "rejected":
          case "all":
            that.listArticles_reload(id, true);
            break;
          case "refresh":
            that.toolbarArticles.setState({ keywords: "" });
            that.listArticles_reload(true);
            break;
          case "collapse":
            that.layoutArticles.getCell("colArticles").toggle();
            break;
        }
      });
      this.toolbarArticles.events.on("inputChange", id => {
        switch (id) {
          case "keywords":
            that.listArticles_reload();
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
          type: "separator",
        },
        {
          id: "all",
          icon: "mdi mdi-tooltip-outline black",
          tooltip: "全部",
          group: "status",
          twoState: true,
          active: true,
        },
        {
          id: "editing",
          icon: "mdi mdi-tooltip-text black",
          tooltip: "编辑中",
          group: "status",
          twoState: true,
          active: false,
        },
        {
          id: "reediting",
          icon: "mdi mdi-tooltip-edit navy",
          tooltip: "再修改",
          group: "status",
          twoState: true,
          active: false,
        },
        {
          id: "applied",
          icon: "mdi mdi-tooltip-plus red",
          tooltip: "待审核",
          group: "status",
          twoState: true,
          active: false,
        },
        // {
        //   id: "confirmed",
        //   icon: "mdi mdi-tooltip-check teal",
        //   tooltip: "",
        //   group: "status",
        //   twoState: true,
        //   active: false,
        // },
        {
          id: "rejected",
          icon: "mdi mdi-tooltip-remove fuchsia",
          tooltip: "被拒绝",
          group: "status",
          twoState: true,
          active: false,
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
          icon: "mdi mdi-rotate-right",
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
    getActiveStatus_toolbarArticles() {
      var status;
      this.datatoolbarArticles.forEach(elem => {
        if (elem.group == "status" && elem.active) {
          status = elem.id;
          return false;
        }
      });
      return status;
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
        template: item => {
          var color = "black", icon = "question";  // 其他状态
          switch (item.status) {
            case "editing": color = "black"; icon = "text"; break;      // 编辑中
            case "applied": color = "red"; icon = "plus"; break;        // 待审核
            case "confirmed": color = "teal"; icon = "check"; break;    // 已通过
            case "rejected": color = "fuchsia"; icon = "remove"; break; // 被拒绝
            case "reediting": color = "navy"; icon = "edit"; break;     // 再修改
          }
          const row1 = `<div style="display:flex;justify-content: space-between;">
                    <span class="mdi mdi-book-open-outline" style="text-align:left;color:blue;"><b> ${item.title}</b></span>
                    <span class="mdi mdi-clock-edit" style="text-align:right;width:100px;"> ${dayjs.unix(item.modifytime).toNow()}</span>
                  </div>`;
          const row2 = `<div style="display:flex;justify-content: space-between;">
                    <span class="mdi mdi-clock-plus" style="text-align:left;color:gray;">${dayjs.unix(item.createtime).format("YYYY-MM-DD HH:mm:ss")} </span>
                    <span class="mdi mdi-tooltip-${icon} ${color}" style="text-align:right;">${item.statusname} </span>
                  </div>`;
          return row1 + row2;
        },
      }); return this.listArticles;
    },
    listArticles_event() {
      const that = this;
      this.listArticles.events.on("AfterSelect", articleid => {
        that.vditorViewarticle_reload(articleid);
      });
      this.listArticles.events.on("doubleClick", id => {
        that.tryUpsertArticle(false);
      });
    },
    listArticles_reload(sel = false) {
      const that = this;
      const title = "获取我的文章列表";
      AjaxDHX.get("/my/articles/dataset", {
        status: this.getActiveStatus_toolbarArticles(),
        keywords: this.getKeywords_toolbarArticles(),
      }).then(res => {
        that.datalistArticles.removeAll();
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
    getSelectedIds_listArticles() {
      return Helpers.getSelectedIds_list(this.listArticles);
    },
    selectDefaultItems_listArticles() {
      Helpers.selectDefaultItems_list(this.listArticles);
    },
    selectItem_listArticles(articleid) {
      Helpers.selectItems_list(this.listArticles, [articleid]);
    },
    previous_listArticles(articleid) {
      const title = "上一篇";
      if (articleid <= 0) {
        Helpers.alertX("当前文章无效！", title);
        return false;
      }
      if (this.datalistArticles.getLength() == 0) {
        Helpers.messageX("文章列表已为空！", title);
        return false;
      }
      const currentIdx = this.datalistArticles.getIndex(articleid);
      if (currentIdx == 0) {
        Helpers.messageX("当前文章已经是第1篇，没有上一篇文章了！", title);
        return false;
      }
      this.selectItem_listArticles(this.datalistArticles.getId(currentIdx - 1));
      return true;
    },
    next_listArticles(articleid) {
      const title = "下一篇";
      if (articleid <= 0) {
        Helpers.alertX("当前文章无效！", title);
        return false;
      }
      if (this.datalistArticles.getLength() == 0) {
        Helpers.messageX("文章列表已为空！", title);
        return false;
      }
      const currentIdx = this.datalistArticles.getIndex(articleid);
      if (currentIdx == this.datalistArticles.getLength() - 1) {
        Helpers.messageX("当前文章已经是最后一篇，没有下一篇文章了！", title);
        return false;
      }
      this.selectItem_listArticles(this.datalistArticles.getId(currentIdx + 1));
      return true;
    },

    // 3.vditorViewarticle
    vditorViewarticle_init() {
      this.vditorViewarticle_create();
      this.vditorViewarticle_event();
    },
    vditorViewarticle_create() {
      this.layoutArticles.getCell("vditorViewarticle").attachHTML(`<div id="vditorViewarticle" style="width:100%;height:100%;"></div>`);
    },
    vditorViewarticle_event() { },
    vditorViewarticle_reload(articleid = 0) {
      const that = this;
      const title = "加载文章内容";
      if (articleid == 0) {
        var articleids = this.getSelectedIds_listArticles();
        if (articleids.length == 0) {
          return;
        }
        articleid = articleids[0];
      }
      this.datasidebarArticle.update("articleid", { value: 0 });
      this.datasidebarArticle.update("status", { value: "" });
      AjaxDHX.get("/my/articles/thearticle/action", {
        articleid: articleid,
      }).then(res => {
        switch (res.type) {
          case "success":
            const vditorViewarticle = document.getElementById("vditorViewarticle");
            var icon_click = "mdi mdi-button-pointer";
            var icon_favorite = "mdi mdi-heart";
            var icon_like = "mdi mdi-thumb-up";
            var icon_comment = "mdi mdi-comment";
            var icon_cite = "mdi mdi-format-quote-close";
            var icon_keyword = "mdi mdi-tag";
            {
              var content = res.data.content;
              const pattern0 = /\{\{IMAGE#(\d+)\}\}/gi;
              var needs = [];
              for (const match0 of content.matchAll(pattern0)) {
                needs.push({
                  id: match0[1],
                  str: match0[0],
                });
              }
              const pattern1 = /{{IMAGE#(\d+)#([a-z]+)}}/gi;
              for (const match1 of content.matchAll(pattern1)) {
                needs.push({
                  id: match1[1],
                  size: match1[2],
                  str: match1[0],
                });
              }
              if (needs.length > 0) {
                var title = "加载文章图片";
                $.ajax({
                  url: "/my/articles/thearticle/images",
                  type: "POST",
                  async: false,
                  data: {
                    articleid: articleid,
                    needs: needs,
                    _token: Helpers.getCSRF(),
                  },
                  success: res => {
                    switch (res.type) {
                      case "success":
                        res.data.images.forEach(image => {
                          if (!image.url || !image.url) return;
                          content = content.replace(image.str, `<img src="${image.url}" alt="${image.name}" title="${image.name}" />`);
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
                  },
                  error: err => {
                    Helpers.alertX("发生意外错误！(" + err + ")", title);
                  },
                });
              }
            }
            VditorPreview.preview(vditorViewarticle, `# <font color=blue>${res.data.title}</font>\n` +
              `<span class="mdi mdi-account gray"> ${res.data.adminrealname}</span> &nbsp;&nbsp;` +
              `<span class="mdi mdi-clock-plus gray"> ${dayjs.unix(res.data.createtime).format("YYYY-MM-DD HH:mm:ss")}</span> &nbsp;&nbsp;` +
              `<span class="mdi mdi-clock-edit gray"> ${dayjs.unix(res.data.modifytime).format("YYYY-MM-DD HH:mm:ss")}</span> &nbsp;&nbsp;` +
              `<span class="${icon_click} gray"> ${res.data.clicks}</span> &nbsp;&nbsp;` +
              `<span class="${icon_comment} gray"> ${res.data.comments}</span> &nbsp;&nbsp;` +
              `<span class="${icon_favorite} gray"> ${res.data.favorites}</span> &nbsp;&nbsp;` +
              `<span class="${icon_like} gray"> ${res.data.likes}</span> &nbsp;&nbsp;` +
              `<span class="${icon_cite} gray"> ${res.data.cites}</span> &nbsp;&nbsp;` +
              `<hr>\n` + content, {
              theme: {
                current: "light",
              },
              hljs: {
                style: "github",
                enable: true,
                lineNumber: true,
              },
              cdn: "/vditor",
            });
            that.datasidebarArticle.update("articleid", { value: articleid });
            that.datasidebarArticle.update("status", { value: res.data.status });
            that.datasidebarArticle.update("comments", {
              count: res.data.comments,
              icon: icon_comment,
            });
            that.datasidebarArticle.update("keywords", {
              count: res.data.keywords,
              icon: icon_keyword,
            });
            that.datasidebarArticle.update("likes", {
              count: res.data.likes,
              icon: icon_like,
            });
            that.datasidebarArticle.update("favorites", {
              count: res.data.favorites,
              icon: icon_favorite,
            });
            that.sidebarArticle.paint();
            that.reloadModule();
            break;
        }
      }).catch(err => {
        Helpers.alertX("发生意外错误！(" + err + ")", title);
      });

    },
    vditorViewarticle_destroy() { },
    // 3.a UpsertArticle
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

      const articleids = this.getSelectedIds_listArticles();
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
      // 说明：articleid=0时表示添加新文章，否则，是修改旧文章。
      // 但是注意：articleid=0时，如果编辑过程中对文章进行了保存操作，那么此时articleid会被赋值为新文章的id，并保存在
      // window的header的隐藏字段articleid中。
      this.windowUpsertArticle_create();
      this.windowUpsertArticle_event(articleid);

      this.windowUpsertArticle.attach(this.layoutUpsertArticle_init(articleid));

      return this.windowUpsertArticle;
    },
    windowUpsertArticle_create(articleid = 0) {
      this.windowUpsertArticle = new WindowDHX({
        title: "添加/修改文章",
        modal: true,
        closable: false,
        header: true,
        footer: true,
      });
      this.windowUpsertArticle.setFullScreen();
      return this.windowUpsertArticle;
    },
    windowUpsertArticle_event() {
      const that = this;
      this.windowUpsertArticle.header.events.on("click", id => {
        switch (id) {
          case "cancel":
            that.windowUpsertArticle.hide();
            that.windowUpsertArticle_destroy();
            break;
        }
      });
      this.windowUpsertArticle.footer.events.on("click", id => {
        switch (id) {
          case "save":
            that.UpsertArticle(false);
            break;
          case "ok":
            that.UpsertArticle(true);
            break;
        }
      });

    },
    windowUpsertArticle_reload(articleid = 0) {
      const that = this;
      const headerdata = [
        {
          id: "articleid",
          value: articleid,
          hidden: true,
        },
        {
          id: "articletitle",
          type: "input",
          label: "文章标题：",
          width: 500,
        },
        {
          type: "spacer",
        },
        {
          id: "cancel",
          type: "button",
          color: "danger",
          value: "取消并关闭",
        },
      ];
      this.windowUpsertArticle.header.data.parse(headerdata);
      const footerdata = [
        {
          type: "spacer",
        },
        {
          id: "save",
          type: "button",
          value: "仅保存",
        },
        {
          type: "spacer",
        },
        {
          id: "ok",
          type: "button",
          value: "保存并关闭",
        },
        {
          type: "spacer",
        },
      ];
      this.windowUpsertArticle.footer.data.parse(footerdata);
      this.layoutUpsertArticle_reload(articleid);
    },
    windowUpsertArticle_destroy() {
      const that = this;
      this.layoutUpsertArticle_destroy();
      AwaitRedrawDHX().then(() => {
        that.windowUpsertArticle && (that.windowUpsertArticle.destructor(), that.windowUpsertArticle = null);
      });
    },
    getArticleid_windowUpsertArticle() {
      return this.windowUpsertArticle.header.data.getItem("articleid").value;
    },
    setArticleid_windowUpsertArticle(articleid) {
      this.windowUpsertArticle.header.data.getItem("articleid").value = articleid;
    },
    getArticletitle_windowUpsertArticle() {
      return this.windowUpsertArticle.header.data.getItem("articletitle").value;
    },
    setArticletitle_windowUpsertArticle(title) {
      this.windowUpsertArticle.header.data.getItem("articletitle").value = title;
      this.windowUpsertArticle.header.paint();
    },
    getArticlecontent_windowUpsertArticle() {
      return this.vditorUpsertarticle.getValue();
    },
    setArticlecontent_windowUpsertArticle(content) {
      this.vditorUpsertarticle.setValue(content);
    },
    UpsertArticle(closewindow = true) {
      const that = this;
      const title = "添加或修改文章";
      const articleid = this.getArticleid_windowUpsertArticle();
      const articletitle = this.getArticletitle_windowUpsertArticle();
      const articlecontent = this.getArticlecontent_windowUpsertArticle();
      if (title.length == 0) {
        Helpers.alertX("文章标题不能空！", title);
        return;
      }
      AjaxDHX.post("/my/articles/upsert/action", {
        articleid: articleid,
        title: articletitle,
        content: articlecontent,
        _token: Helpers.getCSRF(),
      }).then(res => {
        switch (res.type) {
          case "success":
            if (articleid == 0) {
              that.setArticleid_windowUpsertArticle(res.data.article.id);
              that.datalistArticles.add(res.data.article, 0);
              that.selectItem_listArticles(res.data.article.id);
            } else {
              that.datalistArticles.update(res.data.article.id, res.data.article);
              that.vditorViewarticle_reload(res.data.article.id);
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

    // 4.hidden Container(oLayoutAudits,...)
    // 5.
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
          case "share":
            var articleURL = window.location.origin + "/view/article/" + that.getArticleid_sidebarArticle();
            if (navigator.clipboard) {
              navigator.clipboard.writeText(articleURL).then(function () {
                Helpers.messageX("分享链接已复制", "复制链接", 2000);
              });
            } else {
              window.open(articleURL, '_blank');
            }
            break;
          case "modify":
            that.tryUpsertArticle(false);
            break;
          case "audits":
          case "likes":
          case "favorites":
            that.ActivateModule(id);
            that.reloadModule();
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
          case "previous":
            that.previous_listArticles(that.getArticleid_sidebarArticle());
            break;
          case "next":
            that.next_listArticles(that.getArticleid_sidebarArticle());

        }
      });
    },
    sidebarArticle_reload() {
      const mydata = [
        {
          id: "articleid",
          value: 0,
          hidden: true,
        },
        {
          id: "status",
          value: "",
          hidden: true,
        },
        {
          id: "activeModule",
          value: false,
          hidden: true,
        },
        {
          type: "spacer"
        },
        {
          id: "share",
          value: "分享",
          icon: "mdi mdi-share-variant",
          tooltip: "复制分享链接，判断是否已经发布",
        },
        {
          id: "modify",
          value: "修改",
          icon: "mdi mdi-pencil",
          tooltip: "修改文章，状态将改为“编辑中”",
        },
        {
          type: "separator",
        },
        {
          id: "audits",
          value: "状态",
          icon: "mdi mdi-send",
          tooltip: "提交、撤回等",
        },
        {
          id: "comments",
          value: "评论",
          icon: "mdi mdi-comment-text-multiple",
          tooltip: "查看评论列表",
        },
        {
          id: "keywords",
          value: "关键字",
          icon: "dxi dxi-link-variant",
          tooltip: "查看和设置关键字列表",
        },
        {
          type: "separator",
        },
        {
          id: "likes",
          value: "点赞",
          icon: "mdi mdi-thumb-up",
          tooltip: "列出点赞人员名单",
        },
        {
          id: "favorites",
          value: "收藏",
          icon: "mdi mdi-heart",
          tooltip: "列出收藏人员名单",
        },
        {
          type: "separator",
        },
        {
          id: "previous",
          icon: "mdi mdi-arrow-up-bold-outline",
        },
        {
          id: "next",
          icon: "mdi mdi-arrow-down-bold-outline",
        },
        {
          type: "spacer"
        },
        {
          type: "spacer"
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
    getArticleid_sidebarArticle() {
      return this.datasidebarArticle.getItem("articleid").value;
    },
    getActiveModule_siebarArticle() {
      return this.datasidebarArticle.getItem("activeModule").value;
    },
    ActivateModule(module) {
      if (!["likes", "favorites", "comments", "audits"].includes(module)) {
        Helpers.alertX("访问了不存在的模块！");
        return;
      }
      this.datasidebarArticle.update("activeModule", { value: module });
      if (!this.layoutArticles.getCell("container").isVisible()) {
        this.layoutArticles.getCell("container").show();
      }
    },
    DeactivateModule() {
      this.layoutArticles.getCell("container").hide();
      this.datasidebarArticle.update("activeModule", { value: false });
    },
    reloadModule() {
      const activeModule = this.getActiveModule_siebarArticle();
      if (!activeModule) return;
      const articleid = this.getArticleid_sidebarArticle();
      switch (activeModule) {
        case "audits":
          this.reloadLayoutAudits(articleid);
          break;
        case "likes":
          this.reloadLayoutLikes(articleid);
          break;
        case "favorites":
          this.reloadLayoutFavorites(articleid);
          break;
      }
    },
    reloadLayoutAudits(articleid) {
      const that = this;
      this.options.oGStack.justload(this.oLayoutAudits);
      this.oLayoutAudits.updateArticleid(articleid);
      this.oLayoutAudits.toolbarArtaudits.events.on("click", id => {
        switch (id) {
          case "close":
            that.DeactivateModule();
            break;
        }
      });
    },
    reloadLayoutLikes(articleid) {
      const that = this;
      this.options.oGStack.justload(this.oLayoutLikes);
      this.oLayoutLikes.updateArticleid(articleid);
      this.oLayoutLikes.toolbarLikes.events.on("click", id => {
        switch (id) {
          case "close":
            that.DeactivateModule();
            break;
        }
      });
    },
    reloadLayoutFavorites(articleid) {
      const that = this;
      this.options.oGStack.justload(this.oLayoutFavorites);
      this.oLayoutFavorites.updateArticleid(articleid);
      this.oLayoutFavorites.toolbarFavorites.events.on("click", id => {
        switch (id) {
          case "close":
            that.DeactivateModule();
            break;
        }
      });
    },
    // 6.layoutUpsertArticle
    layoutUpsertArticle_init(articleid = 0) {
      this.layoutUpsertArticle_create();
      this.layoutUpsertArticle_event();

      this.layoutUpsertArticle.getCell("toolbarAttachments").attach(this.toolbarAttachments_init());
      this.layoutUpsertArticle.getCell("listAttachments").attach(this.listAttachments_init(articleid));
      return this.layoutUpsertArticle;
    },
    layoutUpsertArticle_create() {
      this.layoutUpsertArticle = new LayoutDHX(null, {
        type: "wide",
        cols: [
          {
            id: "colVditorUpsertarticle",
            html: `<div id="vditorUpsertarticle"></div>`,
          },
          {
            id: "colAttachments",
            header: "附件",
            full: false,
            collapsable: true,
            width: 350,
            rows: [
              {
                id: "toolbarAttachments",
                height: "content",
              },
              {
                id: "listAttachments",
              },
            ]
          },
        ]
      });
      return this.layoutUpsertArticle;
    },
    layoutUpsertArticle_event() {
      const that = this;
      this.layoutUpsertArticle.getCell("colAttachments").events.on("afterCollapse", e => {
        that.layoutUpsertArticle.getCell("colAttachments").config.full = true;
      });
      this.layoutUpsertArticle.getCell("colAttachments").events.on("afterExpand", e => {
        that.layoutUpsertArticle.getCell("colAttachments").config.full = false;
      });
    },
    layoutUpsertArticle_reload(articleid = 0) {
      const that = this;
      this.vditorUpsertarticle_init(articleid);
      this.vditorUpsertarticle_reload(articleid);
      this.toolbarAttachments_reload();
      this.listAttachments_reload(articleid, true);
      this.layoutUpsertArticle.getCell("colAttachments").collapse();
    },
    layoutUpsertArticle_destroy() {
      const that = this;
      this.vditorUpsertarticle_destroy(),
        this.toolbarAttachments_destroy(),
        this.listAttachments_destroy();
      AwaitRedrawDHX().then(() => {
        that.layoutUpsertArticle && (that.layoutUpsertArticle.destructor(), that.layoutUpsertArticle = null);
      });
    },
    // 6.1 vditorUpsertarticle
    vditorUpsertarticle_init(articleid = 0) {
      this.vditorUpsertarticle_create();
      this.vditorUpsertarticle_event();

      return this.vditorUpsertarticle;
    },
    vditorUpsertarticle_create() {
      const that = this;
      this.vditorUpsertarticle = new Vditor('vditorUpsertarticle', {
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
            const title = "加载修改文章预览";
            const pattern0 = /\{\{IMAGE#(\d+)\}\}/gi;
            var needs = [];
            for (const match0 of html.matchAll(pattern0)) {
              needs.push({
                id: match0[1],
                str: match0[0],
              });
            }
            const pattern1 = /{{IMAGE#(\d+)#([a-z]+)}}/gi;
            for (const match1 of html.matchAll(pattern1)) {
              needs.push({
                id: match1[1],
                size: match1[2],
                str: match1[0],
              });
            }
            if (needs.length == 0) return html;
            $.ajax({
              url: "/my/articles/upsert/images",
              type: "POST",
              async: false,
              data: {
                articleid: that.getArticleid_windowUpsertArticle(),
                needs: needs,
                _token: Helpers.getCSRF(),
              },
              success: res => {
                switch (res.type) {
                  case "success":
                    res.data.images.forEach(image => {
                      if (!image.url || !image.name) return;
                      html = html.replace(image.str, `<img src="${image.url}" alt="${image.name}" title="${image.name}" />`);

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
              },
              error: err => {
                Helpers.alertX("发生意外错误！(" + err + ")", title);
              },
            });
            // 输出:
            return html;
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
      return this.vditorUpsertarticle;
    },
    vditorUpsertarticle_event() { },
    vditorUpsertarticle_reload(articleid = 0) {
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
            that.setArticlecontent_windowUpsertArticle(res.data.content);
            that.setArticletitle_windowUpsertArticle(res.data.title);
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
    vditorUpsertarticle_destroy() {
      const that = this;
      AwaitRedrawDHX().then(() => {
        that.vditorUpsertarticle && (that.vditorUpsertarticle.destroy(), that.vditorUpsertarticle = null);
      });
    },
    // 6.2 toolbarAttachments
    toolbarAttachments_init() {
      this.toolbarAttachments_create();
      this.toolbarAttachments_event();
      return this.toolbarAttachments;
    },
    toolbarAttachments_create() {
      this.toolbarAttachments = new ToolbarDHX(null);
      return this.toolbarAttachments;
    },
    toolbarAttachments_event() {
      const that = this;
      this.toolbarAttachments.events.on("click", id => {
        switch (id) {
          case "upload":
            break;
          case "icon":
          case "thumbnail":
          case "tiny":
          case "small":
          case "medium":
          case "large":
          case "original":
            var title = "复制图片";
            var attachmentids = that.getSelectedIds_listAttachments();
            if (attachmentids.length == 0) {
              Helpers.alertX("请选中要复制的图片！", title);
              return;
            }
            var imgstr = attachmentids.map(attachmentid => {
              return `{{IMAGE#${attachmentid}#${id}}}`;
            }).join(" ");
            if (navigator.clipboard) {
              navigator.clipboard.writeText(imgstr).then(() => {
                Helpers.messageX("选中图片已复制", title, 2000);
              });
            } else {
              Helpers.messageX("浏览器不支持复制到剪贴板，请手动复制", title, 2000);
            }
            break;
          case "modify":
            that.tryModifyAttachment();
            break;
          case "delete":
            that.tryDeleteAttachments();
            break;
          case "refresh":
            that.toolbarAttachments.setState({ keywords: "" });
            that.listAttachments_reload(0, true);
            break;
          case "collapse":
            that.layoutUpsertArticle.getCell("colAttachments").toggle();
            break;
        }
      });
      this.toolbarAttachments.events.on("inputChange", id => {
        switch (id) {
          case "keywords":
            that.listAttachments_reload(0);
            break;
        }
      });

    },
    toolbarAttachments_reload() {
      const mydata = [
        {
          id: "upload",
          icon: "mdi mdi-upload",
          tooltip: "上传",
        },
        {
          id: "image",
          icon: "mdi mdi-content-copy",
          tooltip: "复制",
          items: [
            {
              id: "icon",
              icon: "mdi mdi-image",
              value: "图标(正方形32x32)",
            },
            {
              id: "thumbnail",
              icon: "mdi mdi-image",
              value: "缩略图(正方形100x100)",
            },
            {
              type: "separator",
            },
            {
              id: "tiny",
              icon: "mdi mdi-image",
              value: "微型图(原始比例<100x100)",
            },
            {
              id: "small",
              icon: "mdi mdi-image",
              value: "小型图(原始比例<250x250)",
            },
            {
              id: "medium",
              icon: "mdi mdi-image",
              value: "中型图(原始比例<500x500)",
            },
            {
              id: "large",
              icon: "mdi mdi-image",
              value: "大型图(原始比例<1000x1000)",
            },
            {
              type: "separator",
            },
            {
              id: "original",
              icon: "mdi mdi-image",
              value: "原图",
            },

            // icon: 32x32                     使用cover，正方形
            // thumbnail: 100x100              使用cover，正方形
            // tiny:  面积10k(100x100)          使用scale，原始比例
            // small： 面积62.5k(250x250) ->    使用scale，原始比例
            // medium  面积250k(500x500)        使用scale，原始比例
            // large   面积1000k(1000x1000)     使用scale，原始比例
            // original

          ],
        },
        {
          id: "modify",
          icon: "mdi mdi-pencil",
          tooltip: "编辑",
        },
        {
          id: "delete",
          icon: "mdi mdi-delete red",
          tooltip: "删除",
        },
        {
          type: "spacer",
        },
        {
          id: "keywords",
          type: "input",
          placeholder: "检索关键字",
          width: 80,
        },
        {
          id: "refresh",
          icon: "mdi mdi-refresh",
          tooltip: "刷新",
        },
        {
          id: "collapse",
          icon: "mdi mdi-chevron-right",
          tooltip: "折叠",
        },
      ];
      this.toolbarAttachments.data.parse(mydata);
    },
    toolbarAttachments_destroy() {
      const that = this;
      this.toolbarAttachments.data.removeAll();
      AwaitRedrawDHX().then(() => {
        that.toolbarAttachments && (that.toolbarAttachments.destructor(), that.toolbarAttachments = null);
      });
    },
    getKeywords_toolbarAttachments() {
      return Helpers.getInputValue_toolbar(this.toolbarAttachments, "keywords");
    },
    // 6.3 listAttachments
    listAttachments_init(articleid) {
      this.listAttachments_create();
      this.listAttachments_event();

      return this.listAttachments;
    },
    listAttachments_create() {
      this.listAttachments = new ListDHX(null, {
        multiselection: "ctrlClick",
        editable: true,
        template: attachment => `<div align="center"><img src="${attachment.url}" title="${attachment.value}" /><br/> #${attachment.id} ${attachment.value}</div>`,
      });
      return this.listAttachments;
    },
    listAttachments_event() {
      const that = this;
      this.listAttachments.events.on("click", id => {
        const title = "复制图片";
        var imgstr = `{{IMAGE#${id}}}`;
        if (navigator.clipboard) {
          navigator.clipboard.writeText(imgstr).then(() => {
            Helpers.messageX("常规尺寸图片已复制", title, 2000);
          });
        } else {
          Helpers.messageX("浏览器不支持复制到剪贴板，请手动复制", title, 2000);
        }
      });
      this.listAttachments.events.on("afterEditEnd", (value, id) => {
        that.ModifyAttachment(id, value);
      });
    },
    listAttachments_reload(articleid = 0, sel = false) {
      const that = this;
      const title = "获取文章附件";
      if (!articleid && !this.getArticleid_windowUpsertArticle()) {
        Helpers.messageX("添加新文章，请选输入标题！", title);
        return;
      }
      AjaxDHX.get("/my/articles/attachments/dataset", {
        articleid: articleid == 0 ? this.getArticleid_windowUpsertArticle() : articleid,
        keywords: this.getKeywords_toolbarAttachments(),
      }).then(res => {
        switch (res.type) {
          case "success":
            that.listAttachments.data.parse(res.data.attachments);
            if (sel) that.selectDefaultItems_listAttachments();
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
    listAttachments_destroy() {
      const that = this;
      this.listAttachments.data.removeAll();
      AwaitRedrawDHX().then(() => {
        that.listAttachments && (that.listAttachments.destructor(), that.listAttachments = null);
      });
    },
    selectDefaultItems_listAttachments() {
      Helpers.selectDefaultItems_list(this.listAttachments);
    },
    getSelectedIds_listAttachments() {
      return Helpers.getSelectedIds_list(this.listAttachments);
    },
    // 6.A UploadAttachments
    // 6.b ModifyAttachment
    tryModifyAttachment() {
      const that = this;
      const title = "检查是否有权修改附件名称";
      const attachmentids = this.getSelectedIds_listAttachments();
      if (attachmentids.length == 0) {
        Helpers.alertX("请先选择需要修改的附件！", title);
        return;
      } else if (attachmentids.length > 1) {
        Helpers.alertX("批量修改功能正在开发中……", title);
        return;
      }
      AjaxDHX.get("/my/articles/attachments/modify/can", {
        attachmentid: attachmentids[0],
      }).then(res => {
        switch (res.type) {
          case "success":
            that.windowModifyAttachment_init(attachmentids[0]).show();
            AwaitRedrawDHX().then(() => {
              that.windowModifyAttachment_reload(attachmentids[0]);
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
    windowModifyAttachment_init(attachmentid) {
      const that = this;
      this.windowModifyAttachment_create();
      this.windowModifyAttachment_event(attachmentid);
      this.windowModifyAttachment.attach(this.formModifyAttachment_init(attachmentid));
      return this.windowModifyAttachment;
    },
    windowModifyAttachment_create() {
      this.windowModifyAttachment = new WindowDHX({
        title: "修改附件名称",
        modal: true,
        closable: true,
        movable: true,
        width: 500,
        height: 250,
        header: true,
        footer: true,
      });
      return this.windowModifyAttachment;
    },
    windowModifyAttachment_event(attachmentid) {
      const that = this;
      this.windowModifyAttachment.header.events.on("click", id => {
        switch (id) {
          case "fullscreen":
            if (that.windowModifyAttachment.isFullScreen()) {
              that.windowModifyAttachment.unsetFullScreen();
              that.windowModifyAttachment.header.data.update("fullscreen",
                {
                  icon: "mdi mdi-fullscreen",
                });
            } else {
              that.windowModifyAttachment.setFullScreen();
              that.windowModifyAttachment.header.data.update("fullscreen",
                {
                  icon: "mdi mdi-fullscreen-exit",
                });
            }
            break;
        }
      });
      this.windowModifyAttachment.footer.events.on("click", id => {
        switch (id) {
          case "ok":
            that.ModifyAttachment(attachmentid);
            break;
          case "cancel":
            that.windowModifyAttachment.hide();
            that.windowModifyAttachment_destroy();
            break;
        }
      });
    },
    windowModifyAttachment_reload(attachmentid) {
      const that = this;
      this.windowModifyAttachment.header.data.add({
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
          id: "ok",
          type: "button",
          icon: "mdi mdi-check",
          value: "好",
          color: "primary",
        },
      ];
      this.windowModifyAttachment.footer.data.parse(dataFooter);
      this.formModifyAttachment_reload(attachmentid);
    },
    windowModifyAttachment_destroy() {
      const that = this;
      this.formModifyAttachment_destroy();
      AwaitRedrawDHX().then(() => {
        that.windowModifyAttachment && (that.windowModifyAttachment.destructor(), that.windowModifyAttachment = null);
      });
    },
    formModifyAttachment_init(attachmentid) {
      this.formModifyAttachment_create();
      this.formModifyAttachment_event(attachmentid);
      return this.formModifyAttachment;
    },
    formModifyAttachment_create() {
      this.formModifyAttachment = new FormDHX(null, {
        css: "dhx_widget--bordered",
        rows: [
          {
            type: "input",
            name: "name",
            label: "附件名称：",
            labelPosition: "left",
          },
        ],
      });
      return this.formModifyAttachment;
    },
    formModifyAttachment_event(attachmentid) { },
    formModifyAttachment_reload(attachmentid) {
      const that = this;
      const title = "获取修改附件名称表单";
      AjaxDHX.get("/my/articles/attachments/modify/form", {
        attachmentid: attachmentid,
      }).then(res => {
        switch (res.type) {
          case "success":
            that.formModifyAttachment.getItem("name").setValue(res.data.name);
            that.formModifyAttachment.getItem("name").focus();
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
    formModifyAttachment_destroy() {
      const that = this;
      AwaitRedrawDHX().then(() => {
        that.formModifyAttachment && (that.formModifyAttachment.destructor(), that.formModifyAttachment = null);
      });
    },
    ModifyAttachment(attachmentid, name = null) {
      const that = this;
      const title = "修改附件名称";
      if (name == null && !this.formModifyAttachment.validate()) {
        Helpers.alertX("表单验证失败，请修改后重试！", title);
        return;
      }
      AjaxDHX.put("/my/articles/attachments/modify/action", {
        attachmentid: attachmentid,
        name: name ?? this.formModifyAttachment.getItem("name").getValue(),
        _token: Helpers.getCSRF(),
      }).then(res => {
        switch (res.type) {
          case "success":
            that.listAttachments.data.update(res.data.attachment.id, res.data.attachment);
            if (name == null) {
              that.windowModifyAttachment.hide();
              that.windowModifyAttachment_destroy();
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
    // 6.B ModifyAttachments
    // 6.D DeleteAttachments
    tryDeleteAttachments() {
      const that = this;
      const title = "检测是否有权批量删除附件";
      const attachmentids = this.getSelectedIds_listAttachments();
      if (attachmentids.length == 0) {
        Helpers.alertX("请选中要删除的附件！", title);
        return;
      }
      ConfirmDHX({
        header: title,
        text: "确认要删除所选附件吗？无法撤销！",
        buttons: ["取消", "确定"],
      }).then(function (confirmed) {
        if (confirmed) {
          that.DeleteAttachments(attachmentids);
        }
      });
    },
    DeleteAttachments(attachmentids) {
      const that = this;
      const title = "删除所选附件";
      AjaxDHX.delete("/my/articles/attachments/deletes", {
        attachmentids: attachmentids,
        _token: Helpers.getCSRF(),
      }).then(res => {
        switch (res.type) {
          case "success":
            that.listAttachments.data.remove(attachmentids);
            that.selectDefaultItems_listAttachments();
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
      let articleids = this.getSelectedIds_listArticles();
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
              that.datalistArticles.update(articleid, {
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
      let articleids = this.getSelectedIds_listArticles();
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
              that.datalistArticles.update(articleid, {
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
            var articleids = that.getSelectedIds(that.listArticles);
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
        that.datalistArticles.remove(articleids)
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
          that.listArticles_reload();
        })
    },
  });
  return o;
}

export { LayoutArticles }
