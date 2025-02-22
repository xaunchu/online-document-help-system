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
import { Helpers } from "../../../kinghelpers";

function LayoutStatistics() {
  const o = ({
    options: {
      _initted: false,
      articleid: null,
    },
    // 0
    layoutStatistics: null,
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
      return this.layoutStatistics;
    },
    framename() {
      return "layoutStatistics";
    },
    initted() {
      return this.getOption("_initted");
    },
    init(args = {}) {
      this.setOptions(args);
      if (!this.initted()) {
        this.layoutStatistics_init();
        this.setOption("oGStack", new GStack(this, this.layoutTop.getCell("cellContainer")));
        this.setOption("_initted", true);
      }

      return this.frame();
    },
    reload() {
      this.layoutStatistics_reload();
    },
    destroy() {
      this.layoutStatistics_destroy();
      this.setOption("_initted", false);
    },

    // 0
    layoutStatistics_init() {
      this.layoutStatistics_create();
      this.layoutStatistics_event();

      this.layoutStatistics.getCell("toolbarXXX").attach(this.toolbarXXX_init());

      return this.layoutStatistics;
    },
    layoutStatistics_create() {
      this.layoutStatistics = new LayoutDHX(null, {
        type: "line",
        rows: [
          {
            id: "toolbarXXX",
            height: "content",
          },
          {
            id: "listXXX",
          },
        ],
      });
      return this.layoutStatistics;
    },
    layoutStatistics_event() {
    },
    layoutStatistics_reload() {
      this.toolbarXXX_reload();
    },
    layoutStatistics_destroy() {
      const that = this;
      this.toolbarXXX_destroy();
      AwaitRedrawDHX().then(() => {
        that.layoutStatistics && (that.layoutStatistics.destructor(), that.layoutStatistics = null);
      });
    },
  });
  return o;
}

export { LayoutStatistics }
