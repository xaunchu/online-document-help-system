import {
  ajax as AjaxDHX,
  awaitRedraw as AwaitRedrawDHX,
  // DataCollection,
  Toolbar as ToolbarDHX,
  TreeCollection,
  // List as ListDHX,
  // Window as WindowDHX,
  Layout as LayoutDHX,
  Tabbar as TabbarDHX,
} from "dhx-suite-package";
import { GStack, Helpers } from "../kinghelpers";
//import { LayoutClientsystems } from "./LayoutClientsystems";

function LayoutDashboard() {
  const o = ({
    options: { _initted: false },
    oLayoutClientsystems: null,
    // 0
    layoutDashboard: null,

    frame() {
      return this.layoutDashboard;
    },
    framename() {
      return "layoutDashboard";
    },
    initted() {
      return this.options._initted;
    },
    init(args = {}) {
      this.options = {
        ...this.options,
        ...args,
      };
    //  this.oLayoutClientsystems = LayoutClientsystems();
      this.layoutDashboard_init();
      this.options._initted = true;
      return this.frame();
    },
    reload() {
      this.layoutDashboard_reload();
    },
    destroy() {
      this.layoutDashboard_destroy();
      this.options._initted = false;
    },
    //
    layoutDashboard_init() {
      this.layoutDashboard_create();
      this.layoutDashboard_event();

      // this.layoutDashboard.getCell("layoutClientsystems").attach(this.oLayoutClientsystems.init());

      return this.layoutDashboard;
    },
    layoutDashboard_create() {
      this.layoutDashboard = new LayoutDHX(null, {
        rows: [
          {
            id: "layoutClientsystems",
            header: "abcd"
          },
        ]
      });
      return this.frame();
    },
    layoutDashboard_event() { },
    layoutDashboard_reload() {
      this.oLayoutClientsystems.reload();
    },
    layoutDashboard_destroy() {
      const that = this;
      AwaitRedrawDHX().then(() => {
        that.layoutDashboard && (that.layoutDashboard.destructor(), that.layoutDashboard = null);
      });
    },

  });
  return o;
}
export {
  LayoutDashboard
}