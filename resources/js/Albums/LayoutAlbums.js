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
import { Helpers, GStack } from "../kinghelpers";

function LayoutAlbums() {
  const o = ({
    options: {
      _initted: false,
      orgid: null,
    },
    layoutAlbums: null,
    treeAlbums: null,
    datatreeAlbums: new TreeCollection(),
    vditorAlbums: null,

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
      this.options = { ...this.options, ...args };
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
      this.layoutAlbums.getCell("treeAlbums").attach(this.treeAlbums_init());

      return this.layoutAlbums;
    },
    layoutAlbums_create() {
      this.layoutAlbums = new LayoutDHX(null, {
        type: "line",
        cols: [
          {
            id: "treeAlbums",
            header: "文集树",
            width: 500,
            full: false,
            resizable: true,
            collapsable: true,
          },
          {
            id: "vditorAlbums",
            height: "100%",
            padding: 10,
            css: "dhx_layout_cell_vditorArticle",
            html: `<div id="vditorAlbums" style="width:100%;height:100%;"></div>`,
          },
        ]
      });
      return this.layoutAlbums;
    },
    layoutAlbums_event() {
      const that = this;
      this.layoutAlbums.getCell("treeAlbums").events.on("afterCollapse", () => {
        that.layoutAlbums.getCell("treeAlbums").config.full = true;
      });
      this.layoutAlbums.getCell("treeAlbums").events.on("afterExpand", () => {
        that.layoutAlbums.getCell("treeAlbums").config.full = false;
      });
    },
    layoutAlbums_reload() {
      this.treeAlbums_reload();
    },
    layoutAlbums_destroy() {
      const that = this;
      AwaitRedrawDHX().then(() => {
        that.layoutAlbums && (that.layoutAlbums.destructor(), that.layoutAlbums = null);
      });
    },

    treeAlbums_init() {
      this.treeAlbums_create();
      this.treeAlbums_event();
      return this.treeAlbums;
    },
    treeAlbums_create() {
      const that = this;
      this.treeAlbums = new TreeDHX("", {
        folder: "fas fa-book",
        openFolder: "fas fa-book-open",
        file: "fas fa-file",
        data: that.datatreeAlbums,
        itemHeight: 60,
      });
      return this.treeAlbums;
    },
    treeAlbums_event() {
      const that = this;
      this.treeAlbums.events.on("afterSelect", id => {
        const node = that.treeAlbums.data.getItem(id);
        console.log("选中节点：", node);
        that.setOption("categoryid", node);
        if (node.type === "album" || node.type === "category") {
          that.loadAlbumArticles(node);
        }
        else if (node.type === "article") {
          // 当选中的是文章节点时，滚动到对应文章位置
          that.scrollToArticle(node.id);
        }
      });
    },
    treeAlbums_reload() {
      const that = this;
      const title = "获取文集树";
      AjaxDHX.get("/my/albums/categories/dataset").then(res => {
        switch (res.type) {
          case "success":
            that.datatreeAlbums.parse(res.data.categories);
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
    treeAlbums_destroy() {
      const that = this;
      this.datatreeAlbums.removeAll();
      AwaitRedrawDHX().then(() => {
        that.treeAlbums && (that.treeAlbums.destructor(), that.treeAlbums = null);
      });
    },

    // loadAlbumArticles：加载当前选中的文集下所有文章，并在右侧显示文章内容
    loadAlbumArticles(albumNode) {
      const that = this;
      console.log("加载文集，node数据：", albumNode);
      if (!albumNode) {
        Helpers.alertX("未找到选中的文集数据！", "加载失败");
        return;
      }
      const articles = albumNode.items || [];
      const container = document.getElementById("vditorAlbums");
      if (!articles.length) {
        if (container) {
          container.innerHTML = "<p>该文集暂无文章</p>";
        }
        return;
      }

      // 使用 async IIFE 实现逐篇加载（顺序执行）
      (async function () {
        let htmlContent = "";
        for (const article of articles) {
          // 例如 article.id 格式为 "art_1_12"，取第三部分作为实际的 articleid
          const parts = article.id.split('_');
          const articleid = parts[2];
          console.log("请求文章ID:", articleid);
          try {
            // 添加时间戳防止缓存
            const res = await AjaxDHX.get("/dashboard/articles/thearticle/action", { articleid, _t: Date.now() });
            if (res.type === "success") {
              let content = res.data.content;
              // 替换文章中的图片占位符（这里使用同步 Ajax 请求）
              const pattern0 = /\{\{IMAGE#(\d+)\}\}/gi;
              let needs = [];
              for (const match0 of content.matchAll(pattern0)) {
                needs.push({ id: match0[1], str: match0[0] });
              }
              const pattern1 = /{{IMAGE#(\d+)#([a-z]+)}}/gi;
              for (const match1 of content.matchAll(pattern1)) {
                needs.push({ id: match1[1], size: match1[2], str: match1[0] });
              }
              if (needs.length > 0) {
                const imgTitle = "加载文章图片";
                $.ajax({
                  url: "/dashboard/articles/thearticle/images",
                  type: "POST",
                  async: false,
                  data: {
                    articleid: articleid,
                    needs: needs,
                    _token: Helpers.getCSRF(),
                  },
                  success: function (imgRes) {
                    switch (imgRes.type) {
                      case "success":
                        imgRes.data.images.forEach(image => {
                          if (!image.url || !image.name) return;
                          content = content.replace(image.str, `<img src="${image.url}" alt="${image.name}" title="${image.name}" />`);
                        });
                        Helpers.messageX(imgRes.msg, imgTitle);
                        break;
                      case "warning":
                        Helpers.messageX(imgRes.msg, imgTitle);
                        break;
                      case "error":
                        Helpers.alertX(imgRes.msg, imgTitle);
                        break;
                    }
                  },
                  error: function (err) {
                    Helpers.alertX("发生意外错误！(" + err + ")", imgTitle);
                  },
                });
              }

              // 使用原始 article.id 作为外层 div 的 id，便于 scrollToArticle 使用
              const articleHtml = `<div id="${article.id}" style="margin-bottom:20px;">` +
                `# <font color=blue>${res.data.title}</font>\n` +
                `<span class="mdi mdi-account gray"> ${res.data.adminrealname}</span> &nbsp;&nbsp;&nbsp;&nbsp;` +
                `<span class="mdi mdi-clock-edit gray"> ${dayjs.unix(res.data.modifytime).format("YYYY-MM-DD HH:mm:ss")}</span> &nbsp;&nbsp;&nbsp;&nbsp;` +
                `<span class="mdi mdi-button-pointer ${res.data.clicked ? "green" : "gray"}"> ${res.data.clicks}</span> &nbsp;&nbsp;&nbsp;&nbsp;` +
                `<span class="mdi mdi-comment ${res.data.commented ? "green" : "gray"}"> ${res.data.comments}</span> &nbsp;&nbsp;&nbsp;&nbsp;` +
                `<span class="mdi mdi-heart ${res.data.favorited ? "green" : "gray"}"> ${res.data.favorites}</span> &nbsp;&nbsp;&nbsp;&nbsp;` +
                `<span class="mdi mdi-thumb-up ${res.data.liked ? "green" : "gray"}"> ${res.data.likes}</span> &nbsp;&nbsp;&nbsp;&nbsp;` +
                `<hr>\n` + content +
                `</div>\n`;
              htmlContent += articleHtml;
            } else {
              htmlContent += `<p>文章ID ${articleid} 加载失败！</p>\n`;
            }
          } catch (err) {
            Helpers.alertX("发生意外错误！(" + err + ")", "加载失败");
            htmlContent += `<p>文章ID ${articleid} 加载异常！</p>\n`;
          }
        }
        // 所有文章加载完毕后，更新右侧容器
        if (container) {
          VditorPreview.preview(container, htmlContent, {
            theme: { current: "light" },
            hljs: { style: "github", enable: true, lineNumber: true },
            cdn: "https://unpkg.com/vditor"
          });
        }
      })();
    },



    scrollToArticle(articleId) {
      const element = document.getElementById(articleId);
      console.log("滚动到文章：", articleId);
      if (element) {
        element.scrollIntoView({ behavior: "smooth", block: "start" });
      } else {
        Helpers.alertX("未找到对应文章内容，请先加载该文集！", "提示");
      }
    },

    vditorArticle_init() {
      this.vditorArticle_create();
      this.vditorArticle_event();
    },
    vditorArticle_create() {
      this.layoutArticles.getCell("vditorAlbums").attachHTML(`<div id="vditorAlbums"></div>`);
    },
    // ------------------ 以下为右侧预览及其它辅助函数（如有） ------------------
    vditorArticle_reload(articleid = 0) {
      // 这里简单调用 scrollToArticle 以便滚动
      this.scrollToArticle(articleid);
    },
    // 其它函数根据实际需求保留或调整

  });
  return o;
}
export { LayoutAlbums };
