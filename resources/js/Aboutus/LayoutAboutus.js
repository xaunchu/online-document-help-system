import {
  ajax as AjaxDHX,
  DataCollection,
  List as ListDHX,
  Window as WindowDHX,
  Layout as LayoutDHX
} from "dhx-suite-package";
import { Helpers } from "../kinghelpers";
function LayoutAboutus() {
  const o = ({
    options: { _initted: false },
    // 0
    layoutAboutus: null,

    frame() {
      return this.layoutAboutus;
    },
    framename() {
      return "layoutAboutus";
    },
    initted() {
      return this.options._initted;
    },
    init(args = {}) {
      this.options = {
        ...this.options,
        ...args,
      };
      this.layoutAboutus_init();
      this.options._initted = true;
      return this.frame();
    },
    reload() { },
    destroy() {
      this.layoutAboutus_destroy();
      this._initted = false;
    },
    // 
    layoutAboutus_init() {
      this.layoutAboutus_create();
      this.layoutAboutus_event();

      return this.layoutAboutus;
    },
    layoutAboutus_create() {
      this.layoutAboutus = new LayoutDHX(null, {
        type: "none",
        cols: [
          {
            html: `<iframe src="https://docs.ecnulab.cn/Contributors/index/xauth" width="100%" height="100%" style="border:none"/>`,
          }
        ]
      });
      return this.layoutAboutus;
    },
    layoutAboutus_event() { },
    layoutAboutus_reload() { },
    layoutAboutus_destroy() {
      this.layoutAboutus.destructor();
    },
  });
  return o;
}
export {
  LayoutAboutus
}