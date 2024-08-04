import {
  Layout,
  Toolbar as ToolbarDHX,
  TreeCollection,
} from "dhx-suite-package";
import Vditor from 'vditor';

function LayoutVditor() {
  const o = ({
    options: {
      _initted: false,
      articleid: null,
      title: null,
      content: null,
    },
    // 0 
    layoutVditor: null,
    // 1
    toolbarVditor: null,
    datatoolbarVditor: new TreeCollection(),
    // 2
    vditorFoo: null,

    frame() {
      return this.layoutVditor;
    },
    framename() {
      return "layoutVditor";
    },
    initted() {
      return this.options._initted;
    },
    init(args = {}) {
      this.options = {
        ...this.options,
        ...args,
      };
      //// 以下为引用模块初始化
      // this.oLayoutNavbar = LayoutNavbar();
      this.layoutVditor_init();
      //// 以下为容器堆栈初始化，如果当前模块有容器的话启用
      // this.options.oGStack = new GStack(this, this.layoutTop.getCell("layoutMain"));
      this.options._initted = true;

      return this.frame();
    },
    reload() {
      this.layoutVditor_reload();
    },
    destroy() {
      this.layoutVditor_destroy();
      this.options._initted = false;
    },

    getValue() {
      return this.vditorFoo.getValue();
    },
    // 0
    layoutVditor_init() {
      this.layoutVditor_create();
      this.layoutVditor_event();

      this.layoutVditor.getCell("toolbarVditor").attach(this.toolbarVditor_init());
      this.vditorFoo_init();

      return this.layoutVditor;
    },
    layoutVditor_create() {
      this.layoutVditor = new Layout(null, {
        rows: [
          {
            id: "toolbarVditor",
            height: "content",
          },
          {
            id: "vditorFoo",
            html: `<div id="vditor"></div>`,
          },
        ],
      });
      return this.layoutVditor;
    },
    layoutVditor_event() { },
    layoutVditor_reload() {
      this.toolbarVditor_reload();
      this.vditorFoo_reload();
    },
    layoutVditor_destroy() {
      const that = this;
      this.toolbarVditor_destroy(), this.vditorFoo_destroy();
      AwaitRedrawDHX().then(() => {
        that.layoutVditor && (that.layoutVditor.destructor(), that.layoutVditor = null);
      });
    },
    // 1
    toolbarVditor_init() {
      this.toolbarVditor_create();
      this.toolbarVditor_event();

      return this.toolbarVditor;
    },
    toolbarVditor_create() {
      this.toolbarVditor = new ToolbarDHX(null, {
        data: this.datatoolbarVditor,
      });
      return this.toolbarVditor;
    },
    toolbarVditor_event() { },
    toolbarVditor_reload() {
      const mydata = [
        {
          id: "ok",
          type: "button",
          value: "保存并关闭",
        },
        {
          type: "spacer",
        },
        {
          id: "cancel",
          type: "button",
          value: "关闭并取消",
          color: "danger",
        },
        {
          type: "spacer",
        },
        {
          id: "save",
          type: "button",
          value: "保存",
        },
        {
          type: "spacer",
        },
      ];
      this.datatoolbarVditor.parse(mydata);
    },
    toolbarVditor_destroy() {
      const that = this;
      this.datatoolbarVditor.removeAll();
      AwaitRedrawDHX().then(() => {
        that.toolbarVditor && (that.toolbarVditor.destructor(), that.toolbarVditor = null);
      });
    },
    // 2
    vditorFoo_init() {
      this.vditorFoo_create();
      this.vditorFoo_event();

      return this.vditorFoo;
    },
    vditorFoo_create() {
      const that = this;

      return this.vditorFoo;
    },
    vditorFoo_event() { },
    vditorFoo_reload() {
      const that = this;
      this.vditorFoo = new Vditor('vditor', {
        height: "100%",
        toolbarConfig: {
          pin: true,
        },
        cache: {
          enable: false,
        },
        after: () => {
          that.vditorFoo.setValue('hello, Vditor + Vue!')
        },
      });
    },
    vditorFoo_destroy() {
      const that = this;
      AwaitRedrawDHX().then(() => {
        that.vditorFoo && (that.vditorFoo.destructor(), that.vditorFoo = null);
      });
    },

  });
  return o;
}

export { LayoutVditor }