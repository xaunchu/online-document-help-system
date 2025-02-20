<template>
  <div style="height: 100%; width: 100%" ref="reftop"></div>
</template>

<script>
import {
  awaitRedraw as AwaitRedrawDHX,
  DataCollection,
  Layout as LayoutDHX,
  TreeCollection,
  Grid as GridDHX,
  TreeGridCollection,
  ajax as AjaxDHX,
  Tabbar as TabbarDHX,
  Toolbar as ToolbarDHX,
  Tree as TreeDHX,
  Window as WindowDHX,
  Form as FormDHX,
} from "dhx-suite-package";
import dayjs from "dayjs";
import relativeTime from "dayjs/plugin/relativeTime";
import "dayjs/locale/zh-cn";
dayjs.locale("zh-cn");
dayjs.extend(relativeTime);
import VditorPreview from "vditor/dist/method.min";
import "vditor/dist/index.css";
import $ from "jquery";

import { GStack, Helpers } from "./kinghelpers";
import { LayoutNavbar } from "./components/LayoutNavbar";

export default {
  name: "viewarticle",
  data: () => ({
    options: {},
    layoutTop: null,
    oLayoutNavbar: null,
  }),
  mounted() {
    const that = this;
    this.init({ articleid: articleid });
    AwaitRedrawDHX().then(() => {
      that.reload();
    });
  },
  methods: {
    frame() {
      return this.layoutTop;
    },
    framename() {
      return "layoutTop";
    },
    initted() {
      return this.options._initted;
    },
    init(args = {}) {
      this.options = {
        ...this.options,
        ...args,
      };
      this.oLayoutNavbar = LayoutNavbar();
      this.layoutTop_init();
      this.options._initted = true;

      return this.frame();
    },
    reload() {
      this.layoutTop_reload();
    },
    destroy() {
      this.layoutTop_destroy();
    },
    // 0 顶层框架
    layoutTop_init() {
      const that = this;
      this.layoutTop_create();
      this.layoutTop_event();

      this.layoutTop.getCell("layoutNavbar").attach(this.oLayoutNavbar.init({ src: "viewarticle" }));

      return this.layoutTop;
    },
    layoutTop_create() {
      this.layoutTop = new LayoutDHX(this.$refs.reftop, {
        type: "none",
        align: "center",
        cols: [
          {

          },
          {
            width: "100%",
            maxWidth: 1000,
            height: "100%",
            rows: [
              {
                id: "layoutNavbar",
                height: "content",
              },
              {
                id: "vditorArticle",
              },
            ]
          },
          {
          },
        ],
      });
      return this.layoutTop;
    },
    layoutTop_event() { },
    layoutTop_reload() {
      this.oLayoutNavbar.reload();
      this.vditorArticle_init();
      this.vditorArticle_reload(this.options.articleid);
    },
    layoutTop_destroy() {
      const that = this;
      this.oLayoutNavbar.destroy(), this.oLayoutDashboard.destroy(), this.oLayoutAboutus.destroy();
      AwaitRedrawDHX().then(() => {
        that.layoutTop && (that.layoutTop.destructor(), that.layoutTop = null);
      });
    },
    //
    vditorArticle_init() {
      this.vditorArticle_create();
      this.vditorArticle_event();
    },
    vditorArticle_create() {
      this.layoutTop.getCell("vditorArticle").attachHTML(`<div id="vditorArticle"></div>`);
    },
    vditorArticle_event() { },
    vditorArticle_reload(articleid) {
      const that = this;
      const title = "加载文章内容";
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
              `<span class="${icon_click}"> ${res.data.clicks}</span> &nbsp;&nbsp;&nbsp;&nbsp;` +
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
            break;
        }
      }).catch(err => {
        Helpers.alertX("发生意外错误！(" + err + ")", title);
      });

    },
    vditorArticle_destroy() { },
  },
  beforeDestroy() { },
};
</script>
