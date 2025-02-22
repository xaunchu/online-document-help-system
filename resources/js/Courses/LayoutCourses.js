import {
  ajax as AjaxDHX,
  awaitRedraw as AwaitRedrawDHX,
  tooltip,
  DataCollection,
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
import { Helpers } from "../kinghelpers";

function LayoutCourses() {
  const o = ({
    options: {
      _initted: false,
      articleid: null,
    },
    // 0
    layoutCourses: null,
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
      return this.layoutCourses;
    },
    framename() {
      return "layoutCourses";
    },
    initted() {
      return this.getOption("_initted");
    },
    init(args = {}) {
      this.setOptions(args);
      if (!this.initted()) {
        this.layoutCourses_init();
        this.setOption("_initted", true);
      }

      return this.frame();
    },
    reload() {
      this.layoutCourses_reload();
    },
    destroy() {
      this.layoutCourses_destroy();
      this.setOption("_initted", false);
    },

    // 0
    layoutCourses_init() {
      this.layoutCourses_create();
      this.layoutCourses_event();

      // this.layoutCourses.getCell("toolbarXXX").attach(this.toolbarXXX_init());

      return this.layoutCourses;
    },
    layoutCourses_create() {
      this.layoutCourses = new LayoutDHX(null, {
        type: "line",
        rows: [
          {
            id: "toolbarXXX",
            header: "课程",
            height: "content",
          },
          {
            id: "listXXX",
          },
        ],
      });
      return this.layoutCourses;
    },
    layoutCourses_event() {
    },
    layoutCourses_reload() {
      this.toolbarXXX_reload();
    },
    layoutCourses_destroy() {
      const that = this;
      this.toolbarXXX_destroy();
      AwaitRedrawDHX().then(() => {
        that.layoutCourses && (that.layoutCourses.destructor(), that.layoutCourses = null);
      });
    },
  });
  return o;
}

export { LayoutCourses }
