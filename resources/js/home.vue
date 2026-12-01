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
import { LayoutCourses } from "./Courses/LayoutCourses";          // 4 - 统一课程组件
import { LayoutMy } from "./My/LayoutMy";                         // 5
import { LayoutAboutus } from "./Aboutus/LayoutAboutus";          // 6
import { LayoutAlbums } from "./Albums/LayoutAlbums";
import { Helpers, GStack } from "./kinghelpers";
// 🔄 已整合到 LayoutCourses - 保留以便回滚
// import { LayoutStudentCourses } from "./Student/LayoutStudentCourses"; 
// import { LayoutTeacherCourses } from "./Teacher/LayoutTeacherCourses"; 
// import { LayoutAssistantCourses } from "./Assistant/LayoutAssistantCourses";
import { permissionManager } from "./utils/PermissionManager";

export default {
  name: "home",
  data: () => ({
    options: {
      _initted: false,
      oGStack: null,
      orgid: localStorage.getItem("orgid") ?? 0,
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
    
    // 🔑 先异步加载用户权限
    permissionManager.loadPermissions().then(() => {
      console.log('✅ 用户权限加载完成');
      
      // 初始化布局
      that.init(globalArgs);
      
      // 🔄 初始化完成后，重新加载导航栏（包括组织列表）
      that.reload();
      
      // 🔄 组织列表加载完成后，重新加载容器数据
      setTimeout(() => {
        that.cellContainer_reload(true);
      }, 1000); // 给组织API调用一些时间
      
      console.log('✅ 布局初始化完成，开始加载组织列表...');
    }).catch(err => {
      console.error('❌ 权限加载失败:', err);
      // 即使失败也要初始化界面
      that.init(globalArgs);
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
        this.oLayoutAlbums = LayoutAlbums();
        // 🔄 使用统一的 LayoutCourses 组件（保留变量名以兼容现有逻辑）
        // this.oLayoutStudentCourses = LayoutCourses();
        // this.oLayoutTeacherCourses = LayoutCourses();
        // this.oLayoutAssistantCourses = LayoutCourses();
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
        that.setOption("activetab", that.oLayoutNavbar.getOption("activetab"));
        that.cellContainer_reload();
      });
      this.oLayoutNavbar.comboboxOrganizations.events.on("change", id => {
        that.setOption("orgid", that.oLayoutNavbar.getOption("orgid"));
        that.cellContainer_reload(true);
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
    },
    layoutTop_destroy() {
      const that = this;
      this.oLayoutNavbar.destroy(),
        this.oLayoutDashboard.destroy(),
        this.oLayoutCategories.destroy(),
        this.oLayoutAudits.destroy(),
        this.oLayoutMy.destroy(),
        this.oLayoutAboutus.destroy();
        this.oLayoutAlbums.destroy();
        // this.oLayoutStudentCourses.destroy();
        // this.oLayoutTeacherCourses.destroy();
        // this.oLayoutAssistantCourses.destroy();
      AwaitRedrawDHX().then(() => {
        that.layoutTop && (that.layoutTop.destructor(), that.layoutTop = null);
      });
    },
    cellContainer_reload(refreshall = false) {
      console.log('🔍 cellContainer_reload 被调用:', {
        refreshall,
        orgid: this.getOption("orgid"),
        activetab: this.getOption("activetab")
      });
      
      if (this.getOption("orgid") === null || this.getOption("activetab") == null) {
        // 部门列表 和 tabbar数据准备有先后，只有当两者均准备好才进行数据刷新
        console.warn('⚠️ cellContainer_reload 提前返回: orgid 或 activetab 未设置');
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
          this.oLayoutCategories.setOption("orgid", this.getOption("orgid"));
          this.oLayoutCategories.reload();
        } else if (this.getOption("activetab") == "LayoutCategories") {
          this.getOption("oGStack").justload(this.oLayoutCategories, { orgid: this.getOption("orgid") });
        }

        if (this.oLayoutAudits.initted()) {
          this.oLayoutAudits.setOption("orgid", this.getOption("orgid"));
          this.oLayoutAudits.reload();
        } else if (this.getOption("activetab") == "LayoutAudits") {
          this.getOption("oGStack").justload(this.oLayoutAudits, { orgid: this.getOption("orgid") });
        }

        if (this.oLayoutCourses.initted()) {
          this.oLayoutCourses.setOption("orgid", this.getOption("orgid"));
          this.oLayoutCourses.reload();
          console.log('🔄 课程组件已初始化，直接重载');
        } else if (this.getOption("activetab") == "LayoutCourses") {
          console.log('🔄 加载课程组件:', { orgid: this.getOption("orgid") });
          this.getOption("oGStack").justload(this.oLayoutCourses, { orgid: this.getOption("orgid") });
        }

        if (this.oLayoutMy.initted()) {
          this.oLayoutMy.setOption("orgid", this.getOption("orgid"));
          this.oLayoutMy.reload();
        } else if (this.getOption("activetab") == "LayoutMy") {
          this.getOption("oGStack").justload(this.oLayoutMy, { orgid: this.getOption("orgid") });
        }

        if (this.oLayoutAlbums.initted()) {
          this.oLayoutAlbums.setOption("orgid", this.getOption("orgid"));
          this.oLayoutAlbums.reload();
        } else if (this.getOption("activetab") == "LayoutAlbums") {
          this.getOption("oGStack").justload(this.oLayoutAlbums, { orgid: this.getOption("orgid") });
        }

        if (this.oLayoutAboutus.initted()) {
          this.oLayoutAboutus.reload();
        } else if (this.getOption("activetab") == "LayoutAboutus") {
          this.getOption("oGStack").justload(this.oLayoutAboutus);
        }

        // 添加学生、教师、助教页面的刷新逻辑
        // if (this.oLayoutStudentCourses.initted()) {
        //   this.oLayoutStudentCourses.reload();
        // } else if (this.getOption("activetab") == "LayoutStudentCourses") {
        //   this.getOption("oGStack").justload(this.oLayoutStudentCourses);
        // }

        // if (this.oLayoutTeacherCourses.initted()) {
        //   this.oLayoutTeacherCourses.setOption("orgid", this.getOption("orgid"));
        //   this.oLayoutTeacherCourses.reload();
        // } else if (this.getOption("activetab") == "LayoutTeacherCourses") {
        //   this.getOption("oGStack").justload(this.oLayoutTeacherCourses, { orgid: this.getOption("orgid") });
        // }

        // if (this.oLayoutAssistantCourses.initted()) {
        //   this.oLayoutAssistantCourses.setOption("orgid", this.getOption("orgid"));
        //   this.oLayoutAssistantCourses.reload();
        // } else if (this.getOption("activetab") == "LayoutAssistantCourses") {
        //   this.getOption("oGStack").justload(this.oLayoutAssistantCourses, { orgid: this.getOption("orgid") });
        // }

        return;
      }
      // refreshall=false，只需加载用户选择的tab即可
      switch (this.getOption("activetab")) {
        case "LayoutDashboard":
          this.getOption("oGStack").justload(this.oLayoutDashboard);
          break;
        case "LayoutCategories":
          this.getOption("oGStack").justload(this.oLayoutCategories, { orgid: this.getOption("orgid") });
          break;
        case "LayoutAudits":
          this.getOption("oGStack").justload(this.oLayoutAudits, { orgid: this.getOption("orgid") });
          break;
        case "LayoutAlbums":
          this.getOption("oGStack").justload(this.oLayoutAlbums, { orgid: this.getOption("orgid") });
          break;        
        case "LayoutCourses":
          this.getOption("oGStack").justload(this.oLayoutCourses, { orgid: this.getOption("orgid") });
          break;
        case "LayoutMy":
          this.getOption("oGStack").justload(this.oLayoutMy, { orgid: this.getOption("orgid") });
          break;
        case "LayoutAboutus":
          this.getOption("oGStack").justload(this.oLayoutAboutus);
          break;
        // case "LayoutStudentCourses":
        //   this.getOption("oGStack").justload(this.oLayoutStudentCourses);
        //   break;
        // case "LayoutTeacherCourses":
        //   this.getOption("oGStack").justload(this.oLayoutTeacherCourses, { orgid: this.getOption("orgid") });
        //   break;
        // case "LayoutAssistantCourses":
        //   this.getOption("oGStack").justload(this.oLayoutAssistantCourses, { orgid: this.getOption("orgid") });
        //   break;
      }
      return;
    },

  },
  beforeDestroy() { },
};
</script>
