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

function LayoutAlbums() {
  const o = ({
    options: {
      _initted: false,
      articleid: null,
    },
    // 0
    layoutAlbums: null,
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
      return this.layoutAlbums;
    },
    framename() {
      return "layoutAlbums";
    },
    initted() {
      return this.getOption("_initted");
    },
    init(args = {}) {
      this.setOptions(args);
      if (!this.initted()) {
        this.layoutAlbums_init();
        this.setOption("oGStack", new GStack(this, this.layoutTop.getCell("cellContainer")));
        this.setOption("_initted", true);
      }

      return this.frame();
    },
    reload() {
      this.layoutAlbums_reload();
    },
    destroy() {
      this.layoutAlbums_destroy();
      this.setOption("_initted", false);
    },

    // 0
    layoutAlbums_init() {
      this.layoutAlbums_create();
      this.layoutAlbums_event();

      this.layoutAlbums.getCell("toolbarXXX").attach(this.toolbarXXX_init());

      return this.layoutAlbums;
    },
    layoutAlbums_create() {
      this.layoutAlbums = new LayoutDHX(null, {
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
      return this.layoutAlbums;
    },
    layoutAlbums_event() {
    },
    layoutAlbums_reload() {
      this.toolbarXXX_reload();
    },
    layoutAlbums_destroy() {
      const that = this;
      this.toolbarXXX_destroy();
      AwaitRedrawDHX().then(() => {
        that.layoutAlbums && (that.layoutAlbums.destructor(), that.layoutAlbums = null);
      });
    },
  });
  return o;
}

export { LayoutAlbums }
