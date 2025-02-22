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

function LayoutCategories() {
  const o = ({
    options: {
      _initted: false,
      articleid: null,
    },
    // 0
    layoutCategories: null,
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
      return this.layoutCategories;
    },
    framename() {
      return "layoutCategories";
    },
    initted() {
      return this.getOption("_initted");
    },
    init(args = {}) {
      this.setOptions(args);
      if (!this.initted()) {
        this.layoutCategories_init();
        this.setOption("oGStack", new GStack(this, this.layoutTop.getCell("cellContainer")));
        this.setOption("_initted", true);
      }

      return this.frame();
    },
    reload() {
      this.layoutCategories_reload();
    },
    destroy() {
      this.layoutCategories_destroy();
      this.setOption("_initted", false);
    },

    // 0
    layoutCategories_init() {
      this.layoutCategories_create();
      this.layoutCategories_event();

      this.layoutCategories.getCell("toolbarXXX").attach(this.toolbarXXX_init());

      return this.layoutCategories;
    },
    layoutCategories_create() {
      this.layoutCategories = new LayoutDHX(null, {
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
      return this.layoutCategories;
    },
    layoutCategories_event() {
    },
    layoutCategories_reload() {
      this.toolbarXXX_reload();
    },
    layoutCategories_destroy() {
      const that = this;
      this.toolbarXXX_destroy();
      AwaitRedrawDHX().then(() => {
        that.layoutCategories && (that.layoutCategories.destructor(), that.layoutCategories = null);
      });
    },
  });
  return o;
}

export { LayoutCategories }
