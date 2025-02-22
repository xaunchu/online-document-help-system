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

function LayoutMemos() {
  const o = ({
    options: {
      _initted: false,
      articleid: null,
    },
    // 0
    layoutMemos: null,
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
      return this.layoutMemos;
    },
    framename() {
      return "layoutMemos";
    },
    initted() {
      return this.getOption("_initted");
    },
    init(args = {}) {
      this.setOptions(args);
      if (!this.initted()) {
        this.layoutMemos_init();
        this.setOption("oGStack", new GStack(this, this.layoutTop.getCell("cellContainer")));
        this.setOption("_initted", true);
      }

      return this.frame();
    },
    reload() {
      this.layoutMemos_reload();
    },
    destroy() {
      this.layoutMemos_destroy();
      this.setOption("_initted", false);
    },

    // 0
    layoutMemos_init() {
      this.layoutMemos_create();
      this.layoutMemos_event();

      this.layoutMemos.getCell("toolbarXXX").attach(this.toolbarXXX_init());

      return this.layoutMemos;
    },
    layoutMemos_create() {
      this.layoutMemos = new LayoutDHX(null, {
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
      return this.layoutMemos;
    },
    layoutMemos_event() {
    },
    layoutMemos_reload() {
      this.toolbarXXX_reload();
    },
    layoutMemos_destroy() {
      const that = this;
      this.toolbarXXX_destroy();
      AwaitRedrawDHX().then(() => {
        that.layoutMemos && (that.layoutMemos.destructor(), that.layoutMemos = null);
      });
    },
  });
  return o;
}

export { LayoutMemos }
