import {
  ajax as AjaxDHX,
  awaitRedraw as AwaitRedrawDHX,
  DataCollection,
  Layout as LayoutDHX,
  List as ListDHX,
  Sidebar as SidebarDHX,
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
import VditorPreview from "vditor/dist/method.min";
import "vditor/dist/index.css";
import $ from "jquery";
import { GStack, Helpers } from "../kinghelpers";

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
    vditorArticle: null,
    // 4
    sidebarArticle: null,
    datasidebarArticle: new TreeCollection(),
    // a.点赞文章 LikeArticle
    // b.收藏文章 FavoriteArticle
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
      this.layoutDashboard.getCell("sidebarArticle").attach(this.sidebarArticle_init());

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
            full: false,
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
            id: "vditorArticle",
            height: "100%",
            padding: 10,
            css: "dhx_layout_cell_vditorArticle",
            html: `<div id="vditorArticle" style="width:100%;height:100%;"></div>`,
          },
          {
            id: "colContainer",
            width: 300,
            hidden: true,
          },
          {
            id: "sidebarArticle",
            width: "content",
          },
        ]
      });
      return this.frame();
    },
    layoutDashboard_event() {
      const that = this;
      this.layoutDashboard.getCell("colArticles").events.on("afterCollapse", e => {
        that.layoutDashboard.getCell("colArticles").config.full = true;
      });
      this.layoutDashboard.getCell("colArticles").events.on("afterExpand", e => {
        that.layoutDashboard.getCell("colArticles").config.full = false;
      });
    },
    layoutDashboard_reload() {
      this.toolbarArticles_reload();
      this.listArticles_reload(true);
      this.sidebarArticle_reload();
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
        switch (id) {
          case "latest":
          case "clicks":
          case "comments":
          case "favorites":
          case "likes":
            that.listArticles_reload(true);
            break;
          case "collapse":
            that.layoutDashboard.getCell("colArticles").toggle();
            break;
          case "refresh":
            that.toolbarArticles.setState({ keywords: "" });
            that.listArticles_reload(true);
            break;
        }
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
          icon: "mdi mdi-clock-edit",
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
          id: "collapse",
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
        itemHeight: 75,
        template: item => {
          const sortby = that.getActiveSortby_toolbarArticles();
          var subject;
          switch (sortby) {
            case "clicks":
              subject = `<span class="mdi mdi-button-pointer" style="text-align:right;"> ${item.clicks ?? 0}/${item.plainclicks ?? 0}</span>`;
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
              subject = `<span class="mdi mdi-clock-edit" style="text-align:right;width:100px;"> ${dayjs.unix(item.modifytime).toNow()}</span>`;
          }
          var row1 = `<div style="display:flex;justify-content: space-between;">
                    <span class="mdi mdi-book-open-outline" style="text-align:left;color:blue;"><b> ${item.title}</b></span>
                    ${subject}
                  </div>`;
          var row2 = `<div style="display:flex;justify-content: space-between;">
                    <span class="mdi mdi-clock-edit gray" style="text-align:left;font-size: 0.9em;">${dayjs.unix(item.modifytime).format("YYYY-MM-DD HH:mm:ss")}</span>
                    <span class="mdi mdi-account gray" style="text-align:right;font-size: 0.9em;"><b> ${item.realname}</b></span>
                  </div>`;
          return row1 + row2;
        },
      });
      return this.listArticles;
    },
    listArticles_event() {
      const that = this;
      this.listArticles.events.on("afterSelect", id => {
        that.vditorArticle_reload(id);
      });
    },
    listArticles_reload(sel = false) {
      const that = this;
      const title = "获取文章列表";
      this.getActiveSortby_toolbarArticles();
      AjaxDHX.get("/dashboard/articles/dataset", {
        sortby: this.getActiveSortby_toolbarArticles(),
        keywords: this.getKeywords_toolbarArticles(),
      }).then(res => {
        if (res) {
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
    selectItem_listArticles(articleid) {
      Helpers.selectItems_list(this.listArticles, [articleid]);
    },
    getSelectedIds_listArticles() {
      return Helpers.getSelectedIds_list(this.listArticles);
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
    // 3
    vditorArticle_init() {
      this.vditorArticle_create();
      this.vditorArticle_event();
    },
    vditorArticle_create() {
      this.layoutArticles.getCell("vditorArticle").attachHTML(`<div id="vditorArticle"></div>`);
    },
    vditorArticle_event() { },
    vditorArticle_reload(articleid = 0) {
      const that = this;
      const title = "加载文章内容";
      if (articleid == 0) {
        var articleids = this.getSelectedIds_listArticles();
        if (articleids.length == 0) {
          return;
        }
        articleid = articleids[0];
      }
      this.datasidebarArticle.update("articleid", 0);
      AjaxDHX.get("/dashboard/articles/thearticle/action", {
        articleid: articleid,
      }).then(res => {
        switch (res.type) {
          case "success":
            const vditorArticle = document.getElementById("vditorArticle");
            var icon_click = "mdi mdi-button-pointer " + (res.data.clicked ? "green" : "gray");
            var icon_favorite = "mdi mdi-heart " + (res.data.favorited ? "green" : "gray");
            var icon_like = "mdi mdi-thumb-up " + (res.data.liked ? "green" : "gray");
            var icon_comment = "mdi mdi-comment " + (res.data.commented ? "green" : "gray");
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
                  url: "/dashboard/articles/thearticle/images",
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
                          if (!image.url || !image.name) return;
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

            VditorPreview.preview(vditorArticle, `# <font color=blue>${res.data.title}</font>\n` +
              `<span class="mdi mdi-account gray"> ${res.data.adminrealname}</span> &nbsp;&nbsp;&nbsp;&nbsp;` +
              `<span class="mdi mdi-clock-edit gray"> ${dayjs.unix(res.data.modifytime).format("YYYY-MM-DD HH:mm:ss")}</span> &nbsp;&nbsp;&nbsp;&nbsp;` +
              `<span class="${icon_click}" title="具名/匿名点击数"> ${res.data.clicks}/${res.data.plainclicks}</span> &nbsp;&nbsp;&nbsp;&nbsp;` +
              `<span class="${icon_comment}"> ${res.data.comments}</span> &nbsp;&nbsp;&nbsp;&nbsp;` +
              `<span class="${icon_favorite}"> ${res.data.favorites}</span> &nbsp;&nbsp;&nbsp;&nbsp;` +
              `<span class="${icon_like}"> ${res.data.likes}</span> &nbsp;&nbsp;&nbsp;&nbsp;` +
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
            that.datasidebarArticle.update("articleid", {
              value: res.data.id,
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
            });
            that.datasidebarArticle.update("like", {
              count: res.data.likes,
              icon: icon_like,
              liked: res.data.liked,
            });
            that.datasidebarArticle.update("comment", {
              count: res.data.comments,
              icon: icon_comment,
              commented: res.data.commented,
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
      this.sidebarArticle = new SidebarDHX(null, {
        collapsed: true,
        data: this.datasidebarArticle,
      });
      return this.frame();
    },
    sidebarArticle_event() {
      const that = this;
      this.sidebarArticle.events.on("click", id => {
        switch (id) {
          case "toggle":
            that.sidebarArticle.toggle();
            that.datasidebarArticle.getItem("toggle").icon = that.sidebarArticle.isCollapsed()
              ? "mdi mdi-backburger"
              : "mdi mdi-forwardburger";
            break;
          case "share":
            var articleURL = window.location.origin + "/view/article/" + that.getArticleid_sidebarArticle();
            if (navigator.clipboard) {
              navigator.clipboard.writeText(articleURL)
                .then(function () {
                  Helpers.messageX("分享链接已复制", "复制链接", 2000);
                });
            } else {
              window.open(articleURL, '_blank');
            }
            break;
          case "favorite":
            alert(id);
            break;
          case "like":
            that.tryLikeArticle(that.getArticleid_sidebarArticle(), that.datasidebarArticle.getItem(id).liked);
            break;
          case "previous":
            that.previous_listArticles(that.getArticleid_sidebarArticle());
            break;
          case "next":
            that.next_listArticles(that.getArticleid_sidebarArticle());
            break;
        }
      });
    },
    sidebarArticle_reload() {
      const data = [
        {
          id: "articleid",
          value: 0,
          hidden: true,
        },
        {
          id: "toggle",
          icon: "mdi mdi-backburger",
        },
        {
          type: "separator",
        },
        {
          id: "share",
          value: "分享",
          icon: "mdi mdi-share-variant"
        },
        {
          type: "separator",
        },
        {
          id: "click",
          value: "点击",
          tooltip: "点击",
          countColor: "primary",
        },
        {
          id: "favorite",
          value: "收藏",
          tooltip: "收藏",
          countColor: "primary",
        },
        {
          id: "like",
          value: "点赞",
          tooltip: "点赞",
          countColor: "primary",
        },
        {
          type: "spacer"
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
          id: "comment",
          value: "评论",
          tooltip: "评论",
          countColor: "primary",
        },
        {
          id: "download",
          icon: "mdi mdi-download",
          value: "下载",
          tooltip: "下载",
        },
      ];
      this.datasidebarArticle.parse(data);
    },
    siderbarArticle_destroy() {
      const that = this;
      this.datasidebarArticle.removeAll();
      AwaitRedrawDHX().then(() => {
        that.siderbarArticle && (that.siderbarArticle.destructor(), that.siderbarArticle = null);
      });
    },
    getArticleid_sidebarArticle() {
      return this.datasidebarArticle.getItem("articleid").value;
    },
    // a.LikeArticle
    tryLikeArticle(articleid, liked) {
      const that = this;
      const title = "检查是否可以点赞";
      if (!articleid) {
        Helpers.alertX("文章编号有误，不能点赞！", title);
        return;
      }
      if (liked) {
        Helpers.alertX("您已经点赞过，无需重复点赞！", title);
        return;
      }
      this.LikeArticle(articleid);
    },
    LikeArticle(articleid) {
      const that = this;
      const title = "点赞";
      AjaxDHX.post("/dashboard/articles/like", {
        articleid: articleid,
        _token: Helpers.getCSRF(),
      }).then(res => {
        switch (res.type) {
          case "success":
            that.vditorArticle_reload(articleid);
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
  });
  return o;
}
export {
  LayoutDashboard
}