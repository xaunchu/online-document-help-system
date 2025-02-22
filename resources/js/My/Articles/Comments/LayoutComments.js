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

function LayoutComments() {
  const o = ({
    options: {
      _initted: false,
      articleid: null,
    },
    // 0
    layoutComments: null,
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
      return this.layoutComments;
    },
    framename() {
      return "layoutComments";
    },
    initted() {
      return this.getOption("_initted");
    },
    init(args = {}) {
      this.setOptions(args);
      if (!this.initted()) {
        this.layoutComments_init();
        this.setOption("oGStack", new GStack(this, this.layoutTop.getCell("cellContainer")));
        this.setOption("_initted", true);
      }

      return this.frame();
    },
    reload() {
      this.layoutComments_reload();
    },
    destroy() {
      this.layoutComments_destroy();
      this.setOption("_initted", false);
    },

    // 0
    layoutComments_init() {
      this.layoutComments_create();
      this.layoutComments_event();

      this.layoutComments.getCell("toolbarXXX").attach(this.toolbarXXX_init());

      return this.layoutComments;
    },
    layoutComments_create() {
      this.layoutComments = new LayoutDHX(null, {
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
      return this.layoutComments;
    },
    layoutComments_event() {
    },
    layoutComments_reload() {
      this.toolbarXXX_reload();
    },
    layoutComments_destroy() {
      const that = this;
      this.toolbarXXX_destroy();
      AwaitRedrawDHX().then(() => {
        that.layoutComments && (that.layoutComments.destructor(), that.layoutComments = null);
      });
    },
  });
  return o;
}

export { LayoutComments }
