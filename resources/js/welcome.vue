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

import { LayoutNavbar } from "./components/LayoutNavbar";
import { LayoutDashboard } from "./Dashboard/LayoutDashboard"; // 1.主页
import { LayoutAboutus } from "./Aboutus/LayoutAboutus";// 2.关于
import { GStack, Helpers } from "./kinghelpers";

export default {
  name: "welcome",
  data: () => ({
    options: {},
    layoutTop: null,
    oLayoutNavbar: null,
    oLayoutDashboard: null,
    oLayoutAboutus: null,
  }),
  mounted() {
    const that = this;
    this.init();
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
    },
    // 0 顶层框架
    layoutTop_init() {
      const that = this;
      this.layoutTop_create();
      this.layoutTop_event();

      this.layoutTop.getCell("layoutNavbar").attach(this.oLayoutNavbar.init({ src: "welcome" }));
      this.layoutTop.getCell("layoutMain").attach(this.oLayoutDashboard.init());

      this.oLayoutNavbar.tabbarNavs.events.on("change", (id, prev) => {
        switch (id) {
          case "layoutDashboard":
            that.options.oGStack.justload(this.oLayoutDashboard);
            break;
          case "layoutAboutus":
            that.options.oGStack.justload(this.oLayoutAboutus);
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
      this.oLayoutNavbar.destroy(), this.oLayoutDashboard.destroy(), this.oLayoutAboutus.destroy();
      AwaitRedrawDHX().then(() => {
        that.layoutTop && (that.layoutTop.destructor(), that.layoutTop = null);
      });
    },
  },
  beforeDestroy() { },
};
</script>
