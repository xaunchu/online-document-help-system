import {
  ajax as AjaxDHX,
  awaitRedraw as AwaitRedrawDHX,
  DataCollection,
  Form as FormDHX,
  Grid as GridDHX,
  Layout as LayoutDHX,
  List as ListDHX,
  Popup as PopupDHX,
  Sidebar as SidebarDHX,
  Toolbar as ToolbarDHX,
  tooltip,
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

function LayoutAudits() {
  const o = ({
    options: {
      _initted: false,
      articleid: null,
    },
    // 0
    layoutAudits: null,
    // 1.Row1
    toolbarArtaudits: null,
    datatoolbarArtaudits: new TreeCollection(),
    // 2.Row2
    listArtaudits: null,
    datalistArtaudits: new DataCollection(),
    // 3.Row3
    formInsertArtaudit: null,
    dataformInsertArtaudit: new TreeCollection(),

    frame() {
      return this.layoutAudits;
    },
    framename() {
      return "layoutAudits";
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
      this.layoutAudits_init();
      //// 以下为容器堆栈初始化，如果当前模块有容器的话启用
      // this.options.oGStack = new GStack(this, this.layoutTop.getCell("layoutMain"));
      this.options._initted = true;

      return this.frame();
    },
    reload() {
      this.layoutAudits_reload();
    },
    destroy() {
      this.layoutAudits_destroy();
      this.options._initted = false;
    },

    updateArticleid(articleid) {
      this.options.articleid = articleid;
      this.formInsertArtaudit_reload();
      this.listArtaudits_reload(true);
    },
    // 0
    layoutAudits_init() {
      this.layoutAudits_create();
      this.layoutAudits_event();

      this.layoutAudits.getCell("toolbarArtaudits").attach(this.toolbarArtaudits_init());
      this.layoutAudits.getCell("listArtaudits").attach(this.listArtaudits_init());
      this.layoutAudits.getCell("formInsertArtaudit").attach(this.formInsertArtaudit_init());

      return this.layoutAudits;
    },
    layoutAudits_create() {
      this.layoutAudits = new LayoutDHX(null, {
        type: "line",
        rows: [
          {
            id: "toolbarArtaudits",
            height: "content",
          },
          {
            id: "listArtaudits",
          },
          {
            id: "formInsertArtaudit",
            height: "content",
          },
        ],
      });
      return this.layoutAudits;
    },
    layoutAudits_event() {
    },
    layoutAudits_reload() {
      this.toolbarArtaudits_reload();
      this.listArtaudits_reload(true);
      this.formInsertArtaudit_reload();
    },
    layoutAudits_destroy() {
      const that = this;
      this.toolbarArtaudits_destroy(), this.listArtaudits_destroy(), this.formInsertArtaudit_destroy();
      AwaitRedrawDHX().then(() => {
        that.layoutAudits && (that.layoutAudits.destructor(), that.layoutAudits = null);
      });
    },
    // 1
    toolbarArtaudits_init() {
      this.toolbarArtaudits_create();
      this.toolbarArtaudits_event();

      return this.toolbarArtaudits;
    },
    toolbarArtaudits_create() {
      this.toolbarArtaudits = new ToolbarDHX(null, {
        data: this.datatoolbarArtaudits,
      });
      return this.toolbarArtaudits;
    },
    toolbarArtaudits_event() {
      const that = this;
      this.toolbarArtaudits.events.on("click", id => {
        switch (id) {
          case "refresh":
            that.toolbarArtaudits.setState({ keywords: "" });
            that.listArtaudits_reload(true);
            break;
        }
      });
      this.toolbarArtaudits.events.on("inputChange", id => {
        switch (id) {
          case "keywords":
            that.gridArtaudits_reload();
            break;
        }
      });
    },
    toolbarArtaudits_reload() {
      const mydata = [
        {
          type: "text",
          value: "处置历史：",
        },
        {
          id: "keywords",
          type: "input",
          placeholder: "请输入关键字",
          width: 160,
          tooltip:
            "可输入文集标题的部分关键字，可同时包含多个关键字，以空格分隔。",
          icon: "mdi mdi-magnify",
        },
        {
          id: "refresh",
          tooltip: "刷新",
          icon: "mdi mdi-rotate-right",
        },
        {
          type: "spacer",
        },
        {
          id: "close",
          type: "navItem",
          icon: "mdi mdi-close",
        }
      ];
      this.datatoolbarArtaudits.parse(mydata);
    },
    toolbarArtaudits_destroy() {
      const that = this;
      this.datatoolbarArtaudits.removeAll();
      AwaitRedrawDHX().then(() => {
        that.toolbarArtaudits && (that.toolbarArtaudits.destructor(), that.toolbarArtaudits = null);
      });
    },
    getKeywords_toolbarArtaudits() {
      return Helpers.getInputValue_toolbar(this.toolbarArtaudits, "keywords");
    },

    // 2
    listArtaudits_init() {
      this.listArtaudits_create();
      this.listArtaudits_event();

      return this.listArtaudits;
    },
    listArtaudits_create() {
      const that = this;
      this.listArtaudits = new ListDHX(null, {
        data: this.datalistArtaudits,
        template: item => {
          var color = "black", icon = "edit";  // 其他状态
          switch (item.status) {
            case "applied": color = "red"; icon = "plus"; break;       // 待审核
            case "confirmed": color = "teal"; icon = "check"; break;    // 已通过
            case "rejected": color = "fuchsia"; icon = "remove"; break;  // 被拒绝
            case "reediting": color = "navy"; icon = "edit"; break;    // 再修改
          }
          const row1 = `<div style="display:flex;justify-content: space-between;">
                    <span class="mdi mdi-tooltip-${icon} ${color}" style="text-align:left;">${item.statusname} </span>
                    <span class="mdi mdi-account" style="text-align:right;">${item.creatorrealname}@${dayjs.unix(item.createtime).format("YYYY-MM-DD HH:mm:ss")}（${dayjs.unix(item.createtime).toNow()}）</span>
                  </div>`;
          const row2 = `<div"><span class="mdi mdi-note gray">${item.content}</span></div>`;
          return row1 + row2;
        },
      });
      return this.listArtaudits;
    },
    listArtaudits_event() {
      const that = this;
    },
    listArtaudits_reload(sel = false) {
      const that = this;
      const title = "加载处置历史";
      AjaxDHX.get("/my/articles/artaudits/dataset", {
        keywords: this.getKeywords_toolbarArtaudits(),
        articleid: this.options.articleid,
      }).then(res => {
        switch (res.type) {
          case "success":
            that.datalistArtaudits.parse(res.data.artaudits.map(artaudit => {
              if (!artaudit.content) artaudit.content = "无";
              return artaudit;
            }));
            if (sel) that.selectLastItem_listArtaudits();
            Helpers.messageX(res.msg, title);
            break;
          case "warning":
            Helpers.messageX(res.msg, title);
            break;
          case "error":
            Helpers.alertX(res.msg, title);
            break;
        }
      }).catch(err => {
        Helpers.alertX("发生意外错误！(" + err + ")", title);
      });
    },
    listArtaudits_destroy() {
      const that = this;
      this.datalistArtaudits.removeAll();
      AwaitRedrawDHX().then(() => {
        that.listArtaudits && (that.listArtaudits.destructor(), that.listArtaudits = null);
      });
    },
    selectLastItem_listArtaudits() {
      if (this.datalistArtaudits.getLength() > 0) {
        const lastarticleid = this.datalistArtaudits.getId(this.datalistArtaudits.getLength() - 1);
        this.listArtaudits.setFocus(lastarticleid);
      }
    },
    // 3
    formInsertArtaudit_init() {
      this.formInsertArtaudit_create();
      this.formInsertArtaudit_event();

      return this.formInsertArtaudit;
    },
    formInsertArtaudit_create() {
      const that = this;
      this.formInsertArtaudit = new FormDHX(null, {
        rows: [
          {
            name: "status",
            type: "input",
            readOnly: true,
            labelPosition: "left",
            label: "当前状态：",
            padding: 5,
          },
          {
            name: "content",
            type: "textarea",
            placeholder: "请填写您的意见与建议.....",
            height: 75,
          },
          {
            name: "ok",
            type: "button",
            full: true,
            padding: 5,
          },
        ],
      });
      return this.formInsertArtaudit;
    },
    formInsertArtaudit_event() {
      const that = this;
      this.formInsertArtaudit.events.on("click", id => {
        switch (id) {
          case "ok":
            that.InsertArtaudit();
            break;
        }
      });
    },
    formInsertArtaudit_reload() {
      const that = this;
      const title = "加载我的文章处置表单";
      AjaxDHX.get(
        "/my/articles/artaudits/insert/form", {
        articleid: this.options.articleid,
      }).then(res => {
        switch (res.type) {
          case "success":
            switch (res.data.article.status) {
              case "applied":
                that.formInsertArtaudit.getItem("status").setProperties({ icon: "mdi mdi-tooltip-plus red" });
                that.formInsertArtaudit.getItem("status").setValue(res.data.article.statusname);
                that.formInsertArtaudit.getItem("content").show();
                that.formInsertArtaudit.getItem("ok").show();
                that.formInsertArtaudit.getItem("ok").setProperties({ text: "撤回修改" });
                break;
              case "confirmed":
                that.formInsertArtaudit.getItem("status").setProperties({ icon: "mdi mdi-tooltip-check teal" });
                that.formInsertArtaudit.getItem("status").setValue(res.data.article.statusname);
                that.formInsertArtaudit.getItem("content").show();
                that.formInsertArtaudit.getItem("ok").show();
                that.formInsertArtaudit.getItem("ok").setProperties({ text: "撤回修改" });
                break;
              case "rejected":
                that.formInsertArtaudit.getItem("status").setProperties({ icon: "mdi mdi-tooltip-remove fuchsia" });
                that.formInsertArtaudit.getItem("status").setValue(res.data.article.statusname);
                that.formInsertArtaudit.getItem("content").hide();
                that.formInsertArtaudit.getItem("ok").hide();
                break;
              case "editing":
              case "reediting":
                that.formInsertArtaudit.getItem("status").setProperties({ icon: "mdi mdi-tooltip-edit navy" });
                that.formInsertArtaudit.getItem("status").setValue(res.data.article.statusname);
                that.formInsertArtaudit.getItem("content").show();
                that.formInsertArtaudit.getItem("ok").show();
                that.formInsertArtaudit.getItem("ok").setProperties({ text: "提交" });
                break;
            }
            that.formInsertArtaudit.getItem("content").setValue("");
            that.formInsertArtaudit.setFocus("content");
            Helpers.messageX(res.msg, title);
            break;
          case "warning":
            Helpers.messageX(res.msg, title);
            break;
          case "error":
            Helpers.alertX(res.msg, title);
            break;
        }
      }).catch(err => {
        Helpers.alertX("发生意外错误！(" + err + ")", title);
      });
      const mydata = [
        {
          type: "text",
          value: "点赞人员：",
        },
        {
          id: "keywords",
          type: "input",
          placeholder: "请输入关键字",
          width: 160,
          tooltip:
            "可输入文集标题的部分关键字，可同时包含多个关键字，以空格分隔。",
          icon: "mdi mdi-magnify",
        },
        {
          id: "refresh",
          tooltip: "刷新",
          icon: "mdi mdi-rotate-right",
        },
        {
          type: "spacer",
        },
        {
          id: "close",
          type: "navItem",
          icon: "mdi mdi-close",
        }
      ];
      this.dataformInsertArtaudit.parse(mydata);
    },
    formInsertArtaudit_destroy() {
      const that = this;
      this.dataformInsertArtaudit.removeAll();
      AwaitRedrawDHX().then(() => {
        that.formInsertArtaudit && (that.formInsertArtaudit.destructor(), that.formInsertArtaudit = null);
      });
    },
    InsertArtaudit() {
      const that = this;
      const title = "处置我的文章";
      AjaxDHX.post("/my/articles/artaudits/insert/action", {
        articleid: this.options.articleid,
        content: this.formInsertArtaudit.getItem("content").getValue(),
        _token: Helpers.getCSRF(),
      }).then(res => {
        switch (res.type) {
          case "success":
            that.formInsertArtaudit_reload();
            var artaudit = res.data.artaudit;
            artaudit.content = artaudit.content ?? "无";
            that.datalistArtaudits.add(res.data.artaudit);
            that.selectLastItem_listArtaudits();
            Helpers.messageX(res.msg, title);
            break;
          case "warning":
            Helpers.messageX(res.msg, title);
            break;
          case "error":
            Helpers.alertX(res.msg, title);
            break;
        }
      }).catch(err => {
        Helpers.alertX("发生意外错误！(" + err + ")", title);
      });
    },
  });
  return o;
}

export {
  LayoutAudits
}
