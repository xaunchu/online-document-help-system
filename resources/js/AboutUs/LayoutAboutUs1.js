import {
  ajax as AjaxDHX,
  awaitRedraw as AwaitRedrawDHX,
  DataCollection,
  List as ListDHX,
  Window as WindowDHX,
  Layout as LayoutDHX
} from "dhx-suite-package";
import { Helpers } from "../kinghelpers";

const LayoutAboutUs = ({
  // 0
  layoutAboutUs: null,

  init() {
    return this.layoutAboutUs_init();
  },
  layoutAboutUs_init() {
    this.layoutAboutUs_destroy();
    this.layoutAboutUs = this.layoutAboutUs_create();
    this.layoutAboutUs_event();
    this.layoutAboutUs_reload();
    return this.layoutAboutUs;
  },
  layoutAboutUs_create() {
    const mylayout = new LayoutDHX(null, {
      type: "none",
      cols: [
        {
          id: "aboutus",
          html: `<iframe src="https://docs.ecnulab.cn/Contributors/index/marking" width="100%" height="100%" style="border:none"/>`,
        }
      ]
    });
    return mylayout;
  },
  layoutAboutUs_event() { },
  layoutAboutUs_reload() { },
  layoutAboutUs_destroy() {
    this.layoutAboutUs && (this.layoutAboutUs.destructor(), this.layoutAboutUs = null);
  },
});

export {
  LayoutAboutUs
}