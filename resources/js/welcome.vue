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
import { LayoutCourses } from "./Courses/LayoutCourses"; // 统一课程组件
// 🔄 已整合到 LayoutCourses - 保留以便回滚
// import { LayoutStudentCourses } from "./Student/LayoutStudentCourses";
// import { LayoutTeacherCourses } from "./Teacher/LayoutTeacherCourses";
// import { LayoutAssistantCourses } from "./Assistant/LayoutAssistantCourses";
import { GStack, Helpers } from "./kinghelpers";

export default {
  name: "welcome",
  data: () => ({
    options: {},
    layoutTop: null,
    oLayoutNavbar: null,
    oLayoutDashboard: null,
    oLayoutAboutus: null,
    oLayoutStudentCourses: null,
    oLayoutTeacherCourses: null,
    oLayoutAssistantCourses: null,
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
      // 🔄 使用统一的 LayoutCourses 组件
      this.oLayoutStudentCourses = LayoutCourses();
      this.oLayoutTeacherCourses = LayoutCourses();
      this.oLayoutAssistantCourses = LayoutCourses();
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
        console.log("切换 tab:", id);
        console.log("准备加载模块:", this.oLayoutStudentCourses);
        // this.layoutTop.getCell("layoutMain").detach();
        switch (id) {
          case "LayoutDashboard":
            that.options.oGStack.justload(this.oLayoutDashboard);
            // this.layoutTop.getCell("layoutMain").attach(this.oLayoutDashboard.init());
            break;
          case "LayoutAboutus":
            that.options.oGStack.justload(this.oLayoutAboutus);
            // this.layoutTop.getCell("layoutMain").attach(this.oLayoutAboutus.init());
            break;
          case "LayoutStudentCourses":
            console.log("Switching to LayoutStudentCourses");
            console.log("oLayoutStudentCourses:", this.oLayoutStudentCourses);
            console.log("oLayoutStudentCourses.initted():", this.oLayoutStudentCourses.initted());
            that.options.oGStack.justload(this.oLayoutStudentCourses);
            this.oLayoutStudentCourses.reload();
            // this.layoutTop.getCell("layoutMain").attach(this.oLayoutStudentCourses.init());
            break;
          case "LayoutTeacherCourses":
            that.options.oGStack.justload(this.oLayoutTeacherCourses);
            // this.layoutTop.getCell("layoutMain").attach(this.oLayoutTeacherCourses.init());
            break;
          case "LayoutAssistantCourses":
            that.options.oGStack.justload(this.oLayoutAssistantCourses);
            // this.layoutTop.getCell("layoutMain").attach(this.oLayoutAssistantCourses.init());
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
      this.oLayoutStudentCourses.reload();
    },
    layoutTop_destroy() {
      const that = this;
      this.oLayoutNavbar.destroy(), this.oLayoutDashboard.destroy(), this.oLayoutAboutus.destroy();
      this.oLayoutStudentCourses.destroy(), this.oLayoutTeacherCourses.destroy(), this.oLayoutAssistantCourses.destroy();
      AwaitRedrawDHX().then(() => {
        that.layoutTop && (that.layoutTop.destructor(), that.layoutTop = null);
      });
    },
  },
  beforeDestroy() { },
};
</script>
