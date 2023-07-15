import 'default-passive-events';
import {
  DataCollection,
  Layout as LayoutDHX,
  Form as FormDHX,
  Tabbar as TabbarDHX,
  Toolbar as ToolbarDHX,
  DataView as DataViewDHX,
  Chart as ChartDHX,
  alert as AlertDHX,
  confirm as ConfirmDHX,
  message as MessageDHX,
  ajax as AjaxDHX,
} from "dhx-suite-package";
import { Helpers } from "../kinghelpers";

function templateMemos(item) {
  let template = "";
  if (item.name != null) {
    template += "<div><h3 style='margin: 0; display: inline; white-space:pre-wrap; font-family: 黑体'>" + item.name + "</h3></div>";
  }
  template += "<p style='margin: 0; display: inline; white-space:pre-wrap; font: 15px 黑体'>" + item.content + "</p>";
  return template;
}

var LayoutMineMemos = ({
  // 01
  layoutMineMemos: null,
  // 2.2 cellCol2
  // 2.2.1
  toolbarMinepersonal: null,
  // 2.2.3
  dataviewMymemos: null,
  dataDataviewMymemos: new DataCollection(),
  init() {
    this.layoutMineMemos = this.layoutMinepersonal_create()
    this.layoutMinepersonal_event()
    this.layoutMinepersonal_reload()
    return this.layoutMineMemos
  },
  layoutMinepersonal_create() {
    var mylayout = new LayoutDHX(null, {
      type: "none",
      rows: [
        {
          id: "toolbarMinepersonal",
          height: "content",
          width: "content",
        },
        {
          id: "formMemoEdit",
          header: "开始记录",
          height: "300px",
          width: "content",
          collapsable: true,
          collapsed: true,
        },
        {
          id: "dataviewMymemos",
          width: "content",
          height: "content",
          resizable: true,
        }
      ]
    })
    return mylayout;
  },
  layoutMinepersonal_event() {

  },
  layoutMinepersonal_reload() {
    /// toolbarMinepersonal
    this.toolbarMinepersonal = this.toolbarMinepersonal_create()
    this.toolbarMinepersonal_event()
    this.toolbarMinepersonal_reload()
    this.layoutMineMemos.getCell("toolbarMinepersonal").attach(this.toolbarMinepersonal)
    /// formMemoEdit
    this.formMemoEdit = this.formMemoEdit_create()
    this.formMemoEdit_event()
    this.formMemoEdit_reload()
    this.layoutMineMemos.getCell("formMemoEdit").attach(this.formMemoEdit)
    /// dataviewMymemos
    this.dataviewMymemos = this.dataviewMymemos_create()
    this.dataviewMymemos_event()
    this.dataviewMymemos_reload()
    this.layoutMineMemos.getCell("dataviewMymemos").attach(this.dataviewMymemos)
  },

  toolbarMinepersonal_create() {
    var mytoolbar = new ToolbarDHX(null, {
      css: "dhx_widget--bg_white",
      data: [
        {
          type: "spacer"
        },
        {
          id: "memoid",
          type: "input",
          value: "",
        },
        {
          id: "new",
          value: "新建",
          type: "navItem",
          icon: "dxi dxi-plus"
        },
        {
          id: "edit",
          value: "修改",
          type: "navItem",
          icon: "dxi dxi-pencil"
        },
        {
          id: "save",
          value: "保存",
          type: "navItem",
          icon: "dxi dxi-content-save"
        },
        {
          id: "cancel",
          value: "取消",
          type: "navItem",
          icon: "dxi dxi-close"
        },
        {
          type: "separator"
        },
        {
          id: "delete",
          value: "删除",
          type: "navItem",
          icon: "dxi dxi-delete"
        },
        {
          id: "refresh",
          value: "刷新",
          type: "navItem",
          icon: "dxi dxi-rotate-right"
        },
        {
          id: "setTop",
          value: "设为置顶",
          type: "navItem",
          icon: "dxi dxi-format-vertical-align-top"
        },
        {
          id: "setNotTop",
          value: "取消置顶",
          type: "navItem",
          icon: "dxi dxi-format-vertical-align-bottom"
        },
        {
          type: "spacer"
        },
      ]
    });
    mytoolbar.hide("memoid");
    mytoolbar.hide("setNotTop");
    return mytoolbar;
  },
  toolbarMinepersonal_event() {
    var that = this;
    var myevents = this.toolbarMinepersonal.events;
    myevents.on("click", function (id, e) {
      switch (id) {
        case "new":
          that.toolbarMinepersonal.setState({ "memoid": "" });
          that.formMemoEdit.getItem("memotext").setValue("");
          that.layoutMineMemos.getCell("formMemoEdit").expand();
          break;
        case "edit":
          var memoid = that.dataviewMymemos.getFocusItem().id
          that.toolbarMinepersonal.setState({ "memoid": memoid });
          var item = that.dataviewMymemos.getFocusItem()
          that.formMemoEdit.getItem("memotext").setValue(item.name + "\n" + item.content);
          that.layoutMineMemos.getCell("formMemoEdit").expand();
          break;
        case "save":
          var memoid = that.toolbarMinepersonal.getState().memoid
          var content = that.formMemoEdit.getItem("memotext").getValue()
          if (content.trim() != '') {
            if (memoid != "") {
              that.memoEdit(memoid, content);
            } else {
              that.memoCreate(content);
            }
          }
          break;
        case "cancel":
          that.toolbarMinepersonal.setState({ "memoid": "" });
          that.formMemoEdit.getItem("memotext").setValue("");
          that.layoutMineMemos.getCell("formMemoEdit").collapse();
          break;
        case "refresh":
          that.dataDataviewMymemos.removeAll();
          that.dataviewMymemos_reload();
          break;
        case "delete":
          var memoid = that.dataviewMymemos.getFocus();
          if (memoid == undefined || memoid.length == 0) {
            break;
          } else {
            ConfirmDHX({
              header: "确认删除?",
              text: "确定要删除此便签吗？",
              buttons: ["取消", "确认"],
            })
              .then(function (id) {
                if (id) {
                  that.memoDelete(memoid);
                }
              })
          }
          break;
        case "setTop":
          var memoid = that.dataviewMymemos.getFocus();
          if (memoid == undefined || memoid.length == 0) {
            break;
          } else {
            AjaxDHX.post("MineManager/DataviewMymemos/memoSetTop", {
              memoid: memoid,
              _token: that.getCSRF(),
            })
              .then(function (res) {
                switch (res.type) {
                  case "success":
                    that.dataviewMymemos_reload();
                    that.toolbarMinepersonal.hide("setTop")
                    that.toolbarMinepersonal.show("setNotTop")
                    break;
                  case "warning":
                  case "error":
                    Helpers.messageX(res.msg);
                    break;
                }
              })
          }
          break;
        case "setNotTop":
          var memoid = that.dataviewMymemos.getFocus();
          if (memoid == undefined || memoid.length == 0) {
            break;
          } else {
            AjaxDHX.post("MineManager/DataviewMymemos/memoSetTop", {
              memoid: memoid,
              _token: that.getCSRF(),
            })
              .then(function (res) {
                switch (res.type) {
                  case "success":
                    that.dataviewMymemos_reload();
                    that.toolbarMinepersonal.hide("setNotTop")
                    that.toolbarMinepersonal.show("setTop")
                    break;
                  case "warning":
                  case "error":
                    Helpers.messageX(res.msg);
                    break;
                }
              })
          }
          break;
      }
    });
  },
  toolbarMinepersonal_reload() {

  },
  formMemoEdit_create() {
    var myform = new FormDHX(null, {
      width: "100%",
      height: "100%",
      padding: "0px",
      rows: [
        {
          css: "bg_gray textareaEditor",
          name: "memotext",
          type: "textarea",
          placeholder: "记录此刻的想法...",
          width: "100%",
          height: "100%",
        }
      ]
    })
    return myform;
  },
  formMemoEdit_event() {
    var that = this;
    this.formMemoEdit.getItem("memotext").events.on("keydown", function (event) {
      if ((event.ctrlKey || event.metaKey) && event.key == 's') {
        var memoid = that.toolbarMinepersonal.getState().memoid
        var content = that.formMemoEdit.getItem("memotext").getValue()
        if (content.trim() != '') {
          if (memoid != "") {
            that.memoEdit(memoid, content);
          } else {
            that.memoCreate(content);
          }
        }
      }
    });
  },
  formMemoEdit_reload() {

  },
  dataviewMymemos_create() {
    var mydataview = new DataViewDHX(null, {
      itemsInRow: 2,
      gap: 5,
      data: this.dataDataviewMymemos,
      template: templateMemos
    })
    return mydataview;
  },
  dataviewMymemos_event() {
    var that = this;
    var myevents = this.dataDataviewMymemos.events;
    myevents.on("click", function (id, e) {
      if (that.dataviewMymemos.getFocusItem().istop == 'y') {
        that.toolbarMinepersonal.hide("setTop")
        that.toolbarMinepersonal.show("setNotTop")
      } else {
        that.toolbarMinepersonal.hide("setNotTop")
        that.toolbarMinepersonal.show("setTop")
      }
    });
    myevents.on("doubleClick", function (id, e) {
      that.layoutMineMemos.getCell("formMemoEdit").expand();
      that.toolbarMinepersonal.setState({ "memoid": id });
      var item = that.dataviewMymemos.getFocusItem()
      that.formMemoEdit.getItem("memotext").setValue(item.name + "\n" + item.content);
    })
  },
  dataviewMymemos_reload() {
    var that = this;
    AjaxDHX.get("/MineManager/DataviewMymemos/action", {})
      .then(function (res) {
        switch (res.type) {
          case "success":
            that.dataDataviewMymemos.parse(res.data)
            that.dataDataviewMymemos.map(function (item, i) {
              if (item.istop == 'y') {
                that.dataDataviewMymemos.update(item.id, { css: "memoTop", template: templateMemos })
              }
            });
            break;
          case "warning":
          case "error":
            Helpers.messageX(res.msg);
            break;
        }
      })
      .catch(function (err) {
        console.log(err);
      });
  },
  memoCreate(content) {
    var that = this;
    AjaxDHX.post("/MineManager/DataviewMymemos/memoCreate", {
      content: content,
      _token: that.getCSRF()
    }).then(function (res) {
      switch (res.type) {
        case "success":
          that.dataviewMymemos_reload()
          Helpers.messageX(res.msg);
          that.formMemoEdit.getItem("memotext").setValue("");
          that.toolbarMinepersonal.setState({ "memoid": "" });
          break;
        case "warning":
        case "error":
          Helpers.messageX(res.msg);
          break;
      }
    })
  },
  memoEdit(memoid, content) {
    var that = this;
    AjaxDHX.post("/MineManager/DataviewMymemos/memoEdit", {
      memoid: memoid,
      content: content,
      _token: that.getCSRF()
    }).then(function (res) {
      that.dataviewMymemos_reload()
      MessageDHX({
        text: res.msg,
        expire: 1000
      })
    })
  },
  memoDelete(memoid) {
    var that = this;
    AjaxDHX.delete("/MineManager/DataviewMymemos/memoDelete", {
      memoid: memoid,
      _token: that.getCSRF(),
    }).then(function (res) {
      that.dataviewMymemos.data.remove(memoid);
      MessageDHX({
        text: res.msg,
        expire: 1000
      })
    })
  },
  getCSRF() {
    return document.head.querySelector('meta[name="X-CSRF-TOKEN"]').content;
  },
})

export {
  LayoutMineMemos
}
