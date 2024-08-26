import {
  ajax as AjaxDHX,
  alert as AlertDHX,
  awaitRedraw as AwaitRedrawDHX,
  DataCollection,
  Form as FormDHX,
  Grid as GridDHX,
  Layout as LayoutDHX,
  List as ListDHX,
  message as MessageDHX,
  Popup as PopupDHX,
  Sidebar as SidebarDHX,
  Toolbar as ToolbarDHX,
  tooltip,
  TreeCollection
} from "dhx-suite-package";
import dayjs from "dayjs";
import relativeTime from "dayjs/plugin/relativeTime";
import "dayjs/locale/zh-cn";
dayjs.locale("zh-cn");
dayjs.extend(relativeTime);
import VditorPreview from "vditor/dist/method.min";
import "vditor/dist/index.css";
import { Helpers } from "../kinghelpers";

function LayoutAudits() {
  const o = ({
    options: {
      _initted: false,
    },

    // 0
    layoutAudits: null,
    // 1.Col1Row1
    toolbarArticles: null,
    datatoolbarArticles: new TreeCollection(),
    // 2.Col1Row2
    listArticles: null,
    datalistArticles: new DataCollection(),
    // 3.Col2 HtmlTheArticle
    vditorArticle: null,
    // 4.Col3Row1
    formInsertArtaudit: null,
    // 5.Col3Row2
    listArtaudits: null,
    datalistArtaudits: new DataCollection(),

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

    //2.2
    siderbarAudit: null,
    popupArticleFeedback: null,
    layoutArticleFeedback: null,

    toolbarArticleFeedback: null,
    gridArticleFeedback: null,
    datagridArticleFeedback: new DataCollection(),

    formInsertArtaudit: null,

    //0
    layoutAudits_init() {
      this.layoutAudits_create();
      this.layoutAudits_event();

      this.layoutAudits.getCell("toolbarArticles").attach(this.toolbarArticles_init());
      this.layoutAudits.getCell("listArticles").attach(this.listArticles_init());
      this.layoutAudits.getCell("formInsertArtaudit").attach(this.formInsertArtaudit_init());
      this.layoutAudits.getCell("listArtaudits").attach(this.listArtaudits_init());

      return this.layoutAudits;
    },
    layoutAudits_create() {
      this.layoutAudits = new LayoutDHX(null, {
        type: "line",
        cols: [
          {
            id: "colArticles",
            width: 512,
            header: "待审核文章列表",
            full: false,
            collapsable: true,
            rows: [
              {
                id: "toolbarArticles",
                height: "content",
              },
              {
                id: "listArticles",
              }
            ],
          },
          {
            id: "vditorArticle",
            padding: 20,
            html: `<div id="vditorArticle" style="width:100%;height:100%;"></div>`,
          },
          {
            id: "colArtaudits",
            full: false,
            width: 400,
            collapsable: true,
            rows: [
              {
                id: "formInsertArtaudit",
                height: "content",
              },
              {
                id: "listArtaudits",
              },
            ],
          },
        ],
      });
      return this.layoutAudits;
    },
    layoutAudits_event() {
      const that = this;
      this.layoutAudits.getCell("colArticles").events.on("afterCollapse", e => {
        that.layoutAudits.getCell("colArticles").config.full = true;
      });
      this.layoutAudits.getCell("colArticles").events.on("afterExpand", e => {
        that.layoutAudits.getCell("colArticles").config.full = false;
      });
    },
    layoutAudits_reload() {
      this.toolbarArticles_reload();
      this.listArticles_reload(true);
    },
    layoutAudits_destroy() {
      const that = this;
      this.toolbarArticles_destroy(), this.listArticles_destroy();
      AwaitRedrawDHX().then(() => {
        that.layoutAudits && (that.layoutAudits.destructor(), that.layoutAudits = null);
      });
    },
    // 1
    toolbarArticles_init() {
      this.toolbarArticles_create();
      this.toolbarArticles_event();

      return this.toolbarArticles;
    },
    toolbarArticles_create() {
      this.toolbarArticles = new ToolbarDHX(null, {
        data: this.datatoolbarArticles,
      });
      return this.toolbarArticles;
    },
    toolbarArticles_event() {
      const that = this;
      this.toolbarArticles.events.on("inputChange", id => {
        switch (id) {
          case "keywords":
            that.listArticles_reload();
            break;
        }
      });
      this.toolbarArticles.events.on("click", id => {
        switch (id) {
          case "applied":
          case "confirmed":
          case "reediting":
          case "rejected":
          case "all":
            that.listArticles_reload(id, true);
            break;
          case "refresh":
            that.toolbarArticles.setState({ keywords: "" });
            that.listArticles_reload(true);
            break;
          case "collapse":
            that.layoutAudits.getCell("colArticles").toggle();
            break;
        }
      });
    },
    toolbarArticles_reload() {
      const mydata = [
        {
          id: "applied",
          icon: "mdi mdi-tooltip-plus red",
          tooltip: "待审核",
          group: "status",
          twoState: true,
          active: true
        },
        {
          id: "confirmed",
          icon: "mdi mdi-tooltip-check teal",
          tooltip: "",
          group: "status",
          twoState: true,
          active: false
        },
        {
          id: "rejected",
          icon: "mdi mdi-tooltip-remove fuchsia",
          tooltip: "被拒绝",
          group: "status",
          twoState: true,
          active: false
        },
        {
          id: "reediting",
          icon: "mdi mdi-tooltip-edit navy",
          tooltip: "再修改",
          group: "status",
          twoState: true,
          active: false
        },
        {
          id: "all",
          icon: "mdi mdi-tooltip-outline black",
          tooltip: "全部",
          group: "status",
          twoState: true,
          active: false
        },
        {
          type: "spacer",
        },
        {
          id: "keywords",
          width: 120,
          type: "input",
          icon: "dxi dxi-magnify",
          placeholder: "请输入关键字",
          tooltip: "通过关键字筛选"
        },
        {
          id: "refresh",
          icon: "mdi mdi-refresh",
          tooltip: "清空关键字，并刷新",
        },
        {
          id: "collapse",
          type: "navItem",
          icon: "mdi mdi-chevron-left",
        },
      ];
      this.datatoolbarArticles.parse(mydata);
    },
    getKeywords_toolbarArticles() {
      return Helpers.getInputValue_toolbar(this.toolbarArticles, "keywords");
    },
    getActiveStatus_toolbarArticles() {
      var status;
      this.datatoolbarArticles.forEach(elem => {
        if (elem.group == "status" && elem.active) {
          status = elem.id;
          return false;
        }
      });
      return status;
    },
    // 2
    listArticles_init() {
      this.listArticles_create();
      this.listArticles_event();

      return this.listArticles;
    },
    listArticles_create() {
      const that = this;
      this.listArticles = new ListDHX(null, {
        data: this.datalistArticles,
        template: item => {
          var color = "black", icon = "question";  // 其他状态
          switch (item.status) {
            case "applied": color = "red"; icon = "plus"; break;       // 待审核
            case "confirmed": color = "teal"; icon = "check"; break;    // 已通过
            case "rejected": color = "fuchsia"; icon = "remove"; break;  // 被拒绝
            case "reediting": color = "navy"; icon = "edit"; break;    // 再修改
          }
          const row1 = `<div style="display:flex;justify-content: space-between;">
                    <span class="mdi mdi-book-open-outline" style="text-align:left;color:blue;"><b> ${item.title}</b></span>
                    <span class="mdi mdi-clock-edit" style="text-align:right;width:100px;"> ${dayjs.unix(item.modifytime).toNow()}</span>
                  </div>`;
          const row2 = `<div style="display:flex;justify-content: space-between;">
                    <span class="mdi mdi-account" style="text-align:left;color:gray;">${item.tagzhname} > ${item.adminname} | ${item.adminrealname}</span>
                    <span class="mdi mdi-tooltip-${icon} ${color}" style="text-align:right;">${item.statusname} </span>
                  </div>`;
          return row1 + row2;
        },
      });
      return this.listArticles;
    },
    listArticles_event() {
      const that = this;
      this.listArticles.events.on("afterSelect", id => {
        that.vditorArticle_reload(id);
      });
    },
    listArticles_reload(sel = false) {
      const that = this;
      const title = "加载审核文章列表";
      AjaxDHX.get("/audits/articles/dataset", {
        status: this.getActiveStatus_toolbarArticles(),
        keywords: this.getKeywords_toolbarArticles(),
      }).then(res => {
        that.datalistArticles.removeAll();
        switch (res.type) {
          case "success":
            that.listArticles.data.parse(res.data.articles);
            if (sel) that.selectDefaultItems_listArticles();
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
    listArticles_destroy() {
      const that = this;
      this.datalistArticles.removeAll();
      AwaitRedrawDHX().then(() => {
        that.listArticles && (that.listArticles.destructor(), that.listArticles = null);
      });
    },
    selectItem_listArticles(articleid) {
      Helpers.selectItems_list(this.listArticles, [articleid]);
    },
    selectDefaultItems_listArticles() {
      Helpers.selectDefaultItems_list(this.listArticles);
    },
    getSelectedIds_listArticles() {
      return Helpers.getSelectedIds_list(this.listArticles);
    },
    previous_listArticles(articleid) {
      const title = "审核上一篇文章";
      if (articleid <= 0) {
        Helpers.alertX("当前文章无效！", title);
        return false;
      }
      if (this.datalistArticles.getLength() == 0) {
        Helpers.messageX("文章列表已为空！", title);
        return false;
      }
      const currentIdx = this.datalistArticles.getIndex(articleid);
      if (currentIdx == 0) {
        Helpers.messageX("当前文章已经是第1篇，没有上一篇文章了！", title);
        return false;
      }
      this.selectItem_listArticles(this.datalistArticles.getId(currentIdx - 1));
      return true;
    },
    next_listArticles(articleid) {
      const title = "审核下一篇文章";
      if (articleid <= 0) {
        Helpers.alertX("当前文章无效！", title);
        return false;
      }
      if (this.datalistArticles.getLength() == 0) {
        Helpers.messageX("文章列表已为空！", title);
        return false;
      }
      const currentIdx = this.datalistArticles.getIndex(articleid);
      if (currentIdx == this.datalistArticles.getLength() - 1) {
        Helpers.messageX("当前文章已经是最后一篇，没有下一篇文章了！", title);
        return false;
      }
      this.selectItem_listArticles(this.datalistArticles.getId(currentIdx + 1));
      return true;
    },
    // 3
    vditorArticle_init() {
      this.vditorArticle_create();
      this.vditorArticle_event();
    },
    vditorArticle_create() {
      this.layoutArticles.getCell("vditorArticle").attachHTML(`<div id="vditorArticle"></div>`);
    },
    vditorArticle_event() { },
    vditorArticle_reload(articleid = 0) {
      const that = this;
      const title = "加载文章内容";
      if (articleid == 0) {
        var articleids = this.getSelectedIds_listArticles();
        if (articleids.length == 0) {
          return;
        }
        articleid = articleids[0];
      }
      this.formInsertArtaudit_reload(0);
      AjaxDHX.get("/audits/articles/thearticle", {
        articleid: articleid,
      }).then(res => {
        switch (res.type) {
          case "success":
            const vditorArticle = document.getElementById("vditorArticle");
            VditorPreview.preview(vditorArticle, `# <font color=blue>${res.data.article.title}</font>\n` +
              `<span class="mdi mdi-account gray">${res.data.article.tagzhname} > ${res.data.article.adminname}|${res.data.article.adminrealname}</span> &nbsp;&nbsp;` +
              `<span class="mdi mdi-clock-plus gray"> ${dayjs.unix(res.data.article.createtime).format("YYYY-MM-DD HH:mm:ss")}</span> &nbsp;&nbsp;` +
              `<span class="mdi mdi-clock-edit gray"> ${dayjs.unix(res.data.article.modifytime).format("YYYY-MM-DD HH:mm:ss")}</span> &nbsp;&nbsp;` +
              `<span class="mdi mdi-button-pointer gray"> ${res.data.article.clicks}</span> &nbsp;&nbsp;` +
              `<span class="mdi mdi-comment gray"> ${res.data.article.comments}</span> &nbsp;&nbsp;` +
              `<span class="mdi mdi-heart gray"> ${res.data.article.favorites}</span> &nbsp;&nbsp;` +
              `<span class="mdi mdi-thumb-up gray"> ${res.data.article.likes}</span> &nbsp;&nbsp;` +
              `<span class="mdi mdi-format-quote-close gray"> ${res.data.article.cites}</span> &nbsp;&nbsp;` +
              `<hr>\n` + res.data.article.content, {
              theme: {
                current: "light",
              },
              hljs: {
                style: "github",
                enable: true,
                lineNumber: true,
              },
              cdn: "/vditor",
            });
            that.formInsertArtaudit_reload(articleid, res.data.article.status, res.data.article.statusname);
            that.listArtaudits_reload(articleid, true);

            break;
        }
      }).catch(err => {
        Helpers.alertX("发生意外错误！(" + err + ")", title);
      });

    },
    vditorArticle_destroy() { },


    // 4.form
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
            name: "articleid",
            type: "input",
            value: 0,
            hidden: true,
          },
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
            name: "trylast",
            padding: 5,
            type: "checkbox",
            helpMessage: "修改自己的最后一次审核。要求最后一次修改是本人作出的。",
            labelPosition: "left",
            text: "尝试修改最后审核",
            checked: false,
          },
          {
            padding: 5,
            cols: [
              {
                name: "previous",
                value: "上一篇",
                type: "button",
                padding: 2,
              },
              {
                type: "spacer",
              },
              {
                name: "reject",
                value: "拒绝",
                color: "danger",
                type: "button",
                padding: 2,
              },
              {
                name: "reedit",
                value: "退回",
                type: "button",
                padding: 2,
              },
              {
                name: "confirm",
                value: "通过",
                color: "success",
                type: "button",
                padding: 2,
              },
              {
                type: "spacer",
              },
              {
                name: "next",
                value: "下一篇",
                type: "button",
                padding: 2,
              },
            ],
          },
        ]
      });
      return this.formInsertArtaudit;
    },
    formInsertArtaudit_event() {
      const that = this;
      this.formInsertArtaudit.events.on("click", name => {
        const title = "审核";
        switch (name) {
          case "previous":
            that.previous_listArticles(that.formInsertArtaudit.getItem("articleid").getValue());
            break;
          case "next":
            that.next_listArticles(that.formInsertArtaudit.getItem("articleid").getValue());
            break;
          case "confirm":
            that.InsertArtaudit("confirmed");
            break;
          case "reject":
            that.InsertArtaudit("rejected");
            break;
          case "reedit":
            that.InsertArtaudit("reediting");
            break;
        }
      });
    },
    formInsertArtaudit_reload(articleid, status = "", statusname = "") {
      const that = this;

      this.formInsertArtaudit.getItem("content").setValue("");
      this.formInsertArtaudit.getItem("status").setValue("");
      this.formInsertArtaudit.getItem("status").setProperties({ icon: "" });
      this.formInsertArtaudit.getItem("status").setValue("");
      if (articleid <= 0 || this.datalistArticles.getLength() == 0) {
        this.formInsertArtaudit.disable();
        this.formInsertArtaudit.getItem("articleid").setValue(0);
        return;
      }
      this.formInsertArtaudit.getItem("articleid").setValue(articleid);
      this.formInsertArtaudit.enable();
      // previous
      if (this.datalistArticles.getIndex(articleid) == 0) {
        this.formInsertArtaudit.getItem("previous").disable();
      } else {
        this.formInsertArtaudit.getItem("previous").enable();
      }
      switch (status) {
        case "applied":
          this.formInsertArtaudit.getItem("status").setProperties({ icon: "mdi mdi-tooltip-plus red" });
          this.formInsertArtaudit.getItem("status").setValue(statusname);
          break;
        case "confirmed":
          this.formInsertArtaudit.getItem("status").setProperties({ icon: "mdi mdi-tooltip-check teal" });
          this.formInsertArtaudit.getItem("status").setValue(statusname);
          break;
        case "rejected":
          this.formInsertArtaudit.getItem("status").setProperties({ icon: "mdi mdi-tooltip-remove fuchsia" });
          this.formInsertArtaudit.getItem("status").setValue(statusname);
          break;
        case "reediting":
          this.formInsertArtaudit.getItem("status").setProperties({ icon: "mdi mdi-tooltip-edit navy" });
          this.formInsertArtaudit.getItem("status").setValue(statusname);
          break;
        default:
          this.formInsertArtaudit.getItem("status").setProperties({ value: "", icon: "" });
          this.formInsertArtaudit.getItem("status").setValue("");
      }
      // next
      if (this.datalistArticles.getIndex(articleid) == this.datalistArticles.getLength() - 1) {
        this.formInsertArtaudit.getItem("next").disable();
      } else {
        this.formInsertArtaudit.getItem("next").enable();
      }
      this.formInsertArtaudit.setFocus("content");
    },
    formInsertArtaudit_destroy() {
      const that = this;
      AwaitRedrawDHX().then(() => {
        that.formInsertArtaudit && (that.formInsertArtaudit.destructor(), that.formInsertArtaudit = null);
      });
    },
    InsertArtaudit(status) {
      const that = this;
      const title = "文章审核";
      if (!this.formInsertArtaudit.validate()) {
        Helpers.alertX("表单审核失败，请修改后重新提交！", title);
        return;
      }

      const articleid = this.formInsertArtaudit.getItem("articleid").getValue();
      AjaxDHX.post("/audits/artaudits/insert", {
        articleid: articleid,
        content: this.formInsertArtaudit.getItem("content").getValue(),
        status: status,
        trylast: this.formInsertArtaudit.getItem("trylast").isChecked(),
        _token: Helpers.getCSRF(),
      }).then(res => {
        switch (res.type) {
          case "success":
            that.datalistArticles.update(articleid, res.data.article);
            that.listArticles.paint();
            if (!that.next_listArticles(articleid)) {
              that.vditorArticle_reload(articleid);
            }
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

    // 5.list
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
      this.listArtaudits.events.on("afterSelect", id => {
        // that.vditorArticle_reload(id);
      });
    },
    listArtaudits_reload(articleid, sel = false) {
      const that = this;
      const title = "加载审核列表";
      AjaxDHX.get("/audits/artaudits/dataset", {
        // keywords: this.getKeywords_toolbarArtaudits(),
        articleid: articleid,
      }).then(res => {
        switch (res.type) {
          case "success":
            that.datalistArtaudits.parse(res.data.artaudits.map(artaudit => {
              if (!artaudit.content) artaudit.content = "无";
              return artaudit;
            }));
            if (sel) that.selectDefaultItems_listArtaudits();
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
    selectItems_listArtaudits(artauditids) {
      Helpers.selectItems_list(this.listArtaudits, artauditids);
    },
    selectDefaultItems_listArtaudits() {
      Helpers.selectDefaultItems_list(this.listArtaudits);
    },

    // a.UpsertArtaudit
    //2.2


    siderbarAudit_create() {
      var that = this;
      var mysidebar = new SidebarDHX(null, {
        collapsed: true,
        data: [
          {
            id: "confirm",
            value: "通过",
            icon: "dxi dxi-check"
          },
          {
            id: "reject",
            value: "驳回",
            icon: "dxi dxi-close"
          },
          {
            id: "withdraw",
            value: "撤回操作", // 改回applied
            icon: "dxi dxi-redo",
            css: "sidebar_count"
          },
          {
            id: "articleFeedback",
            value: "审核备注",
            icon: "dxi dxi-pencil",
          },
        ]
      });
      return mysidebar;
    },

    siderbarAudit_event() {
      var that = this;
      var myevents = this.siderbarAudit.events;
      myevents.on("click", function (id) {
        var articleid = that.getSelectedIds(that.listArticles);
        that.formInsertArtaudit.getItem("status").setValue(id);
        that.formInsertArtaudit.getItem("articleid").setValue(articleid);

        that.layoutArticleFeedback_reload()
        that.popupArticleFeedback.show(document.querySelector("[data-dhx-id=articleFeedback]"), {
          centering: true,
          auto: true,
          mode: "left",
          indent: 0
        });
        that.popupArticleFeedback.hide()
        AjaxDHX.post("/AuditManager/action", {
          criteria: id,
          articleid: articleid,
          _token: that.getCSRF()
        })
          .then(res => {
            // var articleid = that.siderbarAudit.data.getItem("articleid").value;
            // that.siderbarAudit_reload(articleid);
            switch (res.type) {
              case "success":
                that.listArticles_reload("");
                break;
            }
          });
      })
    },

    siderbarAudit_reload(articleid) {
      var that = this;
      //that.siderbarAudit.data.getItem("articleid").value = articleid;
    },
    popupArticleFeedback_create() {
      var mypopup = new PopupDHX({
        css: "dhx_widget--bordered",
      })
      return mypopup;
    },
    popupArticleFeedback_event() {

    },
    popupArticleFeedback_reload() {

    },
    layoutArticleFeedback_create() {
      var mylayout = new LayoutDHX(null, {
        type: "line",
        width: 400,
        height: 600,
        rows: [
          {
            id: "formInsertArtaudit",
            height: "content",
          },
        ]
      })
      return mylayout;
    },
    layoutArticleFeedback_event() {

    },
    layoutArticleFeedback_reload() {
      this.formInsertArtaudit = this.formInsertArtaudit_create();
      this.formInsertArtaudit_event();
      this.formInsertArtaudit_reload();
      this.layoutArticleFeedback.getCell('formInsertArtaudit').attach(this.formInsertArtaudit);
    },
    toolbarArticleFeedback_create() {
      var mytoolbar = new ToolbarDHX(null, {
        css: "dhx_widget--bg_white",
        navigationType: "pointer",
        data: [
          {
            id: "new",
            icon: "dxi dxi-plus",
            value: "编辑",
            count: 0,
            size: 'small'
          },
          {
            type: 'spacer'
          },
          {
            id: "delete",
            value: "清空",
            icon: "dxi dxi-delete",
            size: 'small'
          },
        ],
      });
      return mytoolbar;
    },
    toolbarArticleFeedback_event() {
      var that = this;
      var myevents = this.toolbarArticleFeedback.events;
      myevents.on("click", function (id) {
        if (id == "new") {

        } else {

        }
      })
    },
    toolbarArticleFeedback_reload() {

    },
    gridArticleFeedback_create() {
      var that = this;
      var mygrid = new GridDHX(null, {
        selection: "row",
        keyNavigation: true,
        multiselection: true,
        data: this.datagridArticleFeedback,
        columns: [
          {
            id: "name",
            header: [{ text: "关键字", align: "center" }],
            align: "left",
            sortable: false,
            autoWidth: true,
          },
        ],
      });
      mygrid.scrollView.config.enable = true;
      mygrid.scrollView.config.autoHide = false;
      return mygrid;
    },
    gridArticleFeedback_event() {

    },
    gridArticleFeedback_reload() {
      var that = this;
      var articleid = this.siderbarAudit.data.getItem("articleid").value;
      AjaxDHX.get("/gridArticleFeedback/action", { articleid: articleid })
        .then(res => {
          switch (res.type) {
            case "success":
              Helpers.messageX(res.msg);
              that.datagridArticleFeedback.parse(res.data)
              console.log(that.datagridArticleFeedback)
              break;
            case "warning":
              break;
            case "error":
              break;
          }
        })
    },
    feedbackSubmit() {
      var that = this;
      var content = this.formInsertArtaudit.getItem("advice").getValue();
      // var articleid = this.formInsertArtaudit.getItem("articleid").getValue();
      // var status = this.formInsertArtaudit.getItem("status").getValue();
      var articleid = this.getSelectedIds(this.listArticles)[0];
      var status = "confirmed";

      AjaxDHX.post('/AuditManager/ArticleFeedback/action', {
        articleid: articleid,
        status: status,
        content: content,
        _token: that.getCSRF()
      }).then(res => {
        switch (res.type) {
          case 'success':
            Helpers.messageX("反馈成功");
            break;
          case 'warning':
            break;
        }
      })

    },
    historyFeedback() {
      var that = this;
      //var articleid = this.formInsertArtaudit.getItem("articleid").getValue();
      var articleid = this.getSelectedIds(this.listArticles)[0];
      AjaxDHX.get("/AuditManager/HistoryFeedbacks/action", {
        articleid: articleid
      }).then(res => {
        var htmlcontent = "<ul";
        res.data.content.forEach(function (element) {
          htmlcontent += "<li>" + element.content + "      by" + element.creatorrealname + "       于" + element.createrealtime + "</li>";
        })
        htmlcontent += "</ul>";
        that.formInsertArtaudit.getItem("historyFeedbacks").attachHTML(htmlcontent);
      });
    },
  });
  return o;
}

export {
  LayoutAudits
}