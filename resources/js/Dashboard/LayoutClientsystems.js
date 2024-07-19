import {
  ajax as AjaxDHX,
  awaitRedraw as AwaitRedrawDHX,
  Combobox as ComboboxDHX,
  DataCollection,
  DataView as DataViewDHX,
  Form as FormDHX,
  Grid as GridDHX,
  Layout as LayoutDHX,
  List as ListDHX,
  Tabbar as TabbarDHX,
  Toolbar as ToolbarDHX,
  Tree as TreeDHX,
  TreeCollection,
  TreeGrid as TreegridDHX,
  TreeGridCollection,
  Window as WindowDHX,
} from "dhx-suite-package";
import * as dayjs from "dayjs";
import relativeTime from "dayjs/plugin/relativeTime";
import "dayjs/locale/zh-cn";
dayjs.extend(relativeTime);
dayjs.locale('zh-cn');
import { Helpers } from "../kinghelpers";


const templateDataviewClientsystems = ({
  id,
  name,
  logo,
  homeurl,
  istop,
}) => {
  const color = istop ? "orange" : "lightgray";
  return `
    <div>
      <img src="https://5b0988e595225.cdn.sohucs.com/images/20180122/88cad41233184f459ecc2311e4700961.jpeg" 
        style="width: 80px; float: left; margin-right: 12px;">
      <h3 style="position:absolute;left:100px;top:20%;">${name}</h3>
      <a name="star" class="mdi mdi-star mdi-36px ${color} inline-icon" style="float:right;position:absolute;right:10px;top:40%;");return false;"></a>
    </div>
  `;
}
function LayoutClientsystems() {
  const o = ({
    options: {
      _initted: false,
    },
    // 0
    layoutClientsystems: null,
    // 1
    toolbarClientsystems: null,
    datatoolbarClientsystems: new TreeCollection(),
    // 2
    dataviewClientsystems: null,
    datadataviewClientsystems: new DataCollection(),
    //
    frame() {
      return this.layoutClientsystems;
    },
    framename() {
      return "layoutClientsystems";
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

      this.layoutClientsystems_init();
      //// 以下为容器堆栈初始化，如果当前模块有容器的话启用
      // this.options.oGStack = new GStack(this, this.layoutTop.getCell("layoutMain"));

      this.options._initted = true;

      return this.frame();
    },
    reload() {
      this.layoutClientsystems_reload();
    },
    destroy() {
      this.layoutClientsystems_destroy();
      this.options._initted = false;
    },
    // 0
    layoutClientsystems_init() {
      this.layoutClientsystems_create();
      this.layoutClientsystems_event();

      this.layoutClientsystems.getCell("toolbarClientsystems").attach(this.toolbarClientsystems_init());
      this.layoutClientsystems.getCell("dataviewClientsystems").attach(this.dataviewClientsystems_init());

      return this.layoutClientsystems;
    },
    layoutClientsystems_create() {
      this.layoutClientsystems = new LayoutDHX(null, {
        type: "line",
        rows: [
          {
            id: "toolbarClientsystems",
            height: "content",
          },
          {
            id: "dataviewClientsystems",
          },
        ],
      });
      return this.layoutClientsystems;
    },
    layoutClientsystems_event() { },
    layoutClientsystems_reload() {
      this.toolbarClientsystems_reload();
      this.dataviewClientsystems_reload();
    },
    // 1. toolbarClientsystems
    toolbarClientsystems_init() {
      this.toolbarClientsystems_create();
      this.toolbarClientsystems_event();

      return this.toolbarClientsystems;
    },
    toolbarClientsystems_create() {
      this.toolbarClientsystems = new ToolbarDHX(null, {
        data: this.datatoolbarClientsystems,
      });
      return this.toolbarClientsystems;
    },
    toolbarClientsystems_event() {
      const that = this;
      this.toolbarClientsystems.events.on("click", function (id, e) {
        switch (id) {
          case "refresh":
            that.dataviewClientsystems_reload();
            break;
        }
      });
    },
    toolbarClientsystems_reload() {
      const mydata = [
        {
          id: "refresh",
          value: "刷新",
          tooltip: "刷新",
          icon: "mdi mdi-refresh",
        },
      ];
      this.datatoolbarClientsystems.parse(mydata);
    },
    toolbarClientsystems_destroy() {
      const that = this;
      this.datatoolbarClientsystems.removeAll();
      AwaitRedrawDHX().then(() => {
        that.toolbarClientsystems && (that.toolbarClientsystems.destructor(), that.toolbarClientsystems = null);
      });
    },
    // 2. dataviewClientsystems
    dataviewClientsystems_init() {
      this.dataviewClientsystems_create();
      this.dataviewClientsystems_event();

      return this.dataviewClientsystems;
    },
    dataviewClientsystems_create() {
      const that = this;
      this.dataviewClientsystems = new DataViewDHX(null, {
        itemsInRow: 3,
        selection: false,
        data: this.datadataviewClientsystems,
        template: templateDataviewClientsystems,
      });
      return this.dataviewClientsystems;
    },
    dataviewClientsystems_event() {
      const that = this;
      this.dataviewClientsystems.events.on("click", function (id, e) {
        if (e.target.name != "star") {
          window.open(that.datadataviewClientsystems.getItem(id).homeurl, "_blank");
          return;
        }

        if (that.datadataviewClientsystems.getItem(id).istop) {
          that.UntopClientsystem(id);
        } else {
          that.TopClientsystem(id);
        }
      });
    },
    dataviewClientsystems_reload() {
      const that = this;
      const title = "加载子系统导航列表";
      AjaxDHX.get("/dashboard/clientsystems/dataset").then(res => {
        switch (res.type) {
          case "success":
            that.datadataviewClientsystems.parse(res.data.clientsystems);
            Helpers.messageX(res.msg, title);
            break;
          case "warning":
            Helpers.messageX(res.msg, title);
            break;
          case "error":
            Helpers.alertX(res.msg, title);
            break;
        }
      }).catch(e => {
        Helpers.alertX("出现意外错误！", title);
      });
    },
    dataviewClientsystems_destroy() {
      const that = this;
      this.datadataviewClientsystems.removeAll();
      AwaitRedrawDHX().then(() => {
        that.dataviewClientsystems && (that.dataviewClientsystems.destructor(), that.dataviewClientsystems = null);
      });
    },
    getSelectedIds_dataviewClientsystems() {
      return Helpers.getSelectedIds_list(this.dataviewClientsystems);
    },
    // a.TopClientsystem
    TopClientsystem(clientsystemid) {
      const that = this;
      const title = "置顶子系统";
      AjaxDHX.put("/Xauth/Clientsystems/ListClientsystems/top", {
        clientsystemid: clientsystemid,
        _token: Helpers.getCSRF(),
      }).then(function (res) {
        switch (res.type) {
          case "success":
            that.datadataviewClientsystems.update(clientsystemid, { istop: true });
            that.datadataviewClientsystems.move(clientsystemid, 0);
            Helpers.messageX(res.msg, title);
            break;
          case "warning":
            Helpers.messageX(res.msg, title);
            break;
          case "error":
            Helpers.alertX(res.msg, title);
            break;
        }
      }).catch(e => {
        Helpers.alertX("发生意外错误！", title);
      });
    },
    // b.UntopClientsystem
    UntopClientsystem(clientsystemid) {
      const that = this;
      const title = "置顶子系统";
      AjaxDHX.put("/Xauth/Clientsystems/ListClientsystems/untop", {
        clientsystemid: clientsystemid,
        _token: Helpers.getCSRF(),
      }).then(function (res) {
        switch (res.type) {
          case "success":
            that.dataviewClientsystems_reload();
            Helpers.messageX(res.msg, title);
            break;
          case "warning":
            Helpers.messageX(res.msg, title);
            break;
          case "error":
            Helpers.alertX(res.msg, title);
            break;
        }
      }).catch(e => {
        Helpers.alertX("发生意外错误！", title);
      });
    },
  });
  return o;
}


export {
  LayoutClientsystems
}