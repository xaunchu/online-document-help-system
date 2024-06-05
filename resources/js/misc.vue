<template>
  <div style="height: 100%; width: 100%" ref="reflayoutTopcontainer"></div>
</template>
<script>
import {
  awaitRedraw as AwaitRedrawDHX,
  Layout as LayoutDHX,
} from "dhx-suite-package";
import { LayoutNavbar } from "./components/LayoutNavbar";

export default {
  name: "layoutTopcontainer",
  data: () => ({
    options: {
      device: null,
      gtop: this,
      gparent: null,
    },
    // 0
    layoutTopcontainer: null,

  }),
  mounted() {
    const that = this;
    this.init(globalArgs);
    AwaitRedrawDHX().then(() => {
      that.reload();
    });
  },
  methods: {
    init(args = {}) {
      this.options = { ...this.options, ...args };
      return this.layoutTopcontainer_init({ ref: this.$refs.reflayoutTopcontainer });
    },
    reload(args = {}) {
      this.layoutTopcontainer_reload();
    },
    layoutTopcontainer_init(args = {}) {
      this.layoutTopcontainer_create(args.ref);
      this.layoutTopcontainer_event();
      LayoutNavbar.init({
        device: this.options.device,
        gtop: this.options.gtop,
        gparent: this,
      });
      this.layoutTopcontainer.getCell("layoutNavbar").attach(LayoutNavbar.layoutNavbar);

      return this.layoutTopcontainer;
    },
    layoutTopcontainer_create(ref) {
      const rowconfig_layoutMisc = {
        id: "layoutMisc",
      };
      const rowconfig_layoutNavbar = {
        id: "layoutNavbar",
        height: "content",
      };
      if (this.options.device == "phone") {
        this.layoutTopcontainer = new LayoutDHX(ref, {
          type: "none",
          rows: [rowconfig_layoutMisc, rowconfig_layoutNavbar,],
        });
      } else {
        this.layoutTopcontainer = new LayoutDHX(ref, {
          type: "none",
          rows: [rowconfig_layoutNavbar, rowconfig_layoutMisc,],
        });
      }
      return this.layoutTopcontainer;
    },
    layoutTopcontainer_event() { },
    layoutTopcontainer_reload() {
      LayoutNavbar.reload();
      this.layoutTopcontainer.getCell("layoutMisc").attachHTML(`<iframe src="https://docs.ecnulab.cn/Contributors/index/marking?device=${this.options.device}" width="100%" height="100%" style="border:none"/>`);
    },
    layoutTopcontainer_destroy() { },
    // 

  },
  beforeDestroy() { },
};
</script>
