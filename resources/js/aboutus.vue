<template>
  <div style="height: 100%; width: 100%" ref="reflayoutTopcontainer"></div>
</template>
<script>
import "default-passive-events";
import {
  // ajax as AjaxDHX,
  // message as MessageDHX,
  // TreeCollection,
  Layout as LayoutDHX,
  // Toolbar as ToolbarDHX,
  // Tabbar as TabbarDHX,
} from "dhx-suite-package";
// import { Helpers } from "./kinghelpers";
import { LayoutNavbar } from "./components/LayoutNavbar";
// import { LayoutAboutUs } from "./AboutUs/LayoutAboutUs";

export default {
  name: "layoutTopcontainer",
  data: () => ({
    // 0
    layoutTopcontainer: null,
  }),
  mounted() {
    this.init();
  },
  methods: {
    init() {
      this.layoutTopcontainer_init(this.$refs.reflayoutTopcontainer);
    },
    layoutTopcontainer_init(ref) {
      this.layoutTopcontainer = this.layoutTopcontainer_create(ref);
      this.layoutTopcontainer_event();
      this.layoutTopcontainer_reload();
      return this.layoutTopcontainer;
    },
    layoutTopcontainer_create(ref) {
      const mylayout = new LayoutDHX(ref, {
        // type: "line",
        rows: [
          {
            id: "layoutNavbar",
            height: "content",
            padding: 5,
          },
          {
            id: "layoutAboutUs",
          },
        ],
      });
      return mylayout;
    },
    layoutTopcontainer_event() { },
    layoutTopcontainer_reload() {
      this.layoutTopcontainer.getCell("layoutNavbar").attach(LayoutNavbar.init());
    },
  },
  beforeDestroy() { },
};
</script>
