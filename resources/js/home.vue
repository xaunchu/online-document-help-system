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
import { LayoutDashboard } from "./Dashboard/LayoutDashboard";    // 1
import { LayoutCategories } from "./Categories/LayoutCategories"; // 2
import { LayoutAudits } from "./Audits/LayoutAudits";             // 3
import { LayoutCourses } from "./Courses/LayoutCourses";          // 4
import { LayoutMy } from "./My/LayoutMy";                         // 5
import { LayoutAboutus } from "./Aboutus/LayoutAboutus";          // 6
import { Helpers, GStack } from "./kinghelpers";

export default {
  name: "home",
  data: () => ({
    options: {
      _initted: false,
      oGStack: null,
      orgid: null,
      activetab: localStorage.getItem("activetab_home") ?? "LayoutDashboard",
    },
    // 0
    layoutTop: null,
    oLayoutNavbar: null,
    oLayoutDashboard: null,   // 1
    oLayoutCategories: null,  // 2
    oLayoutAudits: null,      // 3
    oLayoutCourses: null,     // 4
    oLayoutMy: null,          // 5
    oLayoutAboutus: null,     // 6
  }),
  mounted() {
    const that = this;
    this.init(globalArgs);
    AwaitRedrawDHX().then(() => {
      that.reload();
    });
  },
  methods: {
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
      return this.layoutTop;
    },
    framename() {
      return "layoutTop";
    },
    initted() {
      return this.getOption("_initted");
    },
    init(args = {}) {
      this.setOptions(args);

      if (!this.initted()) {
        this.oLayoutNavbar = LayoutNavbar();
        this.oLayoutDashboard = LayoutDashboard();    // 1
        this.oLayoutCategories = LayoutCategories();  // 2
        this.oLayoutAudits = LayoutAudits();          // 3
        this.oLayoutCourses = LayoutCourses();        // 4
        this.oLayoutMy = LayoutMy();                  // 5
        this.oLayoutAboutus = LayoutAboutus();        // 6
        this.layoutTop_init();
        this.setOption("oGStack", new GStack(this, this.layoutTop.getCell("cellContainer")));
        this.setOption("_initted", true);
      }

      return this.frame();
    },
    reload() {
      this.layoutTop_reload();
    },
    destroy() {
      this.layoutTop_destroy();
      this.setOption("_initted", false);
    },
    // 0 顶层框架
    layoutTop_init() {
      const that = this;
      this.layoutTop_create();
      this.layoutTop_event();

      this.layoutTop.getCell("layoutNavbar").attach(this.oLayoutNavbar.init({ src: "home" }));

      this.oLayoutNavbar.tabbarNavs.events.on("change", (id, prev) => {
        switch (id) {
          case "layoutDashboard":
            that.options.oGStack.justload(that.oLayoutDashboard);
            if (that.oLayoutDashboard.vditorArticle == null) {
              that.oLayoutDashboard.vditorArticle_reload();
            }
            break;
          case "layoutCategories":
            that.options.oGStack.justload(that.oLayoutCategories);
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
            id: "cellContainer",
          },
        ],
      });
      return this.layoutTop;
    },
    layoutTop_event() { },
    layoutTop_reload() {
      this.oLayoutNavbar.reload();
      this.cellContainer_reload(true);
    },
    layoutTop_destroy() {
      const that = this;
      this.oLayoutNavbar.destroy(),
        this.oLayoutDashboard.destroy(),
        this.oLayoutCategories.destroy(),
        this.oLayoutAudits.destroy(),
        this.oLayoutMy.destroy(),
        this.oLayoutAboutus.destroy();
      AwaitRedrawDHX().then(() => {
        that.layoutTop && (that.layoutTop.destructor(), that.layoutTop = null);
      });
    },
    cellContainer_reload(refreshall = false) {
      if (this.getOption("orgid") === null || this.getOption("activetab") == null) {
        // 部门列表 和 tabbar数据准备有先后，只有当两者均准备好才进行数据刷新
        return;
      }
      const that = this;
      if (refreshall) {
        // 对所有initted()的模块进行刷新
        if (this.oLayoutDashboard.initted()) {
          this.oLayoutDashboard.reload();
        } else if (this.getOption("activetab") == "LayoutDashboard") {
          this.getOption("oGStack").justload(this.oLayoutDashboard);
        }

        if (this.oLayoutCategories.initted()) {
          this.oLayoutCategories.setOption("orgid", that.getOption("orgid"));
          this.oLayoutCategories.reload();
        } else if (this.getOption("activetab") == "LayoutCategories") {
          this.getOption("oGStack").justload(this.oLayoutCategories, { orgid: that.getOption("orgid") });
        }

        if (this.oLayoutAudits.initted()) {
          this.oLayoutAudits.setOption("orgid", that.getOption("orgid"));
          this.oLayoutAudits.reload();
        } else if (this.getOption("activetab") == "LayoutAudits") {
          this.getOption("oGStack").justload(this.oLayoutAudits, { orgid: that.getOption("orgid") });
        }

        if (this.oLayoutCourses.initted()) {
          this.oLayoutCourses.setOption("orgid", that.getOption("orgid"));
          this.oLayoutCourses.reload();
        } else if (this.getOption("activetab") == "LayoutCourses") {
          this.getOption("oGStack").justload(this.oLayoutCourses, { orgid: that.getOption("orgid") });
        }

        if (this.oLayoutMy.initted()) {
          this.oLayoutMy.setOption("orgid", that.getOption("orgid"));
          this.oLayoutMy.reload();
        } else if (this.getOption("activetab") == "LayoutMy") {
          this.getOption("oGStack").justload(this.oLayoutMy, { orgid: that.getOption("orgid") });
        }

        if (this.oLayoutAboutus.initted()) {
          this.oLayoutAboutus.reload();
        } else if (this.getOption("activetab") == "LayoutAboutus") {
          this.getOption("oGStack").justload(this.oLayoutAboutus);
        }

        return;
      }
      // refreshall=false，只需加载用户选择的tab即可
      switch (this.getOption("activetab")) {
        case "LayoutDashboard":
          this.getOption("oGStack").justload(this.oLayoutDashboard);
          break;
        case "LayoutCategories":
          this.getOption("oGStack").justload(this.oLayoutCategories, { orgid: that.getOption("orgid") });
          break;
        case "LayoutAudits":
          this.getOption("oGStack").justload(this.oLayoutAudits, { orgid: that.getOption("orgid") });
          break;
        case "LayoutCourses":
          this.getOption("oGStack").justload(this.oLayoutCourses, { orgid: that.getOption("orgid") });
          break;
        case "LayoutMy":
          this.getOption("oGStack").justload(this.oLayoutMy, { orgid: that.getOption("orgid") });
          break;
        case "LayoutAboutus":
          this.getOption("oGStack").justload(this.oLayoutAboutus);
          break;
      }
      return;
    },

  },
  beforeDestroy() { },
};
</script>
