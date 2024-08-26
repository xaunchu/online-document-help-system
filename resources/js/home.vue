<template>
  <div style="height: 100%; width: 100%" ref="reftop"></div>
</template>

<script>
import {
  ajax as AjaxDHX,
  awaitRedraw as AwaitRedrawDHX,
  DataCollection,
  Form as FormDHX,
  Grid as GridDHX,
  Layout as LayoutDHX,
  Tabbar as TabbarDHX,
  Toolbar as ToolbarDHX,
  Tree as TreeDHX,
  TreeCollection,
  TreeGridCollection,
  Window as WindowDHX,
} from "dhx-suite-package";

import { LayoutNavbar } from "./components/LayoutNavbar";
import { LayoutDashboard } from "./Dashboard/LayoutDashboard";
// import { LayoutCategories } from "./Categories/LayoutCategories";
import { LayoutAudits } from "./Audits/LayoutAudits";
import { LayoutMy } from "./My/LayoutMy";
import { LayoutAboutus } from "./Aboutus/LayoutAboutus";
import { Helpers, GStack } from "./kinghelpers";

export default {
  name: "home",
  data: () => ({
    options: { _initted: false },
    // 0
    layoutTop: null, //顶层框架
    oLayoutNavbar: null,
    oLayoutDashboard: null,
    oLayoutCategories: null,
    oLayoutMy: null,
    oLayoutAboutus: null,
  }),
  mounted() {
    const that = this;
    this.init(globalArgs);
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
      this.oLayoutDashboard = LayoutDashboard();
      // this.oLayoutCategories = LayoutCategories();
      this.oLayoutAudits = LayoutAudits();
      this.oLayoutMy = LayoutMy();
      this.oLayoutAboutus = LayoutAboutus();
      this.layoutTop_init();
      this.options.oGStack = new GStack(this, this.layoutTop.getCell("layoutMain"));
      this.options._initted = true;

      return this.frame();
    },
    reload() {
      this.layoutTop_reload();
    },
    destroy() {
      this.layoutTop_destroy();
      this.options._initted = false;
    },
    // 0 顶层框架
    layoutTop_init() {
      const that = this;
      this.layoutTop_create();
      this.layoutTop_event();

      this.layoutTop.getCell("layoutNavbar").attach(this.oLayoutNavbar.init({ src: "home" }));
      this.layoutTop.getCell("layoutMain").attach(this.oLayoutDashboard.init());

      this.oLayoutNavbar.tabbarNavs.events.on("change", (id, prev) => {
        switch (id) {
          case "layoutDashboard":
            that.options.oGStack.justload(that.oLayoutDashboard);
            if (that.oLayoutDashboard.vditorArticle == null) {
              that.oLayoutDashboard.vditorArticle_reload();
            }
            break;
          case "layoutCategories":
            // that.options.oGStack.justload(that.oLayoutCategories);
            break;
          case "layoutAudits":
            that.options.oGStack.justload(that.oLayoutAudits);
            AwaitRedrawDHX().then(() => {
              if (that.oLayoutAudits.vditorArticle == null) {
                that.oLayoutAudits.vditorArticle_reload();
              }
            });

            break;
          case "layoutMy":
            that.options.oGStack.justload(that.oLayoutMy);
            if (that.oLayoutMy.oLayoutArticles.vditorArticle == null) {
              that.oLayoutMy.oLayoutArticles.vditorArticle_reload();
            }

            break;
          case "layoutAboutus":
            that.options.oGStack.justload(that.oLayoutAboutus);
            break;
        }
      });

      return this.layoutTop;
    },
    layoutTop_create() {
      this.layoutTop = new LayoutDHX(this.$refs.reftop, {
        type: "none",
        rows: [
          {
            id: "layoutNavbar",
            height: "content",
          },
          {
            id: "layoutMain",
          },
        ],
      });
      return this.layoutTop;
    },
    layoutTop_event() { },
    layoutTop_reload() {
      this.oLayoutNavbar.reload();
      this.oLayoutDashboard.reload();
    },
    layoutTop_destroy() {
      const that = this;
      this.oLayoutNavbar.destroy(), this.oLayoutDashboard.destroy()
        // , this.oLayoutCategories.destroy()
        , this.oLayoutAudits.destroy()
        , this.oLayoutMy.destroy()
        ;
      AwaitRedrawDHX().then(() => {
        that.layoutTop && (that.layoutTop.destructor(), that.layoutTop = null);
      });
    },
  },
  beforeDestroy() { },
};
</script>
